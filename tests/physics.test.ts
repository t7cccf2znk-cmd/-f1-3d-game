import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { PlayerCar } from '../src/game/car';
import { CONFIG } from '../src/game/config';
import { Track } from '../src/game/track';

function makeInput(...codes: string[]): Input {
  return {
    isDown: (...requested: string[]) => requested.some((code) => codes.includes(code)),
    wasPressed: () => false,
    endFrame: () => undefined,
  } as unknown as Input;
}

const none = makeInput();
const throttle = makeInput('ArrowUp');
const brake = makeInput('ArrowDown');
const throttleAndSteer = makeInput('ArrowUp', 'ArrowRight');
const throttleAndLeft = makeInput('ArrowUp', 'ArrowLeft');

function createCar(lateral = 0): { car: PlayerCar; track: Track } {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const car = new PlayerCar(scene);
  car.reset(track.getPoseAtDistance(0, lateral));
  return { car, track };
}

function keepOnTrack(car: PlayerCar, track: Track): void {
  const pose = track.getPoseAtDistance(0);
  car.position.copy(pose.position);
  car.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
}

function chaseScreenRight(car: PlayerCar): THREE.Vector3 {
  const camera = new THREE.PerspectiveCamera();
  camera.position.copy(car.position).addScaledVector(car.forward, -7);
  camera.position.y += 3;
  const target = car.position.clone().addScaledVector(car.forward, 7);
  target.y = 1;
  camera.lookAt(target);
  camera.updateMatrixWorld();
  return new THREE.Vector3(1, 0, 0).transformDirection(camera.matrixWorld);
}

test('l’accélération respecte la courbe de puissance et la vitesse maximale', () => {
  const { car, track } = createCar();
  for (let frame = 0; frame < 60; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, throttle, track);
  }
  assert.ok(car.speed > 0);
  assert.ok(car.speed <= CONFIG.car.maxSpeed);

  for (let frame = 0; frame < 1800; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, throttle, track);
  }
  assert.ok(car.speed > CONFIG.car.maxSpeed * 0.95);
  assert.ok(car.speed <= CONFIG.car.maxSpeed);
});

test('le freinage arrête la voiture sans vitesse négative', () => {
  const { car, track } = createCar();
  car.speed = CONFIG.car.maxSpeed;
  for (let frame = 0; frame < 60; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, brake, track);
  }
  assert.ok(car.speed > 0);

  for (let frame = 0; frame < 60; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, brake, track);
  }
  assert.equal(car.speed, 0);
});

test('la voiture reste stable sans braquage spontané', () => {
  const { car, track } = createCar();
  car.speed = CONFIG.car.maxSpeed * 0.8;
  const initialHeading = car.heading;
  for (let frame = 0; frame < 120; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, none, track);
    assert.ok(Number.isFinite(car.heading));
    assert.ok(Number.isFinite(car.yawRate));
    assert.ok(Math.abs(car.slipAngle) <= CONFIG.car.maxSlipAngle + 0.000001);
  }
  assertClose(car.heading, initialHeading);
});

test('le sous-virage reste borné à grande vitesse', () => {
  const { car, track } = createCar();
  car.speed = CONFIG.car.maxSpeed * 0.9;
  for (let frame = 0; frame < 120; frame += 1) {
    keepOnTrack(car, track);
    car.update(1 / 60, throttleAndSteer, track);
    const maximumYawRate = CONFIG.car.maxLateralAcceleration / Math.max(car.speed, 0.5);
    assert.ok(Math.abs(car.yawRate) <= maximumYawRate + 0.000001);
    assert.ok(Math.abs(car.slipAngle) <= CONFIG.car.maxSlipAngle + 0.000001);
    assert.ok(Number.isFinite(car.position.x) && Number.isFinite(car.position.z));
  }
});

test('un grand deltaTime ne produit pas de valeur instable', () => {
  const { car, track } = createCar();
  car.speed = 50;
  car.update(0.5, throttleAndSteer, track);

  assert.ok(Number.isFinite(car.heading));
  assert.ok(Number.isFinite(car.yawRate));
  assert.ok(Number.isFinite(car.position.x) && Number.isFinite(car.position.z));
  assert.ok(car.speed >= 0 && car.speed <= CONFIG.car.maxSpeed);
  assert.ok(Math.abs(car.slipAngle) <= CONFIG.car.maxSlipAngle + 0.000001);
});

test('l’herbe permet une acceleration utile sans dépasser sa limite', () => {
  const { car, track } = createCar(8);
  for (let frame = 0; frame < 300; frame += 1) {
    car.update(1 / 60, throttle, track);
  }

  assert.equal(car.onTrack, false);
  assert.ok(car.speedKmh > 10, `vitesse sur herbe : ${car.speedKmh}`);
  assert.ok(car.speedKmh <= CONFIG.car.grassMaxSpeed * 3.6 + 0.000001);
});

test('sans accélérateur, l’herbe ralentit la voiture', () => {
  const { car, track } = createCar(8);
  car.speed = 20;
  for (let frame = 0; frame < 60; frame += 1) {
    car.update(1 / 60, none, track);
  }

  assert.ok(car.speed >= 0);
  assert.ok(car.speed < 20);
});

test('les commandes gauche et droite tournent dans le sens écran attendu', () => {
  const left = createCar();
  const right = createCar();
  left.car.speed = 20;
  right.car.speed = 20;
  const leftInitialForward = left.car.forward;
  const rightInitialForward = right.car.forward;
  const leftScreenRight = chaseScreenRight(left.car);
  const rightScreenRight = chaseScreenRight(right.car);

  left.car.update(1 / 60, throttleAndLeft, left.track);
  right.car.update(1 / 60, throttleAndSteer, right.track);

  const leftTurn = left.car.forward.sub(leftInitialForward);
  const rightTurn = right.car.forward.sub(rightInitialForward);
  assert.ok(leftTurn.dot(leftScreenRight) < 0, 'ArrowLeft doit tourner à gauche à l’écran');
  assert.ok(rightTurn.dot(rightScreenRight) > 0, 'ArrowRight doit tourner à droite à l’écran');
});

function assertClose(actual: number, expected: number): void {
  assert.ok(Math.abs(actual - expected) < 0.000001, `${actual} != ${expected}`);
}
