import assert from 'node:assert/strict';
import test from 'node:test';

import { cities, downloadedStreetNetwork, kilometersPerMile, pointAlongWalk, streetNetwork, walkingPath } from '../geography.js';

const cleveland = streetNetwork(cities.cleveland);
const origin = [0, 0];

test('Cleveland road snapping stops on a reachable street toward Lake Erie', () => {
  const budget = 3 * kilometersPerMile;
  const route = walkingPath(origin, 0, budget, cleveland);
  assert(route);
  assert.deepEqual(route.points[0], origin);
  assert(route.length > 0 && route.length < budget);
  assert.deepEqual(pointAlongWalk(route, budget), route.points.at(-1));
});

test('a short Cleveland trip can end partway along a street', () => {
  const budget = .05 * kilometersPerMile;
  const route = walkingPath(origin, 180, budget, cleveland);
  assert(route);
  assert(route.length > 0 && route.length <= budget);
  assert.equal(route.points.length, 2);
});

test('a long Cleveland trip uses its available street coverage', () => {
  const budget = 49 * kilometersPerMile;
  const route = walkingPath(origin, 90, budget, cleveland);
  assert(route);
  assert(route.length > 0 && route.length < budget);
  assert.equal(walkingPath([0, 20], 90, budget, cleveland), null);
});

test('a downloaded map connects shared nodes and excludes restricted or disconnected roads', () => {
  const way = (nodeIds, points, tags = {}) => ({ points, properties: { nodeIds, highway: 'residential', ...tags } });
  const network = downloadedStreetNetwork([
    way([1, 2], [[0, 0], [1, 0]]),
    way([2, 3], [[1, 0], [1, 1]], { highway: 'footway' }),
    way([2, 4], [[1, 0], [2, 0]], { access: 'private' }),
    way([2, 5], [[1, 0], [3, 0]], { highway: 'motorway' }),
    way([6, 7], [[1, 0], [4, 0]]),
  ]);
  assert.deepEqual(walkingPath(origin, 45, 10, network, Math.SQRT2).points, [origin, [1, 0], [1, 1]]);
  assert.deepEqual(walkingPath(origin, 90, 10, network, 5).points, [origin, [1, 0]]);
});

test('a pin closer than the travel budget ends a direct trip early', () => {
  const route = walkingPath(origin, 90, 3, null, 1);
  assert.equal(route.length, 1);
  assert.equal(pointAlongWalk(route, 3)[0], 1);
});
