import * as THREE from 'three';
import type { Input } from '../engine/input';
import { clamp, damp, lerp } from '../engine/math';
import { CONFIG } from './config';
import type { AssistanceLevel } from './settings';
import type { Track, TrackPose } from './track';
import {
  createTireState,
  tireGripFactor,
  updateTireState,
  type TireCompound,
  type TireState,
} from './tires';

export interface CarVisual {
  group: THREE.Group;
  frontWheelPivots: THREE.Group[];
  wheelSpinners: THREE.Group[];
}

export function createCarVisual(color: THREE.ColorRepresentation): CarVisual {
  const group = new THREE.Group();
  const frontWheelPivots: THREE.Group[] = [];
  const wheelSpinners: THREE.Group[] = [];
  const bodyMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.28 });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: 0x171a1f, roughness: 0.65 });
  const wingMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.2 });

  const addBox = (
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
  ): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    group.add(mesh);
    return mesh;
  };

  addBox([1.25, 0.45, 3.4], [0, 0.55, 0], bodyMaterial);
  addBox([0.65, 0.25, 1.5], [0, 0.46, 1.85], bodyMaterial);
  addBox([0.45, 0.35, 1.5], [-0.85, 0.46, -0.35], bodyMaterial);
  addBox([0.45, 0.35, 1.5], [0.85, 0.46, -0.35], bodyMaterial);
  addBox([0.72, 0.22, 0.8], [0, 0.88, 0.2], darkMaterial);
  addBox([2.5, 0.08, 0.55], [0, 0.25, 2.55], wingMaterial);
  addBox([2.1, 0.1, 0.55], [0, 1.0, -1.75], wingMaterial);
  addBox([0.08, 0.65, 0.12], [-0.72, 0.68, -1.72], darkMaterial);
  addBox([0.08, 0.65, 0.12], [0.72, 0.68, -1.72], darkMaterial);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), darkMaterial);
  helmet.position.set(0, 1.08, 0.2);
  group.add(helmet);

  const tireGeometry = new THREE.CylinderGeometry(
    CONFIG.car.wheelRadius,
    CONFIG.car.wheelRadius,
    0.28,
    12,
  );
  const tireMaterial = new THREE.MeshStandardMaterial({ color: 0x111217, roughness: 0.9 });

  const addWheel = (x: number, z: number, front: boolean): void => {
    const spinner = new THREE.Group();
    const tire = new THREE.Mesh(tireGeometry, tireMaterial);
    tire.rotation.z = Math.PI / 2;
    spinner.add(tire);

    if (front) {
      const pivot = new THREE.Group();
      pivot.position.set(x, CONFIG.car.wheelRadius, z);
      spinner.position.set(0, 0, 0);
      pivot.add(spinner);
      group.add(pivot);
      frontWheelPivots.push(pivot);
    } else {
      spinner.position.set(x, CONFIG.car.wheelRadius, z);
      group.add(spinner);
    }
    wheelSpinners.push(spinner);
  };

  addWheel(-1.05, 1.25, true);
  addWheel(1.05, 1.25, true);
  addWheel(-1.05, -1.25, false);
  addWheel(1.05, -1.25, false);

  group.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  return { group, frontWheelPivots, wheelSpinners };
}

export function updateCarVisual(visual: CarVisual, speed: number, steerAngle: number, deltaTime: number): void {
  const rotation = (speed / CONFIG.car.wheelRadius) * deltaTime;
  for (const wheel of visual.wheelSpinners) {
    wheel.rotation.x += rotation;
  }
  for (const pivot of visual.frontWheelPivots) {
    pivot.rotation.y = steerAngle;
  }
}

