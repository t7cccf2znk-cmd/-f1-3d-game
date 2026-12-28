import * as THREE from 'three';
import { noise2D } from '../engine/math';
import { CONFIG } from './config';
import { terrainRelief } from './terrain';
import type { Track, TrackSample } from './track';

interface EnvironmentMaterials {
  concrete: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  roof: THREE.MeshStandardMaterial;
  glass: THREE.MeshStandardMaterial;
  accent: THREE.MeshStandardMaterial;
  door: THREE.MeshStandardMaterial;
  barrier: THREE.MeshStandardMaterial;
  panel: THREE.MeshStandardMaterial;
}

type VegetationKind = 'park' | 'mediterranean' | 'forest' | 'desert';
type RoofStyle = 'flat' | 'pitched';

interface CircuitStyle {
  accentColor: number;
  wallColor: number;
  roofColor: number;
  roofStyle: RoofStyle;
  roofLightStrip: boolean;
  vegetation: VegetationKind;
  grandstandCount: number;
  grandstandRows: number;
  grandstandLength: number;
  paddockLength: number;
}

const CIRCUIT_STYLES: Record<string, CircuitStyle> = {
  'grand-prix': {
    accentColor: 0xb03a2e,
    wallColor: 0xb8bcc2,
    roofColor: 0x545a63,
    roofStyle: 'flat',
    roofLightStrip: true,
    vegetation: 'park',
    grandstandCount: 3,
    grandstandRows: 7,
    grandstandLength: 30,
    paddockLength: 34,
  },
  cote: {
    accentColor: 0x2e6da4,
    wallColor: 0xe8e0d0,
    roofColor: 0xb5623c,
    roofStyle: 'pitched',
    roofLightStrip: false,
    vegetation: 'mediterranean',
    grandstandCount: 2,
    grandstandRows: 5,
    grandstandLength: 24,
    paddockLength: 26,
  },
  foret: {
    accentColor: 0x3d7a4f,
    wallColor: 0x6b5a45,
    roofColor: 0x4a3b2c,
    roofStyle: 'pitched',
    roofLightStrip: false,
    vegetation: 'forest',
    grandstandCount: 2,
    grandstandRows: 5,
    grandstandLength: 22,
    paddockLength: 24,
  },
  desert: {
    accentColor: 0xc27a2c,
    wallColor: 0xcbb894,
    roofColor: 0xa08868,
    roofStyle: 'flat',
    roofLightStrip: false,
    vegetation: 'desert',
    grandstandCount: 2,
    grandstandRows: 4,
    grandstandLength: 20,
    paddockLength: 22,
  },
};

export function addBox(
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
  if (style.roofStyle === 'pitched') {
    const pitchedRoof = addBox(
      group,
      box,
      materials.roof,
      new THREE.Vector3(0, 6.6, -8),
      new THREE.Vector3(length + 2.4, 0.35, 12.6),
    );
    pitchedRoof.rotation.x = 0.16;
  } else {
    addBox(
      group,
      box,
      materials.roof,
      new THREE.Vector3(0, 6.2, -8),
      new THREE.Vector3(length + 2, 0.4, 12),
    );
    if (style.roofLightStrip) {
      addBox(
        group,
        box,
        materials.accent,
        new THREE.Vector3(0, 6.45, -2.1),
        new THREE.Vector3(length + 2, 0.12, 0.3),
      );
    } else {
      addBox(
        group,
        box,
        materials.concreteDark,
        new THREE.Vector3(0, 6.55, -2.2),
        new THREE.Vector3(length + 2, 0.5, 0.3),
      );
    }
  }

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
    addBox(
      group,
      box,
      materials.accent,
      new THREE.Vector3(x, 3.7, 5.05),
      new THREE.Vector3(garageWidth - 1.4, 0.35, 0.15),
    );
  }

  addBox(
    group,
    box,
    materials.concreteDark,
    new THREE.Vector3(-length / 2 + 1, 0.6, 6.5),
    new THREE.Vector3(1.2, 1.2, 1.2),
  );
  addBox(
    group,
    box,
    materials.concreteDark,
    new THREE.Vector3(length / 2 - 1, 0.6, 6.5),
    new THREE.Vector3(1.2, 1.2, 1.2),
  );

  scene.add(group);
}

export function isClearOfTrack(
  track: Track,
  position: THREE.Vector3,
  minLateral = CONFIG.track.width / 2 + 0.5,
): boolean {
  const nearest = track.nearest(position);
  return Math.abs(nearest.lateral) > minLateral;
}

