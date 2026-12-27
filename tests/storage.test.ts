import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_RACE_SETTINGS } from '../src/game/settings';
import { GameStorage, STORAGE_KEY } from '../src/game/storage';

class MemoryStorage implements Storage {
  private readonly values = new Map<string, string>();

  get length(): number {
    return this.values.size;
  }

  clear(): void {
    this.values.clear();
  }

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  key(index: number): string | null {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

test('un stockage absent ou corrompu retourne les paramètres par défaut', () => {
  assert.deepEqual(new GameStorage(null).load().settings, DEFAULT_RACE_SETTINGS);

  const storage = new MemoryStorage();
  storage.setItem(STORAGE_KEY, '{corrompu');
  assert.deepEqual(new GameStorage(storage).load().settings, DEFAULT_RACE_SETTINGS);
});

test('les préférences sont rechargées après une nouvelle instance', () => {
  const storage = new MemoryStorage();
  const storageManager = new GameStorage(storage);
  const settings = {
    ...DEFAULT_RACE_SETTINGS,
    trackId: 'desert',
    laps: 8,
    difficulty: 'expert' as const,
    assistance: 'full' as const,
    brakingAssist: false,
    mode: 'timeTrial' as const,
  };

  storageManager.saveSettings(settings);
  assert.deepEqual(new GameStorage(storage).load().settings, settings);
});

test('seul le meilleur temps de chaque circuit est conservé', () => {
  const storageManager = new GameStorage(new MemoryStorage());
  storageManager.saveBestLap('cote', 42);
  storageManager.saveBestLap('cote', 43);
  storageManager.saveBestLap('cote', 41);
  storageManager.saveBestLap('foret', 50);

  assert.deepEqual(storageManager.load().bestTimes, [
    { trackId: 'cote', time: 41 },
    { trackId: 'foret', time: 50 },
  ]);
});
