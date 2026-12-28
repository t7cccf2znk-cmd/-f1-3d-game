import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import type { Input } from '../src/engine/input';
import { AICar } from '../src/game/ai';
import { PlayerCar } from '../src/game/car';
import { DEFAULT_RACE_SETTINGS, type RaceSettings } from '../src/game/settings';
import { RaceManager } from '../src/game/race';
import { Track } from '../src/game/track';
import { TRACK_DEFINITIONS } from '../src/game/trackDefinitions';

const input = {
  isDown: (..._codes: string[]) => false,
  wasPressed: (_code: string) => false,
  endFrame: () => undefined,
} as unknown as Input;

function createRace(settings: Partial<RaceSettings> = {}, countdown = true) {
  const scene = new THREE.Scene();
  const track = new Track(scene, TRACK_DEFINITIONS[0]);
  const player = new PlayerCar(scene);
  const resolvedSettings: RaceSettings = { ...DEFAULT_RACE_SETTINGS, ...settings };
  const aiCars = [0, 1, 2].map((index) => new AICar(scene, track, index, {
    totalLaps: resolvedSettings.laps,
  }));
  const race = new RaceManager(track, player, aiCars, { settings: resolvedSettings, countdown });
  return { race, player, aiCars };
}

test('le départ progressive les cinq feux puis libère la course', () => {
  const { race, player } = createRace();
  const initialPosition = player.position.clone();

  assert.equal(race.phase, 'countdown');
  assert.equal(race.startLights, 0);
  race.update(1, input);
  assert.equal(race.startLights, 1);
  assert.equal(race.phase, 'countdown');
  assert.ok(player.position.equals(initialPosition));

  for (let expectedLights = 2; expectedLights <= 5; expectedLights += 1) {
    race.update(1, input);
    assert.equal(race.startLights, expectedLights);
  }
  race.update(1, input);

  assert.equal(race.phase, 'racing');
  assert.equal(race.startLights, 0);
  assert.equal(race.countdown, 0);
  race.update(0.1, input);
  assert.ok(race.elapsedTime > 0);
});

test('les résultats contiennent écuries, temps et écarts au vainqueur', () => {
  const { race, player, aiCars } = createRace({ laps: 7 }, false);
  assert.equal(race.totalLaps, 7);

  player.finished = true;
  player.finishTime = 100;
  player.bestLapTime = 20;
  player.lap = 7;
  aiCars[0].finished = true;
  aiCars[0].finishTime = 103;
  aiCars[0].bestLapTime = 21;
  aiCars[1].finished = true;
  aiCars[1].finishTime = 101;
  aiCars[2].finished = true;
  aiCars[2].finishTime = 105;

  const standings = race.getStandings();
  assert.equal(standings[0].isPlayer, true);
  assert.equal(standings[0].gapToWinner, 0);
  assert.equal(standings[0].team, 'Écurie Rouge');
  assert.equal(standings.find((standing) => standing.name === 'IA 1')?.gapToWinner, 3);
  assert.equal(standings.find((standing) => standing.name === 'IA 2')?.gapToWinner, 1);
});

test('une IA respecte le nombre de tours configuré', () => {
  const scene = new THREE.Scene();
  const track = new Track(scene, TRACK_DEFINITIONS[0]);
  const ai = new AICar(scene, track, 0, { totalLaps: 5 });
  const deltaTime = 1 / 30;
  let raceTime = 0;

  for (let frame = 0; frame < 30 * 600 && !ai.finished; frame += 1) {
    raceTime += deltaTime;
    ai.update(deltaTime, raceTime, [ai]);
  }

  assert.equal(ai.finished, true);
  assert.equal(ai.lap, 5);
});
