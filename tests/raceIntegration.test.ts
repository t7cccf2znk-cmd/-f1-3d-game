import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { AICar } from '../src/game/ai';
import { PlayerCar } from '../src/game/car';
import { CONFIG } from '../src/game/config';
import { RaceManager } from '../src/game/race';
import { Track } from '../src/game/track';
import { formatTime } from '../src/ui/hud';

const input = {
  isDown: (..._codes: string[]) => false,
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

function placePlayer(race: RaceManager, distance: number): void {
  const pose = race.track.getPoseAtDistance(distance);
  race.player.position.copy(pose.position);
  race.player.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
  race.player.speed = 0;
}

function step(race: RaceManager, distance: number): void {
  placePlayer(race, distance);
  race.update(0, input);
}

function crossGate(race: RaceManager, gateIndex: number): void {
  const distance = race.track.samples[gateIndex].distance;
  step(race, distance - 1);
  step(race, distance + 1);
}

test('la course se termine puis le rejouage réinitialise tous les participants', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene);
  const player = new PlayerCar(scene);
  const ai = new AICar(scene, track, 0);
  const race = new RaceManager(track, player, [ai]);
  ai.finished = true;
  ai.finishTime = 1;

  for (let lap = 0; lap < CONFIG.race.laps; lap += 1) {
    for (const gateIndex of track.checkpoints) {
      crossGate(race, gateIndex);
    }
    step(race, track.length - 1);
    step(race, track.length + 1);
  }

  assert.equal(race.isComplete(), true);
  assert.equal(player.finished, true);
  assert.equal(race.getStandings().length, 2);

  race.reset();
  assert.equal(race.isComplete(), false);
  assert.equal(player.finished, false);
  assert.equal(ai.finished, false);
  assert.equal(race.lap, 1);
  assert.equal(race.elapsedTime, 0);
  assert.equal(race.currentLapTime, 0);
});

test('le formatage du chrono reste lisible et sûr', () => {
  assert.equal(formatTime(null), '--:--.---');
  assert.equal(formatTime(65.4321), '01:05.432');
  assert.equal(formatTime(Number.NaN), '--:--.---');
});
