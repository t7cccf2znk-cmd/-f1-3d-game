import * as THREE from 'three';
import type { PlayerCar } from '../game/car';
import { CONFIG } from '../game/config';
import type { Track } from '../game/track';
import { clamp, lerp } from './math';

type CameraMode = 'chase' | 'tv';

export class CameraRig {
  private readonly camera: THREE.PerspectiveCamera;
  private readonly track: Track;
  private readonly currentPosition = new THREE.Vector3();
  private readonly currentLookAt = new THREE.Vector3();
  private mode: CameraMode = 'chase';
  private initialized = false;

  constructor(camera: THREE.PerspectiveCamera, track: Track) {
    this.camera = camera;
    this.track = track;
  }

  toggle(): void {
    this.mode = this.mode === 'chase' ? 'tv' : 'chase';
  }

  update(car: PlayerCar, deltaTime: number): void {
    const forward = car.forward;
    const right = car.right;
    const speedRatio = clamp(car.speed / CONFIG.car.maxSpeed, 0, 1);
    const desiredPosition = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();
    let targetFov: number;

    if (this.mode === 'chase') {
      desiredPosition.copy(car.position)
        .addScaledVector(forward, -CONFIG.camera.chaseDistance - speedRatio * 2)
        .addScaledVector(right, car.steering * 1.5);
      desiredPosition.y += CONFIG.camera.chaseHeight + speedRatio;
      desiredLookAt.copy(car.position)
        .addScaledVector(forward, CONFIG.camera.lookAhead + speedRatio * 8)
        .addScaledVector(right, car.steering * speedRatio * 4);
      desiredLookAt.y += 1;
      targetFov = lerp(CONFIG.camera.fovMin, CONFIG.camera.fovMax, speedRatio);
    } else {
      const nearest = this.track.nearest(car.position);
      const tracksidePose = this.track.getPoseAtDistance(
        nearest.distance + CONFIG.camera.tvAhead,
        CONFIG.camera.tvSideOffset,
      );
      desiredPosition.copy(tracksidePose.position);
      desiredPosition.y = CONFIG.camera.tvHeight;
      desiredLookAt.copy(car.position);
      desiredLookAt.y = 0.8;
      targetFov = 55;
    }

    if (!this.initialized) {
      this.currentPosition.copy(desiredPosition);
      this.currentLookAt.copy(desiredLookAt);
      this.initialized = true;
    } else {
      const positionAmount = 1 - Math.exp(-CONFIG.camera.positionResponse * deltaTime);
      const lookAmount = 1 - Math.exp(-CONFIG.camera.lookResponse * deltaTime);
      this.currentPosition.lerp(desiredPosition, positionAmount);
      this.currentLookAt.lerp(desiredLookAt, lookAmount);
    }

    this.camera.position.copy(this.currentPosition);
    this.camera.lookAt(this.currentLookAt);
    const fovAmount = 1 - Math.exp(-4 * deltaTime);
    this.camera.fov = lerp(this.camera.fov, targetFov, fovAmount);
    this.camera.updateProjectionMatrix();
  }
}
