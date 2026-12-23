import Pbf from './assets/vendor/pbf.js';
import { VectorTile } from './assets/vendor/vector-tile.js';
import { destinationAt, geographicOffset } from './geography.js';

const provider = 'https://tiles.openfreemap.org';
const cacheName = 'celestial-street-maps-v1';
const mercatorLimit = 85.05112878;
const circumferenceKm = 40075.0167;
const tileLimit = 48;
const maxDownloadBytes = 50_000_000;
const attribution = 'OpenFreeMap © OpenMapTiles · © OpenStreetMap contributors';
const license = 'https://www.openstreetmap.org/copyright';

export function locationAt(observation, origin, [x, y]) {
  const east = x - origin[0], north = y - origin[1];
  return destinationAt(observation, Math.atan2(east, north) * 180 / Math.PI, Math.hypot(east, north));
}

const unwrap = (lon, center) => center + ((lon - center + 540) % 360) - 180;

export function visibleStreetArea({ observation, origin, camera, width, height, scale }) {
  if (!(width > 0 && height > 0 && scale > 0)) return null;
  const w = width / (2 * scale), h = height / (2 * scale);
  const bounds = [camera.x - w, camera.y - h, camera.x + w, camera.y + h];
  const center = locationAt(observation, origin, [camera.x, camera.y]);
  if (Math.abs(center.lat) >= mercatorLimit) return null;
  const positions = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y =>
    locationAt(observation, origin, [camera.x + x * w, camera.y + y * h])));
  const lon = positions.map(position => unwrap(position.lon, center.lon));
  const lat = positions.map(position => Math.max(-mercatorLimit, Math.min(mercatorLimit, position.lat)));
  const mercatorY = degrees => (1 - Math.asinh(Math.tan(degrees * Math.PI / 180)) / Math.PI) / 2;
  const zoom = Math.round(Math.log2(circumferenceKm * Math.cos(center.lat * Math.PI / 180) * scale / 256));
  const maxZoom = Math.max(0, Math.min(14, w < 10 && h < 10 ? Math.max(13, zoom) : zoom));
  for (let z = maxZoom; z >= 0; z--) {
    const n = 2 ** z;
    const firstX = Math.floor((Math.min(...lon) + 180) / 360 * n);
    const lastX = Math.floor((Math.max(...lon) + 180) / 360 * n);
    const firstY = Math.max(0, Math.floor(mercatorY(Math.max(...lat)) * n));
    const lastY = Math.min(n - 1, Math.floor(mercatorY(Math.min(...lat)) * n));
    if ((lastX - firstX + 1) * (lastY - firstY + 1) > tileLimit) continue;
    const tiles = new Map();
    for (let x = firstX; x <= lastX; x++) {
      for (let y = firstY; y <= lastY; y++) {
        const wrapped = ((x % n) + n) % n;
        const key = z + '/' + wrapped + '/' + y;
        tiles.set(key, { key, z, x: wrapped, y });
      }
    }
    return { bounds, observation, origin, center, tiles: [...tiles.values()] };
  }
  return null;
}

const tileLayers = {
  water: 'water', waterway: 'waterway', park: 'park', building: 'building',
  boundary: 'border', transportation: 'street', place: 'place', transportation_name: 'street-name',
};
const minorHighways = new Set(['path', 'track', 'service']);
const majorHighways = new Set(['motorway', 'trunk', 'primary', 'secondary', 'tertiary']);

export function readStreetTile(bytes, { x, y, z }) {
  const vector = new VectorTile(new Pbf(new Uint8Array(bytes)));
  const features = [];
  for (const [layerName, layerKind] of Object.entries(tileLayers)) {
    if (layerName === 'building' && z < 14) continue;
    const layer = vector.layers[layerName];
    if (!layer) continue;
    for (let i = 0; i < layer.length; i++) {
      const feature = layer.feature(i);
      const properties = feature.properties;
      const name = properties['name:latin'] || properties.name_en || properties.name || properties.ref;
      if ((layerKind === 'place' || layerKind === 'street-name') && !name) continue;
      if (layerKind === 'street' && ['rail', 'transit', 'aerialway', 'ferry'].includes(properties.class)) continue;
      const kind = layerKind !== 'street' ? layerKind :
        majorHighways.has(properties.class) ? 'highway' : minorHighways.has(properties.class) ? 'path' : 'street';
      const { geometry } = feature.toGeoJSON(x, y, z);
      if (geometry?.coordinates?.length) features.push({ kind, name, geometry });
    }
  }
  return features;
}

function transformGeometry(geometry, convert) {
  const levels = { Point: 0, MultiPoint: 1, LineString: 1, MultiLineString: 2, Polygon: 2, MultiPolygon: 3 };
  const convertAt = (coordinates, level) => level ? coordinates.map(item => convertAt(item, level - 1)) : convert(coordinates);
  return { type: geometry.type, coordinates: convertAt(geometry.coordinates, levels[geometry.type]) };
}

