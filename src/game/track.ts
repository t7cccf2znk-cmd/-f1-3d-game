import * as THREE from 'three';
import { lerp, noise2D, wrap } from '../engine/math';
import { CONFIG } from './config';
import { buildEnvironment } from './environment';
import { buildRaceDressing } from './racedressing';
import { terrainRelief } from './terrain';
import { TRACK_DEFINITIONS, type TrackDefinition } from './trackDefinitions';

export interface TrackSample {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
  curvature: number;
  distance: number;
}

export interface TrackPose {
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  normal: THREE.Vector3;
  curvature: number;
  distance: number;
}

export interface NearestTrackSample {
  index: number;
  sample: TrackSample;
  lateral: number;
  distance: number;
  onTrack: boolean;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export class Track {
  readonly curve: THREE.CatmullRomCurve3;
  readonly samples: TrackSample[];
  readonly length: number;
  readonly checkpoints: number[];
  readonly definition: TrackDefinition;

  constructor(scene: THREE.Scene, definition: TrackDefinition = TRACK_DEFINITIONS[0]) {
    this.definition = definition;
    const points = definition.controlPoints.map(([x, z]) => new THREE.Vector3(x, 0, z));
    this.curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.5);
    this.length = this.curve.getLength();
    this.samples = [];

    const count = CONFIG.track.samples;
    for (let index = 0; index < count; index += 1) {
      const t = index / count;
      const position = this.curve.getPointAt(t);
      const tangent = this.curve.getTangentAt(t).normalize();
      const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
      this.samples.push({
        position,
        tangent,
        normal,
        curvature: 0,
        distance: (index / count) * this.length,
      });
    }

    this.computeCurvature();
    this.checkpoints = [0.25, 0.5, 0.75].map((fraction) => Math.round(fraction * count) % count);
    this.buildMeshes(scene);
    buildEnvironment(scene, this);
    buildRaceDressing(scene, this);
  }

  private computeCurvature(): void {
    const count = this.samples.length;
    const spacing = this.length / count;
    const rawCurvature = this.samples.map(() => 0);

    // La courbure signée est l'angle entre deux tangentes divisé par la distance.
    // Elle sert à limiter le braquage efficace et à calculer la vitesse des IA.
    for (let index = 0; index < count; index += 1) {
      const previous = this.samples[(index - 1 + count) % count].tangent;
      const next = this.samples[(index + 1) % count].tangent;
      const cross = previous.x * next.z - previous.z * next.x;
      const dot = previous.x * next.x + previous.z * next.z;
      rawCurvature[index] = Math.atan2(cross, dot) / (2 * spacing);
    }

    for (let index = 0; index < count; index += 1) {
      let sum = 0;
      for (let offset = -3; offset <= 3; offset += 1) {
        sum += rawCurvature[(index + offset + count) % count];
      }
      this.samples[index].curvature = sum / 7;
    }
  }

  nearest(position: THREE.Vector3): NearestTrackSample {
    let bestIndex = 0;
    let bestDistanceSquared = Number.POSITIVE_INFINITY;

    for (let index = 0; index < this.samples.length; index += 1) {
      const samplePosition = this.samples[index].position;
      const dx = position.x - samplePosition.x;
      const dz = position.z - samplePosition.z;
      const distanceSquared = dx * dx + dz * dz;
      if (distanceSquared < bestDistanceSquared) {
        bestDistanceSquared = distanceSquared;
        bestIndex = index;
      }
    }

    const sample = this.samples[bestIndex];
    const dx = position.x - sample.position.x;
    const dz = position.z - sample.position.z;
    const lateral = dx * sample.normal.x + dz * sample.normal.z;
    const along = dx * sample.tangent.x + dz * sample.tangent.z;

    return {
      index: bestIndex,
      sample,
      lateral,
      distance: wrap(sample.distance + along, this.length),
      onTrack: Math.abs(lateral) <= CONFIG.track.width / 2 + 0.4,
    };
  }

