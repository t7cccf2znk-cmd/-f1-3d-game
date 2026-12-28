import type { AICar } from '../ai';
import type { PlayerCar } from '../car';
import type { RaceManager, Standing } from '../race';
import { TelemetryStore } from './store';
import type {
  RaceEvent,
  StandingTelemetry,
  TelemetryReader,
  TelemetrySnapshot,
  VehicleTelemetry,
  VehicleTelemetryUpdate,
} from './types';

export const PLAYER_TELEMETRY_ID = 'player';

export class RaceTelemetry implements TelemetryReader {
  readonly store: TelemetryStore;
  private readonly race: RaceManager;
  private activeLap: number | null = null;
  private nextSector = 1;
  private previousRaceTime = 0;
  private previousCurrentLapTime = 0;
  private previousLap = 1;
  private previousLapCompletionCount = 0;
  private previousCheckpointProgress = 0;
  private previousRaceComplete = false;

  constructor(race: RaceManager, totalLaps: number) {
    this.race = race;
    this.store = new TelemetryStore({
      trackLength: race.track.length,
      totalLaps,
      sectorCount: race.track.checkpoints.length + 1,
    });
    this.resetSession();
  }

  update(standings: readonly Standing[] = this.race.getStandings()): TelemetrySnapshot {
    if (this.hasRaceReset()) {
      this.resetSession();
      return this.getSnapshot();
    }

    this.captureRaceTime();
    if (this.processTiming()) {
      return this.getSnapshot();
    }
    this.captureVehicles();
    this.captureStandings(standings);
    this.captureRaceCompletion();
    this.rememberState();
    return this.getSnapshot();
  }

  getSnapshot(): TelemetrySnapshot {
    return this.store.getSnapshot();
  }

  getVehicle(vehicleId: string): VehicleTelemetry | undefined {
    return this.store.getVehicle(vehicleId);
  }

  getStandings(): StandingTelemetry[] {
    return this.store.getStandings();
  }

  getEvents(): RaceEvent[] {
    return this.store.getEvents();
  }

  private resetSession(): void {
    this.store.reset();
    this.captureRaceTime();
    this.captureVehicles();
    this.captureStandings(this.race.getStandings());
    this.activeLap = this.race.lap;
    this.nextSector = 1;
    this.store.startLap(PLAYER_TELEMETRY_ID, this.race.lap, this.race.currentLapTime);
    this.previousRaceComplete = this.race.isComplete();
    this.rememberState();
  }

  private hasRaceReset(): boolean {
    return this.race.elapsedTime < this.previousRaceTime
      || (this.race.currentLapTime < this.previousCurrentLapTime
        && this.race.lapCompletionCount === this.previousLapCompletionCount)
      || this.race.lap < this.previousLap
      || this.race.lapCompletionCount < this.previousLapCompletionCount;
  }

  private processTiming(): boolean {
    if (this.race.lapCompletionCount > this.previousLapCompletionCount) {
      if (this.race.lapCompletionCount !== this.previousLapCompletionCount + 1) {
        this.resetSession();
        return true;
      }
      this.completePlayerLap();
      return false;
    }
    if (this.race.checkpointProgress > this.previousCheckpointProgress) {
      if (this.race.checkpointProgress !== this.nextSector) {
        this.resetSession();
        return true;
      }
      this.completePlayerSector();
      return false;
    }
    if (this.race.checkpointProgress < this.previousCheckpointProgress) {
      throw new Error('Checkpoint progress moved backwards without a race reset');
    }
    if (this.race.lap !== this.previousLap) {
      throw new Error('Lap changed without a recorded lap completion');
    }
    return false;
  }

  private completePlayerSector(): void {
    if (this.activeLap === null) {
      throw new Error('Cannot record a sector without an active player lap');
    }
    const sector = this.nextSector;
    const completed = this.store.completeSector(
      PLAYER_TELEMETRY_ID,
      sector,
      this.race.currentLapTime,
    );
    this.store.recordEvent({
      raceTime: this.race.elapsedTime,
      type: 'sectorCompleted',
      vehicleId: PLAYER_TELEMETRY_ID,
      lap: this.activeLap,
      sector,
      duration: completed.duration,
    });
    this.nextSector += 1;
    this.previousCheckpointProgress = this.race.checkpointProgress;
  }