function clipSegment(a, b, bounds) {
  const [left, bottom, right, top] = bounds;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  let start = 0, end = 1;
  for (const [p, q] of [[-dx, a[0] - left], [dx, right - a[0]], [-dy, a[1] - bottom], [dy, top - a[1]]]) {
    if (p === 0) {
      if (q < 0) return null;
    } else if (p < 0) start = Math.max(start, q / p);
    else end = Math.min(end, q / p);
  }
  if (start >= end) return null;
  return [[a[0] + start * dx, a[1] + start * dy], [a[0] + end * dx, a[1] + end * dy]];
}

function clipLine(line, bounds) {
  const pieces = [];
  let piece = null;
  for (let i = 1; i < line.length; i++) {
    const edge = clipSegment(line[i - 1], line[i], bounds);
    if (!edge) {
      piece = null;
      continue;
    }
    const end = piece?.at(-1);
    if (end && Math.hypot(end[0] - edge[0][0], end[1] - edge[0][1]) < 1e-8) piece.push(edge[1]);
    else {
      piece = edge;
      pieces.push(piece);
    }
  }
  return pieces;
}

function clipRing(points, bounds) {
  const edges = [[0, bounds[0], 1], [0, bounds[2], -1], [1, bounds[1], 1], [1, bounds[3], -1]];
  for (const [axis, limit, sign] of edges) {
    if (!points.length) return points;
    const clipped = [];
    let previous = points.at(-1);
    for (const point of points) {
      const inside = (point[axis] - limit) * sign >= 0;
      const previousInside = (previous[axis] - limit) * sign >= 0;
      if (inside !== previousInside) {
        const fraction = (limit - previous[axis]) / (point[axis] - previous[axis]);
        clipped.push(previous.map((value, i) => value + (point[i] - value) * fraction));
      }
      if (inside) clipped.push(point);
      previous = point;
    }
    points = clipped;
  }
  const first = points[0], last = points.at(-1);
  if (first && (first[0] !== last[0] || first[1] !== last[1])) points.push(first);
  return points.length >= 4 ? points : [];
}

function clipGeometry({ type, coordinates }, bounds) {
  const [left, bottom, right, top] = bounds;
  const inside = ([x, y]) => x >= left && x <= right && y >= bottom && y <= top;
  if (type === 'Point') return inside(coordinates) ? { type, coordinates } : null;
  if (type === 'MultiPoint') {
    const points = coordinates.filter(inside);
    return points.length ? { type, coordinates: points } : null;
  }
  if (type === 'LineString' || type === 'MultiLineString') {
    const lines = (type === 'LineString' ? [coordinates] : coordinates).flatMap(line => clipLine(line, bounds));
    return lines.length ? { type: 'MultiLineString', coordinates: lines } : null;
  }
  if (type === 'Polygon' || type === 'MultiPolygon') {
    const polygons = (type === 'Polygon' ? [coordinates] : coordinates).flatMap(polygon => {
      const [outer, ...holes] = polygon.map(ring => clipRing(ring, bounds));
      return outer?.length ? [[outer, ...holes.filter(ring => ring.length)]] : [];
    });
    return polygons.length ? { type: 'MultiPolygon', coordinates: polygons } : null;
  }
  return null;
}

const projectFrom = (observation, origin) => ([lon, lat]) =>
  geographicOffset(observation, lat, lon).map((value, axis) => value + origin[axis]);

export function visibleMapGeoJSON(view, features) {
  const project = projectFrom(view.observation, view.origin);
  const locate = point => {
    const { lat, lon } = locationAt(view.observation, view.origin, point);
    return [Number(lon.toFixed(6)), Number(lat.toFixed(6))];
  };
  return {
    type: 'FeatureCollection', attribution, license,
    area: 'Celestial Arc visible map',
    features: features.flatMap(feature => {
      const clipped = clipGeometry(transformGeometry(feature.geometry, project), view.bounds);
      return clipped ? [{
        type: 'Feature', properties: { layer: feature.kind, name: feature.name },
        geometry: transformGeometry(clipped, locate),
      }] : [];
    }),
  };
}

const tileCacheKey = key => new URL('./offline-streets/' + key + '.pbf', import.meta.url);

export class StreetMap {
  constructor(changed) {
    this.changed = changed;
    this.tiles = new Map();
    this.queue = [];
    this.pending = new Map();
    this.active = new Set();
    this.view = null;
    this.loading = 0;
    this.projection = null;
    this.template = null;
    this.cache = null;
  }

  setView(view) {
    const prior = this.view;
    this.view = view;
    if (prior?.observation !== view?.observation || prior?.origin !== view?.origin) this.projection = null;
    const keys = view?.tiles.map(tile => tile.key) ?? [];
    if (keys.length === this.active.size && keys.every(key => this.active.has(key))) return;
    this.active = new Set(keys);
    this.projection = null;
    for (const tile of view?.tiles ?? []) this.request(tile);
  }

