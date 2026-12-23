import assert from 'node:assert/strict';
import test from 'node:test';

import { cities, kilometersPerMile, pointAlongWalk, streetNetwork, walkingPath } from '../geography.js';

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
