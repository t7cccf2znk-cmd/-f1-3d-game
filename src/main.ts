import * as THREE from 'three';
import { CameraRig } from './engine/camera';
import { Input } from './engine/input';
import { FrameTimer } from './engine/frameTimer';
import { AICar } from './game/ai';
import { PlayerCar } from './game/car';
import { CONFIG } from './game/config';
import { RaceManager } from './game/race';
import { Track } from './game/track';
import { Hud } from './ui/hud';
import './style.css';

const container = document.getElementById('app');
if (!container) {
  throw new Error('Conteneur #app introuvable');
}

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, CONFIG.graphics.pixelRatioCap));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b9e8);
scene.fog = new THREE.Fog(0x87b9e8, 250, 1100);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2500);
const hemisphereLight = new THREE.HemisphereLight(0xcfe8ff, 0x486b37, 1.2);
scene.add(hemisphereLight);

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(180, 260, 120);
sun.castShadow = true;
sun.shadow.mapSize.set(CONFIG.graphics.shadowMapSize, CONFIG.graphics.shadowMapSize);
sun.shadow.camera.left = -350;
sun.shadow.camera.right = 350;
sun.shadow.camera.top = 350;
sun.shadow.camera.bottom = -350;
sun.shadow.camera.near = 1;
sun.shadow.camera.far = 800;
sun.shadow.bias = -0.0005;
scene.add(sun);
scene.add(sun.target);

const track = new Track(scene);
const player = new PlayerCar(scene);
const aiCars = CONFIG.ai.performance.map((_, index) => new AICar(scene, track, index));
const race = new RaceManager(track, player, aiCars);
const input = new Input();
const cameraRig = new CameraRig(camera, track);
let endShown = false;
const hud = new Hud(() => {
  race.reset();
  endShown = false;
});

const frameTimer = new FrameTimer();

document.addEventListener('visibilitychange', () => {
  const hidden = document.hidden;
  frameTimer.setPaused(hidden);
  race.setPaused(hidden);
});

function frame(): void {
  const realDeltaTime = frameTimer.getDelta();
  const cameraDeltaTime = Math.min(realDeltaTime, 0.05);

  if (input.wasPressed('KeyC')) {
    cameraRig.toggle();
  }
  if (input.wasPressed('KeyR')) {
    race.resetPlayerToLastCheckpoint();
  }

  race.update(realDeltaTime, input);
  const standings = race.getStandings();
  cameraRig.update(player, cameraDeltaTime);
  hud.update({
    lap: race.lap,
    totalLaps: CONFIG.race.laps,
    currentTime: race.displayCurrentLapTime,
    lastLap: race.lastLapTime,
    bestLap: race.bestLapTime,
    speed: player.speedKmh,
    position: standings.find((standing) => standing.isPlayer)?.position ?? 1,
    totalRacers: standings.length,
  });

  if (race.isComplete() && !endShown) {
    hud.showEnd(standings, race.bestLapTime);
    endShown = true;
  }

  renderer.render(scene, camera);
  input.endFrame();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

frame();
