import * as THREE from 'three';
import { CameraRig } from '../engine/camera';
import { AICar } from './ai';
import { PlayerCar } from './car';
import { CONFIG } from './config';
import { RaceManager } from './race';
import { RaceTelemetry } from './telemetry';
import { DIFFICULTY_MULTIPLIERS, type RaceSettings } from './settings';
import { Track } from './track';
import { TRACK_DEFINITIONS } from './trackDefinitions';

export interface GameSession {
  scene: THREE.Scene;
  track: Track;
  player: PlayerCar;
  aiCars: readonly AICar[];
  race: RaceManager;
  telemetry: RaceTelemetry;
  cameraRig: CameraRig;
}

export function createSession(settings: RaceSettings, camera: THREE.PerspectiveCamera): GameSession {
  const definition = TRACK_DEFINITIONS.find((track) => track.id === settings.trackId)
    ?? TRACK_DEFINITIONS[0];
  const scene = createScene();
  const track = new Track(scene, definition);
  const player = new PlayerCar(scene);
  player.setDrivingAssistance(settings.assistance, settings.brakingAssist);
  const performance = DIFFICULTY_MULTIPLIERS[settings.difficulty];
  const aiCars = settings.mode === 'quick'
    ? [0, 1, 2].map((index) => new AICar(scene, track, index, {
      performance,
      totalLaps: settings.laps,
    }))
    : [];
  const race = new RaceManager(track, player, aiCars, { settings, countdown: true });
  const telemetry = new RaceTelemetry(race, race.totalLaps);
  const cameraRig = new CameraRig(camera, track);

  return { scene, track, player, aiCars, race, telemetry, cameraRig };
}

export function disposeSession(session: GameSession): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();

  session.scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      geometries.add(object.geometry);
      if (Array.isArray(object.material)) {
        for (const material of object.material) {
          materials.add(material);
        }
      } else {
        materials.add(object.material);
      }
    }
  });

  for (const geometry of geometries) {
    geometry.dispose();
  }
  for (const material of materials) {
    material.dispose();
  }
  session.scene.clear();
}

function createScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87b9e8);
  scene.fog = new THREE.Fog(0x87b9e8, 250, 1100);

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

  return scene;
}
