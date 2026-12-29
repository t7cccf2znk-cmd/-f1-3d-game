import * as THREE from 'three';
import { noise2D } from '../engine/math';
import { CONFIG } from './config';
import { addBox, isClearOfTrack } from './environment';
import type { Track } from './track';

interface RaceDressingMaterials {
  metal: THREE.MeshStandardMaterial;
  dark: THREE.MeshStandardMaterial;
  barrier: THREE.MeshStandardMaterial;
  mesh: THREE.MeshStandardMaterial;
  boards: THREE.MeshStandardMaterial[];
  braking: THREE.MeshStandardMaterial[];
}

function tangentQuaternion(sample: { tangent: THREE.Vector3 }, flip = false): THREE.Quaternion {
  const angle = Math.atan2(sample.tangent.x, sample.tangent.z) + (flip ? Math.PI : 0);
  return new THREE.Quaternion().setFromEuler(new THREE.Euler(0, angle, 0));
}

function buildStartGantry(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: RaceDressingMaterials,
): void {
  const start = track.samples[0];
  const group = new THREE.Group();
  group.position.copy(start.position);
  group.rotation.y = Math.atan2(start.tangent.x, start.tangent.z);
  const halfWidth = CONFIG.track.width / 2;

  for (const side of [-1, 1]) {
    const pillarPosition = start.position.clone().addScaledVector(start.normal, side * (halfWidth + 1));
    if (!isClearOfTrack(track, pillarPosition, halfWidth + 0.5)) {
      continue;
    }
    addBox(
      group,
      box,
      materials.metal,
      new THREE.Vector3(side * (halfWidth + 1), 3.5, 0),
      new THREE.Vector3(0.5, 7, 0.5),
    );
  }
  addBox(
    group,
    box,
    materials.metal,
    new THREE.Vector3(0, 7, 0),
    new THREE.Vector3(2 * (halfWidth + 1) + 0.5, 0.6, 0.6),
  );
  addBox(
    group,
    box,
    materials.dark,
    new THREE.Vector3(0, 6.4, 0),
    new THREE.Vector3(2.4, 0.9, 0.5),
  );

  const lightGeometry = new THREE.SphereGeometry(0.16, 8, 6);
  const lightMaterial = new THREE.MeshStandardMaterial({
    color: 0x5a1414,
    emissive: 0x330000,
    roughness: 0.4,
  });
  for (let index = 0; index < 5; index += 1) {
    const light = new THREE.Mesh(lightGeometry, lightMaterial);
    light.position.set((index - 2) * 0.42, 6.4, -0.3);
    group.add(light);
  }

  scene.add(group);
}

function buildSafetyFencing(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: RaceDressingMaterials,
): void {
  const count = track.samples.length;
  const offset = CONFIG.track.width / 2 + CONFIG.track.curbWidth + 2.5;
  const postMatrices: THREE.Matrix4[] = [];
  const meshMatrices: THREE.Matrix4[] = [];

  for (let index = 0; index < count; index += 1) {
    const sample = track.samples[index];
    const straight = Math.abs(sample.curvature) < CONFIG.track.curbThreshold;
    if (!straight) {
      continue;
    }
    const quaternion = tangentQuaternion(sample);

    if (index % 7 === 0) {
      for (const side of [-1, 1]) {
        const position = sample.position.clone().addScaledVector(sample.normal, side * offset);
        if (!isClearOfTrack(track, position)) {
          continue;
        }
        position.y = 2.25;
        postMatrices.push(
          new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(0.12, 4.5, 0.12)),
        );
      }
    }

    if (index % 4 === 0) {
      for (const side of [-1, 1]) {
        const position = sample.position.clone().addScaledVector(sample.normal, side * offset);
        if (!isClearOfTrack(track, position)) {
          continue;
        }
        position.y = 2.5;
        meshMatrices.push(
          new THREE.Matrix4().compose(position, quaternion, new THREE.Vector3(0.05, 4.5, 3.6)),
        );
      }
    }
  }

  if (postMatrices.length > 0) {
    const posts = new THREE.InstancedMesh(box, materials.metal, postMatrices.length);
    postMatrices.forEach((matrix, index) => posts.setMatrixAt(index, matrix));
    posts.castShadow = true;
    scene.add(posts);
  }
  if (meshMatrices.length > 0) {
    const meshes = new THREE.InstancedMesh(box, materials.mesh, meshMatrices.length);
    meshMatrices.forEach((matrix, index) => meshes.setMatrixAt(index, matrix));
    scene.add(meshes);
  }
}

