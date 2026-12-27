import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { PlayerCar } from '../src/game/car';
import type { AssistanceLevel } from '../src/game/settings';
import { Track } from '../src/game/track';
import { TRACK_DEFINITIONS } from '../src/game/trackDefinitions';

const throttleInput = {
  isDown: (...codes: string[]) => codes.some((code) => code === 'ArrowUp' || code === 'KeyW'),
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

function createAssistedPlayer(track: Track, assistance: AssistanceLevel, brakingAssist = true): PlayerCar {
  const player = new PlayerCar(new THREE.Scene());
  let cornerIndex = 0;
  for (let index = 0; index < track.samples.length; index += 1) {
    if (Math.abs(track.samples[index].curvature) > Math.abs(track.samples[cornerIndex].curvature)) {
      cornerIndex = index;
    }
  }
  const pose = track.getPoseAtDistance(track.samples[cornerIndex].distance);
  player.reset(pose);
  player.heading += 0.35;
  player.speed = 70;
  player.setDrivingAssistance(assistance, brakingAssist);
  return player;
}

test('FULL freine et corrige la trajectoire là où OFF ne le fait pas', () => {
  const track = new Track(new THREE.Scene(), TRACK_DEFINITIONS[0]);
  const off = createAssistedPlayer(track, 'off');
  const full = createAssistedPlayer(track, 'full');

  off.update(0.1, throttleInput, track);
  full.update(0.1, throttleInput, track);

  assert.ok(full.speed < off.speed, 'FULL doit réduire la vitesse dans ce virage');
  assert.notEqual(full.steering, off.steering, 'FULL doit modifier le braquage');
});

test('l’aide au freinage NORMAL est configurable', () => {
  const track = new Track(new THREE.Scene(), TRACK_DEFINITIONS[0]);
  const withoutAssist = createAssistedPlayer(track, 'normal', false);
  const withAssist = createAssistedPlayer(track, 'normal', true);

  withoutAssist.update(0.1, throttleInput, track);
  withAssist.update(0.1, throttleInput, track);

  assert.ok(withAssist.speed < withoutAssist.speed);
});
