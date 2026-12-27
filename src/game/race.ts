import * as THREE from 'three';
import type { Input } from '../engine/input';
import type { AICar, VehicleReference } from './ai';
import type { PlayerCar } from './car';
import { CONFIG } from './config';
import { DEFAULT_RACE_SETTINGS, type RaceMode, type RaceSettings } from './settings';
import type { Track } from './track';

export type RacePhase = 'countdown' | 'racing';

export interface RaceManagerOptions {
  settings?: RaceSettings;
  countdown?: boolean;
}

export interface Standing {
  name: string;
  team: string;
  position: number;
  lap: number;
  finished: boolean;
  finishTime: number | null;
  bestLapTime: number | null;
  gapToWinner: number | null;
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
  readonly settings: RaceSettings;
  readonly totalLaps: number;
  readonly mode: RaceMode;
  elapsedTime = 0;
  currentLapTime = 0;
  lastLapTime: number | null = null;
  bestLapTime: number | null = null;
  lap = 1;
  private nextCheckpoint = 0;
  private lastCheckpointSample = 0;
  private readonly previousPlayerPosition: THREE.Vector3;
  private readonly countdownEnabled: boolean;
  private countdownRemaining: number = CONFIG.race.countdownDuration;
  private currentPhase: RacePhase = 'countdown';
  private complete = false;

  constructor(
    track: Track,
    player: PlayerCar,
    aiCars: readonly AICar[],
    options: RaceManagerOptions = {},
  ) {
    this.track = track;
    this.player = player;
    this.aiCars = aiCars;
    this.settings = options.settings ?? {
      ...DEFAULT_RACE_SETTINGS,
      laps: CONFIG.race.laps,
      assistance: 'off',
    };
    this.totalLaps = this.settings.laps;
    this.mode = this.settings.mode;
    this.countdownEnabled = options.countdown ?? false;
    this.previousPlayerPosition = this.player.position.clone();
    for (const ai of this.aiCars) {
      ai.setTotalLaps(this.totalLaps);
    }
    this.reset();
  }

  update(deltaTime: number, input: Input): void {
    if (this.complete) {
      return;
    }

    if (this.currentPhase === 'countdown') {
      this.countdownRemaining = Math.max(0, this.countdownRemaining - deltaTime);
      if (this.countdownRemaining === 0) {
        this.currentPhase = 'racing';
        this.elapsedTime = 0;
        this.currentLapTime = 0;
      }
      return;
    }

    this.elapsedTime += deltaTime;
    if (!this.player.finished) {
      this.currentLapTime += deltaTime;
    }

    this.player.update(deltaTime, input, this.track);
    const vehicles: readonly VehicleReference[] = [this.player, ...this.aiCars];
    for (const ai of this.aiCars) {
      ai.update(deltaTime, this.elapsedTime, vehicles);
    }

    this.player.lap = this.lap;
    this.detectPlayerGates();

    if (
      this.player.finished
      && (this.mode === 'timeTrial' || this.aiCars.every((ai) => ai.finished))
    ) {
      this.complete = true;
    }
  }

  resetPlayerToLastCheckpoint(): void {
    if (this.player.finished || this.currentPhase === 'countdown') {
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
    this.currentPhase = this.countdownEnabled ? 'countdown' : 'racing';
    this.countdownRemaining = CONFIG.race.countdownDuration;

    const gridOffset = this.aiCars.length === 0 ? 0 : CONFIG.race.playerGridOffset;
    const playerPose = this.track.getPoseAtDistance(0, gridOffset);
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
  }

  isComplete(): boolean {
    return this.complete;
  }

  get phase(): RacePhase {
    return this.currentPhase;
  }

  get startLights(): number {
    if (this.currentPhase !== 'countdown') {
      return 0;
    }
    const elapsed = CONFIG.race.countdownDuration - this.countdownRemaining;
    return Math.min(
      CONFIG.race.startLights,
      Math.max(0, Math.floor(elapsed)),
    );
  }

  get countdown(): number {
    return this.countdownRemaining;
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
      if (a.participant.finished && b.participant.finished) {
        return (a.participant.finishTime ?? Number.POSITIVE_INFINITY)
          - (b.participant.finishTime ?? Number.POSITIVE_INFINITY);
      }
      if (a.participant.finished !== b.participant.finished) {
        return a.participant.finished ? -1 : 1;
      }
      return b.progress - a.progress;
    });

    const winnerTime = entries.find((entry) => entry.participant.finished)?.participant.finishTime ?? null;

    return entries.map((entry, index) => ({
      name: entry.participant.name,
      team: entry.participant.team,
      position: index + 1,
      lap: entry.participant.lap,
      finished: entry.participant.finished,
      finishTime: entry.participant.finishTime,
      bestLapTime: entry.participant.bestLapTime,
      gapToWinner: entry.participant.finished
        && winnerTime !== null
        && entry.participant.finishTime !== null
        ? Math.max(0, entry.participant.finishTime - winnerTime)
        : null,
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

    if (this.lap >= this.totalLaps) {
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
