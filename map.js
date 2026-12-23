const accent = '#ffa17d';

export function canvasContext(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  return { ctx, width, height };
}

export function projectSky({ azimuth, altitude }, range = 3.7) {
  const bearing = azimuth * Math.PI / 180;
  const radius = range * (1 - .39 * Math.max(0, altitude) / 90);
  return [radius * Math.sin(bearing), radius * Math.cos(bearing)];
}

export const baseScale = (width, height, range) => Math.min(width / 9.25, height / 8.9) * 3.7 / Math.max(3.7, range);

export function fitMapCamera(width, height, range, points) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of points) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  }
  const padding = Math.min(48, width * .16, height * .16);
  const fitScale = Math.min((width - 2 * padding) / Math.max(1, maxX - minX),
    (height - 2 * padding) / Math.max(1, maxY - minY));
  return {
    x: (minX + maxX) / 2,
    y: (minY + maxY) / 2,
    zoom: Math.max(.55, Math.min(4.5, fitScale / baseScale(width, height, range))),
  };
}

function circle(ctx, x, y, radius, fill, stroke, lineWidth = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawWalker(ctx, x, y, stride, facing) {
  circle(ctx, x, y, 13, '#2d2234', '#ffac85', 1.35);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  circle(ctx, 1.4, -6.3, 2.15, '#ffddc9');
  ctx.strokeStyle = '#ffddc9';
  ctx.lineWidth = 1.55;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1, -3.3);
  ctx.lineTo(0, 1.5);
  ctx.lineTo(-1.6 + stride, 4.4);
  ctx.lineTo(-2.5 + stride * 1.6, 7.5);
  ctx.moveTo(0, 1.5);
  ctx.lineTo(2.35 - stride, 4.7);
  ctx.lineTo(3.65 - stride * 1.55, 7.4);
  ctx.moveTo(.8, -2.6);
  ctx.lineTo(-1.5 - stride, -.5);
  ctx.lineTo(-2 - stride * 1.3, 1.7);
  ctx.moveTo(.8, -2.6);
  ctx.lineTo(2.5 + stride, -.4);
  ctx.lineTo(4.05 + stride * 1.15, 0);
  ctx.stroke();
  ctx.restore();
}

