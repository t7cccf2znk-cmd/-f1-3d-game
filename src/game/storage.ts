import {
  DEFAULT_RACE_SETTINGS,
  MAX_RACE_LAPS,
  MIN_RACE_LAPS,
  type AssistanceLevel,
  type BestTimeEntry,
  type Difficulty,
  type RaceMode,
  type RaceSettings,
} from './settings';
import { TRACK_DEFINITIONS } from './trackDefinitions';

export const STORAGE_KEY = 'f1-3d-game-phase2-v1';

export interface StoredGameState {
  settings: RaceSettings;
  bestTimes: BestTimeEntry[];
}

const DIFFICULTIES: readonly Difficulty[] = ['facile', 'normal', 'expert'];
const ASSISTANCES: readonly AssistanceLevel[] = ['off', 'normal', 'full'];
const MODES: readonly RaceMode[] = ['quick', 'timeTrial'];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readChoice<T extends string>(value: unknown, choices: readonly T[], fallback: T): T {
  return typeof value === 'string' && choices.includes(value as T) ? value as T : fallback;
}

function defaultState(): StoredGameState {
  return { settings: { ...DEFAULT_RACE_SETTINGS }, bestTimes: [] };
}

function sanitizeSettings(value: unknown): RaceSettings {
  const fallback = DEFAULT_RACE_SETTINGS;
  if (!isRecord(value)) {
    return { ...fallback };
  }

  const trackId = typeof value.trackId === 'string'
    && TRACK_DEFINITIONS.some((definition) => definition.id === value.trackId)
    ? value.trackId
    : fallback.trackId;
  const laps = typeof value.laps === 'number' && Number.isFinite(value.laps)
    ? Math.min(MAX_RACE_LAPS, Math.max(MIN_RACE_LAPS, Math.round(value.laps)))
    : fallback.laps;

  return {
    trackId,
    laps,
    difficulty: readChoice(value.difficulty, DIFFICULTIES, fallback.difficulty),
    assistance: readChoice(value.assistance, ASSISTANCES, fallback.assistance),
    brakingAssist: typeof value.brakingAssist === 'boolean'
      ? value.brakingAssist
      : fallback.brakingAssist,
    mode: readChoice(value.mode, MODES, fallback.mode),
  };
}

function sanitizeBestTimes(value: unknown): BestTimeEntry[] {
  if (!Array.isArray(value)) {
    return [];
  }

  const bestByTrack = new Map<string, number>();
  for (const entry of value) {
    if (
      !isRecord(entry)
      || typeof entry.trackId !== 'string'
      || typeof entry.time !== 'number'
      || !Number.isFinite(entry.time)
      || entry.time <= 0
      || !TRACK_DEFINITIONS.some((definition) => definition.id === entry.trackId)
    ) {
      continue;
    }
    const current = bestByTrack.get(entry.trackId);
    if (current === undefined || entry.time < current) {
      bestByTrack.set(entry.trackId, entry.time);
    }
  }

  const result: BestTimeEntry[] = [];
  for (const definition of TRACK_DEFINITIONS) {
    const time = bestByTrack.get(definition.id);
    if (time !== undefined) {
      result.push({ trackId: definition.id, time });
    }
  }
  return result;
}

function browserStorage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

export class GameStorage {
  private readonly storage: Storage | null;

  constructor(storage?: Storage | null) {
    this.storage = storage === undefined ? browserStorage() : storage;
  }

  load(): StoredGameState {
    if (!this.storage) {
      return defaultState();
    }

    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) {
        return defaultState();
      }
      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed)) {
        return defaultState();
      }
      return {
        settings: sanitizeSettings(parsed.settings),
        bestTimes: sanitizeBestTimes(parsed.bestTimes),
      };
    } catch {
      return defaultState();
    }
  }

  saveSettings(settings: RaceSettings): void {
    const state = this.readForWrite();
    this.write({ settings: sanitizeSettings(settings), bestTimes: state.bestTimes });
  }

  saveBestLap(trackId: string, time: number): BestTimeEntry[] {
    const state = this.readForWrite();
    if (
      !TRACK_DEFINITIONS.some((definition) => definition.id === trackId)
      || !Number.isFinite(time)
      || time <= 0
    ) {
      return state.bestTimes;
    }

    const current = state.bestTimes.find((entry) => entry.trackId === trackId);
    if (current && current.time <= time) {
      return state.bestTimes;
    }

    const bestTimes = sanitizeBestTimes([
      ...state.bestTimes.filter((entry) => entry.trackId !== trackId),
      { trackId, time },
    ]);
    this.write({ ...state, bestTimes });
    return bestTimes;
  }

  resetSettings(): RaceSettings {
    const settings = { ...DEFAULT_RACE_SETTINGS };
    this.saveSettings(settings);
    return settings;
  }

  private readForWrite(): StoredGameState {
    return this.load();
  }

  private write(state: StoredGameState): void {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      return;
    }
  }
}
