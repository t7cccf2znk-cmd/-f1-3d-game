import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AMBIENT_TEMP_C,
  COLD_PRESSURE_BAR,
  MAX_WEAR,
  TIRE_COMPOUNDS,
  createTireState,
  tireGripFactor,
  tirePressure,
  updateTireState,
  type TireLoad,
} from '../src/game/tires';

const idleLoad: TireLoad = {
  speed: 0,
  lateralAcceleration: 0,
  slipAngle: 0,
  braking: false,
  onTrack: true,
};

const hardLoad: TireLoad = {
  speed: 60,
  lateralAcceleration: 28,
  slipAngle: 0.15,
  braking: true,
  onTrack: true,
};

test('un pneu neuf est créé à température ambiante sans usure', () => {
  const state = createTireState();
  assert.equal(state.compound, 'medium');
  assert.equal(state.temperatureC, AMBIENT_TEMP_C);
  assert.equal(state.wear, 0);
  assert.equal(state.pressureBar, COLD_PRESSURE_BAR);
});

test('les composés ont des caractéristiques distinctes et ordonnées', () => {
  assert.ok(TIRE_COMPOUNDS.soft.baseGrip > TIRE_COMPOUNDS.medium.baseGrip);
  assert.ok(TIRE_COMPOUNDS.medium.baseGrip > TIRE_COMPOUNDS.hard.baseGrip);
  assert.ok(TIRE_COMPOUNDS.soft.wearRate > TIRE_COMPOUNDS.hard.wearRate);
  assert.equal(createTireState('soft').compound, 'soft');
  assert.equal(createTireState('hard').compound, 'hard');
});

test('un pas de temps nul ne modifie pas l’état', () => {
  const state = createTireState();
  const next = updateTireState(state, hardLoad, 0);
  assert.equal(next, state);
});

test('la température monte sous forte sollicitation', () => {
  let state = createTireState();
  for (let index = 0; index < 600; index += 1) {
    state = updateTireState(state, hardLoad, 1 / 60);
  }
  assert.ok(state.temperatureC > AMBIENT_TEMP_C + 10, `température : ${state.temperatureC}`);
});

test('la température redescend au ralenti', () => {
  let state = createTireState();
  for (let index = 0; index < 600; index += 1) {
    state = updateTireState(state, hardLoad, 1 / 60);
  }
  const hot = state.temperatureC;
  for (let index = 0; index < 1200; index += 1) {
    state = updateTireState(state, idleLoad, 1 / 60);
  }
  assert.ok(state.temperatureC < hot, 'la température doit baisser au ralenti');
  assert.ok(state.temperatureC >= AMBIENT_TEMP_C, 'la température ne descend pas sous l’ambiant');
});

test('l’usure progresse avec la sollicitation et reste bornée', () => {
  let state = createTireState();
  for (let index = 0; index < 60 * 200; index += 1) {
    state = updateTireState(state, hardLoad, 1 / 60);
  }
  assert.ok(state.wear > 0, 'l’usure doit progresser');
  assert.ok(state.wear <= MAX_WEAR, 'l’usure ne dépasse pas 100 %');
});

test('l’usure est réduite sur herbe', () => {
  const grassLoad: TireLoad = { ...hardLoad, onTrack: false };
  let onTrack = createTireState();
  let onGrass = createTireState();
  for (let index = 0; index < 600; index += 1) {
    onTrack = updateTireState(onTrack, hardLoad, 1 / 60);
    onGrass = updateTireState(onGrass, grassLoad, 1 / 60);
  }
  assert.ok(onGrass.wear < onTrack.wear, 'l’usure sur herbe doit être plus faible');
});

test('la pression suit la température dans des bornes réalistes', () => {
  const state = createTireState();
  const cold = tirePressure(state);
  const hotState = { ...state, temperatureC: 120 };
  const hot = tirePressure(hotState);
  assert.ok(hot > cold, 'la pression doit augmenter avec la température');
  const extreme = tirePressure({ ...state, temperatureC: 500 });
  assert.ok(extreme <= 2.2, 'la pression est plafonnée');
});

test('le grip est maximal près de la température optimale et neuf', () => {
  const spec = TIRE_COMPOUNDS.medium;
  const state = { ...createTireState(), temperatureC: spec.optimalTempC, wear: 0 };
  const grip = tireGripFactor(state);
  assert.ok(Math.abs(grip - spec.baseGrip) < 0.001, `grip : ${grip}`);
});

test('le grip baisse avec le froid et avec l’usure', () => {
  const spec = TIRE_COMPOUNDS.medium;
  const optimal = { ...createTireState(), temperatureC: spec.optimalTempC, wear: 0 };
  const cold = { ...optimal, temperatureC: AMBIENT_TEMP_C };
  const worn = { ...optimal, wear: 1 };
  assert.ok(tireGripFactor(cold) < tireGripFactor(optimal), 'le grip à froid doit être plus faible');
  assert.ok(tireGripFactor(worn) < tireGripFactor(optimal), 'le grip usé doit être plus faible');
});

test('le grip reste borné dans tous les états', () => {
  for (const compound of ['soft', 'medium', 'hard'] as const) {
    for (const temperatureC of [AMBIENT_TEMP_C, 90, 200]) {
      for (const wear of [0, 0.5, 1]) {
        const grip = tireGripFactor({ compound, temperatureC, wear, pressureBar: 1.2 });
        assert.ok(grip >= 0.6 && grip <= 1.15, `grip hors bornes : ${grip}`);
      }
    }
  }
});
