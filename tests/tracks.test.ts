import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { AICar } from '../src/game/ai';
import { CONFIG } from '../src/game/config';
import { Track } from '../src/game/track';
import { TRACK_DEFINITIONS } from '../src/game/trackDefinitions';

test('les quatre circuits ont des identités et des checkpoints distincts', () => {
  assert.equal(TRACK_DEFINITIONS.length, 4);
  assert.equal(new Set(TRACK_DEFINITIONS.map((definition) => definition.id)).size, 4);

  for (const definition of TRACK_DEFINITIONS) {
    const track = new Track(new THREE.Scene(), definition);
    assert.ok(track.length > 500, `${definition.id} : circuit trop court`);
    assert.equal(track.checkpoints.length, 3);
    assert.equal(track.samples.length, CONFIG.track.samples);
  }
});

for (const definition of TRACK_DEFINITIONS) {
  for (const totalLaps of [5, 10]) {
    test(`${definition.id} : les trois IA terminent leurs ${totalLaps} tours`, () => {
      const scene = new THREE.Scene();
      const track = new Track(scene, definition);
      const aiCars = CONFIG.ai.performance.map((_, index) => new AICar(scene, track, index, {
        totalLaps,
      }));
      const deltaTime = 1 / 30;
      let raceTime = 0;

      for (
        let frame = 0;
        frame < 30 * 900 && !aiCars.every((ai) => ai.finished);
        frame += 1
      ) {
        raceTime += deltaTime;
        for (const ai of aiCars) {
          ai.update(deltaTime, raceTime, [ai]);
        }
      }

      for (const ai of aiCars) {
        assert.equal(ai.finished, true, `${definition.id} / ${ai.name} ne termine pas`);
        assert.equal(ai.lap, totalLaps);
        assert.ok(
          ai.finishTime !== null && Number.isFinite(ai.finishTime),
          `${definition.id} / ${ai.name} : temps invalide`,
        );
        assert.ok(Number.isFinite(ai.position.x) && Number.isFinite(ai.position.z));
      }
    });
  }
}
