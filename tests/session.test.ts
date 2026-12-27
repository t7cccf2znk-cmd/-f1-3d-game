import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { createSession, disposeSession } from '../src/game/session';
import { DEFAULT_RACE_SETTINGS, DIFFICULTY_MULTIPLIERS } from '../src/game/settings';

test('une session rapide utilise le circuit et trois IA choisis', () => {
  const settings = { ...DEFAULT_RACE_SETTINGS, trackId: 'foret', laps: 6 };
  const session = createSession(settings, new THREE.PerspectiveCamera());

  assert.equal(session.track.definition.id, 'foret');
  assert.equal(session.race.totalLaps, 6);
  assert.equal(session.aiCars.length, 3);
  assert.equal(session.race.phase, 'countdown');

  disposeSession(session);
  assert.equal(session.scene.children.length, 0);
});

test('le contre-la-montre est solitaire', () => {
  const settings = { ...DEFAULT_RACE_SETTINGS, mode: 'timeTrial' as const, trackId: 'cote' };
  const session = createSession(settings, new THREE.PerspectiveCamera());

  assert.equal(session.aiCars.length, 0);
  assert.equal(session.race.mode, 'timeTrial');
  assert.equal(session.race.getStandings().length, 1);
  assert.equal(session.track.definition.id, 'cote');

  disposeSession(session);
});

test('les multiplicateurs de difficulté sont ceux demandés', () => {
  assert.deepEqual(DIFFICULTY_MULTIPLIERS, { facile: 0.92, normal: 0.96, expert: 1 });
});

test('la difficulté choisie est appliquée aux trois IA', () => {
  const session = createSession(
    { ...DEFAULT_RACE_SETTINGS, difficulty: 'facile' },
    new THREE.PerspectiveCamera(),
  );
  assert.ok(session.aiCars.every((ai) => ai.performance === 0.92));
  disposeSession(session);
});