interface VegetationStyle {
  trees: number;
  rocks: number;
}

const VEGETATION_STYLES: Record<string, VegetationStyle> = {
  'grand-prix': { trees: 30, rocks: 5 },
  cote: { trees: 25, rocks: 15 },
  foret: { trees: 120, rocks: 10 },
  desert: { trees: 10, rocks: 60 },
};

interface ScatterPlacement {
  position: THREE.Vector3;
  scale: number;
  rotation: number;
  groundY: number;
}

function scatterPlacements(
  track: Track,
  count: number,
  seed: number,
  minLateral: number,
  spread = 36,
): ScatterPlacement[] {
  const placements: ScatterPlacement[] = [];
  const sampleCount = track.samples.length;
  let attempts = 0;
  while (placements.length < count && attempts < count * 30) {
    attempts += 1;
    const sampleIndex = Math.floor(noise2D(attempts * 1.37 + seed, 7.7) * sampleCount) % sampleCount;
    const sample = track.samples[sampleIndex];
    const side = noise2D(attempts * 2.11 + seed, 3.3) > 0.5 ? 1 : -1;
    const offset = minLateral + 6 + noise2D(attempts * 3.7 + seed, 9.1) * spread;
    const position = sample.position.clone().addScaledVector(sample.normal, side * offset);
    if (!isClearOfTrack(track, position, minLateral)) {
      continue;
    }
    placements.push({
      position,
      scale: 0.7 + noise2D(attempts * 5.3 + seed, 2.2) * 1.0,
      rotation: noise2D(attempts * 7.9 + seed, 4.4) * Math.PI * 2,
      groundY: terrainRelief(position.x, position.z, track),
    });
  }
  return placements;
}

function buildTrees(
  scene: THREE.Scene,
  nearPlacements: ScatterPlacement[],
  farPlacements: ScatterPlacement[],
  kind: VegetationKind,
): void {
  if (nearPlacements.length + farPlacements.length === 0) {
    return;
  }
  const trunkGeometry = new THREE.CylinderGeometry(0.22, 0.32, 2, 6);
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x5d4632, roughness: 1 });

  let leavesGeometry: THREE.BufferGeometry;
  let leavesMaterial: THREE.MeshStandardMaterial;
  let leavesHeight: number;
  let farBaseHeight: number;
  if (kind === 'mediterranean') {
    leavesGeometry = new THREE.IcosahedronGeometry(1.6, 0);
    leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x6b7d3a, roughness: 1 });
    leavesHeight = 2.9;
    farBaseHeight = 1.6;
  } else if (kind === 'desert') {
    leavesGeometry = new THREE.SphereGeometry(1.2, 6, 4);
    leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x7a7d4a, roughness: 1 });
    leavesHeight = 0.6;
    farBaseHeight = 0.6;
  } else {
    leavesGeometry = new THREE.ConeGeometry(1.7, 4.2, 7);
    leavesMaterial = new THREE.MeshStandardMaterial({ color: 0x2f5d34, roughness: 1 });
    leavesHeight = 3.7;
    farBaseHeight = 2.1;
  }

  const broadleaf = kind === 'forest' || kind === 'park';
  const coniferNear = broadleaf
    ? nearPlacements.filter((_, index) => index % 10 >= 3)
    : nearPlacements;
  const broadleafNear = broadleaf
    ? nearPlacements.filter((_, index) => index % 10 < 3)
    : [];
  const broadleafGeometry = new THREE.IcosahedronGeometry(1.5, 0);
  const broadleafMaterial = new THREE.MeshStandardMaterial({ color: 0x4a7a3a, roughness: 1 });

  const withTrunks = kind !== 'desert';
  const trunks = withTrunks && nearPlacements.length > 0
    ? new THREE.InstancedMesh(trunkGeometry, trunkMaterial, nearPlacements.length)
    : null;

  const fillFoliage = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    placements: ScatterPlacement[],
    far: boolean,
    baseHeight: number,
    castShadow: boolean,
  ): void => {
    if (placements.length === 0) {
      return;
    }
    const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
    placements.forEach((placement, index) => {
      const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, placement.rotation, 0));
      const scale = kind === 'desert'
        ? new THREE.Vector3(placement.scale * 1.5, placement.scale * 0.7, placement.scale * 1.5)
        : new THREE.Vector3(placement.scale, placement.scale, placement.scale);
      const position = placement.position.clone();
      position.y = far && kind !== 'desert'
        ? placement.groundY + baseHeight * placement.scale
        : placement.groundY + placement.scale * leavesHeight;
      mesh.setMatrixAt(index, new THREE.Matrix4().compose(position, quaternion, scale));
    });
    mesh.castShadow = castShadow;
    scene.add(mesh);
  };

  if (trunks) {
    nearPlacements.forEach((placement, index) => {
      const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, placement.rotation, 0));
      const scale = new THREE.Vector3(placement.scale, placement.scale, placement.scale);
      const trunkPosition = placement.position.clone();
      trunkPosition.y = placement.groundY + placement.scale;
      trunks.setMatrixAt(index, new THREE.Matrix4().compose(trunkPosition, quaternion, scale));
    });
    trunks.castShadow = true;
    scene.add(trunks);
  }

  fillFoliage(leavesGeometry, leavesMaterial, coniferNear, false, 0, true);
  if (broadleafNear.length > 0) {
    fillFoliage(broadleafGeometry, broadleafMaterial, broadleafNear, false, 0, true);
  }
  fillFoliage(leavesGeometry, leavesMaterial, farPlacements, true, farBaseHeight, false);
}

