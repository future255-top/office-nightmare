import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';

// Test-only neutral fixture. Nothing is imported into the game.
function expect(condition, message) { if (!condition) throw new Error(message); }
function meshOf(root) {
  let mesh; root.traverse(o => { if (o.isSkinnedMesh) mesh = o; });
  expect(mesh, 'missing skinned mesh'); return mesh;
}
function pose(mesh) {
  let root=mesh; while(root.parent) root=root.parent; root.updateMatrixWorld(true);
  mesh.skeleton.update();
  return Array.from({length:mesh.geometry.attributes.position.count},
    (_,i) => mesh.getVertexPosition(i,new THREE.Vector3()));
}
function distance(a,b) { return Math.max(...a.map((p,i)=>p.distanceTo(b[i]))); }
function pixelsDifference(a,b) {
  let changed=0, nonBackground=0;
  for (let i=0;i<a.length;i+=4) {
    if (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>12) changed++;
    if (a[i+1]>a[i]+12) nonBackground++;
  }
  return {changed,nonBackground};
}

window.runProbe=async function runProbe() {
  const gltf=await new GLTFLoader().loadAsync('/__pipeline_probe.glb');
  const root=gltf.scene, mesh=meshOf(root);
  expect(mesh.skeleton.bones.length===2,'two-bone skin');
  expect(mesh.material.isMeshStandardMaterial,'PBR material');
  expect(Math.abs(mesh.material.roughness-.72)<.001,'roughness');
  expect(Math.abs(mesh.material.metalness-.08)<.001,'metallic');
  const weights=mesh.geometry.attributes.skinWeight;
  expect(weights.count===mesh.geometry.attributes.position.count,'weights coverage');
  for(let i=0;i<weights.count;i++) {
    const w=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)];
    expect(w.every(Number.isFinite)&&Math.abs(w.reduce((s,n)=>s+n,0)-1)<1e-4,'normalized skin weights');
  }
  const clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]));
  expect(Object.keys(clips).sort().join(',')==='ProbeCast,ProbeIdle','two named clips');
  expect(Math.abs(clips.ProbeIdle.duration-1)<.001 && Math.abs(clips.ProbeCast.duration-.8)<.001,'clip duration');
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0x18222c);
  scene.add(root);
  const light=new THREE.DirectionalLight(0xffffff,3); light.position.set(3,4,4);
  scene.add(light,new THREE.HemisphereLight(0xcfe8ff,0x35312d,1.3));
  const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,20);
  camera.position.set(3,2.1,4); camera.lookAt(0,.8,0);
  const renderer=new THREE.WebGLRenderer({canvas:document.querySelector('#probe'),antialias:true});
  renderer.setPixelRatio(1);
  renderer.setSize(innerWidth,innerHeight,false);
  const target=new THREE.WebGLRenderTarget(128,128);
  const capture=()=>{
    renderer.setRenderTarget(target); renderer.render(scene,camera);
    const p=new Uint8Array(128*128*4);
    renderer.readRenderTargetPixels(target,0,0,128,128,p);
    renderer.setRenderTarget(null); renderer.render(scene,camera);
    return p;
  };
  const duplicate=clone(root);
  const otherMesh=meshOf(duplicate);
  expect(otherMesh.skeleton!==mesh.skeleton && otherMesh.skeleton.bones[0]!==mesh.skeleton.bones[0],'independent clone rig');
  const otherRest=pose(otherMesh);
  const bounds=new THREE.Box3().setFromObject(root);
  const size=bounds.getSize(new THREE.Vector3());
  expect(Math.abs(bounds.min.y)<.001&&Math.abs(size.y-1.6)<.002,'Y-up meters and floor pivot');
  const rest=pose(mesh), restPixels=capture();
  const mixer=new THREE.AnimationMixer(root);
  const action=mixer.clipAction(clips.ProbeCast);
  action.setLoop(THREE.LoopOnce,1); action.clampWhenFinished=true; action.play();
  mixer.setTime(clips.ProbeCast.duration/2);
  const cast=pose(mesh), castDelta=distance(rest,cast);
  const castPixels=capture();
  const diff=pixelsDifference(restPixels,castPixels);
  expect(castDelta>.25,'actual skinned vertex displacement');
  expect(diff.changed>30&&diff.nonBackground>30,'rendered pixels of animated mesh changed');
  expect(distance(otherRest,pose(otherMesh))<1e-5,'clone remains at rest');
  mixer.setTime(clips.ProbeCast.duration);
  const recovered=distance(rest,pose(mesh)); expect(recovered<.002,'cast returns to rest');
  mixer.stopAllAction();
  const idle=mixer.clipAction(clips.ProbeIdle); idle.setLoop(THREE.LoopOnce,1); idle.play();
  mixer.setTime(clips.ProbeIdle.duration/2);
  const idleDelta=distance(rest,pose(mesh)); expect(idleDelta>.01 && idleDelta<.25,'separate idle clip');
  capture();
  const report={three:THREE.REVISION, bones:mesh.skeleton.bones.length, clips:gltf.animations.map(c=>({name:c.name,duration:c.duration})),
    restHeight:size.y, weightedVertices:weights.count, triangles:mesh.geometry.index.count/3,
    castDelta, idleDelta, recovered, changedPixels:diff.changed, drawCalls:renderer.info.render.calls,
    canvas:[renderer.domElement.width,renderer.domElement.height]};
  mixer.stopAllAction(); mixer.uncacheRoot(root);
  target.dispose(); renderer.dispose(); mesh.geometry.dispose(); mesh.material.dispose(); mesh.skeleton.dispose(); otherMesh.skeleton.dispose();
  return report;
};
