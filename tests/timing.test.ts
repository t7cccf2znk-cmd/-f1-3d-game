import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { FrameTimer } from '../src/engine/frameTimer';
import type { Input } from '../src/engine/input';
import { AICar } from '../src/game/ai';
import { PlayerCar } from '../src/game/car';
import { CONFIG } from '../src/game/config';
import { RaceManager } from '../src/game/race';
import { Track } from '../src/game/track';

const input = {
  isDown: (..._codes: string[]) => false,
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

function createRace(): { race: RaceManager; track: Track } {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const ai = new AICar(scene, track, 0);
  const race = new RaceManager(track, player, [ai]);
  return { race, track };
}

function assertClose(actual: number, expected: number, tolerance = 0.000001): void {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
}

function placePlayer(race: RaceManager, distance: number): void {
  const pose = race.track.getPoseAtDistance(distance);
  race.player.position.copy(pose.position);
  race.player.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
  race.player.speed = 0;
}

function stepWithoutTime(race: RaceManager, distance: number): void {
  placePlayer(race, distance);
  race.update(0, input);
}

function crossGate(race: RaceManager, gateIndex: number): void {
  const distance = race.track.samples[gateIndex].distance;
  stepWithoutTime(race, distance - 1);
  stepWithoutTime(race, distance + 1);
}

function finishLap(race: RaceManager, lapTime: number): void {
  for (const gateIndex of race.track.checkpoints) {
    crossGate(race, gateIndex);
  }
  race.currentLapTime = lapTime;
  stepWithoutTime(race, race.track.length - 1);
  placePlayer(race, race.track.length + 1);
  race.update(CONFIG.race.fixedTimeStep, input);
}

test('FrameTimer ne plafonne pas un ralentissement et ignore la pause', () => {
  let now = 0;
  const timer = new FrameTimer(() => now);
  assert.equal(timer.getDelta(), 0);
  now = 100;
  assertClose(timer.getDelta(), 0.1);

  timer.setPaused(true);
  now = 1100;
  assert.equal(timer.getDelta(), 0);
  timer.setPaused(false);
  now = 1200;
  assertClose(timer.getDelta(), 0.1);

  timer.setPaused(true);
  now = 5000;
  assert.equal(timer.getDelta(), 0);
  timer.setPaused(false);
  now = 5016;
  assertClose(timer.getDelta(), 0.016);
});

test('le chrono et la physique sont identiques à 60 FPS et 10 FPS', () => {
  const stable = createRace();
  const low = createRace();
  for (let frame = 0; frame < 60; frame += 1) {
    stable.race.update(1 / 60, input);
  }
  for (let frame = 0; frame < 10; frame += 1) {
    low.race.update(0.1, input);
  }

  assertClose(stable.race.elapsedTime, 1);
  assertClose(low.race.elapsedTime, 1);
  assertClose(stable.race.currentLapTime, low.race.currentLapTime);
  assertClose(stable.race.aiCars[0].distance, low.race.aiCars[0].distance);
});

test('les variations de fréquence conservent le temps total simulé', () => {
  const { race } = createRace();
  for (const delta of [0.02, 0.07, 0.01, 0.2, 0.3, 0.4]) {
    race.update(delta, input);
  }

  assertClose(race.elapsedTime, 1);
  assertClose(race.currentLapTime, 1);
});

test('la pause exclut le temps paused de la course', () => {
  const { race } = createRace();
  race.update(0.2, input);
  const beforePause = race.elapsedTime;
  race.setPaused(true);
  race.update(1, input);
  assertClose(race.elapsedTime, beforePause);

  race.setPaused(false);
  race.update(0.2, input);
  assertClose(race.elapsedTime, beforePause + 0.2);
});

test('le temps affiché inclut le reliquat sans avancer la simulation', () => {
  const { race } = createRace();
  race.update(0.01, input);
  assertClose(race.elapsedTime, 0);
  assertClose(race.displayElapsedTime, 0.01);

  race.update(0.01, input);
  assertClose(race.elapsedTime, CONFIG.race.fixedTimeStep);
  assertClose(race.displayElapsedTime, 0.02);
});

test('plusieurs tours conservent des temps de tour cohérents', () => {
  const { race } = createRace();
  finishLap(race, 10);
  assertClose(race.lastLapTime ?? -1, 10 + CONFIG.race.fixedTimeStep);
  assertClose(race.currentLapTime, 0);

  finishLap(race, 20);
  assertClose(race.lastLapTime ?? -1, 20 + CONFIG.race.fixedTimeStep);
  assertClose(race.bestLapTime ?? -1, 10 + CONFIG.race.fixedTimeStep);
  assert.equal(race.lap, 3);
});
