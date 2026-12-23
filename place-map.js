const mapCache = 'celestial-place-maps-v1';
const session = new Map();
const source = '© OpenStreetMap contributors';
const license = 'https://www.openstreetmap.org/copyright';

export function placeMapArea({ lat, lon }) {
  const roundedLat = (Math.round(lat * 50) / 50).toFixed(2);
  const roundedLon = (Math.round(lon * 50) / 50).toFixed(2);
  return { lat: roundedLat, lon: roundedLon, key: roundedLat + ',' + roundedLon };
}

const cacheRequest = area => new URL('./offline-map/' + area.key + '.geojson', import.meta.url);

export async function savedPlaceMap(area) {
  if (session.has(area.key)) return session.get(area.key);
  if (!('caches' in globalThis)) return null;
  try {
    const response = await caches.match(cacheRequest(area), { cacheName: mapCache });
    if (!response) return null;
    const data = await response.json();
    return { data, offline: true };
  } catch {
    return null;
  }
}

function asGeoJSON(payload, area) {
  if (payload.remark || !Array.isArray(payload.elements)) throw new Error('The map service returned an incomplete response.');
  const features = [];
  for (const entry of payload.elements) {
    if (entry.type === 'way' && Array.isArray(entry.geometry)) {
      const points = entry.geometry;
      if (!points.every(point => Number.isFinite(point?.lat) && Number.isFinite(point?.lon))) continue;
      if (points.length < 2) continue;
      const tags = entry.tags ?? {};
      features.push({
        type: 'Feature',
        properties: { name: tags.name, highway: tags.highway, foot: tags.foot, access: tags.access, motorroad: tags.motorroad, nodeIds: entry.nodes },
        geometry: { type: 'LineString', coordinates: points.map(({ lon, lat }) => [lon, lat]) },
      });
    }
    if (entry.type === 'node' && entry.tags?.name && Number.isFinite(entry.lat) && Number.isFinite(entry.lon)) {
      features.push({
        type: 'Feature',
        properties: { name: entry.tags.name },
        geometry: { type: 'Point', coordinates: [entry.lon, entry.lat] },
      });
    }
  }
  return { type: 'FeatureCollection', attribution: source, license, center: [Number(area.lon), Number(area.lat)], features };
}

export async function loadPlaceMap(area) {
  const radius = 'around:3000,' + area.key;
  const query = '[out:json][timeout:20];(way["highway"~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|living_street|pedestrian|footway|steps|track|cycleway|path)$"](' + radius +
    ');node["tourism"~"^(attraction|museum|viewpoint|artwork|gallery)$"]["name"](' + radius +
    ');node["historic"~"^(monument|memorial)$"]["name"](' + radius + '););out geom;';
  const url = new URL('https://overpass.private.coffee/api/interpreter');
  url.searchParams.set('data', query);
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Map service unavailable. Try again when connected.');
  const data = asGeoJSON(await response.json(), area);
  let offline = false;
  if ('caches' in globalThis) {
    try {
      const cache = await caches.open(mapCache);
      await cache.put(cacheRequest(area), new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/geo+json' },
      }));
      offline = true;
    } catch {
      // Keep an exportable copy if the browser does not allow offline storage.
    }
  }
  const result = { data, offline };
  session.set(area.key, result);
  return result;
}

export function downloadPlaceMap(area, data, filename = 'celestial-arc-' + area.key.replace(',', '_') + '.geojson') {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/geo+json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
