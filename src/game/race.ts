import * as THREE from 'three';
import type { Input } from '../engine/input';
import type { AICar, VehicleReference } from './ai';
import { AIOvertakeCoordinator } from './aiTraffic';
import type { PlayerCar } from './car';
import { CONFIG } from './config';
import type { Track } from './track';

export interface Standing {
  name: string;
  position: number;
  lap: number;
  finished: boolean;
  dnf: boolean;
  finishTime: number | null;
  gapToWinner: number | null;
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
  private nextCheckpoint = 0;
  private lastCheckpointSample = 0;
  private readonly previousPlayerPosition: THREE.Vector3;
  private readonly aiTraffic = new AIOvertakeCoordinator();
  private complete = false;

  constructor(track: Track, player: PlayerCar, aiCars: readonly AICar[]) {
    this.track = track;
    this.player = player;
    this.aiCars = aiCars;
    this.previousPlayerPosition = this.player.position.clone();
    this.reset();
  }

  update(deltaTime: number, input: Input): void {
    if (this.complete) {
      return;
    }

    this.elapsedTime += deltaTime;
    if (!this.player.finished) {
      this.currentLapTime += deltaTime;
    }

    this.player.update(deltaTime, input, this.track);
    const vehicles: readonly VehicleReference[] = [this.player, ...this.aiCars];
    for (const ai of this.aiCars) {
      ai.update(deltaTime, this.elapsedTime, vehicles, this.aiTraffic);
    }

    this.player.lap = this.lap;
    this.detectPlayerGates();

    if (this.player.finished && this.aiCars.every((ai) => ai.finished)) {
      this.complete = true;
    }
  }

  resetPlayerToLastCheckpoint(): void {
    if (this.player.finished) {
      return;
    }
    const sample = this.track.samples[this.lastCheckpointSample];
    const pose = this.track.getPoseAtDistance(sample.distance);
    this.player.reset(pose);
    this.previousPlayerPosition.copy(this.player.position);
  }

  reset(): void {
    this.elapsedTime = 0;
    this.currentLapTime = 0;
    this.lastLapTime = null;
    this.bestLapTime = null;
    this.lap = 1;
    this.nextCheckpoint = 0;
    this.lastCheckpointSample = 0;
    this.complete = false;
    this.aiTraffic.reset();

    const playerPose = this.track.getPoseAtDistance(0, CONFIG.race.playerGridOffset);
    this.player.reset(playerPose);
    this.player.lap = 1;
    this.player.finished = false;
    this.player.dnf = false;
    this.player.finishTime = null;
    this.player.lastLapTime = null;
    this.player.bestLapTime = null;

    for (const ai of this.aiCars) {
      ai.reset();
    }
    this.previousPlayerPosition.copy(this.player.position);
  }

  isComplete(): boolean {
    return this.complete;
  }

  getStandings(): Standing[] {
    const entries: StandingEntry[] = [
      {
        participant: this.player,
        progress: (this.lap - 1) * this.track.length + this.player.trackDistance,
        isPlayer: true,
      },
      ...this.aiCars.map((ai) => ({
        participant: ai,
        progress: (ai.lap - 1) * this.track.length + ai.distance,
        isPlayer: false,
      })),
    ];

    entries.sort((a, b) => {
      if (a.participant.dnf !== b.participant.dnf) {
        return a.participant.dnf ? 1 : -1;
      }
      if (a.participant.dnf && b.participant.dnf) {
        return b.progress - a.progress;
      }
      if (a.participant.finished && b.participant.finished) {
        return (a.participant.finishTime ?? Number.POSITIVE_INFINITY)
          - (b.participant.finishTime ?? Number.POSITIVE_INFINITY);
      }
      if (a.participant.finished !== b.participant.finished) {
        return a.participant.finished ? -1 : 1;
      }
      return b.progress - a.progress;
    });

    const winnerTime = entries.find(
      (entry) => entry.participant.finished && !entry.participant.dnf,
    )?.participant.finishTime ?? null;

    return entries.map((entry, index) => ({
      name: entry.participant.name,
      position: index + 1,
      lap: entry.participant.lap,
      finished: entry.participant.finished,
      dnf: entry.participant.dnf,
      finishTime: entry.participant.finishTime,
      gapToWinner: entry.participant.finished
        && !entry.participant.dnf
        && winnerTime !== null
        && entry.participant.finishTime !== null
        ? Math.max(0, entry.participant.finishTime - winnerTime)
        : null,
      bestLapTime: entry.participant.bestLapTime,
      isPlayer: entry.isPlayer,
      progress: entry.progress,
    }));
  }

  private detectPlayerGates(): void {
    if (this.player.finished) {
      return;
    }

    if (this.nextCheckpoint < this.track.checkpoints.length) {
      const gateIndex = this.track.checkpoints[this.nextCheckpoint];
      if (this.crossedGate(gateIndex)) {
        this.lastCheckpointSample = gateIndex;
        this.nextCheckpoint += 1;
      }
    } else if (this.crossedGate(0)) {
      this.completeLap();
    }

    this.previousPlayerPosition.copy(this.player.position);
  }

  private crossedGate(gateIndex: number): boolean {
    const gate = this.track.samples[gateIndex];
    const previous = this.previousPlayerPosition;
    const current = this.player.position;
    const previousSignedDistance = (previous.x - gate.position.x) * gate.tangent.x
      + (previous.z - gate.position.z) * gate.tangent.z;
    const currentSignedDistance = (current.x - gate.position.x) * gate.tangent.x
      + (current.z - gate.position.z) * gate.tangent.z;
    const lateralDistance = Math.abs(
      (current.x - gate.position.x) * gate.normal.x
      + (current.z - gate.position.z) * gate.normal.z,
    );

    return previousSignedDistance < 0
      && currentSignedDistance >= 0
      && lateralDistance <= CONFIG.track.width * 0.75;
  }

  private completeLap(): void {
    const lapTime = this.currentLapTime;
    this.lastLapTime = lapTime;
    this.bestLapTime = this.bestLapTime === null ? lapTime : Math.min(this.bestLapTime, lapTime);
    this.player.lastLapTime = lapTime;
    this.player.bestLapTime = this.bestLapTime;

    if (this.lap >= CONFIG.race.laps) {
      this.player.finished = true;
      this.player.finishTime = this.elapsedTime;
      return;
    }

    this.lap += 1;
    this.player.lap = this.lap;
    this.currentLapTime = 0;
    this.nextCheckpoint = 0;
    this.lastCheckpointSample = 0;
  }
}