  private completePlayerLap(): void {
    if (this.activeLap === null || this.race.lastLapTime === null) {
      throw new Error('Cannot record a lap without an active lap and a valid lap time');
    }
    const completed = this.store.completeLap(
      PLAYER_TELEMETRY_ID,
      this.race.lastLapTime,
      this.race.lastLapTime,
    );
    this.store.recordEvent({
      raceTime: this.race.elapsedTime,
      type: 'lapCompleted',
      vehicleId: PLAYER_TELEMETRY_ID,
      lap: completed.lap,
      sector: null,
      duration: completed.duration,
    });

    if (this.race.player.finished) {
      this.activeLap = null;
      this.nextSector = 0;
    } else {
      this.activeLap = this.race.lap;
      this.nextSector = 1;
      this.store.startLap(PLAYER_TELEMETRY_ID, this.race.lap, this.race.currentLapTime);
    }
    this.previousLapCompletionCount = this.race.lapCompletionCount;
    this.previousCheckpointProgress = this.race.checkpointProgress;
  }

  private captureRaceCompletion(): void {
    if (this.race.isComplete() && !this.previousRaceComplete) {
      this.store.recordEvent({
        raceTime: this.race.elapsedTime,
        type: 'raceFinished',
        vehicleId: PLAYER_TELEMETRY_ID,
        lap: this.race.lap,
        sector: null,
        duration: null,
      });
    }
    this.previousRaceComplete = this.race.isComplete();
  }

  private captureRaceTime(): void {
    this.store.setRaceTime(this.race.elapsedTime);
  }

  private captureVehicles(): void {
    this.store.upsertVehicles([
      this.mapPlayer(this.race.player),
      ...this.race.aiCars.map((ai) => this.mapAi(ai)),
    ]);
  }

  private mapPlayer(car: PlayerCar): VehicleTelemetryUpdate {
    return {
      id: PLAYER_TELEMETRY_ID,
      name: car.name,
      isPlayer: true,
      lap: car.lap,
      trackDistance: car.trackDistance,
      progress: (car.lap - 1) * this.race.track.length + car.trackDistance,
      speed: car.speed,
      speedKmh: car.speedKmh,
      position: { x: car.position.x, y: car.position.y, z: car.position.z },
      heading: car.heading,
      steering: car.steering,
      slipAngle: car.slipAngle,
      yawRate: car.yawRate,
      onTrack: car.onTrack,
      lateral: car.lateral,
      finished: car.finished,
      finishTime: car.finishTime,
      lastLapTime: car.lastLapTime,
      bestLapTime: car.bestLapTime,
    };
  }

  private mapAi(car: AICar): VehicleTelemetryUpdate {
    return {
      id: car.name,
      name: car.name,
      isPlayer: false,
      lap: car.lap,
      trackDistance: car.distance,
      progress: (car.lap - 1) * this.race.track.length + car.distance,
      speed: car.speed,
      speedKmh: car.speed * 3.6,
      position: { x: car.position.x, y: car.position.y, z: car.position.z },
      heading: car.visual.group.rotation.y,
      steering: null,
      slipAngle: null,
      yawRate: null,
      onTrack: null,
      lateral: null,
      finished: car.finished,
      finishTime: car.finishTime,
      lastLapTime: car.lastLapTime,
      bestLapTime: car.bestLapTime,
    };
  }

  private captureStandings(standings: readonly Standing[]): void {
    const ids = new Map<string, string>([
      [this.race.player.name, PLAYER_TELEMETRY_ID],
      ...this.race.aiCars.map((ai) => [ai.name, ai.name] as const),
    ]);
    const leader = standings[0];
    const winner = standings.find((standing) => standing.finished && !standing.dnf) ?? null;
    const mapped: StandingTelemetry[] = [];

    for (const standing of standings) {
      const vehicleId = ids.get(standing.name);
      if (vehicleId === undefined) {
        throw new Error(`No telemetry vehicle for standing: ${standing.name}`);
      }
      mapped.push({
        vehicleId,
        position: standing.position,
        lap: standing.lap,
        progress: standing.progress,
        gapToLeaderMeters: leader
          ? Math.max(0, leader.progress - standing.progress)
          : null,
        gapToWinnerMeters: winner
          ? Math.max(0, winner.progress - standing.progress)
          : null,
        gapToWinnerSeconds: winner
          && standing.finished
          && winner.finishTime !== null
          && standing.finishTime !== null
          ? Math.max(0, standing.finishTime - winner.finishTime)
          : null,
        finished: standing.finished,
        finishTime: standing.finishTime,
        bestLapTime: standing.bestLapTime,
      });
    }
    this.store.setStandings(mapped);
  }

  private rememberState(): void {
    this.previousRaceTime = this.race.elapsedTime;
    this.previousCurrentLapTime = this.race.currentLapTime;
    this.previousLap = this.race.lap;
    this.previousLapCompletionCount = this.race.lapCompletionCount;
    this.previousCheckpointProgress = this.race.checkpointProgress;
  }
}
