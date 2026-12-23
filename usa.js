import { canvasContext } from './map.js';
import { geographicOffset } from './geography.js';

const regions = {
  mainland: { label: 'CONTIGUOUS UNITED STATES', box: [.035,.045,.965,.735], bounds: [-126,24,-66,50], center: { lat: 39.8, lon: -98.6 } },
  alaska: { label: 'ALASKA', box: [.035,.775,.36,.965], bounds: [-190,50,-129,72], center: { lat: 64.2, lon: -151 } },
  hawaii: { label: 'HAWAII', box: [.385,.775,.62,.965], bounds: [-161,18.75,-154,22.5], center: { lat: 20.8, lon: -157 } },
  caribbean: { label: 'PUERTO RICO & U.S. VIRGIN ISLANDS', box: [.645,.775,.965,.965], bounds: [-68,17.6,-64.45,18.7], center: { lat: 18.22, lon: -66.3 } },
};

const territoryRegions = { AK: 'alaska', HI: 'hawaii', PR: 'caribbean', VI: 'caribbean' };
const normalize = lon => ((lon + 540) % 360) - 180;
const unfold = (lon, middle) => middle + normalize(lon - middle);

export async function loadUSA() {
  const loadLayer = async path => {
    const response = await fetch(new URL(path, import.meta.url));
    if (!response.ok) throw new Error('U.S. map data unavailable');
    return response.json();
  };
  const [states, lines] = await Promise.all([
    loadLayer('./assets/usa-states.json'),
    loadLayer('./assets/usa-roads.json'),
  ]);
  const roads = lines.map(([rank, points]) => {
    const [lon, lat] = points[Math.floor(points.length / 2)];
    return { rank, points, region: regionOf({ lat, lon }) };
  });
  return { states, roads };
}

function regionOf({ lat, lon }) {
  return Object.keys(regions).find(key => {
    const [west, south, east, north] = regions[key].bounds;
    const x = unfold(lon, (west + east) / 2);
    return x >= west && x <= east && lat >= south && lat <= north;
  });
}

export function usaCursor(point, region) {
  if (region === 'all') return regionOf(point) ? point : { ...regions.mainland.center };
  return regionOf(point) === region ? point : { ...regions[region].center };
}

function panels(width, height, region) {
  const keys = region === 'all' ? Object.keys(regions) : [region];
  return keys.map(key => {
    const { label, bounds, box } = regions[key];
    const [west, south, east, north] = bounds;
    const frame = region === 'all' ? box : [.05,.07,.95,.93];
    const [x0, y0, x1, y1] = frame.map((fraction, i) => fraction * (i % 2 ? height : width));
    const middle = (east + west) / 2;
    const eastScale = Math.cos((south + north) * Math.PI / 360);
    const scale = Math.min((x1 - x0 - 12) / ((east - west) * eastScale), (y1 - y0 - 15) / (north - south));
    const w = (east - west) * eastScale * scale;
    const h = (north - south) * scale;
    const left = (x0 + x1 - w) / 2;
    const top = (y0 + y1 - h) / 2 + 4;
    return {
      key, label, x0, y0, x1, y1, left, top, w, h,
      project: (lon, lat) => [left + (unfold(lon, middle) - west) * eastScale * scale, top + (north - lat) * scale],
      invert: (x, y) => ({ lat: north - (y - top) / scale, lon: normalize(west + (x - left) / (eastScale * scale)) }),
    };
  });
}

export function usaPoint(x, y, width, height, region) {
  if (width <= 0 || height <= 0) return null;
  const panel = panels(width, height, region).find(p => x >= p.left && x <= p.left + p.w && y >= p.top && y <= p.top + p.h);
  return panel?.invert(x, y) ?? null;
}

export function moveUSACursor(cursor, dy, dx, region) {
  const key = region === 'all' ? regionOf(cursor) ?? 'mainland' : region;
  const [west, south, east, north] = regions[key].bounds;
  const middle = (west + east) / 2;
  return {
    lat: Math.max(south, Math.min(north, cursor.lat + dy)),
    lon: normalize(Math.max(west, Math.min(east, unfold(cursor.lon, middle) + dx))),
  };
}

