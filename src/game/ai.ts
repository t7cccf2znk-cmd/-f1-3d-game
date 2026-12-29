import * as THREE from 'three';
import { clamp, damp, lerp } from '../engine/math';
import { createCarVisual, updateCarVisual, type CarVisual } from './car';
import { CONFIG } from './config';
import { AIOvertakeCoordinator } from './aiTraffic';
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

interface RelativeVehicle {
  reference: VehicleReference;
  forwardDistance: number;
  lateralOffset: number;
}

export class AICar {
  private static readonly defaultTrailers = new WeakMap<Track, AIOvertakeCoordinator>();

  readonly name: string;
  readonly visual: CarVisual;
  readonly team: string;
  performance: number;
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
  private totalLaps: number;
  private lateralOffset: number;
  private overtakeTarget: number | null = null;
  private overtakeVehicle: VehicleReference | null = null;
  private overtakeEndProgress = 0;
  private overtakeElapsed = 0;
  private blockedTime = 0;
  private noProgressTime = 0;
  private lastProgress = 0;
  private activeTraffic: AIOvertakeCoordinator | null = null;

  constructor(scene: THREE.Scene, track: Track, index: number, options: AICarOptions = {}) {
    this.track = track;
    this.name = `IA ${index + 1}`;
    this.team = options.team ?? ['Écurie Bleue', 'Écurie Jaune', 'Écurie Blanche'][index];
    this.performance = options.performance ?? CONFIG.ai.performance[index];
    this.totalLaps = options.totalLaps ?? CONFIG.race.laps;
    this.offsetLateral = CONFIG.race.aiGridOffsets[index];
    this.lateralOffset = this.offsetLateral;
    this.visual = createCarVisual([0x1976d2, 0xf9a825, 0xeceff1][index]);
    scene.add(this.visual.group);
    this.reset();
  }

  private static trafficFor(track: Track): AIOvertakeCoordinator {
    let traffic = AICar.defaultTrailers.get(track);
    if (!traffic) {
      traffic = new AIOvertakeCoordinator();
      AICar.defaultTrailers.set(track, traffic);
    }
    return traffic;
  }

  get trackDistance(): number {
    return this.distance;
  }

  get raceProgress(): number {
    return (this.lap - 1) * this.track.length + this.distance;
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
    this.activeTraffic?.release(this.name);
    AICar.defaultTrailers.get(this.track)?.reset();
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
    this.overtakeEndProgress = 0;
    this.overtakeElapsed = 0;
    this.blockedTime = 0;
    this.noProgressTime = 0;
    this.lastProgress = 0;
    this.applyPose(this.track.getPoseAtDistance(0, this.lateralOffset));
  }

