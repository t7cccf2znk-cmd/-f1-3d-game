import { CONFIG } from './config';

export type SurfaceType = 'asphalt' | 'curb' | 'gravel' | 'grass';

export interface SurfaceSpec {
  readonly type: SurfaceType;
  readonly maxSpeed: number;
  readonly accelMultiplier: number;
  readonly rollingDeceleration: number;
  readonly aeroDrag: number;
  readonly gripMultiplier: number;
  readonly onTrackStyle: boolean;
}

const ASPHALT_HALF_WIDTH = CONFIG.track.width / 2 + 0.4;
const CURB_OUTER = ASPHALT_HALF_WIDTH + CONFIG.track.curbWidth;
const GRAVEL_OUTER = CURB_OUTER + CONFIG.track.gravelWidth;
const TRANSITION_WIDTH = 0.5;

const ASPHALT_SPEC: SurfaceSpec = {
  type: 'asphalt',
  maxSpeed: CONFIG.car.maxSpeed,
  accelMultiplier: 1,
  rollingDeceleration: CONFIG.car.rollingResistance,
  aeroDrag: CONFIG.car.aerodynamicDrag,
  gripMultiplier: 1,
  onTrackStyle: true,
};

const CURB_SPEC: SurfaceSpec = { ...ASPHALT_SPEC, type: 'curb' };

const GRAVEL_SPEC: SurfaceSpec = {
  type: 'gravel',
  maxSpeed: 14,
  accelMultiplier: 0.25,
  rollingDeceleration: 40,
  aeroDrag: 0,
  gripMultiplier: 0.25,
  onTrackStyle: false,
};

const GRASS_SPEC: SurfaceSpec = {
  type: 'grass',
  maxSpeed: CONFIG.car.grassMaxSpeed,
  accelMultiplier: CONFIG.car.grassGripMultiplier,
  rollingDeceleration: CONFIG.car.grassDeceleration,
  aeroDrag: 0,
  gripMultiplier: CONFIG.car.grassGripMultiplier,
  onTrackStyle: false,
};

const BANDS: readonly SurfaceSpec[] = [ASPHALT_SPEC, CURB_SPEC, GRAVEL_SPEC, GRASS_SPEC];
const BAND_MAX: readonly number[] = [ASPHALT_HALF_WIDTH, CURB_OUTER, GRAVEL_OUTER, Number.POSITIVE_INFINITY];
const BOUNDARIES: readonly number[] = [ASPHALT_HALF_WIDTH, CURB_OUTER, GRAVEL_OUTER];

function baseSpecAt(distance: number): SurfaceSpec {
  for (let index = 0; index < BANDS.length; index += 1) {
    if (distance <= BAND_MAX[index]) {
      return BANDS[index];
    }
  }
  return GRASS_SPEC;
}

function lerpSpec(inner: SurfaceSpec, outer: SurfaceSpec, t: number): SurfaceSpec {
  const mix = (a: number, b: number): number => a + (b - a) * t;
  return {
    type: t < 0.5 ? inner.type : outer.type,
    maxSpeed: mix(inner.maxSpeed, outer.maxSpeed),
    accelMultiplier: mix(inner.accelMultiplier, outer.accelMultiplier),
    rollingDeceleration: mix(inner.rollingDeceleration, outer.rollingDeceleration),
    aeroDrag: mix(inner.aeroDrag, outer.aeroDrag),
    gripMultiplier: mix(inner.gripMultiplier, outer.gripMultiplier),
    onTrackStyle: t < 0.5 ? inner.onTrackStyle : outer.onTrackStyle,
  };
}

export function surfaceSpecAt(lateral: number): SurfaceSpec {
  const distance = Math.abs(lateral);
  for (let index = 0; index < BOUNDARIES.length; index += 1) {
    const boundary = BOUNDARIES[index];
    if (Math.abs(distance - boundary) < TRANSITION_WIDTH / 2) {
      const t = (distance - (boundary - TRANSITION_WIDTH / 2)) / TRANSITION_WIDTH;
      return lerpSpec(BANDS[index], BANDS[index + 1], t);
    }
  }
  return baseSpecAt(distance);
}
