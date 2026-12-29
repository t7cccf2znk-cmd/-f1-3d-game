import * as THREE from 'three';
import { FrameTimer } from './engine/frameTimer';
import { Input } from './engine/input';
import { CONFIG } from './game/config';
import { createSession, disposeSession, type GameSession } from './game/session';
import type { RaceSettings } from './game/settings';
import { GameStorage } from './game/storage';
import { updateRaceDressingAnimations } from './game/racedressing';
import { Hud } from './ui/hud';
import { MenuController } from './ui/menu';
import { MenuShowcase } from './ui/showcase';
import './style.css';

const container = document.getElementById('app');
const hudElement = document.getElementById('hud');
if (!container || !hudElement) {
  throw new Error('Conteneurs HTML principaux introuvables');
}
const hudRoot = hudElement;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, CONFIG.graphics.pixelRatioCap));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x171a21);
container.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2500);
const input = new Input();
const frameTimer = new FrameTimer();
let session: GameSession | null = null;
let endShown = false;

function returnToMenu(): void {
  if (session) {
    disposeSession(session);
    session = null;
  }
  endShown = false;
  hud.hideEnd();
  hudRoot.hidden = true;
  menu.showBestTimes(storage.load().bestTimes);
  menu.open();
}

function startRace(settings: RaceSettings): void {
  storage.saveSettings(settings);
  if (session) {
    disposeSession(session);
  }
  session = createSession(settings, camera);
  endShown = false;
  hud.hideEnd();
  hudRoot.hidden = false;
  menu.close();
}

const storage = new GameStorage();
const savedState = storage.load();
const hud = new Hud(() => {
  session?.race.reset();
  endShown = false;
}, returnToMenu);

const menu = new MenuController({
  onStart: startRace,
  onSettingsChange: (settings) => storage.saveSettings(settings),
  onResetSettings: () => menu.setSettings(storage.resetSettings()),
});
menu.setSettings(savedState.settings);
menu.showBestTimes(savedState.bestTimes);

const showcase = new MenuShowcase(window.innerWidth / window.innerHeight);

document.addEventListener('visibilitychange', () => {
  const hidden = document.hidden;
  frameTimer.setPaused(hidden);
  session?.race.setPaused(hidden);
});

function frame(): void {
  const realDeltaTime = frameTimer.getDelta();
  const deltaTime = Math.min(realDeltaTime, 0.05);
  updateRaceDressingAnimations(performance.now() / 1000);

  if (session) {
    if (input.wasPressed('KeyC')) {
      session.cameraRig.toggle();
    }
    if (input.wasPressed('KeyR')) {
      session.race.resetPlayerToLastCheckpoint();
    }

    session.race.update(realDeltaTime, input);
    const standings = session.race.getStandings();
    session.telemetry.update(standings);
    session.cameraRig.update(session.player, deltaTime);
    hud.update({
      lap: session.race.lap,
      totalLaps: session.race.totalLaps,
      currentTime: session.race.displayCurrentLapTime,
      lastLap: session.race.lastLapTime,
      bestLap: session.race.bestLapTime,
      speed: session.player.speedKmh,
      position: standings.find((standing) => standing.isPlayer)?.position ?? 1,
      totalRacers: standings.length,
      phase: session.race.phase,
      startLights: session.race.startLights,
      countdown: session.race.countdown,
    });

    if (session.race.isComplete() && !endShown) {
      if (session.race.mode === 'timeTrial' && session.race.bestLapTime !== null) {
        const bestTimes = storage.saveBestLap(session.track.definition.id, session.race.bestLapTime);
        menu.showBestTimes(bestTimes);
      }
      hud.showEnd(standings, session.race.bestLapTime);
      endShown = true;
    }
    renderer.render(session.scene, camera);
  } else {
    showcase.update(deltaTime);
    renderer.render(showcase.scene, showcase.camera);
  }

  input.endFrame();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  showcase.resize(camera.aspect);
  renderer.setSize(window.innerWidth, window.innerHeight);
});

frame();
