import * as THREE from 'three';
import type { Input } from '../engine/input';
import { wrap } from '../engine/math';
import type { AICar, VehicleReference } from './ai';
import type { PlayerCar } from './car';
import { CONFIG } from './config';
import { RaceClock } from './raceClock';
import type { NearestTrackSample, Track } from './track';

export interface Standing {
  name: string;
  position: number;
  lap: number;
  finished: boolean;
  finishTime: number | null;
  bestLapTime: number | null;
  isPlayer: boolean;
  progress: number;
}

interface StandingEntry {
  participant: PlayerCar | AICar;
  progress: number;
  isPlayer: boolean;
}

export class RaceManager {
  readonly track: Track;
  readonly player: PlayerCar;
  readonly aiCars: readonly AICar[];
  elapsedTime = 0;
  currentLapTime = 0;
  lastLapTime: number | null = null;
  bestLapTime: number | null = null;
  lap = 1;
  lapInvalid = false;
  private nextCheckpoint = 0;
  private lastCheckpointSample = 0;
  private readonly previousPlayerPosition: THREE.Vector3;
  private previousPlayerNearest: NearestTrackSample;
  private offTrackSinceCheckpoint = false;
  private lastOnTrackDistance = 0;
  private playerLapDistance = 0;
  private readonly raceClock = new RaceClock(CONFIG.race.fixedTimeStep);
  private complete = false;

  constructor(track: Track, player: PlayerCar, aiCars: readonly AICar[]) {
    this.track = track;
    this.player = player;
    this.aiCars = aiCars;
    this.previousPlayerPosition = this.player.position.clone();
    this.previousPlayerNearest = track.nearest(this.player.position);
    this.reset();
  }

  update(deltaTime: number, input: Input): void {
    if (this.complete || this.raceClock.isPaused) {
      return;
    }

    const steps = this.raceClock.advance(deltaTime);
    if (steps === 0) {
      this.player.lap = this.lap;
      this.detectPlayerGates();
      if (this.player.finished && this.aiCars.every((ai) => ai.finished)) {
        this.complete = true;
      }
      return;
    }

    for (let step = 0; step < steps; step += 1) {
      this.elapsedTime += CONFIG.race.fixedTimeStep;
      if (!this.player.finished) {
        this.currentLapTime += CONFIG.race.fixedTimeStep;
      }

      this.player.update(CONFIG.race.fixedTimeStep, input, this.track);
      const vehicles: readonly VehicleReference[] = [this.player, ...this.aiCars];
      for (const ai of this.aiCars) {
        ai.update(CONFIG.race.fixedTimeStep, this.elapsedTime, vehicles);
      }

      this.player.lap = this.lap;
      this.detectPlayerGates();

      if (this.player.finished && this.aiCars.every((ai) => ai.finished)) {
        this.complete = true;
        break;
      }
    }
  }

  get displayElapsedTime(): number {
    return this.elapsedTime + this.raceClock.remainder;
  }

  get displayCurrentLapTime(): number {
    return this.currentLapTime + this.raceClock.remainder;
  }

  setPaused(paused: boolean): void {
    this.raceClock.setPaused(paused);
  }

  resetPlayerToLastCheckpoint(): void {
    if (this.player.finished) {
      return;
    }
    const sample = this.track.samples[this.lastCheckpointSample];
    const pose = this.track.getPoseAtDistance(sample.distance);
    this.player.reset(pose);
    this.previousPlayerPosition.copy(this.player.position);
    this.previousPlayerNearest = this.track.nearest(this.player.position);
    this.lastOnTrackDistance = this.previousPlayerNearest.distance;
    this.playerLapDistance = this.previousPlayerNearest.distance;
    this.offTrackSinceCheckpoint = false;
    this.lapInvalid = false;
  }

  reset(): void {
    this.raceClock.reset();
    this.elapsedTime = 0;
    this.currentLapTime = 0;
    this.lastLapTime = null;
    this.bestLapTime = null;
    this.lap = 1;
    this.nextCheckpoint = 0;
    this.lastCheckpointSample = 0;
    this.complete = false;
    this.lapInvalid = false;
    this.offTrackSinceCheckpoint = false;
    this.lastOnTrackDistance = 0;
    this.playerLapDistance = 0;

    const playerPose = this.track.getPoseAtDistance(0, CONFIG.race.playerGridOffset);
    this.player.reset(playerPose);
    this.player.lap = 1;
    this.player.finished = false;
    this.player.finishTime = null;
    this.player.lastLapTime = null;
    this.player.bestLapTime = null;

    for (const ai of this.aiCars) {
      ai.reset();
    }
    this.previousPlayerPosition.copy(this.player.position);
    this.previousPlayerNearest = this.track.nearest(this.player.position);
    this.lastOnTrackDistance = this.previousPlayerNearest.distance;
    this.playerLapDistance = this.previousPlayerNearest.distance;
  }

  isComplete(): boolean {
    return this.complete;
  }