function buildRocks(scene: THREE.Scene, placements: ScatterPlacement[], scaleFactor = 1): void {
  if (placements.length === 0) {
    return;
  }
  const geometry = new THREE.DodecahedronGeometry(1, 0);
  const material = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 1 });
  const rocks = new THREE.InstancedMesh(geometry, material, placements.length);

  placements.forEach((placement, index) => {
    const quaternion = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, placement.rotation, 0),
    );
    const position = placement.position.clone();
    position.y = placement.groundY + placement.scale * 0.35 * scaleFactor;
    const scale = new THREE.Vector3(
      placement.scale * 1.6 * scaleFactor,
      placement.scale * 0.9 * scaleFactor,
      placement.scale * 1.3 * scaleFactor,
    );
    rocks.setMatrixAt(index, new THREE.Matrix4().compose(position, quaternion, scale));
  });

  rocks.castShadow = true;
  rocks.receiveShadow = true;
  scene.add(rocks);
}

const VEGETATION_DENSITY: Record<VegetationKind, { near: number; far: number }> = {
  park: { near: 8, far: 22 },
  mediterranean: { near: 6, far: 19 },
  forest: { near: 30, far: 150 },
  desert: { near: 4, far: 6 },
};

function buildUnderbrush(scene: THREE.Scene, track: Track, kind: VegetationKind): void {
  const count = kind === 'forest' ? 160 : kind === 'mediterranean' ? 60 : kind === 'park' ? 40 : 25;
  const placements = scatterPlacements(track, count, 61.7, 20, 70);
  if (placements.length === 0) {
    return;
  }
  const geometry = new THREE.SphereGeometry(1, 5, 3);
  const color = kind === 'forest'
    ? 0x3d5a35
    : kind === 'mediterranean'
      ? 0x7d8a4a
      : kind === 'park'
        ? 0x4a6b3a
        : 0x8a8560;
  const material = new THREE.MeshStandardMaterial({ color, roughness: 1 });
  const mesh = new THREE.InstancedMesh(geometry, material, placements.length);

  placements.forEach((placement, index) => {
    const quaternion = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, placement.rotation, 0),
    );
    const position = placement.position.clone();
    position.y = placement.groundY + placement.scale * 0.3;
    const scale = new THREE.Vector3(
      placement.scale * 1.4,
      placement.scale * 0.6,
      placement.scale * 1.4,
    );
    mesh.setMatrixAt(index, new THREE.Matrix4().compose(position, quaternion, scale));
  });

  mesh.receiveShadow = true;
  scene.add(mesh);
}

function buildVegetation(
  scene: THREE.Scene,
  track: Track,
  style: VegetationStyle,
  kind: VegetationKind,
): void {
  const density = VEGETATION_DENSITY[kind];
  const nearPlacements = scatterPlacements(track, density.near, 11.3, 18, 20);
  const farPlacements = scatterPlacements(track, density.far, 29.7, 45, 65);
  buildTrees(scene, nearPlacements, farPlacements, kind);
  buildRocks(scene, scatterPlacements(track, style.rocks, 47.9, 18));
  if (kind === 'desert') {
    buildRocks(scene, scatterPlacements(track, 12, 83.3, 30, 60), 2.2);
  }
  buildUnderbrush(scene, track, kind);
}