export class PlayerCar {
  readonly name = 'Vous';
  readonly team = 'Écurie Rouge';
  readonly visual: CarVisual;
  readonly position = new THREE.Vector3();
  heading = 0;
  speed = 0;
  steering = 0;
  slipAngle = 0;
  yawRate = 0;
  trackDistance = 0;
  lateral = 0;
  onTrack = true;
  lap = 1;
  finished = false;
  dnf = false;
  finishTime: number | null = null;
  lastLapTime: number | null = null;
  bestLapTime: number | null = null;
  assistance: AssistanceLevel = 'off';
  brakingAssist = true;
  tires: TireState = createTireState();
  tireModelEnabled = true;

  constructor(scene: THREE.Scene) {
    this.visual = createCarVisual(0xd32f2f);
    scene.add(this.visual.group);
  }

  get forward(): THREE.Vector3 {
    return new THREE.Vector3(Math.sin(this.heading), 0, Math.cos(this.heading));
  }

  get right(): THREE.Vector3 {
    return new THREE.Vector3(Math.cos(this.heading), 0, -Math.sin(this.heading));
  }

  get speedKmh(): number {
    return this.speed * 3.6;
  }

  reset(pose: TrackPose, lateralOffset = 0): void {
    this.position.copy(pose.position).addScaledVector(pose.normal, lateralOffset);
    this.heading = Math.atan2(pose.tangent.x, pose.tangent.z);
    this.speed = 0;
    this.steering = 0;
    this.slipAngle = 0;
    this.yawRate = 0;
    this.trackDistance = pose.distance;
    this.lateral = lateralOffset;
    this.onTrack = true;
    this.tires = createTireState(this.tires.compound);
    this.syncVisual();
  }

  setDrivingAssistance(level: AssistanceLevel, brakingAssist: boolean): void {
    this.assistance = level;
    this.brakingAssist = brakingAssist;
  }

  setTireCompound(compound: TireCompound): void {
    this.tires = createTireState(compound);
  }

  setTireModelEnabled(enabled: boolean): void {
    this.tireModelEnabled = enabled;
  }

