import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { AICar, type VehicleReference } from '../src/game/ai';
import { AIOvertakeCoordinator } from '../src/game/aiTraffic';
import { PlayerCar } from '../src/game/car';
import { RaceManager } from '../src/game/race';
import { Track } from '../src/game/track';

const input = {
  isDown: (..._codes: string[]) => false,
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

interface TestBlocker {
  offset: number;
  distance: number;
  position: THREE.Vector3;
  speed: number;
}

function createAi(
  track: Track,
  index: number,
  distance: number,
  speed: number,
  traffic: AIOvertakeCoordinator,
): AICar {
  const ai = new AICar(new THREE.Scene(), track, index);
  ai.distance = distance;
  ai.speed = speed;
  ai.update(0, 0, [], traffic);
  return ai;
}

function createBlocker(track: Track, scene: THREE.Scene, distance: number, offset: number): PlayerCar {
  const blocker = new PlayerCar(scene);
  blocker.reset(track.getPoseAtDistance(distance, offset));
  blocker.speed = 0;
  blocker.finished = true;
  return blocker;
}

function minimumDistance(vehicles: readonly { position: THREE.Vector3 }[]): number {
  let minimum = Number.POSITIVE_INFINITY;
  for (let first = 0; first < vehicles.length; first += 1) {
    for (let second = first + 1; second < vehicles.length; second += 1) {
      minimum = Math.min(minimum, vehicles[first].position.distanceTo(vehicles[second].position));
    }
  }
  return minimum;
}

function forwardDistance(ai: AICar, other: VehicleReference, track: Track): number {
  const sample = track.nearest(ai.position).sample;
  const dx = other.position.x - ai.position.x;
  const dz = other.position.z - ai.position.z;
  return dx * sample.tangent.x + dz * sample.tangent.z;
}

function assertTrackBounds(track: Track, vehicles: readonly AICar[]): void {
  for (const vehicle of vehicles) {
    assert.ok(Math.abs(track.nearest(vehicle.position).lateral) <= 4.5);
  }
}

test('deux IA dépassent simultanément sans réserver le même espace', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const traffic = new AIOvertakeCoordinator();
  const ais = [
    createAi(track, 0, 0, 10, traffic),
    createAi(track, 1, 0, 10, traffic),
  ];
  const blocker = createBlocker(track, scene, 8, 0);
  const passed = [false, false];
  let minimum = Number.POSITIVE_INFINITY;
  let maximumLateral = 0;

  for (let frame = 0; frame < 400; frame += 1) {
    const vehicles = [blocker, ...ais];
    for (let index = 0; index < ais.length; index += 1) {
      const ai = ais[index];
      ai.update(0.05, frame * 0.05, vehicles, traffic);
      if (forwardDistance(ai, blocker, track) < 0) {
        passed[index] = true;
      }
      maximumLateral = Math.max(maximumLateral, Math.abs(track.nearest(ai.position).lateral));
    }
    minimum = Math.min(minimum, minimumDistance(ais));
  }

  assert.deepEqual(passed, [true, true]);
  assert.ok(minimum >= 2.5, `distance minimale entre IA : ${minimum}`);
  assert.ok(maximumLateral <= 4.5);
  assert.ok(ais.every((ai) => !ai.dnf));
});

test('trois IA dans un trafic dense conservent leurs distances et la piste', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const traffic = new AIOvertakeCoordinator();
  const ais = [0, 1, 2].map((index) => createAi(track, index, index * 2, 10, traffic));
  const blocker = createBlocker(track, scene, 8, 4.2);
  let minimum = Number.POSITIVE_INFINITY;
  let maximumLateral = 0;

  for (let frame = 0; frame < 400; frame += 1) {
    const vehicles = [blocker, ...ais];
    for (const ai of ais) {
      ai.update(0.05, frame * 0.05, vehicles, traffic);
      maximumLateral = Math.max(maximumLateral, Math.abs(track.nearest(ai.position).lateral));
    }
    minimum = Math.min(minimum, minimumDistance(ais));
  }

  assert.ok(minimum >= 2.5, `distance minimale entre IA : ${minimum}`);
  assert.ok(maximumLateral <= 4.5);
  assert.ok(ais.every((ai) => ai.distance > 0));
  assertTrackBounds(track, ais);
});

