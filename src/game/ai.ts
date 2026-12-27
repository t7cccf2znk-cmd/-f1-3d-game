import * as THREE from 'three';
import { clamp, damp } from '../engine/math';
import { createCarVisual, updateCarVisual, type CarVisual } from './car';
import { CONFIG } from './config';
import type { Track, TrackPose } from './track';

export interface VehicleReference {
  readonly position: THREE.Vector3;
  readonly speed: number;
}

interface BlockingVehicle {
  reference: VehicleReference;
  forwardDistance: number;
  lateralOffset: number;
}

export class AICar {
  readonly name: string;
  readonly visual: CarVisual;
  readonly performance: number;
  readonly offsetLateral: number;
  distance = 0;
  speed = 0;
  lap = 1;
  finished = false;
  dnf = false;
  finishTime: number | null = null;
  lastLapTime: number | null = null;
  bestLapTime: number | null = null;
  private readonly track: Track;
  private lapStartedAt = 0;
  private lateralOffset: number;
  private overtakeTarget: number | null = null;
  private overtakeVehicle: VehicleReference | null = null;
  private overtakeEndDistance = 0;
  private overtakeElapsed = 0;
  private blockedTime = 0;

  constructor(scene: THREE.Scene, track: Track, index: number) {
    this.track = track;
    this.name = `IA ${index + 1}`;
    this.performance = CONFIG.ai.performance[index];
    this.offsetLateral = CONFIG.race.aiGridOffsets[index];
    this.lateralOffset = this.offsetLateral;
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

  reset(): void {
    this.distance = 0;
    this.speed = 0;
    this.lap = 1;
    this.finished = false;
    this.dnf = false;
    this.finishTime = null;
    this.lastLapTime = null;
    this.bestLapTime = null;
    this.lapStartedAt = 0;
    this.lateralOffset = this.offsetLateral;
    this.overtakeTarget = null;
    this.overtakeVehicle = null;
    this.overtakeEndDistance = 0;
    this.overtakeElapsed = 0;
    this.blockedTime = 0;
    this.applyPose(this.track.getPoseAtDistance(0, this.lateralOffset));
  }

  update(deltaTime: number, raceTime: number, vehicles: readonly VehicleReference[]): void {
    if (this.finished) {
      return;
    }

    const currentPose = this.track.getPoseAtDistance(this.distance, this.lateralOffset);
    const blocking = this.findBlockingVehicles(currentPose, vehicles);
    const stoppedBlocking = blocking.filter((obstacle) => obstacle.reference.speed <= CONFIG.ai.stoppedSpeedThreshold);

    if (this.overtakeTarget === null && stoppedBlocking.length > 0) {
      this.startOvertake(stoppedBlocking, currentPose, vehicles);
    }

    const overtaking = this.overtakeTarget !== null;
    const targetLateral = this.overtakeTarget ?? this.offsetLateral;
    this.lateralOffset = clamp(
      damp(this.lateralOffset, targetLateral, CONFIG.ai.lateralResponse, deltaTime),
      -CONFIG.ai.maxLateralOffset,
      CONFIG.ai.maxLateralOffset,
    );

    let targetSpeed = this.computeTargetSpeed();
    for (const obstacle of blocking) {
      const clearance = Math.abs(this.lateralOffset - obstacle.lateralOffset);
      if (overtaking && clearance >= CONFIG.ai.overtakeMinSeparation) {
        continue;
      }
      targetSpeed = Math.min(targetSpeed, obstacle.reference.speed * 0.9);
    }

    if (overtaking) {
      targetSpeed = Math.min(targetSpeed, CONFIG.ai.overtakeSpeed);
      const passed = this.overtakeVehicle !== null
        && this.isBehind(this.overtakeVehicle, currentPose);
      const clearAhead = !blocking.some((obstacle) => (
        obstacle.forwardDistance > 0
        && obstacle.forwardDistance < CONFIG.ai.obstacleDistance
        && Math.abs(this.lateralOffset - obstacle.lateralOffset) < CONFIG.ai.overtakeMinSeparation
      ));
      if ((passed && clearAhead) || (this.distance >= this.overtakeEndDistance && clearAhead)) {
        this.overtakeTarget = null;
        this.overtakeVehicle = null;
        this.overtakeElapsed = 0;
      }
    }

    if (this.overtakeTarget !== null) {
      this.overtakeElapsed += deltaTime;
      if (this.overtakeElapsed >= CONFIG.ai.overtakeTimeout) {
        this.markDnf(raceTime);
        return;
      }
    } else if (stoppedBlocking.length > 0 && this.speed < 0.5) {
      this.blockedTime += deltaTime;
      if (this.blockedTime >= CONFIG.ai.blockedTimeout) {
        this.markDnf(raceTime);
        return;
      }
    } else {
      this.blockedTime = 0;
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

      if (this.lap >= CONFIG.race.laps) {
        this.finished = true;
        this.finishTime = raceTime;
        this.speed = 0;
      } else {
        this.lap += 1;
        this.lapStartedAt = raceTime;
      }
    }

    this.applyPose(this.track.getPoseAtDistance(this.distance, this.lateralOffset), deltaTime);
  }

  private findBlockingVehicles(pose: TrackPose, vehicles: readonly VehicleReference[]): BlockingVehicle[] {
    const blocking: BlockingVehicle[] = [];
    for (const other of vehicles) {
      if (other === this) {
        continue;
      }
      const dx = other.position.x - pose.position.x;
      const dz = other.position.z - pose.position.z;
      const forwardDistance = dx * pose.tangent.x + dz * pose.tangent.z;
      const relativeLateral = dx * pose.normal.x + dz * pose.normal.z;
      if (
        forwardDistance > 0
        && forwardDistance < CONFIG.ai.obstacleDistance
        && Math.abs(relativeLateral) < CONFIG.ai.obstacleLateralDistance
      ) {
        blocking.push({
          reference: other,
          forwardDistance,
          lateralOffset: this.lateralOffset + relativeLateral,
        });
      }
    }
    return blocking;
  }

  private startOvertake(
    blocking: BlockingVehicle[],
    pose: TrackPose,
    vehicles: readonly VehicleReference[],
  ): void {
    const candidates = [-CONFIG.ai.maxLateralOffset, 0, CONFIG.ai.maxLateralOffset]
      .sort((a, b) => Math.abs(a - this.lateralOffset) - Math.abs(b - this.lateralOffset));

    for (const candidate of candidates) {
      const clearOfBlocking = blocking.every((obstacle) => (
        Math.abs(candidate - obstacle.lateralOffset) >= CONFIG.ai.overtakeMinSeparation
      ));
      if (clearOfBlocking && this.isPathClear(candidate, pose, vehicles)) {
        this.overtakeTarget = candidate;
        this.overtakeVehicle = blocking[0].reference;
        this.overtakeEndDistance = this.distance + CONFIG.ai.overtakeDistance;
        this.overtakeElapsed = 0;
        return;
      }
    }
  }

  private isPathClear(candidate: number, pose: TrackPose, vehicles: readonly VehicleReference[]): boolean {
    for (const other of vehicles) {
      if (other === this) {
        continue;
      }
      const dx = other.position.x - pose.position.x;
      const dz = other.position.z - pose.position.z;
      const forwardDistance = dx * pose.tangent.x + dz * pose.tangent.z;
      if (forwardDistance < -CONFIG.ai.overtakeMinSeparation || forwardDistance > CONFIG.ai.overtakeCheckDistance) {
        continue;
      }
      const relativeLateral = dx * pose.normal.x + dz * pose.normal.z;
      const otherLateral = this.lateralOffset + relativeLateral;
      if (Math.abs(candidate - otherLateral) < CONFIG.ai.overtakeMinSeparation) {
        return false;
      }
    }
    return true;
  }

  private isBehind(vehicle: VehicleReference, pose: TrackPose): boolean {
    const dx = vehicle.position.x - pose.position.x;
    const dz = vehicle.position.z - pose.position.z;
    return dx * pose.tangent.x + dz * pose.tangent.z < 0;
  }

  private markDnf(raceTime: number): void {
    this.dnf = true;
    this.finished = true;
    this.finishTime = raceTime;
    this.speed = 0;
    this.overtakeTarget = null;
    this.overtakeVehicle = null;
    this.applyPose(this.track.getPoseAtDistance(this.distance, this.lateralOffset));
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
