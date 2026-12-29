import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { CONFIG } from '../src/game/config';
import { PlayerCar } from '../src/game/car';
import { RaceManager } from '../src/game/race';
import { Track } from '../src/game/track';

const input = {
  isDown: (..._codes: string[]) => false,
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

function createRace(): { race: RaceManager; track: Track; player: PlayerCar } {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const race = new RaceManager(track, player, []);
  return { race, track, player };
}

function placePlayer(race: RaceManager, distance: number, lateral = 0): void {
  const pose = race.track.getPoseAtDistance(distance, lateral);
  race.player.position.copy(pose.position);
  race.player.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
  race.player.speed = 0;
}

function step(race: RaceManager, distance: number, lateral = 0): void {
  placePlayer(race, distance, lateral);
  race.update(0, input);
}

function checkpointIndex(race: RaceManager): number {
  return (race as unknown as { nextCheckpoint: number }).nextCheckpoint;
}

function crossGate(race: RaceManager, gateIndex: number, lateral = 0): void {
  const distance = race.track.samples[gateIndex].distance;
  step(race, distance - 1);
  step(race, distance + 1, lateral);
}

function completeLap(race: RaceManager, lateral = 0): void {
  for (const gateIndex of race.track.checkpoints) {
    crossGate(race, gateIndex, lateral);
  }
  step(race, race.track.length - 1, lateral);
  step(race, race.track.length + 1, lateral);
}

test('un tour normal valide les checkpoints dans l’ordre', () => {
  const { race } = createRace();
  completeLap(race);

  assert.equal(race.lap, 2);
  assert.equal(checkpointIndex(race), 0);
  assert.equal(race.lapInvalid, false);
});

test('un tour complet hors piste ne valide aucun tour', () => {
  const { race } = createRace();
  completeLap(race, 8);

  assert.equal(race.lap, 1);
  assert.equal(race.player.finished, false);
});

test('une sortie de piste avant un checkpoint ne le valide pas', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  const distance = track.samples[gate].distance;
  step(race, distance - 5);
  step(race, distance - 5, 8);
  step(race, distance + 1, 8);

  assert.equal(checkpointIndex(race), 0);
});

test('une sortie de piste au niveau d’un checkpoint ne le valide pas', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  const distance = track.samples[gate].distance;
  step(race, distance - 1);
  step(race, distance + 1, 8);

  assert.equal(checkpointIndex(race), 0);
});

test('une sortie de piste après un checkpoint ne permet pas de valider la suite', () => {
  const { race, track } = createRace();
  const firstGate = track.checkpoints[0];
  crossGate(race, firstGate);
  assert.equal(checkpointIndex(race), 1);

  const secondGate = track.checkpoints[1];
  const secondDistance = track.samples[secondGate].distance;
  step(race, secondDistance - 1, 8);
  step(race, secondDistance + 1, 8);
  assert.equal(checkpointIndex(race), 1);
});

test('un raccourci hors piste invalide le tour et fige la progression', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  const distance = track.samples[gate].distance;
  step(race, distance - 10);
  const validProgress = race.getStandings()[0].progress;
  step(race, distance - 10, 8);
  step(race, distance + 10, 8);
  step(race, distance + 10);

  assert.equal(race.lapInvalid, true);
  assert.equal(race.getStandings()[0].progress, validProgress);
  completeLap(race);
  assert.equal(race.lap, 1);
  assert.equal(race.player.finished, false);
});

test('un passage en sens inverse ne valide pas un checkpoint', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  const distance = track.samples[gate].distance;
  step(race, distance + 1);
  step(race, distance - 1);
  assert.equal(checkpointIndex(race), 0);

  step(race, distance - 1);
  step(race, distance + 1);
  assert.equal(checkpointIndex(race), 1);
});

test('un checkpoint franchi plusieurs fois n’est pas validé plusieurs fois', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  crossGate(race, gate);
  assert.equal(checkpointIndex(race), 1);

  const distance = track.samples[gate].distance;
  step(race, distance - 1);
  step(race, distance + 1);
  assert.equal(checkpointIndex(race), 1);
});

test('une voiture qui revient au même point sur piste peut continuer valide', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  const distance = track.samples[gate].distance;
  step(race, distance - 5);
  step(race, distance - 5, 8);
  step(race, distance - 5);

  assert.equal(race.lapInvalid, false);
  crossGate(race, gate);
  assert.equal(checkpointIndex(race), 1);
});

test('les limites de tolérance latérale sont respectées', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  const distance = track.samples[gate].distance;
  const limit = CONFIG.track.width / 2 + CONFIG.track.checkpointTolerance;
  step(race, distance - 1);
  step(race, distance + 1, limit);
  assert.equal(checkpointIndex(race), 1);

  const other = createRace();
  step(other.race, distance - 1);
  step(other.race, distance + 1, limit + 0.05);
  assert.equal(checkpointIndex(other.race), 0);
});

test('une réinitialisation après raccourci permet de refaire le secteur', () => {
  const { race, track } = createRace();
  const gate = track.checkpoints[0];
  crossGate(race, gate);
  const distance = track.samples[gate].distance;
  step(race, distance + 5, 8);
  step(race, distance + 15);
  assert.equal(race.lapInvalid, true);

  race.resetPlayerToLastCheckpoint();
  assert.equal(race.lapInvalid, false);
  assert.ok(Math.abs(race.player.trackDistance - distance) < 2);
  crossGate(race, track.checkpoints[1]);
  assert.equal(checkpointIndex(race), 2);
});