  update(
    deltaTime: number,
    raceTime: number,
    vehicles: readonly VehicleReference[],
    providedTraffic?: AIOvertakeCoordinator,
  ): void {
    const traffic = providedTraffic ?? AICar.trafficFor(this.track);
    this.activeTraffic = traffic;
    traffic.beginFrame(raceTime);
    if (this.finished) {
      traffic.release(this.name);
      return;
    }

    let currentPose = this.track.getPoseAtDistance(this.distance, this.lateralOffset);
    let relatives = this.getRelativeVehicles(currentPose, vehicles);
    let blocking = this.findBlockingVehicles(relatives);
    const stoppedBlocking = blocking.filter((obstacle) => obstacle.reference.speed <= CONFIG.ai.stoppedSpeedThreshold);
    const progress = this.raceProgress;
    let maneuverChanged = false;

    if (this.overtakeTarget !== null) {
      this.overtakeElapsed += deltaTime;
      const target = this.overtakeTarget;
      const targetClear = this.isLaneClear(target, relatives, traffic, progress, true);
      const pathClear = this.isManeuverPathClear(this.lateralOffset, target, relatives, traffic, progress);
      const reservationClear = this.canReserveManeuver(target, traffic, progress);
      const passed = this.overtakeVehicle !== null && this.isBehind(this.overtakeVehicle, currentPose);
      const normalClear = this.isLaneClear(this.offsetLateral, relatives, traffic, progress, true);
      const completed = (passed || progress >= this.overtakeEndProgress) && normalClear && targetClear;
      const stuck = this.overtakeElapsed >= CONFIG.ai.overtakeTimeout
        && this.noProgressTime >= CONFIG.ai.overtakeTimeout;

      if (!targetClear || !pathClear || !reservationClear || stuck) {
        this.clearOvertake(traffic);
        maneuverChanged = true;
      } else if (completed) {
        this.clearOvertake(traffic);
        maneuverChanged = true;
      } else {
        this.reserveManeuver(target, traffic, progress);
      }
    }

    if (!maneuverChanged && this.overtakeTarget === null && stoppedBlocking.length > 0) {
      this.startOvertake(stoppedBlocking, relatives, traffic, progress);
    }

    const returnClear = this.overtakeTarget === null
      && this.isLaneClear(this.offsetLateral, relatives, traffic, progress, true);
    const targetLateral = this.overtakeTarget ?? (returnClear ? this.offsetLateral : this.lateralOffset);
    const desiredOffset = clamp(
      damp(this.lateralOffset, targetLateral, CONFIG.ai.lateralResponse, deltaTime),
      -CONFIG.ai.maxLateralOffset,
      CONFIG.ai.maxLateralOffset,
    );

    if (this.overtakeTarget !== null) {
      const target = this.overtakeTarget;
      const targetClear = this.isLaneClear(target, relatives, traffic, progress, true);
      const pathClear = Math.abs(desiredOffset - this.lateralOffset) < 0.0001
        || this.isManeuverPathClear(this.lateralOffset, desiredOffset, relatives, traffic, progress);
      if (!targetClear || !pathClear || !this.reserveManeuver(target, traffic, progress)) {
        this.clearOvertake(traffic);
      } else {
        this.lateralOffset = desiredOffset;
      }
    } else if (returnClear && Math.abs(desiredOffset - this.lateralOffset) >= 0.0001) {
      if (this.isManeuverPathClear(this.lateralOffset, desiredOffset, relatives, traffic, progress)) {
        this.lateralOffset = desiredOffset;
      }
    }

    currentPose = this.track.getPoseAtDistance(this.distance, this.lateralOffset);
    relatives = this.getRelativeVehicles(currentPose, vehicles);
    blocking = this.findBlockingVehicles(relatives);
    const progressBeforeMovement = this.raceProgress;
    let targetSpeed = this.computeTargetSpeed();
    targetSpeed = this.limitTargetSpeed(targetSpeed, relatives, traffic, progressBeforeMovement);
    if (this.overtakeTarget !== null) {
      targetSpeed = Math.min(targetSpeed, CONFIG.ai.overtakeSpeed);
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
      const wrappedDistance = this.distance % this.track.length;
      const crossingPose = this.track.getPoseAtDistance(wrappedDistance, this.lateralOffset);
      if (!this.isCrossingPoseClear(crossingPose, vehicles)) {
        const holdDistance = this.findSafeHoldDistance(vehicles);
        if (holdDistance === null) {
          this.markDnf(raceTime, traffic);
          return;
        }
        this.distance = holdDistance;
        this.speed = 0;
      } else {
        this.distance = wrappedDistance;
        const lapTime = raceTime - this.lapStartedAt;
        this.lastLapTime = lapTime;
        this.bestLapTime = this.bestLapTime === null ? lapTime : Math.min(this.bestLapTime, lapTime);

        if (this.lap >= this.totalLaps) {
          this.finished = true;
          this.finishTime = raceTime;
          this.speed = 0;
          this.clearOvertake(traffic);
        } else {
          this.lap += 1;
          this.lapStartedAt = raceTime;
        }
      }
    }

    const currentProgress = this.raceProgress;
    const madeProgress = currentProgress > this.lastProgress + CONFIG.ai.progressEpsilon;
    if (madeProgress) {
      this.lastProgress = currentProgress;
      this.noProgressTime = 0;
      this.blockedTime = 0;
    } else {
      this.noProgressTime += deltaTime;
    }

    const finalPose = this.track.getPoseAtDistance(this.distance, this.lateralOffset);
    const finalRelatives = this.getRelativeVehicles(finalPose, vehicles);
    const finalBlocking = this.findBlockingVehicles(finalRelatives);
    const reservationConflict = traffic.isRangeBusy(
      this.name,
      this.lateralOffset,
      this.lateralOffset,
      currentProgress,
      currentProgress + CONFIG.ai.obstacleDistance,
      CONFIG.ai.overtakeMinSeparation,
    );
    const blocked = finalBlocking.length > 0 || reservationConflict;
    if (!madeProgress && blocked && (this.speed < CONFIG.ai.stoppedSpeedThreshold || this.noProgressTime > CONFIG.ai.progressGraceTime)) {
      this.blockedTime += deltaTime;
    } else if (madeProgress || !blocked) {
      this.blockedTime = 0;
    }

    const maneuverTimedOut = this.overtakeTarget !== null
      && this.overtakeElapsed >= CONFIG.ai.overtakeTimeout;
    if (!this.finished
      && this.blockedTime >= CONFIG.ai.blockedTimeout
      && this.noProgressTime >= CONFIG.ai.blockedTimeout
      && (this.overtakeTarget === null || maneuverTimedOut)) {
      this.markDnf(raceTime, traffic);
      return;
    }

    this.applyPose(finalPose, deltaTime);
  }

