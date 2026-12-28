import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { AICar } from '../src/game/ai';
import { PlayerCar } from '../src/game/car';
import { RaceManager, type Standing } from '../src/game/race';
import { Track } from '../src/game/track';
import { resultGapLabel, resultTimeLabel } from '../src/ui/hud';

const input = {
  isDown: (..._codes: string[]) => false,
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

function relativeToAi(ai: AICar, other: PlayerCar, track: Track): { forward: number; lateral: number } {
  const sample = track.nearest(ai.position).sample;
  const dx = other.position.x - ai.position.x;
  const dz = other.position.z - ai.position.z;
  return {
    forward: dx * sample.tangent.x + dz * sample.tangent.z,
    lateral: dx * sample.normal.x + dz * sample.normal.z,
  };
}

function createAi(track: Track, distance = 0, speed = 10): AICar {
  const ai = new AICar(new THREE.Scene(), track, 0);
  ai.distance = distance;
  ai.speed = speed;
  ai.update(0, 0, []);
  return ai;
}

for (const finished of [false, true]) {
  test(`une IA dépasse en sécurité un véhicule ${finished ? 'ayant terminé' : 'arrêté'}`, () => {
    const scene = new THREE.Scene();
    const track = new Track(scene);
    const ai = createAi(track);
    const player = new PlayerCar(scene);
    player.reset(track.getPoseAtDistance(6, 0));
    player.finished = finished;
    player.speed = 0;
    let passed = false;
    let minimumClearance = Number.POSITIVE_INFINITY;
    let maximumLateral = 0;

    for (let frame = 0; frame < 400; frame += 1) {
      ai.update(0.05, frame * 0.05, [player, ai]);
      const relative = relativeToAi(ai, player, track);
      const lateral = Math.abs(track.nearest(ai.position).lateral);
      maximumLateral = Math.max(maximumLateral, lateral);
      if (relative.forward > 0 && relative.forward < 4) {
        minimumClearance = Math.min(minimumClearance, Math.abs(relative.lateral));
      }
      if (relative.forward < 0) {
        passed = true;
      }
    }

    assert.equal(passed, true);
    assert.equal(ai.dnf, false);
    assert.ok(maximumLateral <= 4.5, 'l’IA doit rester dans les limites de la piste');
    assert.ok(minimumClearance >= 2, 'le dépassement ne doit pas provoquer de collision');
    assert.ok(Math.abs(track.nearest(ai.position).lateral - ai.offsetLateral) < 0.2);
  });
}

test('une IA sans dépassement sûr est déclarée DNF après le timeout', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const ai = createAi(track);
  const blockers = [-4.2, 0, 4.2].map((offset) => {
    const blocker = new PlayerCar(scene);
    blocker.reset(track.getPoseAtDistance(6, offset));
    blocker.speed = 0;
    return blocker;
  });

  for (let frame = 0; frame < 400; frame += 1) {
    ai.update(0.05, frame * 0.05, [ai, ...blockers]);
  }

  assert.equal(ai.dnf, true);
  assert.equal(ai.finished, true);
  assert.equal(ai.speed, 0);
  assert.ok(Math.abs(track.nearest(ai.position).lateral) <= 4.5);
});

test('plusieurs IA bloquées atteignent toutes un état final', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const ais = [0, 2, 4].map((distance) => createAi(track, distance, 0));
  const blockers = [-4.2, 0, 4.2].map((offset) => {
    const blocker = new PlayerCar(scene);
    blocker.reset(track.getPoseAtDistance(8, offset));
    blocker.speed = 0;
    return blocker;
  });
  const vehicles = [...ais, ...blockers];

  for (let frame = 0; frame < 400; frame += 1) {
    for (const ai of ais) {
      ai.update(0.05, frame * 0.05, vehicles);
    }
  }

  assert.ok(ais.every((ai) => ai.dnf && ai.finished));
});

test('une course avec une IA DNF se termine et affiche un statut explicite', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const ai = new AICar(scene, track, 0);
  const race = new RaceManager(track, player, [ai]);
  player.finished = true;
  player.finishTime = 1;
  ai.dnf = true;
  ai.finished = true;
  ai.finishTime = 2;

  race.update(0.1, input);
  const standings = race.getStandings();
  const aiStanding = standings.find((standing) => standing.name === ai.name);

  assert.equal(race.isComplete(), true);
  assert.ok(aiStanding);
  assert.equal(aiStanding.dnf, true);
  assert.equal(resultTimeLabel(aiStanding), 'Abandon');
  assert.equal(resultGapLabel(aiStanding), 'DNF');
  assert.equal(standings.at(-1)?.dnf, true);
});

test('les libellés de résultats distinguent vainqueur et abandon', () => {
  const standing = {
    name: 'IA',
    team: 'Écurie Test',
    position: 1,
    lap: 3,
    finished: true,
    dnf: false,
    finishTime: 10,
    gapToWinner: 0,
    bestLapTime: 4,
    isPlayer: false,
    progress: 0,
  } as Standing;

  assert.equal(resultTimeLabel(standing), '00:10.000');
  assert.equal(resultGapLabel(standing), 'Vainqueur');
  assert.equal(resultGapLabel({ ...standing, dnf: true }), 'DNF');
});

test('une IA sans obstacle conserve sa progression normale', () => {
  const track = new Track(new THREE.Scene());
  const ai = createAi(track);

  for (let frame = 0; frame < 100; frame += 1) {
    ai.update(0.05, frame * 0.05, [ai]);
  }

  assert.equal(ai.dnf, false);
  assert.ok(ai.distance > 0);
  assert.ok(Number.isFinite(ai.position.x) && Number.isFinite(ai.position.z));
});