  getStandings(): Standing[] {
    const entries: StandingEntry[] = [
      {
        participant: this.player,
        progress: (this.lap - 1) * this.track.length + this.playerLapDistance,
        isPlayer: true,
      },
      ...this.aiCars.map((ai) => ({
        participant: ai,
        progress: (ai.lap - 1) * this.track.length + ai.distance,
        isPlayer: false,
      })),
    ];

    entries.sort((a, b) => {
      if (a.participant.finished && b.participant.finished) {
        return (a.participant.finishTime ?? Number.POSITIVE_INFINITY)
          - (b.participant.finishTime ?? Number.POSITIVE_INFINITY);
      }
      if (a.participant.finished !== b.participant.finished) {
        return a.participant.finished ? -1 : 1;
      }
      return b.progress - a.progress;
    });

    return entries.map((entry, index) => ({
      name: entry.participant.name,
      position: index + 1,
      lap: entry.participant.lap,
      finished: entry.participant.finished,
      finishTime: entry.participant.finishTime,
      bestLapTime: entry.participant.bestLapTime,
      isPlayer: entry.isPlayer,
      progress: entry.progress,
    }));
  }

  private detectPlayerGates(): void {
    if (this.player.finished) {
      return;
    }

    const currentNearest = this.track.nearest(this.player.position);
    const currentOnTrack = this.isOnTrack(currentNearest);
    if (!currentOnTrack) {
      this.offTrackSinceCheckpoint = true;
    } else if (this.offTrackSinceCheckpoint) {
      const forwardDistance = wrap(
        currentNearest.distance - this.lastOnTrackDistance,
        this.track.length,
      );
      const gainedDistance = forwardDistance <= this.track.length / 2 ? forwardDistance : 0;
      if (gainedDistance > CONFIG.track.reentryTolerance) {
        this.lapInvalid = true;
      }
      this.offTrackSinceCheckpoint = false;
    }

    if (currentOnTrack && !this.lapInvalid) {
      this.lastOnTrackDistance = currentNearest.distance;
      this.playerLapDistance = currentNearest.distance;
    }

    if (!this.lapInvalid
      && !this.offTrackSinceCheckpoint
      && currentOnTrack
      && this.isOnTrack(this.previousPlayerNearest)) {
      if (this.nextCheckpoint < this.track.checkpoints.length) {
        const gateIndex = this.track.checkpoints[this.nextCheckpoint];
        if (this.crossedGate(gateIndex, currentNearest)) {
          this.lastCheckpointSample = gateIndex;
          this.nextCheckpoint += 1;
        }
      } else if (this.crossedGate(0, currentNearest)) {
        this.completeLap();
      }
    }

    this.previousPlayerPosition.copy(this.player.position);
    this.previousPlayerNearest = currentNearest;
  }

  private isOnTrack(nearest: NearestTrackSample): boolean {
    return Math.abs(nearest.lateral) <= CONFIG.track.width / 2 + CONFIG.track.checkpointTolerance + 0.01;
  }

  private distanceToGate(gateIndex: number, nearest: NearestTrackSample): number {
    const gateDistance = this.track.samples[gateIndex].distance;
    const delta = wrap(nearest.distance - gateDistance, this.track.length);
    return Math.min(delta, this.track.length - delta);
  }

  private crossedGate(gateIndex: number, currentNearest: NearestTrackSample): boolean {
    const previousNearest = this.previousPlayerNearest;
    if (!this.isOnTrack(previousNearest) || !this.isOnTrack(currentNearest)) {
      return false;
    }
    if (this.distanceToGate(gateIndex, previousNearest) > CONFIG.track.checkpointDistanceTolerance
      || this.distanceToGate(gateIndex, currentNearest) > CONFIG.track.checkpointDistanceTolerance) {
      return false;
    }

    const forwardProgress = wrap(
      currentNearest.distance - previousNearest.distance,
      this.track.length,
    );
    if (forwardProgress > this.track.length / 2) {
      return false;
    }

    const gate = this.track.samples[gateIndex];
    const previous = this.previousPlayerPosition;
    const current = this.player.position;
    const previousSignedDistance = (previous.x - gate.position.x) * gate.tangent.x
      + (previous.z - gate.position.z) * gate.tangent.z;
    const currentSignedDistance = (current.x - gate.position.x) * gate.tangent.x
      + (current.z - gate.position.z) * gate.tangent.z;

    return previousSignedDistance < 0 && currentSignedDistance >= 0;
  }

  private completeLap(): void {
    if (this.lapInvalid) {
      return;
    }
    const lapTime = this.currentLapTime;
    this.lastLapTime = lapTime;
    this.bestLapTime = this.bestLapTime === null ? lapTime : Math.min(this.bestLapTime, lapTime);
    this.player.lastLapTime = lapTime;
    this.player.bestLapTime = this.bestLapTime;

    if (this.lap >= CONFIG.race.laps) {
      this.player.finished = true;
      this.player.finishTime = this.elapsedTime;
      this.playerLapDistance = this.track.length;
      return;
    }

    this.lap += 1;
    this.player.lap = this.lap;
    this.currentLapTime = 0;
    this.nextCheckpoint = 0;
    this.lastCheckpointSample = 0;
    this.playerLapDistance = 0;
    this.lastOnTrackDistance = 0;
    this.offTrackSinceCheckpoint = false;
  }
}
