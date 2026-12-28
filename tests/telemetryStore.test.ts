import assert from 'node:assert/strict';
import test from 'node:test';
import { TelemetryStore } from '../src/game/telemetry/store';
import type { VehicleTelemetryUpdate } from '../src/game/telemetry/types';

function vehicleUpdate(id = 'player'): VehicleTelemetryUpdate {
  return {
    id,
    name: id,
    isPlayer: id === 'player',
    lap: 1,
    trackDistance: 0,
    progress: 0,
    speed: 0,
    speedKmh: 0,
    position: { x: 0, y: 0, z: 0 },
    heading: 0,
    steering: 0,
    slipAngle: 0,
    yawRate: 0,
    onTrack: true,
    lateral: 0,
    finished: false,
    finishTime: null,
    lastLapTime: null,
    bestLapTime: null,
  };
}

function createStore(): TelemetryStore {
  const store = new TelemetryStore({
    trackLength: 400,
    totalLaps: 3,
    sectorCount: 4,
  });
  store.upsertVehicles([vehicleUpdate()]);
  return store;
}

test('vehicle snapshots preserve supplied tire and pit data without inventing values', () => {
  const store = createStore();
  assert.equal(store.getVehicle('player')?.tires, null);
  assert.equal(store.getVehicle('player')?.pitStop, null);

  store.setTires('player', {
    compound: 'test-compound',
    temperatureC: 90,
    pressureBar: 1.2,
    wearPercent: 10,
  });
  store.setPitStop('player', {
    entryRaceTime: 12,
    exitRaceTime: null,
    duration: null,
  });
  store.upsertVehicles([{ ...vehicleUpdate(), speed: 10, speedKmh: 36 }]);

  assert.equal(store.getVehicle('player')?.tires?.compound, 'test-compound');
  assert.equal(store.getVehicle('player')?.pitStop?.entryRaceTime, 12);
  assert.equal(store.getVehicle('player')?.speedKmh, 36);

  const snapshot = store.getSnapshot();
  snapshot.vehicles[0].name = 'modified-copy';
  assert.equal(store.getVehicle('player')?.name, 'player');
});

test('sector and lap durations are calculated from ordered timestamps', () => {
  const store = createStore();
  store.startLap('player', 1, 0);
  assert.equal(store.completeSector('player', 1, 10).duration, 10);
  assert.equal(store.completeSector('player', 2, 25).duration, 15);
  assert.equal(store.completeSector('player', 3, 40).duration, 15);

  const lap = store.completeLap('player', 55, 55);
  assert.deepEqual(lap.sectors.map((sector) => sector.duration), [10, 15, 15, 15]);
  assert.equal(lap.duration, 55);
  assert.equal(lap.currentSector, null);
  assert.equal(store.getSnapshot().activeLaps.length, 0);
  assert.equal(store.getSnapshot().laps.length, 1);
});

test('out-of-order sectors and incomplete laps are rejected', () => {
  const store = createStore();
  store.startLap('player', 1, 0);
  assert.throws(() => store.completeSector('player', 2, 10), /out of order/);
  store.completeSector('player', 1, 10);
  assert.throws(() => store.completeLap('player', 20, 20), /missing sectors/);
});

test('events have sequential identifiers and reset with a new race', () => {
  const store = createStore();
  const first = store.recordEvent({
    raceTime: 1,
    type: 'lapCompleted',
    vehicleId: 'player',
    lap: 1,
    sector: null,
    duration: 42,
  });
  const second = store.recordEvent({
    raceTime: 2,
    type: 'raceFinished',
    vehicleId: 'player',
    lap: 3,
    sector: null,
    duration: null,
  });
  assert.deepEqual([first.sequence, second.sequence], [1, 2]);
  assert.equal(store.getEvents().length, 2);

  store.reset();
  assert.deepEqual(store.getEvents(), []);
  assert.deepEqual(store.getSnapshot().vehicles, []);
});