  private getForwardDistance(pose: TrackPose, vehicle: VehicleReference): number {
    return this.getForwardDistanceFromSample(pose, this.track.nearest(vehicle.position).distance);
  }

  private getForwardDistanceFromSample(pose: TrackPose, sampleDistance: number): number {
    let forwardDistance = sampleDistance - pose.distance;
    const halfLength = this.track.length / 2;
    if (forwardDistance > halfLength) {
      forwardDistance -= this.track.length;
    } else if (forwardDistance < -halfLength) {
      forwardDistance += this.track.length;
    }
    return forwardDistance;
  }

  private getRelativeVehicles(pose: TrackPose, vehicles: readonly VehicleReference[]): RelativeVehicle[] {
    const relatives: RelativeVehicle[] = [];
    for (const other of vehicles) {
      if (other === this) {
        continue;
      }
      const nearest = this.track.nearest(other.position);
      relatives.push({
        reference: other,
        forwardDistance: this.getForwardDistanceFromSample(pose, nearest.distance),
        lateralOffset: nearest.lateral,
      });
    }
    return relatives;
  }

  private findSafeHoldDistance(vehicles: readonly VehicleReference[]): number | null {
    const initialSetback = CONFIG.ai.minLongitudinalSeparation + CONFIG.ai.finishHoldDistance;
    for (let setback = initialSetback; setback <= CONFIG.ai.overtakeCheckDistance; setback += CONFIG.ai.lateralCheckStep) {
      const candidate = this.track.length - setback;
      const pose = this.track.getPoseAtDistance(candidate, this.lateralOffset);
      if (this.isCrossingPoseClear(pose, vehicles)) {
        return candidate;
      }
    }
    return null;
  }

  private isCrossingPoseClear(pose: TrackPose, vehicles: readonly VehicleReference[]): boolean {
    const relatives = this.getRelativeVehicles(pose, vehicles);
    return relatives.every((other) => (
      this.hasOvertakeClearance(Math.abs(this.lateralOffset - other.lateralOffset))
      || Math.abs(other.forwardDistance) >= CONFIG.ai.minLongitudinalSeparation
    ));
  }

  private hasOvertakeClearance(separation: number): boolean {
    return separation + 0.0001 >= CONFIG.ai.overtakeMinSeparation;
  }

  private findBlockingVehicles(relatives: readonly RelativeVehicle[]): RelativeVehicle[] {
    return relatives.filter((other) => (
      other.forwardDistance > 0
      && other.forwardDistance < CONFIG.ai.obstacleDistance
      && Math.abs(other.lateralOffset - this.lateralOffset) + 0.0001 < CONFIG.ai.obstacleLateralDistance
    ));
  }

  private startOvertake(
    blocking: readonly RelativeVehicle[],
    relatives: readonly RelativeVehicle[],
    traffic: AIOvertakeCoordinator,
    progress: number,
  ): void {
    const candidates = [-CONFIG.ai.maxLateralOffset, 0, CONFIG.ai.maxLateralOffset]
      .sort((a, b) => Math.abs(a - this.lateralOffset) - Math.abs(b - this.lateralOffset));
    const orderedBlocking = [...blocking].sort((a, b) => a.forwardDistance - b.forwardDistance);
    const primaryBlocker = orderedBlocking[0];

    for (const candidate of candidates) {
      if (!this.hasOvertakeClearance(Math.abs(candidate - primaryBlocker.lateralOffset))) {
        continue;
      }
      if (blocking.some((obstacle) => !this.hasOvertakeClearance(Math.abs(candidate - obstacle.lateralOffset)))) {
        continue;
      }
      const crossesBlocker = (candidate - primaryBlocker.lateralOffset)
        * (this.lateralOffset - primaryBlocker.lateralOffset) < 0;
      if (crossesBlocker) {
        continue;
      }
      if (!this.isLaneClear(candidate, relatives, traffic, progress, true)
        || !this.isManeuverPathClear(this.lateralOffset, candidate, relatives, traffic, progress)
        || !this.canReserveManeuver(candidate, traffic, progress)) {
        continue;
      }

      this.overtakeTarget = candidate;
      this.overtakeVehicle = primaryBlocker.reference;
      this.overtakeEndProgress = progress + CONFIG.ai.overtakeDistance;
      this.overtakeElapsed = 0;
      if (!this.reserveManeuver(candidate, traffic, progress)) {
        this.clearOvertake(traffic);
        return;
      }
      return;
    }
  }

