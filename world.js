import { canvasContext } from './map.js';
import { geographicOffset } from './geography.js';

export async function loadWorld() {
  const loadLayer = async path => {
    const response = await fetch(new URL(path, import.meta.url));
    if (!response.ok) throw new Error('World map data unavailable');
    return response.json();
  };
  const [land, lakes, borders, roads] = await Promise.all([
    loadLayer('./assets/world-land.json'),
    loadLayer('./assets/world-lakes.json'),
    loadLayer('./assets/world-borders.json'),
    loadLayer('./assets/world-roads.json'),
  ]);
  return {
    land, lakes,
    borders: borders.map(points => ({ points })),
    roads: roads.map(([rank, points]) => ({ rank, points })),
  };
}

export function worldPoint(x, y, width, height) {
  const lon = Math.max(-180, Math.min(180, x / width * 360 - 180));
  const lat = Math.max(-90, Math.min(90, 90 - y / height * 180));
  return { lat, lon };
}

function bounds(polygon) {
  const limits = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of polygon[0]) {
    limits[0] = Math.min(limits[0], x);
    limits[1] = Math.min(limits[1], y);
    limits[2] = Math.max(limits[2], x);
    limits[3] = Math.max(limits[3], y);
  }
  return limits;
}

function clipRing(ring, axis, limit, sign) {
  if (!ring.length) return ring;
  const clipped = [];
  let previous = ring.at(-1);
  for (const point of ring) {
    const inside = (point[axis] - limit) * sign >= 0;
    const previousInside = (previous[axis] - limit) * sign >= 0;
    if (inside !== previousInside) {
      const fraction = (limit - previous[axis]) / (point[axis] - previous[axis]);
      clipped.push(previous.map((value, i) => value + (point[i] - value) * fraction));
    }
    if (inside) clipped.push(point);
    previous = point;
  }
  return clipped;
}

export function localLand(world, location, extent = 100) {
  const { lat, lon } = location;
  const kilometersEast = 111.32 * Math.max(.02, Math.cos(lat * Math.PI / 180));
  const spanY = extent / 111.32;
  const spanX = Math.abs(lat) + spanY > 85 ? 180 : Math.min(180, 1.4 * extent / kilometersEast);
  const regions = [];
  for (const polygon of world) {
    const [west, south, east, north] = bounds(polygon);
    if (north < lat - spanY || south > lat + spanY) continue;
    if (![-360, 0, 360].some(shift => east + shift >= lon - spanX && west + shift <= lon + spanX)) continue;
    const rings = polygon.map(ring => {
      const projected = ring.map(([x, y]) => geographicOffset(location, y, x));
      const clippedWest = clipRing(projected, 0, -extent, 1);
      const clippedEast = clipRing(clippedWest, 0, extent, -1);
      const clippedSouth = clipRing(clippedEast, 1, -extent, 1);
      return clipRing(clippedSouth, 1, extent, -1);
    }).filter(ring => ring.length >= 3);
    if (rings.length) regions.push(rings);
  }
  return regions;
}

export function localLines(lines, observation, extent) {
  const { lat, lon } = observation;
  const latitudeSpan = extent / 111.32 + 1;
  const longitudeSpan = Math.abs(lat) + latitudeSpan >= 85
    ? 180 : Math.min(180, 1.4 * latitudeSpan / Math.cos(lat * Math.PI / 180));
  const visible = [];
  for (const line of lines) {
    let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
    for (const [x, y] of line.points) {
      const relative = ((x - lon + 540) % 360) - 180;
      west = Math.min(west, relative);
      east = Math.max(east, relative);
      south = Math.min(south, y);
      north = Math.max(north, y);
    }
    if (west > longitudeSpan || east < -longitudeSpan || south > lat + latitudeSpan || north < lat - latitudeSpan) continue;
    visible.push({
      rank: line.rank,
      points: line.points.map(([x, y]) => geographicOffset(observation, y, x)),
    });
  }
  return visible;
}

export function renderWorld(canvas, world, places, cursor, lakes = [], borders = []) {
  const { ctx, width, height } = canvasContext(canvas);
  const pixel = (lat, lon) => [(lon + 180) * width / 360, (90 - lat) * height / 180];
  ctx.fillStyle = '#151a2d';
  ctx.fillRect(0, 0, width, height);

  for (const [layer, fill] of [[world, '#2b3046'], [lakes, '#151a2d']]) {
    ctx.beginPath();
    for (const polygon of layer) {
      for (const ring of polygon) {
        for (const [i, [lon, lat]] of ring.entries()) {
          ctx[i ? 'lineTo' : 'moveTo'](...pixel(lat, lon));
        }
        ctx.closePath();
      }
    }
    ctx.fillStyle = fill;
    ctx.fill('evenodd');
    ctx.strokeStyle = '#565373';
    ctx.lineWidth = .55;
    ctx.stroke();
  }
  ctx.beginPath();
  for (const { points } of borders) {
    for (const [i, [lon, lat]] of points.entries()) {
      const continues = i > 0 && Math.abs(points[i - 1][0] - lon) < 180;
      ctx[continues ? 'lineTo' : 'moveTo'](...pixel(lat, lon));
    }
  }
  ctx.strokeStyle = '#787193aa';
  ctx.lineWidth = .6;
  ctx.stroke();

  ctx.beginPath();
  for (let lon = -150; lon <= 150; lon += 30) {
    ctx.moveTo(...pixel(90, lon));
    ctx.lineTo(...pixel(-90, lon));
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.moveTo(...pixel(lat, -180));
    ctx.lineTo(...pixel(lat, 180));
  }
  ctx.strokeStyle = '#a196c026';
  ctx.lineWidth = .7;
  ctx.stroke();

  ctx.fillStyle = '#bdb0df';
  for (const { lat, lon } of places) {
    ctx.beginPath();
    ctx.arc(...pixel(lat, lon), 1.55, 0, Math.PI * 2);
    ctx.fill();
  }

  const [x, y] = pixel(cursor.lat, cursor.lon);
  ctx.beginPath();
  ctx.arc(x, y, 6, 0, Math.PI * 2);
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + 10, y);
  ctx.moveTo(x, y - 10);
  ctx.lineTo(x, y + 10);
  ctx.strokeStyle = '#ffae89';
  ctx.lineWidth = 1.45;
  ctx.stroke();
}
