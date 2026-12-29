import * as THREE from 'three';
import { createCarVisual, type CarVisual } from '../game/car';

export class MenuShowcase {
  readonly scene: THREE.Scene;
  readonly camera: THREE.PerspectiveCamera;
  private readonly car: CarVisual;
  private angle = -0.6;

  constructor(aspect: number) {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d1117);
    this.scene.fog = new THREE.Fog(0x0d1117, 14, 30);

    this.camera = new THREE.PerspectiveCamera(35, aspect, 0.1, 100);
    this.camera.position.set(0, 1.7, 8);
    this.camera.lookAt(2.1, 0.55, 0);

    this.scene.add(new THREE.HemisphereLight(0xdfeaff, 0x1a1d24, 1.4));

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(4, 6, 5);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xff5a4a, 1.6);
    rimLight.position.set(-5, 3, -4);
    this.scene.add(rimLight);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(9, 48),
      new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.9 }),
    );
    ground.rotation.x = -Math.PI / 2;
    this.scene.add(ground);

    this.car = createCarVisual(0xd32f2f);
    this.car.group.position.set(2.4, 0, 0);
    this.car.group.rotation.y = this.angle;
    this.scene.add(this.car.group);
  }

  get carAngle(): number {
    return this.angle;
  }

  update(deltaTime: number): void {
    this.angle += deltaTime * 0.35;
    this.car.group.rotation.y = this.angle;
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }
}
