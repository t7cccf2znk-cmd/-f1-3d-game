import type { Standing } from '../game/race';

export interface HudState {
  lap: number;
  totalLaps: number;
  currentTime: number;
  lastLap: number | null;
  bestLap: number | null;
  speed: number;
  position: number;
  totalRacers: number;
}

function requiredElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Élément HTML introuvable : ${id}`);
  }
  return element as T;
}

export function formatTime(value: number | null): string {
  if (value === null || !Number.isFinite(value)) {
    return '--:--.---';
  }
  const minutes = Math.floor(value / 60);
  const seconds = Math.floor(value % 60);
  const milliseconds = Math.floor((value % 1) * 1000);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
}

export function resultTimeLabel(standing: Standing): string {
  return standing.dnf ? 'Abandon' : formatTime(standing.finishTime);
}

export function resultGapLabel(standing: Standing): string {
  if (standing.dnf) {
    return 'DNF';
  }
  return standing.position === 1 ? 'Vainqueur' : `Écart : +${formatTime(standing.gapToWinner)}`;
}

export class Hud {
  private readonly lapElement: HTMLElement;
  private readonly currentTimeElement: HTMLElement;
  private readonly lastLapElement: HTMLElement;
  private readonly bestLapElement: HTMLElement;
  private readonly speedElement: HTMLElement;
  private readonly positionElement: HTMLElement;
  private readonly endScreen: HTMLDivElement;
  private readonly finalClassification: HTMLOListElement;
  private readonly finalSummary: HTMLParagraphElement;
  private readonly replayButton: HTMLButtonElement;

  constructor(onReplay: () => void) {
    this.lapElement = requiredElement('lap');
    this.currentTimeElement = requiredElement('current-time');
    this.lastLapElement = requiredElement('last-lap');
    this.bestLapElement = requiredElement('best-lap');
    this.speedElement = requiredElement('speed');
    this.positionElement = requiredElement('position');
    this.endScreen = requiredElement('end-screen');
    this.finalClassification = requiredElement('final-classification');
    this.finalSummary = requiredElement('final-summary');
    this.replayButton = requiredElement('replay-button');

    this.replayButton.addEventListener('click', () => {
      this.endScreen.hidden = true;
      onReplay();
    });
  }

  update(state: HudState): void {
    this.lapElement.textContent = `TOUR ${state.lap}/${state.totalLaps}`;
    this.currentTimeElement.textContent = formatTime(state.currentTime);
    this.lastLapElement.textContent = formatTime(state.lastLap);
    this.bestLapElement.textContent = formatTime(state.bestLap);
    this.speedElement.textContent = Math.round(state.speed).toString();
    this.positionElement.textContent = `${state.position}/${state.totalRacers}`;
  }

  showEnd(standings: Standing[], bestLap: number | null): void {
    this.finalClassification.replaceChildren();
    for (const standing of standings) {
      const item = document.createElement('li');
      const name = document.createElement('span');
      const time = document.createElement('span');
      const gap = document.createElement('span');
      name.textContent = standing.name;
      time.textContent = resultTimeLabel(standing);
      gap.textContent = resultGapLabel(standing);
      item.append(name, time, gap);
      this.finalClassification.append(item);
    }

    const player = standings.find((standing) => standing.isPlayer);
    this.finalSummary.textContent = `Temps total : ${formatTime(player?.finishTime ?? null)} · Meilleur tour : ${formatTime(bestLap)}`;
    this.endScreen.hidden = false;
  }
}
