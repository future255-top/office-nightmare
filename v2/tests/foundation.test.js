import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createCalibrationScene, animateCalibrationScene, disposeCalibrationScene} from '../src/scene.js';
import {DEV_SETTINGS_KEY, loadDevSettings, saveDevSettings} from '../src/settings.js';

test('calibration scene uses real Three.js scene, camera and four independent geometry slots', () => {
  const c = createCalibrationScene();
  assert.ok(c.scene instanceof THREE.Scene);
  assert.ok(c.camera instanceof THREE.PerspectiveCamera);
  assert.equal(c.markers.length, 4);
  assert.equal(new Set(c.markers.map(m => m.mesh.name)).size, 4);
  assert.ok(c.markers.every(m => m.mesh instanceof THREE.Mesh && m.mesh.material.flatShading));
  assert.equal(THREE.REVISION, '180');
  disposeCalibrationScene(c);
});
test('calibration markers animate independently without changing horizontal placement', () => {
  const c = createCalibrationScene();
  const positions = c.markers.map(m => [m.mesh.position.x, m.mesh.position.z]);
  animateCalibrationScene(c, 1.1);
  assert.deepEqual(c.markers.map(m => [m.mesh.position.x, m.mesh.position.z]), positions);
  const values = c.markers.map(m => m.mesh.rotation.y);
  assert.equal(new Set(values).size, 4);
  animateCalibrationScene(c, 2.1);
  assert.notDeepEqual(c.markers.map(m => m.mesh.rotation.y), values);
  disposeCalibrationScene(c);
});
test('scene disposal releases geometry and materials', () => {
  const c = createCalibrationScene();
  let disposed = 0;
  c.markers.forEach(m => {
    m.mesh.geometry.addEventListener('dispose', () => disposed++);
    m.mesh.material.addEventListener('dispose', () => disposed++);
  });
  disposeCalibrationScene(c);
  assert.equal(disposed, 8);
});
test('isolated settings never touch the v1.x profile key', () => {
  const legacy = 'office-nightmare-profile-v3';
  const map = new Map([[legacy, '{"coins":77}']]);
  const storage = {getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value)};
  assert.deepEqual(loadDevSettings(storage), {version:1,reducedMotion:false});
  assert.equal(saveDevSettings(storage, {reducedMotion:true}), true);
  assert.equal(map.get(legacy), '{"coins":77}');
  assert.deepEqual(loadDevSettings(storage), {version:1,reducedMotion:true});
  map.set(DEV_SETTINGS_KEY, 'broken data');
  assert.equal(loadDevSettings(storage).reducedMotion, false);
});
test('blocked storage and invalid settings do not crash', () => {
  const storage = {getItem() {throw Error('disabled')}, setItem() {throw Error('disabled')}};
  assert.deepEqual(loadDevSettings(storage), {version:1,reducedMotion:false});
  assert.equal(saveDevSettings(storage, {reducedMotion:true}), false);
  assert.equal(saveDevSettings(storage, {reducedMotion:'yes'}), false);
});