for (const releaseSecond of [4, 6, 8, 10]) {
  test(`une piste bloquée se libère à ${releaseSecond} s sans pénalité DNF`, () => {
    const scene = new THREE.Scene();
    const track = new Track(scene);
    const traffic = new AIOvertakeCoordinator();
    const ai = createAi(track, 0, 0, 10, traffic);
    const blockers: TestBlocker[] = [-4.2, 0, 4.2].map((offset) => {
      const pose = track.getPoseAtDistance(6, offset);
      return {
        offset,
        distance: 6,
        position: pose.position.clone(),
        speed: 0,
      };
    });

    for (let frame = 0; frame < 500; frame += 1) {
      const time = frame * 0.05;
      if (time >= releaseSecond) {
        for (const blocker of blockers) {
          blocker.speed = 10;
          blocker.distance += 10 * 0.05;
          blocker.position.copy(track.getPoseAtDistance(blocker.distance, blocker.offset).position);
        }
      }
      ai.update(0.05, time, [ai, ...blockers], traffic);
    }

    assert.equal(ai.dnf, false);
    assert.ok(ai.distance > 50);
    assert.ok(ai.speed > 0);
  });
}

test('une manœuvre devenant impossible est abandonnée sans collision', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const traffic = new AIOvertakeCoordinator();
  const ai = createAi(track, 0, 0, 10, traffic);
  const primary = createBlocker(track, scene, 6, -1.4);
  const additional: PlayerCar[] = [];
  let minimum = Number.POSITIVE_INFINITY;

  for (let frame = 0; frame < 500 && !ai.dnf; frame += 1) {
    if (frame === 10) {
      for (const offset of [-4.2, 0, 4.2]) {
        additional.push(createBlocker(track, scene, 12, offset));
      }
    }
    const vehicles = [primary, ...additional, ai];
    ai.update(0.05, frame * 0.05, vehicles, traffic);
    minimum = Math.min(minimum, minimumDistance(vehicles));
  }

  assert.equal(ai.dnf, true);
  assert.equal(ai.finished, true);
  assert.ok(minimum >= 2.5, `distance minimale : ${minimum}`);
  assertTrackBounds(track, [ai]);
});

test('plusieurs DNF sont classés selon leur progression réelle', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const ais = [0, 1, 2].map((index) => new AICar(scene, track, index));
  const race = new RaceManager(track, player, ais);
  race.lap = 3;
  player.finished = true;
  player.finishTime = 100;
  ais[0].finished = true;
  ais[0].finishTime = 90;
  ais[0].lap = 3;
  ais[1].finished = true;
  ais[1].dnf = true;
  ais[1].finishTime = 50;
  ais[1].lap = 1;
  ais[1].distance = 100;
  ais[2].finished = true;
  ais[2].dnf = true;
  ais[2].finishTime = 60;
  ais[2].lap = 2;
  ais[2].distance = 500;

  const standings = race.getStandings();
  assert.equal(standings[0].name, ais[0].name);
  assert.equal(standings[1].isPlayer, true);
  assert.equal(standings[2].name, ais[2].name);
  assert.equal(standings[3].name, ais[1].name);
  assert.equal(standings[0].gapToWinner, 0);
  assert.equal(standings[1].gapToWinner, 10);
  assert.equal(standings[2].gapToWinner, null);
  assert.equal(standings[3].gapToWinner, null);
});

test('le coordinateur refuse une seconde réservation sur le même couloir', () => {
  const traffic = new AIOvertakeCoordinator();
  traffic.beginFrame(0);

  assert.equal(traffic.reserve('IA 1', -4.2, -4.2, 0, 20, 2.8), true);
  assert.equal(traffic.reserve('IA 2', -4.2, -4.2, 1, 20, 2.8), false);
  assert.equal(traffic.reserve('IA 2', 4.2, 4.2, 1, 20, 2.8), true);
});

test('une course complète avec trois IA se termine sans DNF', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const ais = [0, 1, 2].map((index) => new AICar(scene, track, index));
  const race = new RaceManager(track, player, ais);
  player.finished = true;
  player.finishTime = 0;
  player.position.set(10000, 0, 10000);
  let frames = 0;
  let minimum = Number.POSITIVE_INFINITY;

  for (; frames < 4000 && !race.isComplete(); frames += 1) {
    race.update(0.05, input);
    minimum = Math.min(minimum, minimumDistance(ais));
  }

  assert.equal(race.isComplete(), true);
  assert.ok(ais.every((ai) => ai.finished && !ai.dnf));
  assert.ok(minimum >= 2.5, `distance minimale entre IA : ${minimum}`);
  assert.equal(race.getStandings().length, 4);
});