function buildBarriers(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  material: THREE.MeshStandardMaterial,
): void {
  const offset = CONFIG.track.width / 2 + CONFIG.track.curbWidth + 1.2;
  const count = track.samples.length;
  const railMatrices: THREE.Matrix4[] = [];
  const postMatrices: THREE.Matrix4[] = [];

  for (let index = 0; index < count; index += 1) {
    const sample = track.samples[index];
    if (Math.abs(sample.curvature) < CONFIG.track.curbThreshold) {
      continue;
    }
    const previous = track.samples[(index - 1 + count) % count];
    const next = track.samples[(index + 1) % count];
    const turn = next.tangent.clone().sub(previous.tangent).dot(sample.normal);
    const side = turn > 0 ? -1 : 1;
    const position = sample.position.clone().addScaledVector(sample.normal, side * offset);
    if (!isClearOfTrack(track, position)) {
      continue;
    }
    const quaternion = new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, Math.atan2(sample.tangent.x, sample.tangent.z), 0),
    );

    if (index % 3 === 0) {
      const railPosition = position.clone();
      railPosition.y = 0.65;
      railMatrices.push(
        new THREE.Matrix4().compose(railPosition, quaternion, new THREE.Vector3(0.12, 0.35, 3.2)),
      );
    }
    if (index % 9 === 0) {
      const postPosition = position.clone();
      postPosition.y = 0.55;
      postMatrices.push(
        new THREE.Matrix4().compose(postPosition, quaternion, new THREE.Vector3(0.15, 1.1, 0.15)),
      );
    }
  }

  if (railMatrices.length > 0) {
    const rails = new THREE.InstancedMesh(box, material, railMatrices.length);
    railMatrices.forEach((matrix, index) => rails.setMatrixAt(index, matrix));
    rails.castShadow = true;
    rails.receiveShadow = true;
    scene.add(rails);
  }
  if (postMatrices.length > 0) {
    const posts = new THREE.InstancedMesh(box, material, postMatrices.length);
    postMatrices.forEach((matrix, index) => posts.setMatrixAt(index, matrix));
    posts.castShadow = true;
    scene.add(posts);
  }
}

function buildDirectionBoards(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  panelMaterial: THREE.MeshStandardMaterial,
  postMaterial: THREE.MeshStandardMaterial,
): void {
  const count = track.samples.length;
  const halfWidth = CONFIG.track.width / 2;
  const panelMatrices: THREE.Matrix4[] = [];
  const postMatrices: THREE.Matrix4[] = [];
  let wasFastCorner = false;

  for (let index = 0; index < count; index += 1) {
    const sample = track.samples[index];
    const fastCorner = Math.abs(sample.curvature) > CONFIG.track.curbThreshold * 2;
    if (fastCorner && !wasFastCorner) {
      const previous = track.samples[(index - 14 + count) % count];
      const before = track.samples[(index - 15 + count) % count];
      const turn = sample.tangent.clone().sub(before.tangent).dot(sample.normal);
      const side = turn > 0 ? -1 : 1;
      const position = previous.position.clone().addScaledVector(previous.normal, side * (halfWidth + 2.5));
      if (isClearOfTrack(track, position)) {
        const quaternion = new THREE.Quaternion().setFromEuler(
          new THREE.Euler(0, Math.atan2(previous.tangent.x, previous.tangent.z) + Math.PI, 0),
        );
        const postPosition = position.clone();
        postPosition.y = 0.8;
        postMatrices.push(
          new THREE.Matrix4().compose(postPosition, quaternion, new THREE.Vector3(0.1, 1.6, 0.1)),
        );
        const panelPosition = position.clone();
        panelPosition.y = 1.7;
        panelMatrices.push(
          new THREE.Matrix4().compose(panelPosition, quaternion, new THREE.Vector3(1.4, 0.9, 0.08)),
        );
      }
    }
    wasFastCorner = fastCorner;
  }

  if (panelMatrices.length > 0) {
    const panels = new THREE.InstancedMesh(box, panelMaterial, panelMatrices.length);
    panelMatrices.forEach((matrix, index) => panels.setMatrixAt(index, matrix));
    panels.castShadow = true;
    scene.add(panels);
  }
  if (postMatrices.length > 0) {
    const posts = new THREE.InstancedMesh(box, postMaterial, postMatrices.length);
    postMatrices.forEach((matrix, index) => posts.setMatrixAt(index, matrix));
    scene.add(posts);
  }
}

interface BackdropLayer {
  count: number;
  minDistance: number;
  spread: number;
  seed: number;
  color: number;
  scaleFactor: number;
}