  update(deltaTime: number, input: Input, track: Track): void {
    const nearest = track.nearest(this.position);
    this.trackDistance = nearest.distance;
    this.lateral = nearest.lateral;
    this.onTrack = nearest.onTrack;

    const throttle = !this.finished && input.isDown('ArrowUp', 'KeyW');
    let braking = this.finished || input.isDown('ArrowDown', 'KeyS');
    let brakeStrength = 1;
    let steerTarget = this.finished
      ? 0
      : Number(input.isDown('ArrowRight', 'KeyD')) - Number(input.isDown('ArrowLeft', 'KeyA'));
    const stability = this.assistance === 'full' ? 1 : this.assistance === 'normal' ? 0.35 : 0;

    if (!this.finished && this.assistance !== 'off') {
      const guidancePose = track.getPoseAtDistance(nearest.distance + Math.max(8, this.speed * 0.5));
      const dx = guidancePose.position.x - this.position.x;
      const dz = guidancePose.position.z - this.position.z;
      const desiredHeading = Math.atan2(dx, dz);
      const headingError = Math.atan2(
        Math.sin(desiredHeading - this.heading),
        Math.cos(desiredHeading - this.heading),
      );
      const guidance = clamp(headingError * 2, -1, 1);
      steerTarget = lerp(steerTarget, guidance, this.assistance === 'full' ? 0.65 : 0.2);
    }
    this.steering = damp(this.steering, steerTarget, CONFIG.car.steeringResponse, deltaTime);

    if (
      !braking
      && !this.finished
      && this.assistance !== 'off'
      && (this.assistance === 'full' || this.brakingAssist)
    ) {
      const cornerPose = track.getPoseAtDistance(nearest.distance + Math.max(15, this.speed * 1.2));
      const currentCornerSpeed = Math.sqrt(
        CONFIG.car.maxLateralAcceleration / Math.max(Math.abs(nearest.sample.curvature), 0.001),
      );
      const lookaheadCornerSpeed = Math.sqrt(
        CONFIG.car.maxLateralAcceleration / Math.max(Math.abs(cornerPose.curvature), 0.001),
      );
      const cornerSpeed = Math.min(currentCornerSpeed, lookaheadCornerSpeed);
      const overspeed = this.speed / Math.max(cornerSpeed, 1);
      if (overspeed > 1.05) {
        braking = true;
        brakeStrength = clamp(
          (overspeed - 1) * 0.8,
          0.15,
          this.assistance === 'full' ? 1 : 0.45,
        );
      }
    }

    if (braking) {
      this.speed = Math.max(0, this.speed - CONFIG.car.brakeDeceleration * brakeStrength * deltaTime);
    } else if (this.onTrack) {
      if (throttle) {
        const power = Math.max(0, 1 - this.speed / CONFIG.car.maxSpeed);
        this.speed += CONFIG.car.maxAcceleration * power * deltaTime;
      } else {
        const drag = CONFIG.car.rollingResistance + CONFIG.car.aerodynamicDrag * this.speed * this.speed;
        this.speed = Math.max(0, this.speed - drag * deltaTime);
      }
    } else {
      if (throttle && this.speed < CONFIG.car.grassMaxSpeed) {
        const power = Math.max(0, 1 - this.speed / CONFIG.car.grassMaxSpeed);
        this.speed = Math.min(
          CONFIG.car.grassMaxSpeed,
          this.speed + CONFIG.car.maxAcceleration * CONFIG.car.grassGripMultiplier * power * deltaTime,
        );
      } else {
        this.speed = Math.max(0, this.speed - CONFIG.car.grassDeceleration * deltaTime);
      }
    }

    if (this.onTrack) {
      this.speed = Math.min(this.speed, CONFIG.car.maxSpeed);
    }

    const speedFactor = 1 / (1 + this.speed / CONFIG.car.steeringSpeedFalloff);
    const steerAngle = this.steering * CONFIG.car.maxSteeringAngle * speedFactor;
    const desiredYawRate = this.speed > 0.05
      ? (this.speed / CONFIG.car.wheelbase) * Math.tan(steerAngle)
      : 0;
    const gripMultiplier = this.onTrack ? 1 : CONFIG.car.grassGripMultiplier;
    const tireGrip = this.tireModelEnabled ? tireGripFactor(this.tires) : 1;
    const maximumYawRate = this.speed > 0.5
      ? (CONFIG.car.maxLateralAcceleration * gripMultiplier * tireGrip) / this.speed
      : Math.abs(desiredYawRate);

    // Le clamp de g latéral produit le sous-virage : la voiture continue tout droit au lieu de pivoter.
    const limitedYawRate = clamp(desiredYawRate, -maximumYawRate, maximumYawRate);
    this.yawRate = clamp(
      damp(this.yawRate, limitedYawRate, CONFIG.car.yawResponse + stability * 4, deltaTime),
      -maximumYawRate,
      maximumYawRate,
    );
    this.heading += this.yawRate * deltaTime;

    const slipLimit = CONFIG.car.maxSlipAngle * (1 - stability * 0.55);
    const targetSlip = clamp(
      -(desiredYawRate - this.yawRate) * this.speed * 0.018 * (1 - stability * 0.65),
      -slipLimit,
      slipLimit,
    );
    this.slipAngle = damp(this.slipAngle, targetSlip, CONFIG.car.slipResponse, deltaTime);
    const movementHeading = this.heading + this.slipAngle;
    this.position.x += Math.sin(movementHeading) * this.speed * deltaTime;
    this.position.z += Math.cos(movementHeading) * this.speed * deltaTime;
    this.position.y = 0;

    updateCarVisual(this.visual, this.speed, steerAngle, deltaTime);
    this.syncVisual();

    if (this.tireModelEnabled) {
      this.tires = updateTireState(
        this.tires,
        {
          speed: this.speed,
          lateralAcceleration: this.yawRate * this.speed,
          slipAngle: this.slipAngle,
          braking,
          onTrack: this.onTrack,
        },
        deltaTime,
      );
    }
  }

  private syncVisual(): void {
    this.visual.group.position.copy(this.position);
    this.visual.group.rotation.y = this.heading;
  }
}
