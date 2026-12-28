import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { AICar } from '../src/game/ai';
import { PlayerCar } from '../src/game/car';
import { CONFIG } from '../src/game/config';
import { RaceManager } from '../src/game/race';
import { Track } from '../src/game/track';
import { PLAYER_TELEMETRY_ID, RaceTelemetry } from '../src/game/telemetry';
import { createSession, disposeSession } from '../src/game/session';
import { DEFAULT_RACE_SETTINGS } from '../src/game/settings';
import type { Input } from '../src/engine/input';

const input = {
  isDown: () => false,
  wasPressed: () => false,
  endFrame: () => undefined,
} as unknown as Input;

// La simulation intégrée avance par pas fixes de CONFIG.race.fixedTimeStep (1/60 s).
// Les helpers ci-dessous reproduisent les franchissements de gates dans ce cadre :
// le temps est avancé par pas fixes avec la voiture avant le gate, puis un dernier
// pas avec la voiture après le gate. Les assertions de durée utilisent une tolérance
// de 1e-9 s pour l'accumulation flottante des pas fixes : cinq ordres de grandeur au-
// dessus de l'erreur observée (~1e-14 s) et bien en deçà du pas de simulation.
const TIME_EPSILON = 1e-9;

function assertClose(actual: number | null, expected: number): void {
  assert.ok(
    actual !== null && Math.abs(actual - expected) < TIME_EPSILON,
    `expected ${actual} to be close to ${expected}`,
  );
}

function createGame() {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const aiCars = [0, 1, 2].map((index) => new AICar(scene, track, index));
  const race = new RaceManager(track, player, aiCars);
  const telemetry = new RaceTelemetry(race, CONFIG.race.laps);
  return { track, player, aiCars, race, telemetry };
}

function placePlayer(race: RaceManager, distance: number): void {
  const pose = race.track.getPoseAtDistance(distance);
  race.player.position.copy(pose.position);
  race.player.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
  race.player.speed = 0;
}

function stepFixed(
  race: RaceManager,
  telemetry: RaceTelemetry,
  distance: number,
): void {
  placePlayer(race, distance);
  race.update(CONFIG.race.fixedTimeStep, input);
  telemetry.update(race.getStandings());
}

function crossGate(
  race: RaceManager,
  telemetry: RaceTelemetry,
  gateIndex: number,
  deltaTime: number,
): void {
  const distance = race.track.samples[gateIndex].distance;
  const steps = Math.round(deltaTime / CONFIG.race.fixedTimeStep);
  for (let index = 0; index < steps - 1; index += 1) {
    stepFixed(race, telemetry, distance - 1);
  }
  stepFixed(race, telemetry, distance + 1);
}

function completeLap(race: RaceManager, telemetry: RaceTelemetry): void {
  for (const gateIndex of race.track.checkpoints) {
    crossGate(race, telemetry, gateIndex, 1);
  }
  const steps = Math.round(1 / CONFIG.race.fixedTimeStep);
  for (let index = 0; index < steps - 1; index += 1) {
    stepFixed(race, telemetry, race.track.length - 1);
  }
  stepFixed(race, telemetry, race.track.length + 1);
}

function stepNoTelemetry(race: RaceManager, distance: number): void {
  placePlayer(race, distance);
  race.update(CONFIG.race.fixedTimeStep, input);
}

function completeLapSilent(race: RaceManager): void {
  for (const gateIndex of race.track.checkpoints) {
    const distance = race.track.samples[gateIndex].distance;
    stepNoTelemetry(race, distance - 1);
    stepNoTelemetry(race, distance + 1);
  }
  stepNoTelemetry(race, race.track.length - 1);
  stepNoTelemetry(race, race.track.length + 1);
}

test('the adapter exposes real vehicles, standings and unavailable optional data', () => {
  const { telemetry } = createGame();
  const snapshot = telemetry.getSnapshot();

  assert.equal(snapshot.vehicles.length, 4);
  assert.equal(snapshot.standings.length, 4);
  assert.equal(snapshot.activeLaps.length, 1);
  assert.equal(snapshot.events.length, 0);
  assert.ok(snapshot.vehicles.every((vehicle) => vehicle.tires === null));
  assert.ok(snapshot.vehicles.every((vehicle) => vehicle.pitStop === null));
  assert.equal(snapshot.vehicles.find((vehicle) => vehicle.id === 'IA 1')?.steering, null);
});