const BACKDROP_LAYERS: Record<VegetationKind, BackdropLayer[]> = {
  park: [
    { count: 10, minDistance: 90, spread: 40, seed: 73.1, color: 0x8a8f96, scaleFactor: 1 },
    { count: 14, minDistance: 180, spread: 100, seed: 91.7, color: 0x9aa3ad, scaleFactor: 1.4 },
    { count: 12, minDistance: 300, spread: 150, seed: 117.3, color: 0xaeb6bf, scaleFactor: 1.8 },
  ],
  mediterranean: [
    { count: 10, minDistance: 100, spread: 50, seed: 73.1, color: 0x6f8a5a, scaleFactor: 1 },
    { count: 12, minDistance: 190, spread: 90, seed: 91.7, color: 0x7d94a8, scaleFactor: 1.3 },
    { count: 12, minDistance: 300, spread: 150, seed: 117.3, color: 0x9fb4c4, scaleFactor: 1.6 },
  ],
  forest: [
    { count: 12, minDistance: 90, spread: 50, seed: 73.1, color: 0x35543a, scaleFactor: 1 },
    { count: 14, minDistance: 180, spread: 100, seed: 91.7, color: 0x2c4632, scaleFactor: 1.4 },
    { count: 12, minDistance: 300, spread: 150, seed: 117.3, color: 0x46604a, scaleFactor: 1.7 },
  ],
  desert: [
    { count: 8, minDistance: 100, spread: 50, seed: 73.1, color: 0xb07a4a, scaleFactor: 1 },
    { count: 10, minDistance: 190, spread: 100, seed: 91.7, color: 0xc49a6c, scaleFactor: 1.5 },
    { count: 10, minDistance: 300, spread: 150, seed: 117.3, color: 0xd4b48c, scaleFactor: 1.8 },
  ],
};

function buildBackdropLayer(
  scene: THREE.Scene,
  track: Track,
  kind: VegetationKind,
  layer: BackdropLayer,
): void {
  const placements = scatterPlacements(
    track,
    layer.count,
    layer.seed,
    layer.minDistance,
    layer.spread,
  );
  if (placements.length === 0) {
    return;
  }

  let geometry: THREE.BufferGeometry;
  if (kind === 'desert') {
    geometry = new THREE.CylinderGeometry(1, 1.25, 1, 6);
  } else if (kind === 'park') {
    geometry = new THREE.BoxGeometry(1, 1, 1);
  } else {
    geometry = new THREE.SphereGeometry(1, 8, 5);
  }
  const material = new THREE.MeshStandardMaterial({
    color: layer.color,
    roughness: kind === 'park' ? 0.9 : 1,
  });

  const mesh = new THREE.InstancedMesh(geometry, material, placements.length);
  placements.forEach((placement, index) => {
    const quaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, placement.rotation, 0));
    const position = placement.position.clone();
    let scale: THREE.Vector3;
    if (kind === 'desert') {
      const height = (12 + placement.scale * 12) * layer.scaleFactor;
      const width = (18 + placement.scale * 14) * layer.scaleFactor;
      scale = new THREE.Vector3(width, height, width);
      position.y = placement.groundY + height / 2 - 2;
    } else if (kind === 'park') {
      const height = (14 + placement.scale * 16) * layer.scaleFactor;
      const width = (7 + placement.scale * 5) * layer.scaleFactor;
      scale = new THREE.Vector3(width, height, width);
      position.y = placement.groundY + height / 2;
    } else if (kind === 'mediterranean') {
      const width = (32 + placement.scale * 26) * layer.scaleFactor;
      const height = (8 + placement.scale * 6) * layer.scaleFactor;
      scale = new THREE.Vector3(width, height, width);
      position.y = placement.groundY - height * 0.35;
    } else {
      const width = (26 + placement.scale * 24) * layer.scaleFactor;
      const height = (12 + placement.scale * 12) * layer.scaleFactor;
      scale = new THREE.Vector3(width, height, width);
      position.y = placement.groundY - height * 0.35;
    }
    mesh.setMatrixAt(index, new THREE.Matrix4().compose(position, quaternion, scale));
  });
  mesh.receiveShadow = true;
  scene.add(mesh);
}

function buildBackdrop(scene: THREE.Scene, track: Track, kind: VegetationKind): void {
  for (const layer of BACKDROP_LAYERS[kind]) {
    buildBackdropLayer(scene, track, kind, layer);
  }
}

