import * as THREE from 'three';
import { noise2D } from '../engine/math';
import type { Track } from './track';

const FLAT_RADIUS = 40;
const BLEND_RADIUS = 70;

export function terrainRelief(x: number, z: number, track: Track): number {
  const nearest = track.nearest(new THREE.Vector3(x, 0, z));
  const distance = Math.abs(nearest.lateral);
  if (distance <= FLAT_RADIUS) {
    return 0;
  }
  const t = Math.min(1, (distance - FLAT_RADIUS) / (BLEND_RADIUS - FLAT_RADIUS));
  const broad = noise2D(x * 0.006, z * 0.006);
  const detail = noise2D(x * 0.02, z * 0.02);
  const amplitude = 4 + broad * 10 + detail * 3;
  return t * t * amplitude;
}