  openCache() {
    return this.cache ??= 'caches' in globalThis ? caches.open(cacheName).catch(() => null) : Promise.resolve(null);
  }

  async getTemplate() {
    if (!this.template) {
      this.template = fetch(provider + '/planet', { signal: AbortSignal.timeout(12000) }).then(async response => {
        if (!response.ok) throw new Error('Street map service unavailable.');
        const template = (await response.json()).tiles?.[0];
        if (!template || !['{z}', '{x}', '{y}'].every(part => template.includes(part)) || new URL(template).origin !== provider) {
          throw new Error('Street map service returned an invalid tile source.');
        }
        return template;
      }).catch(error => {
        this.template = null;
        throw error;
      });
    }
    return this.template;
  }

  async fetchTile(tile) {
    const cache = await this.openCache();
    const cached = await cache?.match(tileCacheKey(tile.key));
    if (cached) {
      const bytes = await cached.arrayBuffer();
      return { bytes, features: readStreetTile(bytes, tile), saved: true };
    }
    const template = await this.getTemplate();
    const url = template.replace('{z}', tile.z).replace('{x}', tile.x).replace('{y}', tile.y);
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error('Street tile unavailable.');
    const bytes = await response.arrayBuffer();
    return { bytes, features: readStreetTile(bytes, tile), saved: false };
  }

  request(tile, keep = false) {
    const ready = this.tiles.get(tile.key);
    if (ready && (!ready.failed || !keep)) return Promise.resolve(ready.failed ? null : ready);
    const pending = this.pending.get(tile.key);
    if (pending) {
      pending.keep ||= keep;
      return pending.promise;
    }
    const job = { tile, keep };
    job.promise = new Promise(resolve => { job.resolve = resolve; });
    this.pending.set(tile.key, job);
    this.queue.push(job);
    this.process();
    return job.promise;
  }

  process() {
    while (this.loading < 4 && this.queue.length) {
      const job = this.queue.shift(), key = job.tile.key;
      if (!job.keep && !this.active.has(key)) {
        this.pending.delete(key);
        job.resolve(null);
        continue;
      }
      this.loading++;
      this.fetchTile(job.tile).then(tile => {
        this.tiles.set(key, tile);
        job.resolve(tile);
      }).catch(() => {
        this.tiles.set(key, { failed: true });
        job.resolve(null);
      }).finally(() => {
        this.pending.delete(key);
        this.loading--;
        if (this.active.has(key)) {
          this.projection = null;
          this.changed();
        }
        for (const old of this.tiles.keys()) {
          if (this.tiles.size <= 96) break;
          if (!this.active.has(old)) this.tiles.delete(old);
        }
        this.process();
      });
    }
  }

  retry() {
    for (const tile of this.view?.tiles ?? []) {
      if (this.tiles.get(tile.key)?.failed) this.tiles.delete(tile.key);
      this.request(tile);
    }
  }

  projected() {
    if (this.projection || !this.view) return this.projection;
    const { observation, origin } = this.view;
    const records = this.view.tiles.map(tile => this.tiles.get(tile.key));
    const ready = records.filter(record => record && !record.failed);
    const project = projectFrom(observation, origin);
    const features = ready.flatMap(record => record.features.map(feature => ({
      ...feature, geometry: transformGeometry(feature.geometry, project),
    })));
    this.projection = {
      features, ready: ready.length, total: records.length,
      complete: ready.length === records.length,
      failed: records.filter(record => record?.failed).length,
      saved: ready.length > 0 && ready.every(record => record.saved),
    };
    return this.projection;
  }

  async download() {
    const view = this.view;
    if (!view?.tiles.length) throw new Error('Zoom to a street map area first.');
    const records = await Promise.all(view.tiles.map(tile => this.request(tile, true)));
    if (records.some(record => !record)) throw new Error('Some street tiles could not load. Check your connection and retry.');
    if (records.reduce((sum, record) => sum + record.bytes.byteLength, 0) > maxDownloadBytes) {
      throw new Error('This view is too large to save. Zoom in and try again.');
    }
    const cache = await this.openCache();
    let saved = Boolean(cache);
    if (cache) {
      try {
        for (const [i, tile] of view.tiles.entries()) {
          await cache.put(tileCacheKey(tile.key), new Response(records[i].bytes, {
            headers: { 'Content-Type': 'application/vnd.mapbox-vector-tile' },
          }));
          records[i].saved = true;
        }
      } catch {
        saved = false;
      }
    }
    const data = visibleMapGeoJSON(view, records.flatMap(record => record.features));
    this.projection = null;
    this.changed();
    return { data, saved, center: view.center };
  }
}
