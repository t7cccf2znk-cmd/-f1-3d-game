import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { PlayerCar } from '../src/game/car';
import { CONFIG } from '../src/game/config';
import { Track } from '../src/game/track';
import { TRACK_DEFINITIONS } from '../src/game/trackDefinitions';

function makeInput(...codes: string[]): Input {
  return {
    isDown: (...requested: string[]) => requested.some((code) => codes.includes(code)),
    wasPressed: () => false,
    endFrame: () => undefined,
  } as unknown as Input;
}

function createCarAt(lateral: number): { car: PlayerCar; track: Track } {
  const scene = new THREE.Scene();
  const track = new Track(scene, TRACK_DEFINITIONS[0]);
  const car = new PlayerCar(scene);
  car.reset(track.getPoseAtDistance(0, lateral));
  return { car, track };
}

test('le gravier ralentit davantage que l’herbe sans accélérateur', () => {
  const gravel = createCarAt(10);
  const grass = createCarAt(20);
  gravel.car.speed = 30;
  grass.car.speed = 30;
  const none = makeInput();
  for (let frame = 0; frame < 30; frame += 1) {
    gravel.car.update(1 / 60, none, gravel.track);
    grass.car.update(1 / 60, none, grass.track);
  }
  assert.ok(gravel.car.speed < grass.car.speed);
});

test('le gravier limite la vitesse plus bas que l’herbe avec accélérateur', () => {
  const gravel = createCarAt(10);
  const grass = createCarAt(20);
  const throttle = makeInput('ArrowUp');
  for (let frame = 0; frame < 300; frame += 1) {
    gravel.car.update(1 / 60, throttle, gravel.track);
    grass.car.update(1 / 60, throttle, grass.track);
  }
  assert.ok(gravel.car.speed < grass.car.speed);
  assert.ok(gravel.car.speed <= 14 + 1e-9);
  assert.ok(grass.car.speed <= CONFIG.car.grassMaxSpeed + 1e-9);
});

test('la voiture revient sur l’asphalte sans téléportation après une sortie de piste', () => {
  const { car, track } = createCarAt(10);
  const pose = track.getPoseAtDistance(0, 10);
  const towardTrack = pose.normal.clone().multiplyScalar(-1);
  car.heading = Math.atan2(towardTrack.x, towardTrack.z);
  car.speed = 10;
  const throttle = makeInput('ArrowUp');
  let previous = car.position.clone();
  let maxStep = 0;
  let returned = false;
  for (let frame = 0; frame < 600; frame += 1) {
    car.update(1 / 60, throttle, track);
    maxStep = Math.max(maxStep, car.position.distanceTo(previous));
    previous = car.position.clone();
    if (track.nearest(car.position).onTrack) {
      returned = true;
      break;
    }
  }
  assert.ok(returned, 'la voiture doit pouvoir revenir sur l’asphalte');
  assert.ok(maxStep < 0.3, `déplacement par frame suspect : ${maxStep}`);
});

test('la surface détectée suit la position latérale de la voiture', () => {
  const { car, track } = createCarAt(0);
  const none = makeInput();
  car.update(1 / 60, none, track);
  assert.equal(car.surface.type, 'asphalt');
  car.reset(track.getPoseAtDistance(0, 10));
  car.update(1 / 60, none, track);
  assert.equal(car.surface.type, 'gravel');
  car.reset(track.getPoseAtDistance(0, 20));
  car.update(1 / 60, none, track);
  assert.equal(car.surface.type, 'grass');
});