  private isLaneClear(
    offset: number,
    relatives: readonly RelativeVehicle[],
    traffic: AIOvertakeCoordinator,
    progress: number,
    strict: boolean,
  ): boolean {
    if (traffic.isRangeBusy(
      this.name,
      offset,
      offset,
      progress - CONFIG.ai.minLongitudinalSeparation,
      progress + CONFIG.ai.overtakeCheckDistance,
      CONFIG.ai.overtakeMinSeparation,
    )) {
      return false;
    }

    for (const other of relatives) {
      const separation = Math.abs(offset - other.lateralOffset);
      if (this.hasOvertakeClearance(separation)) {
        continue;
      }
      const forward = other.forwardDistance;
      if (strict) {
        if (forward >= -CONFIG.ai.minLongitudinalSeparation && forward <= CONFIG.ai.overtakeCheckDistance) {
          return false;
        }
        continue;
      }

      const currentSeparation = Math.abs(this.lateralOffset - other.lateralOffset);
      const movingAway = separation >= currentSeparation;
      if (!movingAway && (
        Math.abs(forward) < CONFIG.ai.minLongitudinalSeparation
        || (forward >= -CONFIG.ai.minLongitudinalSeparation && forward <= CONFIG.ai.overtakeCheckDistance)
      )) {
        return false;
      }
    }
    return true;
  }

  private isManeuverPathClear(
    currentOffset: number,
    targetOffset: number,
    relatives: readonly RelativeVehicle[],
    traffic: AIOvertakeCoordinator,
    progress: number,
  ): boolean {
    const steps = Math.max(1, Math.ceil(Math.abs(targetOffset - currentOffset) / CONFIG.ai.lateralCheckStep));
    for (let step = 1; step <= steps; step += 1) {
      const offset = lerp(currentOffset, targetOffset, step / steps);
      if (!this.isLaneClear(offset, relatives, traffic, progress, false)) {
        return false;
      }
    }
    return true;
  }

  private canReserveManeuver(
    target: number,
    traffic: AIOvertakeCoordinator,
    progress: number,
  ): boolean {
    return traffic.canReserve(
      this.name,
      this.lateralOffset,
      target,
      progress - CONFIG.ai.minLongitudinalSeparation,
      this.maneuverReservationEnd(progress),
      CONFIG.ai.overtakeMinSeparation,
    );
  }

  private reserveManeuver(
    target: number,
    traffic: AIOvertakeCoordinator,
    progress: number,
  ): boolean {
    return traffic.reserve(
      this.name,
      this.lateralOffset,
      target,
      progress - CONFIG.ai.minLongitudinalSeparation,
      this.maneuverReservationEnd(progress),
      CONFIG.ai.overtakeMinSeparation,
    );
  }

  private maneuverReservationEnd(progress: number): number {
    return Math.max(this.overtakeEndProgress, progress + CONFIG.ai.overtakeDistance)
      + CONFIG.ai.minLongitudinalSeparation;
  }

  private limitTargetSpeed(
    targetSpeed: number,
    relatives: readonly RelativeVehicle[],
    traffic: AIOvertakeCoordinator,
    progress: number,
  ): number {
    let limitedSpeed = targetSpeed;
    if (traffic.isRangeBusy(
      this.name,
      this.lateralOffset,
      this.lateralOffset,
      progress,
      progress + CONFIG.ai.obstacleDistance,
      CONFIG.ai.overtakeMinSeparation,
    )) {
      limitedSpeed = 0;
    }

    for (const other of relatives) {
      const separation = Math.abs(this.lateralOffset - other.lateralOffset);
      if (this.hasOvertakeClearance(separation)) {
        continue;
      }
      const forward = other.forwardDistance;
      if (forward > 0 && forward < CONFIG.ai.obstacleDistance) {
        const availableGap = Math.max(0, forward - CONFIG.ai.minLongitudinalSeparation);
        const safeSpeed = other.reference.speed
          + Math.sqrt(2 * CONFIG.ai.brakeDeceleration * availableGap);
        limitedSpeed = Math.min(limitedSpeed, Math.max(0, safeSpeed));
      }
    }
    return limitedSpeed;
  }

  private isBehind(vehicle: VehicleReference, pose: TrackPose): boolean {
    return this.getForwardDistance(pose, vehicle) < 0;
  }

  private clearOvertake(traffic: AIOvertakeCoordinator): void {
    traffic.release(this.name);
    this.overtakeTarget = null;
    this.overtakeVehicle = null;
    this.overtakeEndProgress = 0;
    this.overtakeElapsed = 0;
  }

  private markDnf(raceTime: number, traffic: AIOvertakeCoordinator): void {
    this.clearOvertake(traffic);
    this.dnf = true;
    this.finished = true;
    this.finishTime = raceTime;
    this.speed = 0;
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