  getPoseAtDistance(distance: number, lateralOffset = 0): TrackPose {
    const wrappedDistance = wrap(distance, this.length);
    const count = this.samples.length;
    const exactIndex = (wrappedDistance / this.length) * count;
    const index = Math.floor(exactIndex) % count;
    const nextIndex = (index + 1) % count;
    const amount = exactIndex - Math.floor(exactIndex);
    const current = this.samples[index];
    const next = this.samples[nextIndex];
    const tangent = current.tangent.clone().lerp(next.tangent, amount).normalize();
    const normal = current.normal.clone().lerp(next.normal, amount).normalize();
    const position = current.position.clone().lerp(next.position, amount).addScaledVector(normal, lateralOffset);

    return {
      position,
      tangent,
      normal,
      curvature: lerp(current.curvature, next.curvature, amount),
      distance: wrappedDistance,
    };
  }

  private buildMeshes(scene: THREE.Scene): void {
    const groundGeometry = new THREE.PlaneGeometry(
      CONFIG.track.groundSize,
      CONFIG.track.groundSize,
      64,
      64,
    );
    const grassDark = new THREE.Color(0x3f6b3a);
    const grassLight = new THREE.Color(0x5a8a4f);
    const groundColors: number[] = [];
    const groundPositions = groundGeometry.getAttribute('position');
    for (let index = 0; index < groundPositions.count; index += 1) {
      const x = groundPositions.getX(index);
      const y = groundPositions.getY(index);
      const broad = noise2D(x * 0.004, y * 0.004) - 0.5;
      const fine = noise2D(x * 0.05, y * 0.05) - 0.5;
      const tint = clamp01(0.5 + broad * 0.9 + fine * 0.35);
      const color = grassDark.clone().lerp(grassLight, tint);
      groundColors.push(color.r, color.g, color.b);
      groundPositions.setZ(index, terrainRelief(x, -y, this));
    }
    groundGeometry.setAttribute('color', new THREE.Float32BufferAttribute(groundColors, 3));
    groundGeometry.computeVertexNormals();
    const ground = new THREE.Mesh(
      groundGeometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    scene.add(ground);

    this.buildRoad(scene);
    this.buildGrassVerge(scene);
    this.buildCurbs(scene);
    this.buildStartLine(scene);
  }

  private buildRoad(scene: THREE.Scene): void {
    const bands = 4;
    const stride = bands + 1;
    const halfWidth = CONFIG.track.width / 2;
    const asphaltDark = new THREE.Color(0x2c2e34);
    const asphaltLight = new THREE.Color(0x3d4046);
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    for (let index = 0; index < this.samples.length; index += 1) {
      const sample = this.samples[index];
      const gum = Math.min(1, Math.abs(sample.curvature) * 90);
      for (let band = 0; band <= bands; band += 1) {
        const ratio = band / bands;
        const lateral = (ratio - 0.5) * 2 * halfWidth;
        const position = sample.position.clone().addScaledVector(sample.normal, lateral);
        positions.push(position.x, 0.02, position.z);
        const grain = noise2D(index * 0.37, band * 1.7) - 0.5;
        const centerFactor = 1 - Math.abs(ratio - 0.5) * 2;
        const tint = clamp01(0.5 + grain * 0.7 - gum * centerFactor * 0.7);
        const color = asphaltDark.clone().lerp(asphaltLight, tint);
        colors.push(color.r, color.g, color.b);
      }
    }

    for (let index = 0; index < this.samples.length; index += 1) {
      const next = (index + 1) % this.samples.length;
      for (let band = 0; band < bands; band += 1) {
        const currentLeft = index * stride + band;
        const currentRight = currentLeft + 1;
        const nextLeft = next * stride + band;
        const nextRight = nextLeft + 1;
        indices.push(currentLeft, nextLeft, currentRight, currentRight, nextLeft, nextRight);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const road = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.95,
        metalness: 0.05,
        side: THREE.DoubleSide,
      }),
    );
    road.receiveShadow = true;
    scene.add(road);
  }

