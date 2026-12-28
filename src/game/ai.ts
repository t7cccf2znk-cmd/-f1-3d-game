import * as THREE from 'three';
import { clamp } from '../engine/math';
import { createCarVisual, updateCarVisual, type CarVisual } from './car';
import { CONFIG } from './config';
import type { Track, TrackPose } from './track';

export interface VehicleReference {
  readonly position: THREE.Vector3;
  readonly speed: number;
}

export interface AICarOptions {
  performance?: number;
  totalLaps?: number;
  team?: string;
}

export class AICar {
  readonly name: string;
  readonly visual: CarVisual;
  readonly team: string;
  performance: number;
  readonly offsetLateral: number;
  distance = 0;
  speed = 0;
  lap = 1;
  finished = false;
  finishTime: number | null = null;
  lastLapTime: number | null = null;
  bestLapTime: number | null = null;
  private readonly track: Track;
  private lapStartedAt = 0;
  private totalLaps: number;

  constructor(scene: THREE.Scene, track: Track, index: number, options: AICarOptions = {}) {
    this.track = track;
    this.name = `IA ${index + 1}`;
    this.team = options.team ?? ['Écurie Bleue', 'Écurie Jaune', 'Écurie Blanche'][index];
    this.performance = options.performance ?? CONFIG.ai.performance[index];
    this.totalLaps = options.totalLaps ?? CONFIG.race.laps;
    this.offsetLateral = CONFIG.race.aiGridOffsets[index];
    this.visual = createCarVisual([0x1976d2, 0xf9a825, 0xeceff1][index]);
    scene.add(this.visual.group);
    this.reset();
  }

  get trackDistance(): number {
    return this.distance;
  }

  get position(): THREE.Vector3 {
    return this.visual.group.position;
  }

  setTotalLaps(totalLaps: number): void {
    this.totalLaps = totalLaps;
  }

  setPerformance(performance: number): void {
    this.performance = performance;
  }

  reset(): void {
    this.distance = 0;
    this.speed = 0;
    this.lap = 1;
    this.finished = false;
    this.finishTime = null;
    this.lastLapTime = null;
    this.bestLapTime = null;
    this.lapStartedAt = 0;
    this.applyPose(this.track.getPoseAtDistance(0, this.offsetLateral));
  }

  update(deltaTime: number, raceTime: number, vehicles: readonly VehicleReference[]): void {
    if (this.finished) {
      return;
    }

    let targetSpeed = this.computeTargetSpeed();
    const currentPose = this.track.getPoseAtDistance(this.distance, this.offsetLateral);

    for (const other of vehicles) {
      if (other === this) {
        continue;
      }
      const dx = other.position.x - this.visual.group.position.x;
      const dz = other.position.z - this.visual.group.position.z;
      const forwardDistance = dx * currentPose.tangent.x + dz * currentPose.tangent.z;
      const lateralDistance = Math.abs(dx * currentPose.normal.x + dz * currentPose.normal.z);
      if (
        forwardDistance > 0
        && forwardDistance < CONFIG.ai.obstacleDistance
        && lateralDistance < CONFIG.ai.obstacleLateralDistance
      ) {
        targetSpeed = Math.min(targetSpeed, other.speed * 0.9);
      }
    }

    const maximumSpeed = CONFIG.car.maxSpeed * this.performance;
    if (this.speed < targetSpeed) {
      const acceleration = CONFIG.ai.acceleration
        * this.performance
        * Math.max(0.15, 1 - this.speed / maximumSpeed);
      this.speed = Math.min(targetSpeed, this.speed + acceleration * deltaTime);
    } else {
      this.speed = Math.max(targetSpeed, this.speed - CONFIG.ai.brakeDeceleration * deltaTime);
    }
    this.speed = clamp(this.speed, 0, maximumSpeed);
    this.distance += this.speed * deltaTime;

    if (this.distance >= this.track.length) {
      this.distance %= this.track.length;
      const lapTime = raceTime - this.lapStartedAt;
      this.lastLapTime = lapTime;
      this.bestLapTime = this.bestLapTime === null ? lapTime : Math.min(this.bestLapTime, lapTime);

      if (this.lap >= this.totalLaps) {
        this.finished = true;
        this.finishTime = raceTime;
        this.speed = 0;
      } else {
        this.lap += 1;
        this.lapStartedAt = raceTime;
      }
    }

    this.applyPose(this.track.getPoseAtDistance(this.distance, this.offsetLateral), deltaTime);
  }

  private computeTargetSpeed(): number {
    const count = this.track.samples.length;
    const spacing = this.track.length / count;
    const currentIndex = Math.floor(this.distance / spacing) % count;
    const lookAhead = clamp(this.speed * 2.8, 25, 140);
    const stepSamples = 4;
    const maximumSpeed = CONFIG.car.maxSpeed * this.performance;
    let targetSpeed = maximumSpeed;

    // On anticipe les virages : la vitesse permise remonte avec la distance de freinage disponible.
    for (let step = 0; step * stepSamples * spacing <= lookAhead; step += 1) {
      const distanceAhead = step * stepSamples * spacing;
      const sampleIndex = (currentIndex + step * stepSamples) % count;
      const sample = this.track.samples[sampleIndex];
      const curvature = Math.max(Math.abs(sample.curvature), 0.0005);
      const cornerSpeed = Math.sqrt(CONFIG.ai.lateralAcceleration / curvature) * this.performance;
      const allowedSpeed = Math.sqrt(
        cornerSpeed * cornerSpeed + 2 * CONFIG.ai.brakeDeceleration * distanceAhead,
      );
      targetSpeed = Math.min(targetSpeed, allowedSpeed);
    }

    return Math.max(CONFIG.ai.minSpeed, targetSpeed);
  }

  private applyPose(pose: TrackPose, deltaTime = 0): void {
    this.visual.group.position.copy(pose.position);
    this.visual.group.rotation.y = Math.atan2(pose.tangent.x, pose.tangent.z);
    const steerAngle = clamp(pose.curvature * CONFIG.car.wheelbase, -0.35, 0.35);
    updateCarVisual(this.visual, this.speed, steerAngle, deltaTime);
  }
}
