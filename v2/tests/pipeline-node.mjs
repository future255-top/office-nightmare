/** Native Three.js GLTFLoader/AnimationMixer proof without browser or GPU. */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=await mkdtemp(join(tmpdir(),'office-nightmares-glb-node-'));
try {
  const path=join(dir,'probe.glb');
  const proc=spawnSync(process.env.BLENDER_EXECUTABLE||'blender',
    ['-b','--factory-startup','--python-exit-code','1','--python',join(root,'tools/build-pipeline-probe.py'),'--',path],
    {encoding:'utf8',timeout:120_000});
  assert.equal(proc.status,0,proc.error?.message||proc.stdout+proc.stderr);
  console.log(proc.stdout.match(/PROBE_EXPORT (.+)/)?.[0]);
  assert.match(proc.stdout,/PROBE_REIMPORT PASS/);
  console.log("PASS Blender GLB reimport");
  const buf=await readFile(path);
  assert.equal(buf.toString('ascii',0,4),'glTF');
  assert.equal(buf.readUInt32LE(4),2);
  assert.equal(buf.readUInt32LE(8),buf.length);
  assert.equal(buf.toString('ascii',16,20),'JSON');
  const manifest=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
  assert.equal(manifest.skins.length,1); assert.equal(manifest.skins[0].joints.length,2);
  assert.ok(buf.length<100_000);
  assert.ok(!manifest.buffers.some(b=>b.uri));
  assert.ok(!manifest.images?.some(b=>b.uri));
  assert.ok(!manifest.extensionsRequired?.includes('KHR_draco_mesh_compression'));
  const model=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
  const getMesh=r=>{let m;r.traverse(o=>{if(o.isSkinnedMesh)m=o;});assert.ok(m);return m;};
  const scene=model.scene, mesh=getMesh(scene);
  assert.equal(THREE.REVISION,'180'); assert.equal(mesh.skeleton.bones.length,2);
  assert.equal(mesh.geometry.index.count/3,80);
  assert.ok(mesh.material.isMeshStandardMaterial);
  assert.ok(Math.abs(mesh.material.roughness-.72)<.001);
  assert.ok(Math.abs(mesh.material.metalness-.08)<.001);
  const weights=mesh.geometry.attributes.skinWeight;
  assert.equal(weights.count,mesh.geometry.attributes.position.count);
  for(let i=0;i<weights.count;i++){
    const w=[weights.getX(i),weights.getY(i),weights.getZ(i),weights.getW(i)];
    assert.ok(w.every(n=>Number.isFinite(n)&&n>=0)&&Math.abs(w.reduce((s,n)=>s+n,0)-1)<1e-4);
  }
  scene.updateMatrixWorld(true);
  const box=new THREE.Box3().setFromObject(scene);
  const size=box.getSize(new THREE.Vector3());
  assert.ok(Math.abs(box.min.y)<.001&&Math.abs(size.y-1.6)<.002,'Y-up, meters, floor pivot');
  const frames=m=>{let r=m;while(r.parent)r=r.parent;r.updateMatrixWorld(true);m.skeleton.update();return Array.from({length:m.geometry.attributes.position.count},(_,i)=>m.getVertexPosition(i,new THREE.Vector3()));};
  const maxDelta=(a,b)=>Math.max(...a.map((v,i)=>v.distanceTo(b[i])));
  const rest=frames(mesh);
  const other=clone(scene), otherMesh=getMesh(other);
  assert.notEqual(otherMesh.skeleton,mesh.skeleton);
  assert.notEqual(otherMesh.skeleton.bones[0],mesh.skeleton.bones[0]);
  const otherRest=frames(otherMesh);
  const clips=Object.fromEntries(model.animations.map(c=>[c.name,c]));
  assert.deepEqual(Object.keys(clips).sort(),['ProbeCast','ProbeIdle']);
  assert.ok(Math.abs(clips.ProbeIdle.duration-1)<.001&&Math.abs(clips.ProbeCast.duration-.8)<.001);
  const mixer=new THREE.AnimationMixer(scene);
  const action=mixer.clipAction(clips.ProbeCast);
  action.setLoop(THREE.LoopOnce,1); action.clampWhenFinished=true; action.play();
  mixer.setTime(clips.ProbeCast.duration/2);
  const castDelta=maxDelta(rest,frames(mesh));
  assert.ok(castDelta>.25,'skinned vertices must actually bend');
  assert.ok(maxDelta(otherRest,frames(otherMesh))<1e-5,'independent clone');
  mixer.setTime(clips.ProbeCast.duration);
  const recovery=maxDelta(rest,frames(mesh));assert.ok(recovery<.002,'return to rest');
  mixer.stopAllAction();
  const idle=mixer.clipAction(clips.ProbeIdle);idle.setLoop(THREE.LoopOnce,1);idle.play();
  mixer.setTime(clips.ProbeIdle.duration/2);
  const idleDelta=maxDelta(rest,frames(mesh));assert.ok(idleDelta>.01 && idleDelta<.25,'idle is distinct from cast');
  mixer.stopAllAction();mixer.uncacheRoot(scene);
  mesh.geometry.dispose();mesh.material.dispose();mesh.skeleton.dispose();otherMesh.skeleton.dispose();
  console.log('PASS',JSON.stringify({three:THREE.REVISION,bytes:buf.length,weightedVertices:weights.count,triangles:80,bones:2,restHeight:size.y,
    clips:model.animations.map(c=>({name:c.name,duration:c.duration})),castDelta,idleDelta,recovery,independentClone:true}));
}finally{await rm(dir,{recursive:true,force:true});}