function drawStreetMap(ctx, features, width, height, path, screen) {
  const surfaceColors = { park: '#263b38', water: '#192b40', building: '#3b344c' };
  for (const [kind, color] of Object.entries(surfaceColors)) {
    ctx.beginPath();
    for (const feature of features) {
      if (feature.kind !== kind) continue;
      const { type, coordinates } = feature.geometry;
      const polygons = type === 'Polygon' ? [coordinates] : type === 'MultiPolygon' ? coordinates : [];
      for (const polygon of polygons) for (const ring of polygon) path(ring, true);
    }
    ctx.fillStyle = color;
    ctx.fill();
  }
  const lineStyles = {
    waterway: ['#426783', 1.15], border: ['#777293', .85],
    path: ['#706581', .65], street: ['#9285a6', 1.15], highway: ['#d3a694', 1.85],
  };
  for (const [kind, [color, width]] of Object.entries(lineStyles)) {
    ctx.beginPath();
    for (const feature of features) {
      if (feature.kind !== kind) continue;
      const { type, coordinates } = feature.geometry;
      const lines = type === 'LineString' ? [coordinates] : type === 'MultiLineString' ? coordinates : [];
      for (const line of lines) path(line);
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const cells = new Set();
  const names = new Set();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const kind of ['place', 'street-name']) {
    ctx.font = kind === 'place' ? '700 11px "DM Sans", sans-serif' : '550 9px "DM Sans", sans-serif';
    for (const { name, kind: featureKind, geometry: { type, coordinates } } of features) {
      if (featureKind !== kind || !name || names.has(name)) continue;
      const points = type === 'Point' ? [coordinates] : type === 'LineString' || type === 'MultiPoint' ? coordinates
        : type === 'MultiLineString' ? coordinates[0] : [];
      if (!points?.length) continue;
      const [x, y] = screen(points[Math.floor(points.length / 2)]);
      if (x < 24 || x > width - 24 || y < 15 || y > height - 15) continue;
      const cell = Math.floor(x / 96) + ',' + Math.floor(y / 21);
      if (cells.has(cell)) continue;
      cells.add(cell);
      names.add(name);
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#1e1c2c';
      ctx.strokeText(name, x, y, 112);
      ctx.fillStyle = kind === 'place' ? '#e0d2ed' : '#cfc0de';
      ctx.fillText(name, x, y, 112);
    }
  }
}

export function renderMap(canvas, model, camera) {
  const { ctx, width, height } = canvasContext(canvas);
  const { city, worldLand, worldLakes, worldBorders, usaBorders, regionalRoads, origin, network, samples, current, trip, nearby, overlays, selected, walker, range, skyRange = range, detailStreets, pin, pinMode, streetView } = model;
  const scale = baseScale(width, height, range) * camera.zoom;
  const screen = ([x, y]) => [width / 2 + (x - camera.x) * scale, height / 2 - (y - camera.y) * scale];
  const path = (points, close = false) => {
    if (!points.length) return;
    const [x, y] = screen(points[0]);
    ctx.moveTo(x, y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(...screen(points[i]));
    if (close) ctx.closePath();
  };
  const lines = (groups, color, lineWidth, dashes = []) => {
    ctx.beginPath();
    for (const points of groups) path(points);
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash(dashes);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const water = ctx.createLinearGradient(0, 0, width, height);
  water.addColorStop(0, '#13192c');
  water.addColorStop(1, '#19192e');
  ctx.fillStyle = water;
  ctx.fillRect(0, 0, width, height);
  for (const [regions, fill] of [[worldLand, '#222135'], [worldLakes, water]]) {
    if (!regions?.length) continue;
    ctx.beginPath();
    for (const polygon of regions) {
      for (const ring of polygon) path(ring.map(([x, y]) => [x + origin[0], y + origin[1]]), true);
    }
    ctx.fillStyle = fill;
    ctx.fill('evenodd');
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#484560';
    ctx.stroke();
  }
  if (usaBorders?.length) {
    lines(usaBorders.flatMap(polygon => polygon.map(ring => ring.map(([x, y]) => [x + origin[0], y + origin[1]]))), '#62617d', .9);
  }
  if (worldBorders?.length) {
    lines(worldBorders.map(line => line.points.map(([x, y]) => [x + origin[0], y + origin[1]])), '#62617d', 1);
  }
  if (regionalRoads?.length) {
    const highways = regionalRoads.filter(road => road.rank <= (scale < 3 ? 4 : 8));
    lines(highways.map(road => road.points.map(([x, y]) => [x + origin[0], y + origin[1]])), '#746275', .9);
  }
  for (const land of city?.land ?? []) {
    ctx.beginPath();
    path(land, true);
    ctx.fillStyle = '#222135';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#464058';
    ctx.stroke();
  }
  for (const park of city?.parks ?? []) {
    ctx.beginPath();
    path(park, true);
    ctx.fillStyle = '#233035';
    ctx.fill();
    ctx.lineWidth = .75;
    ctx.strokeStyle = '#333d47';
    ctx.stroke();
  }
  for (const river of city?.inlandWater ?? []) {
    ctx.beginPath();
    path(river, true);
    ctx.fillStyle = water;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#464058';
    ctx.stroke();
  }

  const lowX = camera.x - width / (2 * scale), highX = camera.x + width / (2 * scale);
  const lowY = camera.y - height / (2 * scale), highY = camera.y + height / (2 * scale);
  const step = Math.max(1, 10 ** Math.ceil(Math.log10(26 / scale)));
  const grid = [];
  for (let x = Math.ceil(lowX / step) * step; x < highX; x += step) grid.push([[x,lowY],[x,highY]]);
  for (let y = Math.ceil(lowY / step) * step; y < highY; y += step) grid.push([[lowX,y],[highX,y]]);
  lines(grid, '#b4a4d40d', .75);

  const useStreetView = streetView?.complete && streetView.features.some(feature => feature.kind === 'street' || feature.kind === 'highway');
  for (const major of useStreetView ? [] : scale >= 12 ? [false, true] : scale >= 5 ? [true] : []) {
    const streets = network?.streets?.filter(street => street.major === major &&
      street.a[0] > lowX - 1 && street.a[0] < highX + 1 && street.a[1] > lowY - 1 && street.a[1] < highY + 1);
    lines(streets?.map(street => [street.a, street.b]) ?? [], major ? '#4b435c' : '#38334c', major ? 1.05 : .65);
  }
  ctx.lineJoin = 'round';
  if (city && !useStreetView) {
    lines(city.avenues, '#2c283e', 3.4);
    lines(city.avenues, '#5c5068', 1.08);
    lines(city.highways, '#231f32', 4.8);
    lines(city.highways, '#5c4f69', 2.15);
    lines(city.highways, '#75627e', .65);
  }
  if (detailStreets && !useStreetView) lines(detailStreets, '#927f9f', .95);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const [x, y, label, major] of city && !useStreetView ? [...city.labels, ...city.water] : []) {
    const isWater = city.water.some(entry => entry[2] === label);
    if (scale < 14 && !major && !isWater) continue;
    ctx.font = isWater ? 'italic 600 11px "DM Sans", sans-serif' : (major ? '750 12px' : '650 8px') + ' "DM Sans", sans-serif';
    ctx.letterSpacing = isWater || major ? '2px' : '1px';
    ctx.lineWidth = 3;
    ctx.strokeStyle = isWater ? '#191a2e' : '#242136';
    ctx.fillStyle = isWater ? '#79779d' : major ? '#a59ab8' : '#88809d';
    const [sx, sy] = screen([x, y]);
    ctx.strokeText(label, sx, sy);
    ctx.fillText(label, sx, sy);
  }
  ctx.letterSpacing = '0px';
  if (streetView?.features.length) drawStreetMap(ctx, streetView.features, width, height, path, screen);

  const [ox, oy] = screen(origin);
  ctx.beginPath();
  ctx.arc(ox, oy, skyRange * scale, 0, Math.PI * 2);
  ctx.strokeStyle = '#aa9ec030';
  ctx.lineWidth = .9;
  ctx.setLineDash([2, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  const above = [], below = [];
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    if ((a.altitude >= 0) === (b.altitude >= 0)) {
      (a.altitude >= 0 ? above : below).push([a.point, b.point]);
      continue;
    }
    const t = a.altitude / (a.altitude - b.altitude);
    const crossing = a.point.map((value, axis) => value + (b.point[axis] - value) * t);
    (a.altitude >= 0 ? above : below).push([a.point, crossing]);
    (b.altitude >= 0 ? above : below).push([crossing, b.point]);
  }

  // Merge contiguous line elements so the dashes follow the whole curve.
  function continuous(segments) {
    const result = [];
    for (const [a, b] of segments) {
      if (result.at(-1)?.at(-1) === a) result.at(-1).push(b);
      else result.push([a, b]);
    }
    return result;
  }
  const lit = continuous(above);
  const dark = continuous(below);
  ctx.lineCap = 'round';
  lines(dark, '#b078827f', 1.35, [4, 5]);
  lines(lit, '#ff9b7435', 8);
  lines(lit, accent, 2.35);
  if (trip) {
    lines([trip.points], '#a39ab082', 1.3, [4, 5]);
    if (walker?.traveled > 0) {
      const traveled = [trip.points[0]];
      let distanceToVertex = 0;
      for (const [index, length] of trip.lengths.entries()) {
        distanceToVertex += length;
        if (distanceToVertex >= walker.traveled) break;
        traveled.push(trip.points[index + 1]);
      }
      traveled.push(walker.point);
      lines([traveled], '#93ddc840', 7);
      lines([traveled], '#91d5c4', 2.25);
    }
    const finished = walker?.traveled >= trip.length;
    circle(ctx, ...screen(trip.points.at(-1)), 4.5, '#222738', finished ? '#91d5c4' : '#a39ab0', 1.6);
  }

  function tag(text, x, y, color, background, border) {
    ctx.font = '650 11px "DM Sans", sans-serif';
    const labelWidth = ctx.measureText(text).width + 15;
    const left = Math.max(5, Math.min(width - labelWidth - 5, x));
    ctx.beginPath();
    ctx.roundRect(left, y - 10, labelWidth, 20, 5);
    ctx.fillStyle = background;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = border;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = color;
    ctx.fillText(text, left + 7, y + .5);
  }

  for (const layer of overlays) {
    lines(layer.lines ?? [], layer.color, 1, [3, 3]);
    for (const item of layer.items) {
      const [x, y] = screen(item.point);
      circle(ctx, x, y, item.name ? 3.5 : 2, layer.color, '#252036');
      if (item.name) tag(item.name, x + 8, y, layer.color, '#222036', '#494060');
    }
  }

  const markers = nearby.map(landmark => {
    const [x, y] = screen(landmark.point);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#8acdbc';
    ctx.strokeStyle = '#233b43';
    ctx.lineWidth = 2;
    ctx.strokeRect(-3.7, -3.7, 7.4, 7.4);
    ctx.fillRect(-3.7, -3.7, 7.4, 7.4);
    ctx.restore();
    return { x, y, landmark };
  });

  const [cx, cy] = screen(current.point);
  circle(ctx, ox, oy, 14, '#b1a0ef23', '#b1a0ef60');
  circle(ctx, ox, oy, 6.5, '#ac99ef', '#f2e8ff', 2);
  tag('Start', ox + 17, oy - 7, '#e1d7fc', '#241e36', '#5e507d');

  for (const [index, sample] of samples.entries()) {
    if (index % 18 !== 0 || sample.altitude <= 0) continue;
    const [x, y] = screen(sample.point);
    circle(ctx, x, y, 3.4, '#292138', accent, 1.3);
  }
  circle(ctx, cx, cy, 15, '#ff9b7426');
  circle(ctx, cx, cy, 8.2, '#302336', accent, 2);
  circle(ctx, cx, cy, 3.4, '#ffb291');
  tag(current.label, cx + 13, cy - 13, '#ffd4c0', '#352332', '#825447');
  if (walker) {
    const [x, y] = screen(walker.point);
    drawWalker(ctx, x, y, walker.stride, walker.facing);
    tag(walker.label, x + 16, y + 15, '#bfefdf', '#243638', '#4f8174');
  }

  if (selected) {
    const [x, y] = screen(selected.point);
    circle(ctx, x, y, 9, null, '#87d8c2', 1);
    tag(selected.name, x + 12, y - 12, '#b2eddc', '#202c36', '#496b70');
  }

  if (pin) {
    const [x, y] = screen(pin);
    circle(ctx, x, y - 6, 6, '#33324e', '#dcc9ff', 1.6);
    circle(ctx, x, y - 6, 2, '#dcc9ff');
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 2);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x + 4, y - 2);
    ctx.strokeStyle = '#dcc9ff';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    tag('Destination', x + 13, y + 11, '#e9dcff', '#2b253b', '#655684');
  }

  if (pinMode) {
    const x = width / 2, y = height / 2;
    ctx.beginPath();
    ctx.moveTo(x - 11, y);
    ctx.lineTo(x + 11, y);
    ctx.moveTo(x, y - 11);
    ctx.lineTo(x, y + 11);
    ctx.strokeStyle = '#f6d6cb';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  return { scale, markers };
}

export function renderChart(canvas, samples, current, minutes) {
  const { ctx, width, height } = canvasContext(canvas);
  const left = 34, right = width - 14, top = 7, bottom = height - 21;
  const extreme = Math.max(60, Math.ceil(Math.max(...samples.map(sample => Math.abs(sample.altitude))) / 30) * 30);
  const x = minute => left + (right - left) * minute / minutes;
  const y = altitude => top + (bottom - top) * (extreme - altitude) / (2 * extreme);
  ctx.font = '10px ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';

  for (const value of [extreme, 0, -extreme]) {
    ctx.beginPath();
    ctx.moveTo(left, y(value));
    ctx.lineTo(right, y(value));
    ctx.setLineDash(value === 0 ? [4, 4] : []);
    ctx.strokeStyle = value === 0 ? '#54485d' : '#2e2b3e';
    ctx.stroke();
    ctx.fillStyle = '#aaa2bc';
    ctx.fillText(value + '°', left - 7, y(value));
  }
  ctx.setLineDash([]);

  const tickCount = width < 500 ? 4 : 8;
  for (let i = 0; i <= tickCount; i++) {
    const sx = x(i * minutes / tickCount);
    ctx.beginPath();
    ctx.moveTo(sx, top);
    ctx.lineTo(sx, bottom);
    ctx.strokeStyle = '#302b3d';
    ctx.stroke();
    ctx.textAlign = i === tickCount ? 'right' : i === 0 ? 'left' : 'center';
    ctx.fillText(samples.clock(i * minutes / tickCount), sx, bottom + 11);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, right - left, y(0) - top);
  ctx.clip();
  const fill = ctx.createLinearGradient(0, top, 0, y(0));
  fill.addColorStop(0, '#ff997650');
  fill.addColorStop(1, '#ff997606');
  ctx.beginPath();
  ctx.moveTo(left, y(0));
  for (const sample of samples) ctx.lineTo(x(sample.minute), y(sample.altitude));
  ctx.lineTo(right, y(0));
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();

  for (const above of [false, true]) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 1, above ? top - 2 : y(0), right - left + 2, above ? y(0) - top + 2 : bottom - y(0) + 2);
    ctx.clip();
    ctx.beginPath();
    samples.forEach((sample, i) => ctx[i === 0 ? 'moveTo' : 'lineTo'](x(sample.minute), y(sample.altitude)));
    ctx.strokeStyle = above ? accent : '#9c788e';
    ctx.lineWidth = above ? 2 : 1.2;
    if (!above) ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.restore();
  }
  const markerX = x(current.minute);
  ctx.beginPath();
  ctx.moveTo(markerX, top);
  ctx.lineTo(markerX, bottom);
  ctx.setLineDash([3, 3]);
  ctx.strokeStyle = '#ff9a7798';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, markerX, y(current.altitude), 6.7, '#ff9a7743');
  circle(ctx, markerX, y(current.altitude), 3.7, '#ffb194', '#392b3d', 1.2);
}