function buildAdvertBoards(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: RaceDressingMaterials,
): void {
  const count = track.samples.length;
  const halfWidth = CONFIG.track.width / 2;
  const matricesByColor: THREE.Matrix4[][] = [[], [], []];

  for (let index = 0; index < count; index += 1) {
    const sample = track.samples[index];
    if (Math.abs(sample.curvature) >= CONFIG.track.curbThreshold || index % 12 !== 0) {
      continue;
    }
    const side = Math.floor(index / 12) % 2 === 0 ? 1 : -1;
    const position = sample.position.clone().addScaledVector(sample.normal, side * (halfWidth + 3.5));
    if (!isClearOfTrack(track, position)) {
      continue;
    }
    position.y = 1.2;
    const colorIndex = Math.floor(index / 12) % materials.boards.length;
    matricesByColor[colorIndex].push(
      new THREE.Matrix4().compose(
        position,
        tangentQuaternion(sample),
        new THREE.Vector3(0.08, 1, 3),
      ),
    );
  }

  matricesByColor.forEach((matrices, colorIndex) => {
    if (matrices.length === 0) {
      return;
    }
    const boards = new THREE.InstancedMesh(box, materials.boards[colorIndex], matrices.length);
    matrices.forEach((matrix, index) => boards.setMatrixAt(index, matrix));
    boards.castShadow = true;
    scene.add(boards);
  });
}

function buildBrakingBoards(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: RaceDressingMaterials,
): void {
  const count = track.samples.length;
  const spacing = track.length / count;
  const distances = [150, 100, 50];
  const halfWidth = CONFIG.track.width / 2;
  const matricesByColor: THREE.Matrix4[][] = [[], [], []];
  const postMatrices: THREE.Matrix4[] = [];
  let wasFastCorner = false;

  for (let index = 0; index < count; index += 1) {
    const sample = track.samples[index];
    const fastCorner = Math.abs(sample.curvature) > CONFIG.track.curbThreshold * 2;
    if (fastCorner && !wasFastCorner) {
      const before = track.samples[(index - 15 + count) % count];
      const turn = sample.tangent.clone().sub(before.tangent).dot(sample.normal);
      const side = turn > 0 ? -1 : 1;

      distances.forEach((distance, colorIndex) => {
        const boardIndex = (index - Math.round(distance / spacing) + count) % count;
        const boardSample = track.samples[boardIndex];
        const position = boardSample.position
          .clone()
          .addScaledVector(boardSample.normal, side * (halfWidth + CONFIG.track.curbWidth + 1.2));
        if (!isClearOfTrack(track, position)) {
          return;
        }
        const quaternion = tangentQuaternion(boardSample, true);
        const panelPosition = position.clone();
        panelPosition.y = 1.4;
        matricesByColor[colorIndex].push(
          new THREE.Matrix4().compose(panelPosition, quaternion, new THREE.Vector3(0.08, 1, 1.6)),
        );
        const postPosition = position.clone();
        postPosition.y = 0.7;
        postMatrices.push(
          new THREE.Matrix4().compose(postPosition, quaternion, new THREE.Vector3(0.1, 1.4, 0.1)),
        );
      });
    }
    wasFastCorner = fastCorner;
  }

  matricesByColor.forEach((matrices, colorIndex) => {
    if (matrices.length === 0) {
      return;
    }
    const boards = new THREE.InstancedMesh(box, materials.braking[colorIndex], matrices.length);
    matrices.forEach((matrix, index) => boards.setMatrixAt(index, matrix));
    boards.castShadow = true;
    scene.add(boards);
  });
  if (postMatrices.length > 0) {
    const posts = new THREE.InstancedMesh(box, materials.dark, postMatrices.length);
    postMatrices.forEach((matrix, index) => posts.setMatrixAt(index, matrix));
    scene.add(posts);
  }
}