test('the adapter records ordered sectors, a lap and their event history', () => {
  const { race, telemetry } = createGame();
  completeLap(race, telemetry);
  const snapshot = telemetry.getSnapshot();

  assert.equal(snapshot.laps.length, 1);
  assertClose(snapshot.laps[0].duration, 4);
  const sectorDurations = snapshot.laps[0].sectors.map((sector) => sector.duration);
  assert.equal(sectorDurations.length, 4);
  for (const duration of sectorDurations) {
    assertClose(duration, 1);
  }
  assert.deepEqual(
    snapshot.events.map((event) => event.type),
    ['sectorCompleted', 'sectorCompleted', 'sectorCompleted', 'lapCompleted'],
  );
  assert.equal(snapshot.activeLaps[0].lap, 2);
  assertClose(snapshot.raceTime, 4);
});

test('standings distinguish progress gaps from available finish-time gaps', () => {
  const { race, telemetry } = createGame();
  race.player.finished = true;
  race.player.finishTime = 100;
  race.aiCars[0].finished = true;
  race.aiCars[0].finishTime = 103;
  race.aiCars[1].finished = true;
  race.aiCars[1].finishTime = 101;

  telemetry.update(race.getStandings());
  const standings = telemetry.getStandings();
  const player = standings.find((standing) => standing.vehicleId === PLAYER_TELEMETRY_ID);
  const second = standings.find((standing) => standing.vehicleId === 'IA 2');
  const third = standings.find((standing) => standing.vehicleId === 'IA 1');
  const running = standings.find((standing) => standing.vehicleId === 'IA 3');

  assert.equal(player?.gapToWinnerSeconds, 0);
  assert.equal(second?.gapToWinnerSeconds, 1);
  assert.equal(third?.gapToWinnerSeconds, 3);
  assert.equal(running?.gapToWinnerSeconds, null);
  assert.ok(standings.every((standing) => standing.gapToLeaderMeters !== null));
});

test('a race reset starts a clean telemetry session', () => {
  const { race, telemetry } = createGame();
  completeLap(race, telemetry);
  assert.equal(telemetry.getSnapshot().laps.length, 1);

  race.reset();
  telemetry.update(race.getStandings());
  const snapshot = telemetry.getSnapshot();
  assert.equal(snapshot.raceTime, 0);
  assert.equal(snapshot.laps.length, 0);
  assert.equal(snapshot.events.length, 0);
  assert.equal(snapshot.activeLaps.length, 1);
});

test('race completion produces one explicit finish event', () => {
  const { race, telemetry } = createGame();
  for (const car of [race.player, ...race.aiCars]) {
    car.finished = true;
    car.finishTime = 0.1;
  }

  race.update(0.1, input);
  telemetry.update(race.getStandings());
  telemetry.update(race.getStandings());

  const finishEvents = telemetry.getEvents().filter((event) => event.type === 'raceFinished');
  assert.equal(finishEvents.length, 1);
  assert.equal(finishEvents[0].vehicleId, PLAYER_TELEMETRY_ID);
});

test('multiple sectors crossed between two updates resynchronize without invented data', () => {
  const { race, telemetry } = createGame();
  crossGate(race, telemetry, race.track.checkpoints[0], 1);
  assert.equal(telemetry.getEvents().length, 1);

  for (const gateIndex of race.track.checkpoints.slice(1)) {
    const distance = race.track.samples[gateIndex].distance;
    stepNoTelemetry(race, distance - 1);
    stepNoTelemetry(race, distance + 1);
  }

  const snapshot = telemetry.update(race.getStandings());
  assert.equal(snapshot.activeLaps.length, 1);
  assert.equal(snapshot.activeLaps[0].sectors.length, 0);
  assert.equal(snapshot.laps.length, 0);
  assert.equal(snapshot.events.length, 0);
  assert.equal(snapshot.vehicles.length, 4);
  assert.equal(snapshot.standings.length, 4);
});

test('multiple laps completed between two updates resynchronize without invented data', () => {
  const { race, telemetry } = createGame();
  completeLap(race, telemetry);
  assert.equal(telemetry.getSnapshot().laps.length, 1);

  completeLapSilent(race);
  completeLapSilent(race);

  const snapshot = telemetry.update(race.getStandings());
  assert.equal(snapshot.laps.length, 0);
  assert.equal(snapshot.events.length, 0);
  assert.equal(snapshot.activeLaps.length, 1);
  assert.equal(snapshot.vehicles.length, 4);
});

test('session telemetry uses the real configurable lap count', () => {
  const session = createSession(
    { ...DEFAULT_RACE_SETTINGS, laps: 7 },
    new THREE.PerspectiveCamera(),
  );
  assert.equal(session.race.totalLaps, 7);
  assert.equal(session.telemetry.getSnapshot().totalLaps, 7);
  disposeSession(session);
});