  private buildGrassVerge(scene: THREE.Scene): void {
    const innerOffset = CONFIG.track.width / 2 + CONFIG.track.curbWidth;
    const outerOffset = innerOffset + 1.8;
    const vergeBase = new THREE.Color(0x5f9150);
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    for (const side of [-1, 1]) {
      const baseIndex = positions.length / 3;
      for (let index = 0; index < this.samples.length; index += 1) {
        const sample = this.samples[index];
        const inner = sample.position.clone().addScaledVector(sample.normal, side * innerOffset);
        const outer = sample.position.clone().addScaledVector(sample.normal, side * outerOffset);
        positions.push(inner.x, -0.03, inner.z, outer.x, -0.03, outer.z);
        const tint = 0.96 + noise2D(index * 0.53, side * 3.1) * 0.08;
        const color = vergeBase.clone().multiplyScalar(tint);
        colors.push(color.r, color.g, color.b, color.r, color.g, color.b);
      }
      for (let index = 0; index < this.samples.length; index += 1) {
        const next = (index + 1) % this.samples.length;
        const inner = baseIndex + index * 2;
        const outer = inner + 1;
        const nextInner = baseIndex + next * 2;
        const nextOuter = nextInner + 1;
        indices.push(inner, nextInner, outer, outer, nextInner, nextOuter);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const verge = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }),
    );
    verge.receiveShadow = true;
    scene.add(verge);
  }

  private buildCurbs(scene: THREE.Scene): void {
    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];
    const red = new THREE.Color(0xa93226);
    const white = new THREE.Color(0xe8e4dc);
    const halfWidth = CONFIG.track.width / 2;

    const addQuad = (
      a: THREE.Vector3,
      b: THREE.Vector3,
      c: THREE.Vector3,
      d: THREE.Vector3,
      color: THREE.Color,
    ): void => {
      const index = positions.length / 3;
      for (const vertex of [a, b, c, d]) {
        positions.push(vertex.x, vertex.y, vertex.z);
        colors.push(color.r, color.g, color.b);
      }
      indices.push(index, index + 1, index + 2, index + 2, index + 1, index + 3);
    };

    for (let index = 0; index < this.samples.length; index += 1) {
      const current = this.samples[index];
      if (Math.abs(current.curvature) < CONFIG.track.curbThreshold) {
        continue;
      }
      const next = this.samples[(index + 1) % this.samples.length];
      const baseColor = Math.floor(index / 4) % 2 === 0 ? red : white;
      const wear = 0.95 + noise2D(index * 0.71, 5.3) * 0.1;
      const color = baseColor.clone().multiplyScalar(wear);

      for (const side of [-1, 1]) {
        const innerCurrent = current.position.clone().addScaledVector(current.normal, side * halfWidth);
        const innerNext = next.position.clone().addScaledVector(next.normal, side * halfWidth);
        const outerCurrent = current.position
          .clone()
          .addScaledVector(current.normal, side * (halfWidth + CONFIG.track.curbWidth));
        const outerNext = next.position
          .clone()
          .addScaledVector(next.normal, side * (halfWidth + CONFIG.track.curbWidth));
        innerCurrent.y = 0.05;
        innerNext.y = 0.05;
        outerCurrent.y = 0.11;
        outerNext.y = 0.11;
        addQuad(innerCurrent, innerNext, outerCurrent, outerNext, color);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const curbs = new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }),
    );
    curbs.receiveShadow = true;
    scene.add(curbs);
  }

  private buildStartLine(scene: THREE.Scene): void {
    const start = this.samples[0];
    const cells = 12;
    const cellWidth = CONFIG.track.width / cells;

    for (let index = 0; index < cells; index += 1) {
      const cell = new THREE.Mesh(
        new THREE.BoxGeometry(cellWidth, 0.035, 2),
        new THREE.MeshStandardMaterial({ color: index % 2 === 0 ? 0x111111 : 0xf5f5f5 }),
      );
      const offset = (index - (cells - 1) / 2) * cellWidth;
      cell.position.copy(start.position).addScaledVector(start.normal, offset);
      cell.position.y = 0.09;
      cell.rotation.y = Math.atan2(start.tangent.x, start.tangent.z);
      cell.receiveShadow = true;
      scene.add(cell);
    }
  }
}
