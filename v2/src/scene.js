import * as THREE from 'three';

/**
 * Calibration scene only. Each marker checks spatial position, depth, shading
 * and independent animation. It is intentionally not an authored game model.
 */
export function createCalibrationScene() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x252731);
  const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 100);
  camera.position.set(6.7, 5.2, 9.5);
  camera.lookAt(0, 0.9, 0);
  scene.add(new THREE.HemisphereLight(0xffe9cf, 0x5d6680, 2.25));
  const light = new THREE.DirectionalLight(0xffe4ba, 2.4);
  light.position.set(-4, 8, 4);
  scene.add(light);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshStandardMaterial({ color: 0x343b44, roughness: 0.92 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const grid = new THREE.GridHelper(16, 16, 0x64636a, 0x454954);
  grid.position.y = 0.015;
  scene.add(grid);

  const markers = [];
  const specs = [
    {id: 'slot-left', x: -2, z: 1.4, radius: 0.48, color: 0x5684c0},
    {id: 'slot-center', x: 0, z: 1.7, radius: 0.48, color: 0xcb5557},
    {id: 'slot-right', x: 2, z: 1.4, radius: 0.48, color: 0xe7a350},
    {id: 'boss-slot', x: 0, z: -2.05, radius: 1.15, color: 0x52ab83}
  ];
  for (const [i, spec] of specs.entries()) {
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(spec.radius, 0),
      new THREE.MeshStandardMaterial({ color: spec.color, flatShading: true, roughness: 0.72 })
    );
    mesh.name = spec.id;
    mesh.position.set(spec.x, spec.radius + 0.2, spec.z);
    const baseY = mesh.position.y;
    scene.add(mesh);
    markers.push({mesh, baseY, phase: i * 0.75});
  }
  return {scene, camera, markers};
}

export function animateCalibrationScene(calibration, elapsedSeconds) {
  for (const marker of calibration.markers) {
    marker.mesh.rotation.y = elapsedSeconds * 0.45 + marker.phase;
    marker.mesh.position.y = marker.baseY + Math.sin(elapsedSeconds * 1.9 + marker.phase) * 0.09;
  }
}

export function disposeCalibrationScene(calibration) {
  const geometries = new Set(), materials = new Set();
  calibration.scene.traverse(obj => {
    if (obj.geometry) geometries.add(obj.geometry);
    if (obj.material) {
      for (const material of Array.isArray(obj.material) ? obj.material : [obj.material]) materials.add(material);
    }
  });
  geometries.forEach(geometry => geometry.dispose());
  materials.forEach(material => material.dispose());
}
