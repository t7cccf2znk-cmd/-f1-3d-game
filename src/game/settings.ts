export type Difficulty = 'facile' | 'normal' | 'expert';
export type AssistanceLevel = 'off' | 'normal' | 'full';
export type RaceMode = 'quick' | 'timeTrial';

export interface RaceSettings {
  trackId: string;
  laps: number;
  difficulty: Difficulty;
  assistance: AssistanceLevel;
  brakingAssist: boolean;
  mode: RaceMode;
}

export interface BestTimeEntry {
  trackId: string;
  time: number;
}

export const DIFFICULTY_MULTIPLIERS: Record<Difficulty, number> = {
  facile: 0.92,
  normal: 0.96,
  expert: 1,
};

export const MIN_RACE_LAPS = 5;
export const MAX_RACE_LAPS = 10;

export const DEFAULT_RACE_SETTINGS: RaceSettings = {
  trackId: 'grand-prix',
  laps: 5,
  difficulty: 'normal',
  assistance: 'normal',
  brakingAssist: true,
  mode: 'quick',
};
