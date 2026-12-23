import assert from 'node:assert/strict';
import test from 'node:test';
import Pbf from '../assets/vendor/pbf.js';
import { readStreetTile, StreetMap, visibleMapGeoJSON, visibleStreetArea } from '../street-map.js';
import { geographicOffset } from '../geography.js';

const florida = { lat: 27.9506, lon: -82.4572 };
const viewFor = (observation = florida) => visibleStreetArea({
  observation, origin: [0, 0], camera: { x: 0, y: 0 }, width: 960, height: 520, scale: 65,
});

function tileFixture() {
  const pbf = new Pbf();
  pbf.writeMessage(3, (_, layer) => {
    layer.writeStringField(1, 'transportation');
    layer.writeStringField(3, 'class');
    layer.writeMessage(4, (_, value) => value.writeStringField(1, 'primary'), null);
    layer.writeMessage(2, (_, feature) => {
      feature.writePackedVarint(2, [0, 0]);
      feature.writeVarintField(3, 2);
      feature.writePackedVarint(4, [9, 1024, 2048, 10, 4096, 0]);
    }, null);
    layer.writeVarintField(5, 4096);
    layer.writeVarintField(15, 2);
  }, null);
  return pbf.finish();
}

test('a Florida street view has a bounded set of high-detail tiles', () => {
  const view = viewFor();
  assert(view.tiles.length > 0 && view.tiles.length <= 48);
  assert(view.tiles[0].z >= 13);
  assert(Math.abs(view.center.lat - florida.lat) < 1e-8);
  for (const tile of viewFor({ lat: 0, lon: 179.99 }).tiles) {
    assert(tile.x >= 0 && tile.x < 2 ** tile.z);
    assert(tile.y >= 0 && tile.y < 2 ** tile.z);
  }
});

test('vector tiles decode roads and GeoJSON export clips them to the screen', () => {
  const tile = viewFor().tiles[0];
  const decoded = readStreetTile(tileFixture().buffer, tile);
  assert.equal(decoded[0].kind, 'highway');
  assert.equal(decoded[0].geometry.type, 'LineString');
  const data = visibleMapGeoJSON(viewFor(), [{
    kind: 'street',
    geometry: { type: 'LineString', coordinates: [[-83, florida.lat], [-82, florida.lat]] },
  }]);
  assert.equal(data.features.length, 1);
  assert.equal(data.features[0].geometry.coordinates.length, 1);
  for (const [lon, lat] of data.features[0].geometry.coordinates[0]) {
    const [x, y] = geographicOffset(florida, lat, lon);
    const [west, south, east, north] = viewFor().bounds;
    assert(x >= west - .001 && x <= east + .001 && y >= south && y <= north);
  }
});

test('the current viewport saves offline and reloads without a network', async context => {
  const view = viewFor();
  const stored = new Map();
  const bytes = tileFixture();
  const originalCaches = globalThis.caches;
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.caches = originalCaches;
    globalThis.fetch = originalFetch;
  });
  const cache = {
    match: async url => stored.get(url.href)?.clone(),
    put: async (url, response) => { stored.set(url.href, response); },
  };
  globalThis.caches = { open: async () => cache };
  let concurrent = 0, maximum = 0;
  globalThis.fetch = async url => {
    if (url.endsWith('/planet')) return Response.json({ tiles: ['https://tiles.openfreemap.org/planet/2026/{z}/{x}/{y}.pbf'] });
    assert.match(url, /^https:\/\/tiles\.openfreemap\.org\/planet\/2026\/\d+\/\d+\/\d+\.pbf$/);
    maximum = Math.max(maximum, ++concurrent);
    await new Promise(resolve => setTimeout(resolve, 1));
    concurrent--;
    return new Response(bytes);
  };
  const map = new StreetMap(() => {});
  map.setView(view);
  const { data, saved } = await map.download();
  assert(saved);
  assert.equal(stored.size, view.tiles.length);
  assert(maximum > 0 && maximum <= 4);
  assert.equal(data.type, 'FeatureCollection');
  assert(data.features.length > 0);
  globalThis.fetch = async () => { throw new Error('offline'); };
  const reopened = new StreetMap(() => {});
  reopened.setView(view);
  const second = await reopened.download();
  assert(second.saved);
  assert.deepEqual(second.data.features, data.features);
});
