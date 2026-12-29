import { clamp } from '../engine/math';

export type TireCompound = 'soft' | 'medium' | 'hard';

export interface TireCompoundSpec {
  readonly baseGrip: number;
  readonly warmupRate: number;
  readonly coolRate: number;
  readonly optimalTempC: number;
  readonly optimalRangeC: number;
  readonly wearRate: number;
}

export const TIRE_COMPOUNDS: Record<TireCompound, TireCompoundSpec> = {
  soft: {
    baseGrip: 1.06,
    warmupRate: 1.4,
    coolRate: 0.8,
    optimalTempC: 95,
    optimalRangeC: 25,
    wearRate: 1.5,
  },
  medium: {
    baseGrip: 1,
    warmupRate: 1,
    coolRate: 1,
    optimalTempC: 90,
    optimalRangeC: 30,
    wearRate: 1,
  },
  hard: {
    baseGrip: 0.95,
    warmupRate: 0.7,
    coolRate: 1.2,
    optimalTempC: 85,
    optimalRangeC: 35,
    wearRate: 0.6,
  },
};

export const AMBIENT_TEMP_C = 25;
export const COLD_PRESSURE_BAR = 1.2;
export const MAX_WEAR = 1;

export interface TireState {
  compound: TireCompound;
  temperatureC: number;
  wear: number;
  pressureBar: number;
}

export interface TireLoad {
  speed: number;
  lateralAcceleration: number;
  slipAngle: number;
  braking: boolean;
  onTrack: boolean;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function createTireState(compound: TireCompound = 'medium'): TireState {
  return {
    compound,
    temperatureC: AMBIENT_TEMP_C,
    wear: 0,
    pressureBar: COLD_PRESSURE_BAR,
  };
}

export function tirePressure(state: TireState): number {
  const rise = (state.temperatureC - AMBIENT_TEMP_C) * 0.004;
  return clamp(COLD_PRESSURE_BAR + rise, 1, 2.2);
}

export function updateTireState(state: TireState, load: TireLoad, deltaTime: number): TireState {
  const spec = TIRE_COMPOUNDS[state.compound];
  const dt = Math.max(0, deltaTime);
  if (dt === 0) {
    return state;
  }

  const lateralLoad = Math.min(1.5, Math.abs(load.lateralAcceleration) / 30);
  const slipLoad = Math.min(1, Math.abs(load.slipAngle) * 4);
  const brakeLoad = load.braking ? 0.4 : 0;
  const surfaceFactor = load.onTrack ? 1 : 0.3;
  const sollicitation = (lateralLoad * 0.6 + slipLoad * 0.3 + brakeLoad) * surfaceFactor;

  const speedFactor = Math.min(1, Math.max(0, load.speed) / 50);
  const targetTemp =
    AMBIENT_TEMP_C +
    (spec.optimalTempC - AMBIENT_TEMP_C + 30) * sollicitation * (0.4 + 0.6 * speedFactor);
  const rate = targetTemp > state.temperatureC ? spec.warmupRate : spec.coolRate;
  const temperatureC =
    state.temperatureC + (targetTemp - state.temperatureC) * Math.min(1, rate * dt * 0.5);

  const thermalFactor =
    0.5 +
    0.5 * clamp01((state.temperatureC - AMBIENT_TEMP_C) / (spec.optimalTempC - AMBIENT_TEMP_C));
  const wear = Math.min(
    MAX_WEAR,
    state.wear + spec.wearRate * sollicitation * thermalFactor * dt * 0.012,
  );

  const next: TireState = { ...state, temperatureC, wear };
  next.pressureBar = tirePressure(next);
  return next;
}

export function tireGripFactor(state: TireState): number {
  const spec = TIRE_COMPOUNDS[state.compound];
  const tempDelta = Math.abs(state.temperatureC - spec.optimalTempC);
  const tempFactor = clamp(1 - Math.max(0, tempDelta - spec.optimalRangeC) / 60, 0.75, 1);
  const wearFactor = 1 - state.wear * 0.25;
  return clamp(spec.baseGrip * tempFactor * wearFactor, 0.6, 1.15);
}
