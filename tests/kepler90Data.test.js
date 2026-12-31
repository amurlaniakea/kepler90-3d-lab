import test from 'node:test';
import assert from 'node:assert/strict';
import { KEPLER_90_PLANETS, KEPLER_90_STAR, HABITABLE_ZONE } from '../src/data/kepler90Data.js';
test('Kepler-90 has 8 planets in exact orbital order', () => {
  assert.equal(KEPLER_90_PLANETS.length, 8);
  const ids = KEPLER_90_PLANETS.map((p) => p.id);
  assert.deepEqual(ids, ['b', 'c', 'i', 'd', 'e', 'f', 'g', 'h']);
});
test('semi-major axes and periods are strictly increasing', () => {
  for (let i = 1; i < KEPLER_90_PLANETS.length; i++) {
    assert.ok(KEPLER_90_PLANETS[i].semiMajorAxisAU > KEPLER_90_PLANETS[i - 1].semiMajorAxisAU);
    assert.ok(KEPLER_90_PLANETS[i].periodDays > KEPLER_90_PLANETS[i - 1].periodDays);
  }
  assert.ok(KEPLER_90_STAR.tempK > 5500 && HABITABLE_ZONE.outerAU > HABITABLE_ZONE.innerAU);
});