interface FlagAnimation {
  mesh: THREE.Mesh;
  phase: number;
  baseRotation: number;
}

const activeFlags: FlagAnimation[] = [];

export function updateRaceDressingAnimations(elapsedTime: number): void {
  for (const flag of activeFlags) {
    flag.mesh.rotation.y = flag.baseRotation + Math.sin(elapsedTime * 1.6 + flag.phase) * 0.18;
    flag.mesh.rotation.z = Math.sin(elapsedTime * 2.3 + flag.phase * 1.7) * 0.08;
  }
}

function buildFlags(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: RaceDressingMaterials,
): void {
  activeFlags.length = 0;
  const count = track.samples.length;
  const flagColors = [0xb03a2e, 0x2e6da4, 0xe8e4dc];
  const flagIndices = [count - 10, 0, 10];

  flagIndices.forEach((sampleIndex, flagGroup) => {
    const sample = track.samples[sampleIndex];
    for (const side of [-1, 1]) {
      const position = sample.position.clone().addScaledVector(sample.normal, side * 12);
      if (!isClearOfTrack(track, position, 8)) {
        continue;
      }
      const group = new THREE.Group();
      group.position.copy(position);
      addBox(group, box, materials.metal, new THREE.Vector3(0, 2.5, 0), new THREE.Vector3(0.08, 5, 0.08));

      const flagGeometry = new THREE.PlaneGeometry(1.5, 1);
      flagGeometry.translate(0.75, 0, 0);
      const flagMaterial = new THREE.MeshStandardMaterial({
        color: flagColors[(flagGroup + (side > 0 ? 1 : 0)) % flagColors.length],
        roughness: 0.9,
        side: THREE.DoubleSide,
      });
      const flag = new THREE.Mesh(flagGeometry, flagMaterial);
      flag.position.set(0.04, 4.3, 0);
      flag.castShadow = true;
      group.add(flag);
      activeFlags.push({
        mesh: flag,
        phase: flagGroup * 1.3 + (side > 0 ? 0.7 : 0),
        baseRotation: Math.atan2(sample.tangent.x, sample.tangent.z),
      });
      scene.add(group);
    }
  });
}

function buildTireStacks(scene: THREE.Scene, track: Track): void {
  const count = track.samples.length;
  const geometry = new THREE.CylinderGeometry(0.36, 0.36, 0.25, 10);
  const material = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.95 });
  const matrices: THREE.Matrix4[] = [];

  const addStack = (position: THREE.Vector3): void => {
    if (!isClearOfTrack(track, position, 7)) {
      return;
    }
    const tires = 3 + Math.floor(noise2D(position.x * 0.3, position.z * 0.3) * 2);
    for (let tire = 0; tire < tires; tire += 1) {
      const tirePosition = position.clone();
      tirePosition.y = 0.125 + tire * 0.25;
      matrices.push(new THREE.Matrix4().compose(tirePosition, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
    }
  };

  const start = track.samples[0];
  for (const side of [-1, 1]) {
    for (let offset = 0; offset < 3; offset += 1) {
      const position = start.position
        .clone()
        .addScaledVector(start.normal, side * 10)
        .addScaledVector(start.tangent, 6 + offset * 3);
      addStack(position);
    }
  }
  for (let index = 0; index < count; index += 37) {
    const sample = track.samples[index];
    if (Math.abs(sample.curvature) >= CONFIG.track.curbThreshold) {
      continue;
    }
    const position = sample.position.clone().addScaledVector(sample.normal, 9);
    addStack(position);
  }

  if (matrices.length > 0) {
    const tires = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((matrix, index) => tires.setMatrixAt(index, matrix));
    tires.castShadow = true;
    tires.receiveShadow = true;
    scene.add(tires);
  }
}

function buildServiceVehicles(
  scene: THREE.Scene,
  track: Track,
  box: THREE.BoxGeometry,
  materials: RaceDressingMaterials,
): void {
  const start = track.samples[0];
  const wheelGeometry = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10);
  const bodyColors = [0xd8d8d8, 0xc27a2c];

  bodyColors.forEach((color, vehicleIndex) => {
    const candidates = [
      { offset: 15 + vehicleIndex * 4, along: 10 + vehicleIndex * 6 },
      { offset: 15 + vehicleIndex * 4, along: -14 - vehicleIndex * 6 },
      { offset: 22 + vehicleIndex * 4, along: 10 + vehicleIndex * 6 },
      { offset: 22 + vehicleIndex * 4, along: -14 - vehicleIndex * 6 },
    ];
    const candidate = candidates.find((option) => {
      const position = start.position
        .clone()
        .addScaledVector(start.normal, option.offset)
        .addScaledVector(start.tangent, option.along);
      return isClearOfTrack(track, position, 9);
    });
    if (!candidate) {
      return;
    }
    const group = new THREE.Group();
    const position = start.position
      .clone()
      .addScaledVector(start.normal, candidate.offset)
      .addScaledVector(start.tangent, candidate.along);
    group.position.copy(position);
    group.rotation.y = Math.atan2(start.tangent.x, start.tangent.z);

    const bodyMaterial = new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2 });
    addBox(group, box, bodyMaterial, new THREE.Vector3(0, 0.55, 0), new THREE.Vector3(1.8, 0.7, 3.6));
    addBox(group, box, materials.dark, new THREE.Vector3(0, 1.15, -0.4), new THREE.Vector3(1.6, 0.7, 1.6));
    for (const x of [-0.85, 0.85]) {
      for (const z of [-1.2, 1.2]) {
        const wheel = new THREE.Mesh(wheelGeometry, materials.dark);
        wheel.position.set(x, 0.32, z);
        wheel.rotation.z = Math.PI / 2;
        wheel.castShadow = true;
        group.add(wheel);
      }
    }
    scene.add(group);
  });
}