export function regionalUSARoads(roads, observation, extent) {
  const { lat, lon } = observation;
  const latitudeSpan = extent / 111.32 + 1;
  const longitudeSpan = Math.abs(lat) + latitudeSpan >= 85
    ? 180 : Math.min(180, 1.4 * latitudeSpan / Math.cos(lat * Math.PI / 180));
  const visible = [];
  for (const road of roads) {
    let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;
    for (const [x, y] of road.points) {
      const relative = normalize(x - lon);
      west = Math.min(west, relative);
      east = Math.max(east, relative);
      south = Math.min(south, y);
      north = Math.max(north, y);
    }
    if (west > longitudeSpan || east < -longitudeSpan || south > lat + latitudeSpan || north < lat - latitudeSpan) continue;
    visible.push({
      rank: road.rank,
      points: road.points.map(([x, y]) => geographicOffset(observation, y, x)),
    });
  }
  return visible;
}

export function renderUSA(canvas, { states, places, cursor, lakes = [], roads = [], region }) {
  const { ctx, width, height } = canvasContext(canvas);
  if (width <= 0 || height <= 0) return;
  ctx.fillStyle = '#151a2d';
  ctx.fillRect(0, 0, width, height);

  for (const panel of panels(width, height, region)) {
    const { key, label, project, x0, y0, x1, y1, left, top, w, h } = panel;
    if (region === 'all' && key !== 'mainland') {
      ctx.strokeStyle = '#49435f';
      ctx.lineWidth = 1;
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, w, h);
    ctx.clip();
    const visibleStates = states.filter(([code]) => (territoryRegions[code] ?? 'mainland') === key);
    function polygonPath(poly) {
      for (const ring of poly) {
        ring.forEach(([lon, lat], i) => ctx[i === 0 ? 'moveTo' : 'lineTo'](...project(lon, lat)));
        ctx.closePath();
      }
    }
    ctx.beginPath();
    for (const [, polygons] of visibleStates) for (const polygon of polygons) polygonPath(polygon);
    ctx.fillStyle = '#30324d';
    ctx.fill('evenodd');
    ctx.strokeStyle = '#787193';
    ctx.lineWidth = .85;
    ctx.stroke();

    if (key === 'mainland' || key === 'alaska') {
      const [west, south, east, north] = regions[key].bounds;
      ctx.beginPath();
      for (const polygon of lakes) {
        if (polygon[0].some(([x, y]) => x >= west - 1 && x <= east + 1 && y >= south - 1 && y <= north + 1)) polygonPath(polygon);
      }
      ctx.fillStyle = '#151a2d';
      ctx.fill('evenodd');
    }

    ctx.beginPath();
    for (const road of roads) {
      if (road.region !== key || (region === 'all' && key === 'mainland' && road.rank > 5)) continue;
      road.points.forEach(([lon, lat], i) => ctx[i === 0 ? 'moveTo' : 'lineTo'](...project(lon, lat)));
    }
    ctx.strokeStyle = '#af8da05c';
    ctx.lineWidth = .8;
    ctx.stroke();

    ctx.font = '650 9px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#c2b9da';
    for (const [code, polygons] of visibleStates) {
      if (key !== 'mainland') continue;
      const largest = polygons.reduce((a, b) => b[0].length > a[0].length ? b : a);
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (const point of largest[0]) {
        const [x, y] = project(...point);
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
      if (maxX - minX >= 20 && maxY - minY >= 15) ctx.fillText(code, (minX + maxX) / 2, (minY + maxY) / 2);
    }

    ctx.fillStyle = '#d3c3f7';
    for (const point of places) {
      if (regionOf(point) !== key) continue;
      ctx.beginPath();
      ctx.arc(...project(point.lon, point.lat), 1.75, 0, Math.PI * 2);
      ctx.fill();
    }
    if (regionOf(cursor) === key) {
      const [x, y] = project(cursor.lon, cursor.lat);
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.moveTo(x - 8, y);
      ctx.lineTo(x + 8, y);
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x, y + 8);
      ctx.strokeStyle = '#ffae89';
      ctx.lineWidth = 1.45;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#b7aacc';
    ctx.font = '700 9px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(label, x0 + 5, y0 + 3, x1 - x0 - 10);
  }
}