function buildLandmark(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: EnvironmentMaterials,
  kind: VegetationKind,
): void {
  if (kind === 'desert') {
    return;
  }
  const fraction = kind === 'park' ? 0.02 : kind === 'mediterranean' ? 0.5 : 0.68;
  const side = kind === 'park' ? -1 : 1;
  const sample = findStraightSample(track, fraction);
  const offset = CONFIG.track.width / 2 + 24;
  const position = sample.position.clone().addScaledVector(sample.normal, side * offset);
  if (!isClearOfTrack(track, position, 20)) {
    return;
  }
  const group = new THREE.Group();
  group.position.copy(position);
  group.rotation.y = faceTrackRotation(sample, side);

  if (kind === 'park') {
    addBox(group, box, materials.concrete, new THREE.Vector3(0, 9, 0), new THREE.Vector3(6, 18, 6));
    addBox(group, box, materials.glass, new THREE.Vector3(0, 19.5, 0), new THREE.Vector3(10, 3, 10));
    addBox(group, box, materials.accent, new THREE.Vector3(0, 21.4, 0), new THREE.Vector3(10.6, 0.4, 10.6));
    addBox(group, box, materials.concreteDark, new THREE.Vector3(0, 24, 0), new THREE.Vector3(0.3, 5, 0.3));
  } else if (kind === 'mediterranean') {
    const towerMaterial = new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.9 });
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 14, 10), towerMaterial);
    tower.position.set(0, 7, 0);
    tower.castShadow = true;
    group.add(tower);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 2.4, 10), materials.accent);
    band.position.set(0, 9, 0);
    group.add(band);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 8), materials.glass);
    lantern.position.set(0, 15, 0);
    group.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1.4, 8), materials.accent);
    cap.position.set(0, 16.5, 0);
    group.add(cap);
  } else {
    addBox(group, box, materials.concrete, new THREE.Vector3(0, 4, 0), new THREE.Vector3(5, 8, 5));
    addBox(group, box, materials.accent, new THREE.Vector3(0, 8.4, 0), new THREE.Vector3(7, 0.8, 7));
    const roof = addBox(group, box, materials.roof, new THREE.Vector3(0, 10, 0), new THREE.Vector3(8, 0.3, 8));
    roof.rotation.x = 0.2;
    for (const x of [-2.2, 2.2]) {
      for (const z of [-2.2, 2.2]) {
        addBox(group, box, materials.concreteDark, new THREE.Vector3(x, 4.5, z), new THREE.Vector3(0.3, 9, 0.3));
      }
    }
  }

  scene.add(group);
}

export function buildEnvironment(scene: THREE.Scene, track: Track): void {
  const style = CIRCUIT_STYLES[track.definition.id] ?? CIRCUIT_STYLES['grand-prix'];
  const box = new THREE.BoxGeometry(1, 1, 1);
  const materials: EnvironmentMaterials = {
    concrete: new THREE.MeshStandardMaterial({ color: style.wallColor, roughness: 0.9 }),
    concreteDark: new THREE.MeshStandardMaterial({ color: 0x6f7278, roughness: 0.9 }),
    roof: new THREE.MeshStandardMaterial({ color: style.roofColor, roughness: 0.8, metalness: 0.2 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x27405a, roughness: 0.25, metalness: 0.6 }),
    accent: new THREE.MeshStandardMaterial({ color: style.accentColor, roughness: 0.7 }),
    door: new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8 }),
    barrier: new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.6, metalness: 0.4 }),
    panel: new THREE.MeshStandardMaterial({ color: 0xe0b93c, roughness: 0.7 }),
  };

  const fractions = [0.12, 0.42, 0.68, 0.88];
  for (let index = 0; index < style.grandstandCount; index += 1) {
    const sample = findStraightSample(track, fractions[index % fractions.length]);
    const side = index % 2 === 0 ? 1 : -1;
    buildGrandstand(scene, box, materials, sample, side, style);
  }

  buildPaddock(scene, box, materials, track.samples[0], 1, style);
  buildBarriers(scene, track, box, materials.barrier);
  buildDirectionBoards(scene, track, box, materials.panel, materials.concreteDark);
  const vegetation = VEGETATION_STYLES[track.definition.id] ?? VEGETATION_STYLES['grand-prix'];
  buildVegetation(scene, track, vegetation, style.vegetation);
  buildBackdrop(scene, track, style.vegetation);
  buildLandmark(scene, track, box, materials, style.vegetation);
}