function buildCones(scene: THREE.Scene, track: Track): void {
  const start = track.samples[0];
  const count = track.samples.length;
  const geometry = new THREE.ConeGeometry(0.18, 0.5, 6);
  const material = new THREE.MeshStandardMaterial({ color: 0xd06a1f, roughness: 0.8 });
  const matrices: THREE.Matrix4[] = [];

  for (let index = 0; index < 8; index += 1) {
    const sample = track.samples[(count - 6 + index * 2) % count];
    const position = sample.position.clone().addScaledVector(sample.normal, 8.5);
    if (!isClearOfTrack(track, position, 7)) {
      continue;
    }
    position.y = 0.25;
    matrices.push(new THREE.Matrix4().compose(position, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
  }
  for (let offset = 0; offset < 4; offset += 1) {
    const position = start.position
      .clone()
      .addScaledVector(start.normal, 9)
      .addScaledVector(start.tangent, -8 - offset * 2.5);
    if (!isClearOfTrack(track, position, 7)) {
      continue;
    }
    position.y = 0.25;
    matrices.push(new THREE.Matrix4().compose(position, new THREE.Quaternion(), new THREE.Vector3(1, 1, 1)));
  }

  if (matrices.length > 0) {
    const cones = new THREE.InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((matrix, index) => cones.setMatrixAt(index, matrix));
    cones.castShadow = true;
    scene.add(cones);
  }
}

export function buildRaceDressing(scene: THREE.Scene, track: Track): void {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const materials: RaceDressingMaterials = {
    metal: new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.5, metalness: 0.5 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.8 }),
    barrier: new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.6, metalness: 0.4 }),
    mesh: new THREE.MeshStandardMaterial({
      color: 0x9aa3ad,
      roughness: 0.8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    boards: [
      new THREE.MeshStandardMaterial({ color: 0x1f3a5f, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0x8a2432, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.7 }),
    ],
    braking: [
      new THREE.MeshStandardMaterial({ color: 0x2e6da4, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xd07a2c, roughness: 0.7 }),
      new THREE.MeshStandardMaterial({ color: 0xb03a2e, roughness: 0.7 }),
    ],
  };

  buildStartGantry(scene, track, box, materials);
  buildSafetyFencing(scene, track, box, materials);
  buildAdvertBoards(scene, track, box, materials);
  buildBrakingBoards(scene, track, box, materials);
  buildFlags(scene, track, box, materials);
  buildTireStacks(scene, track);
  buildServiceVehicles(scene, track, box, materials);
  buildCones(scene, track);
}
