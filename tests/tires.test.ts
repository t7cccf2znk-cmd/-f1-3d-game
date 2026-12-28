import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { PlayerCar } from '../src/game/car';
import { Track } from '../src/game/track';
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

function makeInput(...codes: string[]): Input {
  return {
    isDown: (...requested: string[]) => requested.some((code) => codes.includes(code)),
    wasPressed: () => false,
    endFrame: () => undefined,
  } as unknown as Input;
}

function createCar(): { car: PlayerCar; track: Track } {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const car = new PlayerCar(scene);
  car.reset(track.getPoseAtDistance(0));
  return { car, track };
}

function keepOnTrack(car: PlayerCar, track: Track): void {
  const pose = track.getPoseAtDistance(0);
  car.position.copy(pose.position);
  car.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
}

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

test('le modèle pneumatique est activé par défaut sur la voiture', () => {
  const { car } = createCar();
  assert.equal(car.tireModelEnabled, true);
  assert.equal(car.tires.temperatureC, AMBIENT_TEMP_C);
  assert.equal(car.tires.wear, 0);
});

test('la température et l’usure évoluent pendant la conduite', () => {
  const { car, track } = createCar();
  const input = makeInput('ArrowUp', 'ArrowRight');
  for (let frame = 0; frame < 60 * 30; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, input, track);
  }
  assert.ok(car.tires.temperatureC > AMBIENT_TEMP_C, 'la température doit monter en conduite');
  assert.ok(car.tires.wear > 0, "l'usure doit progresser en conduite");
});

test('un pneu usé réduit le grip latéral par rapport à un pneu neuf', () => {
  const { car: freshCar, track } = createCar();
  const { car: wornCar } = createCar();
  const spec = TIRE_COMPOUNDS.medium;
  freshCar.tires = { ...freshCar.tires, temperatureC: spec.optimalTempC, wear: 0 };
  wornCar.tires = { ...wornCar.tires, temperatureC: spec.optimalTempC, wear: 1 };
  freshCar.speed = 50;
  wornCar.speed = 50;

  const input = makeInput('ArrowUp', 'ArrowRight');
  keepOnTrack(freshCar, track);
  keepOnTrack(wornCar, track);
  freshCar.update(1 / 60, input, track);
  wornCar.update(1 / 60, input, track);

  assert.ok(
    Math.abs(wornCar.yawRate) <= Math.abs(freshCar.yawRate),
    `le pneu usé doit réduire le grip : ${wornCar.yawRate} vs ${freshCar.yawRate}`,
  );
  assert.ok(tireGripFactor(wornCar.tires) < tireGripFactor(freshCar.tires));
});

test('le flag de désactivation fige le modèle et neutralise son effet', () => {
  const { car: offCar, track } = createCar();
  const { car: wornCar } = createCar();
  offCar.setTireModelEnabled(false);
  wornCar.setTireModelEnabled(false);
  wornCar.tires = { ...wornCar.tires, wear: 1 };
  offCar.speed = 50;
  wornCar.speed = 50;

  const input = makeInput('ArrowUp', 'ArrowRight');
  for (let frame = 0; frame < 120; frame += 1) {
    keepOnTrack(offCar, track);
    keepOnTrack(wornCar, track);
    offCar.update(1 / 60, input, track);
    wornCar.update(1 / 60, input, track);
  }

  assert.equal(offCar.tires.temperatureC, AMBIENT_TEMP_C, 'le modèle figé ne chauffe pas');
  assert.equal(wornCar.tires.temperatureC, AMBIENT_TEMP_C, 'le modèle figé ne chauffe pas');
  assert.equal(
    offCar.yawRate,
    wornCar.yawRate,
    "l'usure ne doit pas affecter le grip quand le modèle est désactivé",
  );
});

test('le composé est sélectionnable et reset réinitialise les pneus', () => {
  const { car, track } = createCar();
  car.setTireCompound('soft');
  assert.equal(car.tires.compound, 'soft');
  car.tires = { ...car.tires, temperatureC: 120, wear: 0.8 };
  car.reset(track.getPoseAtDistance(0));
  assert.equal(car.tires.compound, 'soft', 'le composé est conservé au reset');
  assert.equal(car.tires.temperatureC, AMBIENT_TEMP_C, 'la température est réinitialisée');
  assert.equal(car.tires.wear, 0, "l'usure est réinitialisée");
});
