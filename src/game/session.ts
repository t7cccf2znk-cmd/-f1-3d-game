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
  const scene = createScene(definition.id);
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

const CIRCUIT_ATMOSPHERE: Record<string, { sky: number; fog: number }> = {
  'grand-prix': { sky: 0x87b9e8, fog: 0x87b9e8 },
  cote: { sky: 0x9fc6e8, fog: 0xa8cbe8 },
  foret: { sky: 0x9fb59a, fog: 0xa3b89c },
  desert: { sky: 0xe8d3a8, fog: 0xe0cba0 },
};

function createScene(trackId: string): THREE.Scene {
  const scene = new THREE.Scene();
  const atmosphere = CIRCUIT_ATMOSPHERE[trackId] ?? CIRCUIT_ATMOSPHERE['grand-prix'];
  scene.background = new THREE.Color(atmosphere.sky);
  scene.fog = new THREE.Fog(atmosphere.fog, 250, 1100);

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
