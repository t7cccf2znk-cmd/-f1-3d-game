import {
  DEFAULT_RACE_SETTINGS,
  MAX_RACE_LAPS,
  MIN_RACE_LAPS,
  type AssistanceLevel,
  type BestTimeEntry,
  type Difficulty,
  type RaceMode,
  type RaceSettings,
} from '../game/settings';
import { TRACK_DEFINITIONS } from '../game/trackDefinitions';
import { formatTime } from './hud';

interface MenuCallbacks {
  onStart: (settings: RaceSettings) => void;
  onSettingsChange?: (settings: RaceSettings) => void;
  onResetSettings?: () => void;
}

type MenuPanel = 'home' | 'quick' | 'timeTrial' | 'settings';

const PANELS: readonly MenuPanel[] = ['home', 'quick', 'timeTrial', 'settings'];

const DIFFICULTIES: readonly Difficulty[] = ['facile', 'normal', 'expert'];
const ASSISTANCES: readonly AssistanceLevel[] = ['off', 'normal', 'full'];

function requiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Élément HTML introuvable : ${id}`);
  }
  return element as T;
}

function readChoice<T extends string>(value: string, choices: readonly T[], fallback: T): T {
  return choices.includes(value as T) ? value as T : fallback;
}

function readTrackId(value: string): string {
  return TRACK_DEFINITIONS.some((definition) => definition.id === value)
    ? value
    : DEFAULT_RACE_SETTINGS.trackId;
}

export class MenuController {
  private settings: RaceSettings = { ...DEFAULT_RACE_SETTINGS };
  private readonly callbacks: MenuCallbacks;

  constructor(callbacks: MenuCallbacks) {
    this.callbacks = callbacks;
    this.populateSelects();
    this.bindEvents();
    this.syncControls();
    this.show('home');
  }

  getSettings(mode: RaceMode): RaceSettings {
    return { ...this.settings, mode };
  }

  setSettings(settings: RaceSettings): void {
    this.settings = { ...settings };
    this.syncControls();
  }

  open(): void {
    requiredElement('menu-screen').hidden = false;
    this.show('home');
  }

  close(): void {
    requiredElement('menu-screen').hidden = true;
  }

  show(panel: MenuPanel): void {
    for (const name of PANELS) {
      requiredElement(`${name}-panel`).hidden = name !== panel;
    }
    document.querySelectorAll<HTMLButtonElement>('.menu-tab[data-panel]').forEach((button) => {
      const selected = button.dataset.panel === panel;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-selected', String(selected));
    });
  }

  showBestTimes(entries: readonly BestTimeEntry[]): void {
    const container = requiredElement('time-trial-best');
    container.replaceChildren();
    if (entries.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Aucun chrono enregistré pour le moment.';
      container.append(empty);
      return;
    }

    const sorted = [...entries].sort((a, b) => a.time - b.time);
    for (const entry of sorted) {
      const definition = TRACK_DEFINITIONS.find((track) => track.id === entry.trackId);
      const row = document.createElement('div');
      const track = document.createElement('span');
      const time = document.createElement('strong');
      row.className = 'best-time-row';
      track.textContent = definition?.name ?? entry.trackId;
      time.textContent = formatTime(entry.time);
      row.append(track, time);
      container.append(row);
    }
  }

  private populateSelects(): void {
    for (const id of ['track-select', 'track-select-quick', 'time-track-select']) {
      const select = this.element<HTMLSelectElement>(id);
      select.replaceChildren();
      for (const definition of TRACK_DEFINITIONS) {
        select.append(new Option(`${definition.name} — ${definition.location}`, definition.id));
      }
    }
    for (const id of ['laps-select', 'time-laps-select']) {
      const select = this.element<HTMLSelectElement>(id);
      select.replaceChildren();
      for (let laps = MIN_RACE_LAPS; laps <= MAX_RACE_LAPS; laps += 1) {
        select.append(new Option(String(laps), String(laps)));
      }
    }
  }

  private bindEvents(): void {
    for (const id of ['track-select', 'track-select-quick']) {
      this.element(id).addEventListener('change', () => {
        this.settings = {
          ...this.settings,
          trackId: readTrackId(this.element<HTMLSelectElement>(id).value),
        };
        this.afterSettingsChange();
      });
    }
    for (const id of ['laps-select', 'difficulty-select', 'assistance-select', 'braking-assist']) {
      this.element(id).addEventListener('change', () => this.readQuickSettings());
    }
    for (const id of ['time-track-select', 'time-laps-select']) {
      this.element(id).addEventListener('change', () => this.readTimeSettings());
    }
    for (const id of ['settings-difficulty', 'settings-assistance', 'settings-braking-assist']) {
      this.element(id).addEventListener('change', () => this.readSettingsPanel());
    }

    document.querySelectorAll<HTMLButtonElement>('[data-panel]').forEach((button) => {
      button.addEventListener('click', () => {
        const panel = button.dataset.panel;
        if (PANELS.includes(panel as MenuPanel)) {
          this.show(panel as MenuPanel);
        }
      });
    });

    this.element<HTMLButtonElement>('play-button').addEventListener('click', () => {
      this.callbacks.onStart(this.getSettings('quick'));
    });
    this.element<HTMLButtonElement>('start-quick').addEventListener('click', () => {
      this.callbacks.onStart(this.getSettings('quick'));
    });
    this.element<HTMLButtonElement>('start-time-trial').addEventListener('click', () => {
      this.callbacks.onStart(this.getSettings('timeTrial'));
    });
    this.element<HTMLButtonElement>('reset-settings').addEventListener('click', () => {
      this.settings = { ...DEFAULT_RACE_SETTINGS };
      this.syncControls();
      this.callbacks.onResetSettings?.();
      this.callbacks.onSettingsChange?.({ ...this.settings });
    });
  }

  private readQuickSettings(): void {
    this.settings = {
      ...this.settings,
      laps: this.readLaps('laps-select'),
      difficulty: readChoice(
        this.element<HTMLSelectElement>('difficulty-select').value,
        DIFFICULTIES,
        this.settings.difficulty,
      ),
      assistance: readChoice(
        this.element<HTMLSelectElement>('assistance-select').value,
        ASSISTANCES,
        this.settings.assistance,
      ),
      brakingAssist: this.element<HTMLInputElement>('braking-assist').checked,
    };
    this.afterSettingsChange();
  }

  private readTimeSettings(): void {
    this.settings = {
      ...this.settings,
      trackId: readTrackId(this.element<HTMLSelectElement>('time-track-select').value),
      laps: this.readLaps('time-laps-select'),
    };
    this.afterSettingsChange();
  }

  private readSettingsPanel(): void {
    this.settings = {
      ...this.settings,
      difficulty: readChoice(
        this.element<HTMLSelectElement>('settings-difficulty').value,
        DIFFICULTIES,
        this.settings.difficulty,
      ),
      assistance: readChoice(
        this.element<HTMLSelectElement>('settings-assistance').value,
        ASSISTANCES,
        this.settings.assistance,
      ),
      brakingAssist: this.element<HTMLInputElement>('settings-braking-assist').checked,
    };
    this.afterSettingsChange();
  }

  private readLaps(id: string): number {
    const value = Number(this.element<HTMLSelectElement>(id).value);
    if (!Number.isFinite(value)) {
      return DEFAULT_RACE_SETTINGS.laps;
    }
    return Math.min(MAX_RACE_LAPS, Math.max(MIN_RACE_LAPS, Math.round(value)));
  }

  private afterSettingsChange(): void {
    this.syncControls();
    this.callbacks.onSettingsChange?.({ ...this.settings });
  }

  private syncControls(): void {
    this.element<HTMLSelectElement>('track-select').value = this.settings.trackId;
    this.element<HTMLSelectElement>('track-select-quick').value = this.settings.trackId;
    this.element<HTMLSelectElement>('time-track-select').value = this.settings.trackId;
    const definition = TRACK_DEFINITIONS.find((track) => track.id === this.settings.trackId)
      ?? TRACK_DEFINITIONS[0];
    requiredElement('current-track-name').textContent = definition.name;
    requiredElement('current-track-location').textContent = definition.location;
    requiredElement('home-laps-label').textContent = String(this.settings.laps);
    this.element<HTMLSelectElement>('laps-select').value = String(this.settings.laps);
    this.element<HTMLSelectElement>('time-laps-select').value = String(this.settings.laps);
    this.element<HTMLSelectElement>('difficulty-select').value = this.settings.difficulty;
    this.element<HTMLSelectElement>('settings-difficulty').value = this.settings.difficulty;
    this.element<HTMLSelectElement>('assistance-select').value = this.settings.assistance;
    this.element<HTMLSelectElement>('settings-assistance').value = this.settings.assistance;
    this.element<HTMLInputElement>('braking-assist').checked = this.settings.brakingAssist;
    this.element<HTMLInputElement>('settings-braking-assist').checked = this.settings.brakingAssist;
  }

  private element<T extends HTMLElement>(id: string): T {
    return requiredElement<T>(id);
  }
}
