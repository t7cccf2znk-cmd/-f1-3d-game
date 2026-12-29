import assert from 'node:assert/strict';
import test from 'node:test';
import { CONFIG } from '../src/game/config';
import { surfaceSpecAt } from '../src/game/surfaces';

const ASPHALT_EDGE = CONFIG.track.width / 2 + 0.4;
const CURB_OUTER = ASPHALT_EDGE + CONFIG.track.curbWidth;
const GRAVEL_OUTER = CURB_OUTER + CONFIG.track.gravelWidth;

test('l’asphalte conserve strictement les paramètres physiques actuels', () => {
  for (const lateral of [0, 3, -6, ASPHALT_EDGE - 0.3]) {
    const spec = surfaceSpecAt(lateral);
    assert.equal(spec.type, 'asphalt');
    assert.equal(spec.maxSpeed, CONFIG.car.maxSpeed);
    assert.equal(spec.accelMultiplier, 1);
    assert.equal(spec.rollingDeceleration, CONFIG.car.rollingResistance);
    assert.equal(spec.aeroDrag, CONFIG.car.aerodynamicDrag);
    assert.equal(spec.gripMultiplier, 1);
    assert.equal(spec.onTrackStyle, true);
  }
});

test('l’herbe conserve strictement les paramètres actuels', () => {
  const spec = surfaceSpecAt(20);
  assert.equal(spec.type, 'grass');
  assert.equal(spec.maxSpeed, CONFIG.car.grassMaxSpeed);
  assert.equal(spec.accelMultiplier, CONFIG.car.grassGripMultiplier);
  assert.equal(spec.rollingDeceleration, CONFIG.car.grassDeceleration);
  assert.equal(spec.aeroDrag, 0);
  assert.equal(spec.gripMultiplier, CONFIG.car.grassGripMultiplier);
  assert.equal(spec.onTrackStyle, false);
});

test('le gravier offre une résistance au roulement supérieure à l’herbe', () => {
  const gravel = surfaceSpecAt(10);
  const grass = surfaceSpecAt(20);
  assert.equal(gravel.type, 'gravel');
  assert.ok(gravel.rollingDeceleration > grass.rollingDeceleration);
  assert.ok(gravel.maxSpeed < grass.maxSpeed);
  assert.ok(gravel.gripMultiplier < grass.gripMultiplier);
  assert.equal(gravel.onTrackStyle, false);
});

test('les vibreurs sont préparés avec un comportement de piste', () => {
  const curb = surfaceSpecAt((ASPHALT_EDGE + CURB_OUTER) / 2);
  assert.equal(curb.type, 'curb');
  assert.equal(curb.onTrackStyle, true);
  assert.equal(curb.maxSpeed, CONFIG.car.maxSpeed);
  assert.equal(curb.gripMultiplier, 1);
});

test('les surfaces sont symétriques par rapport à l’axe de la piste', () => {
  assert.deepEqual(surfaceSpecAt(10), surfaceSpecAt(-10));
  assert.deepEqual(surfaceSpecAt(6.4), surfaceSpecAt(-6.4));
});

test('la transition gravier-herbe est interpolée au point de frontière', () => {
  const gravel = surfaceSpecAt(GRAVEL_OUTER - 0.3);
  const grass = surfaceSpecAt(GRAVEL_OUTER + 0.3);
  const middle = surfaceSpecAt(GRAVEL_OUTER);
  assert.equal(gravel.type, 'gravel');
  assert.equal(grass.type, 'grass');
  assert.ok(Math.abs(middle.maxSpeed - (gravel.maxSpeed + grass.maxSpeed) / 2) < 1e-9);
  assert.ok(Math.abs(middle.rollingDeceleration - (gravel.rollingDeceleration + grass.rollingDeceleration) / 2) < 1e-9);
});

test('les paramètres varient continûment aux frontières entre surfaces', () => {
  for (const boundary of [ASPHALT_EDGE, CURB_OUTER, GRAVEL_OUTER]) {
    const inner = surfaceSpecAt(boundary - 0.3);
    const outer = surfaceSpecAt(boundary + 0.3);
    const before = surfaceSpecAt(boundary - 0.01);
    const after = surfaceSpecAt(boundary + 0.01);
    for (const key of ['maxSpeed', 'accelMultiplier', 'rollingDeceleration', 'aeroDrag', 'gripMultiplier'] as const) {
      const amplitude = Math.abs(inner[key] - outer[key]);
      const jump = Math.abs(before[key] - after[key]);
      assert.ok(jump <= amplitude * 0.1 + 1e-9, `saut discontinu sur ${key} à ${boundary}`);
    }
  }
});
