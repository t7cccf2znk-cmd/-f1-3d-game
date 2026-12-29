import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { createSession, disposeSession, type GameSession } from '../src/game/session';
import { DEFAULT_RACE_SETTINGS, type RaceSettings } from '../src/game/settings';

class AutopilotInput {
  left = false;
  right = false;
  throttle = false;
  brake = false;

  isDown(...codes: string[]): boolean {
    return codes.some((code) => (
      (code === 'ArrowLeft' || code === 'KeyA') && this.left
      || (code === 'ArrowRight' || code === 'KeyD') && this.right
      || (code === 'ArrowUp' || code === 'KeyW') && this.throttle
      || (code === 'ArrowDown' || code === 'KeyS') && this.brake
    ));
  }

  wasPressed(_code: string): boolean {
    return false;
  }

  endFrame(): void {}
}

function drive(session: GameSession, input: AutopilotInput): void {
  const { track, player } = session;
  const nearest = track.nearest(player.position);
  const lookAhead = Math.max(5, Math.min(15, player.speed * 0.5));
  const target = track.getPoseAtDistance(nearest.distance + lookAhead);
  const desiredHeading = Math.atan2(
    target.position.x - player.position.x,
    target.position.z - player.position.z,
  );
  const error = Math.atan2(
    Math.sin(desiredHeading - player.heading),
    Math.cos(desiredHeading - player.heading),
  );
  input.left = error > 0.025;
  input.right = error < -0.025;

  let targetSpeed = 32;
  for (let distance = 0; distance <= 120; distance += 6) {
    const pose = track.getPoseAtDistance(nearest.distance + distance);
    const cornerSpeed = Math.sqrt(18 / Math.max(Math.abs(pose.curvature), 0.001));
    targetSpeed = Math.min(
      targetSpeed,
      Math.sqrt(cornerSpeed * cornerSpeed + 2 * 20 * distance),
    );
  }
  targetSpeed = Math.max(8, targetSpeed);
  input.throttle = player.speed < targetSpeed;
  input.brake = player.speed > targetSpeed + 2;
}

function runRace(settings: RaceSettings): GameSession {
  const session = createSession(settings, new THREE.PerspectiveCamera());
  const input = new AutopilotInput();
  const deltaTime = 1 / 30;

  for (let frame = 0; frame < 30 * 600 && !session.race.isComplete(); frame += 1) {
    drive(session, input);
    session.race.update(deltaTime, input as unknown as Input);
  }
  return session;
}

test('une course rapide de cinq tours se termine avec les quatre participants', () => {
  const session = runRace({ ...DEFAULT_RACE_SETTINGS, laps: 5, mode: 'quick' });
  assert.equal(session.race.isComplete(), true);
  assert.equal(session.player.finished, true);
  assert.ok(session.aiCars.every((ai) => ai.finished));
  const standings = session.race.getStandings();
  assert.equal(standings.length, 4);
  assert.ok(standings.every((standing) => standing.gapToWinner !== null));
  disposeSession(session);
});

test('le contre-la-montre solitaire enregistre un meilleur tour valide', () => {
  const session = runRace({ ...DEFAULT_RACE_SETTINGS, laps: 5, mode: 'timeTrial' });
  assert.equal(session.race.isComplete(), true);
  assert.equal(session.aiCars.length, 0);
  assert.ok(session.race.bestLapTime !== null && session.race.bestLapTime > 0);
  assert.equal(session.race.getStandings().length, 1);
  disposeSession(session);
});
