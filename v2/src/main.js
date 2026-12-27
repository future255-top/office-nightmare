import './style.css';
import * as THREE from 'three';
import {createCalibrationScene, animateCalibrationScene, disposeCalibrationScene} from './scene.js';
import {loadDevSettings} from './settings.js';

const canvas = document.querySelector('#scene');
const viewport = document.querySelector('.viewport');
const status = document.querySelector('#status');
const fallback = document.querySelector('#fallback');
let renderer, calibration, resizeObserver, frame = 0, disposed = false;
let settings;
try { settings = loadDevSettings(window.localStorage); }
catch { settings = {version: 1, reducedMotion: false}; }
const reducedMotion = settings.reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function stop() {
  if (frame) cancelAnimationFrame(frame);
  frame = 0;
  resizeObserver?.disconnect();
}

function dispose() {
  if (disposed) return;
  disposed = true;
  stop();
  if (calibration) disposeCalibrationScene(calibration);
  renderer?.dispose();
}
function fail(message) {
  dispose();
  canvas.hidden = true;
  fallback.hidden = false;
  status.textContent = message;
  viewport.dataset.renderer = 'fallback';
}
function resize() {
  if (disposed) return;
  const {width, height} = viewport.getBoundingClientRect();
  if (width <= 0 || height <= 0) return;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(width, height, false);
  calibration.camera.aspect = width / height;
  calibration.camera.updateProjectionMatrix();
  renderer.render(calibration.scene, calibration.camera);
}
function tick(ms) {
  frame = 0;
  if (disposed) return;
  try {
    if (!reducedMotion) animateCalibrationScene(calibration, ms / 1e3);
    renderer.render(calibration.scene, calibration.camera);
    frame = requestAnimationFrame(tick);
  } catch {
    fail('Renderer sa zastavil; obnov stránku.');
  }
}
try {
  calibration = createCalibrationScene();
  renderer = new THREE.WebGLRenderer({canvas, antialias: true, alpha: false, powerPreference: 'high-performance'});
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    fail('WebGL kontext bol stratený; obnov stránku.');
  }, {once: true});
  resizeObserver = new ResizeObserver(() => {
    try { resize(); } catch { fail('Scénu sa nepodarilo prekresliť.'); }
  });
  resizeObserver.observe(viewport);
  resize();
  viewport.dataset.renderer = 'three';
  status.textContent = 'Three.js r' + THREE.REVISION + ' • testovacia 3D scéna';
  frame = requestAnimationFrame(tick);
} catch {
  fail('WebGL nie je dostupný.');
}
window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); });
if (import.meta.hot) import.meta.hot.dispose(dispose);

window.officeNightmaresStartup?.ready();
