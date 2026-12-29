import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { MenuShowcase } from '../src/ui/showcase';

test('la présentation du menu expose une scène avec la monoplace', () => {
  const showcase = new MenuShowcase(16 / 9);
  let meshes = 0;
  showcase.scene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      meshes += 1;
    }
  });
  assert.ok(meshes >= 10, 'la monoplace et son décor doivent être présents');
  assert.equal(showcase.camera.aspect, 16 / 9);
});

test('la monoplace tourne au fil du temps', () => {
  const showcase = new MenuShowcase(1);
  const before = showcase.carAngle;
  showcase.update(1 / 60);
  assert.ok(showcase.carAngle > before);
});

test('le redimensionnement met à jour le ratio de la caméra', () => {
  const showcase = new MenuShowcase(1);
  showcase.resize(2);
  assert.equal(showcase.camera.aspect, 2);
});
