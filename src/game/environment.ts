import * as THREE from 'three';
import { CONFIG } from './config';
import type { Track, TrackSample } from './track';

interface EnvironmentMaterials {
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  door: THREE.MeshStandardMaterial;
}

interface CircuitStyle {
  accentColor: number;
  grandstandCount: number;
  grandstandRows: number;
  grandstandLength: number;
  paddockLength: number;
}

const CIRCUIT_STYLES: Record<string, CircuitStyle> = {
  'grand-prix': {
    accentColor: 0xb03a2e,
    grandstandCount: 3,
    grandstandRows: 7,
    grandstandLength: 30,
    paddockLength: 34,
  },
  cote: {
    accentColor: 0x2e6da4,
    grandstandCount: 2,
    grandstandRows: 5,
    grandstandLength: 24,
    paddockLength: 26,
  },
  foret: {
    accentColor: 0x3d7a4f,
    grandstandCount: 2,
    grandstandRows: 5,
    grandstandLength: 22,
    paddockLength: 24,
  },
  desert: {
    accentColor: 0xc27a2c,
    grandstandCount: 2,
    grandstandRows: 4,
    grandstandLength: 20,
    paddockLength: 22,
  },
};

function addBox(
  parent: THREE.Object3D,
  geometry: THREE.BoxGeometry,
  material: THREE.Material,
  position: THREE.Vector3,
  scale: THREE.Vector3,
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(position);
  mesh.scale.copy(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function faceTrackRotation(sample: TrackSample, side: number): number {
  return Math.atan2(side * sample.tangent.z, -side * sample.tangent.x);
}

function findStraightSample(track: Track, fraction: number): TrackSample {
  const count = track.samples.length;
  const center = Math.floor(fraction * count) % count;
  let bestIndex = center;
  let bestCurvature = Number.POSITIVE_INFINITY;
  for (let offset = -40; offset <= 40; offset += 1) {
    const index = (center + offset + count) % count;
    const curvature = Math.abs(track.samples[index].curvature);
    if (curvature < bestCurvature) {
      bestCurvature = curvature;
      bestIndex = index;
    }
  }
  return track.samples[bestIndex];
}

function buildGrandstand(
  scene: THREE.Scene,
  box: THREE.BoxGeometry,
  materials: EnvironmentMaterials,
  sample: TrackSample,
  side: number,
  style: CircuitStyle,
): void {
  const group = new THREE.Group();
  const offset = CONFIG.track.width / 2 + 14;
  group.position.copy(sample.position).addScaledVector(sample.normal, side * offset);
  group.rotation.y = faceTrackRotation(sample, side);

  const rows = style.grandstandRows;
  const length = style.grandstandLength;
  const rowDepth = 1.2;
  const rowRise = 0.55;
  const baseHeight = 0.8;

  for (let row = 0; row < rows; row += 1) {
    const height = baseHeight + row * rowRise;
    const z = -row * rowDepth - rowDepth / 2;
    addBox(
      group,
      box,
      materials.concrete,
      new THREE.Vector3(0, height / 2, z),
      new THREE.Vector3(length, height, rowDepth),
    );
    addBox(
      group,
      box,
      materials.accent,
      new THREE.Vector3(0, height + 0.06, z + rowDepth / 2 - 0.25),
      new THREE.Vector3(length - 1, 0.12, 0.5),
    );
  }

  const roofHeight = baseHeight + rows * rowRise + 2.4;
  const roofDepth = rows * rowDepth + 2;
  const roof = addBox(
    group,
    box,
    materials.roof,
    new THREE.Vector3(0, roofHeight, (-rows * rowDepth) / 2),
    new THREE.Vector3(length + 2, 0.25, roofDepth),
  );
  roof.rotation.x = -0.12;

  for (const x of [-length / 2 + 0.5, length / 2 - 0.5]) {
    for (const z of [-0.5, -rows * rowDepth + 0.5]) {
      addBox(
        group,
        box,
        materials.concreteDark,
        new THREE.Vector3(x, roofHeight / 2, z),
        new THREE.Vector3(0.35, roofHeight, 0.35),
      );
    }
  }

  scene.add(group);
}

function buildPaddock(
  scene: THREE.Scene,
  box: THREE.BoxGeometry,
  materials: EnvironmentMaterials,
  startSample: TrackSample,
  side: number,
  style: CircuitStyle,
): void {
  const group = new THREE.Group();
  const offset = CONFIG.track.width / 2 + 20;
  group.position.copy(startSample.position).addScaledVector(startSample.normal, side * offset);
  group.rotation.y = faceTrackRotation(startSample, side);

  const length = style.paddockLength;

  addBox(
    group,
    box,
    materials.concrete,
    new THREE.Vector3(0, 3, -8),
    new THREE.Vector3(length, 6, 10),
  );
  addBox(
    group,
    box,
    materials.glass,
    new THREE.Vector3(0, 4, -2.95),
    new THREE.Vector3(length - 2, 1.6, 0.2),
  );
  addBox(
    group,
    box,
    materials.accent,
    new THREE.Vector3(0, 5.6, -2.95),
    new THREE.Vector3(length - 2, 0.5, 0.2),
  );
  addBox(
    group,
    box,
    materials.roof,
    new THREE.Vector3(0, 6.2, -8),
    new THREE.Vector3(length + 2, 0.4, 12),
  );

  const garages = 4;
  const garageWidth = (length - 4) / garages;
  for (let index = 0; index < garages; index += 1) {
    const x = -length / 2 + 2 + garageWidth * (index + 0.5);
    addBox(
      group,
      box,
      materials.concreteDark,
      new THREE.Vector3(x, 1.75, 1.5),
      new THREE.Vector3(garageWidth - 0.6, 3.5, 7),
    );
    addBox(
      group,
      box,
      materials.door,
      new THREE.Vector3(x, 1.6, 5.05),
      new THREE.Vector3(garageWidth - 1.4, 2.8, 0.15),
    );
  }

  scene.add(group);
}

export function buildEnvironment(scene: THREE.Scene, track: Track): void {
  const style = CIRCUIT_STYLES[track.definition.id] ?? CIRCUIT_STYLES['grand-prix'];
  const box = new THREE.BoxGeometry(1, 1, 1);
  const materials: EnvironmentMaterials = {
    concrete: new THREE.MeshStandardMaterial({ color: 0x9a9a94, roughness: 0.9 }),
    concreteDark: new THREE.MeshStandardMaterial({ color: 0x6f7278, roughness: 0.9 }),
    roof: new THREE.MeshStandardMaterial({ color: 0x545a63, roughness: 0.8, metalness: 0.2 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x27405a, roughness: 0.25, metalness: 0.6 }),
    accent: new THREE.MeshStandardMaterial({ color: style.accentColor, roughness: 0.7 }),
    door: new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8 }),
  };

  const fractions = [0.12, 0.42, 0.68, 0.88];
  for (let index = 0; index < style.grandstandCount; index += 1) {
    const sample = findStraightSample(track, fractions[index % fractions.length]);
    const side = index % 2 === 0 ? 1 : -1;
    buildGrandstand(scene, box, materials, sample, side, style);
  }

  buildPaddock(scene, box, materials, track.samples[0], 1, style);
}
