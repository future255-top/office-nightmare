/** Real Blender → GLB → native Three.js CPU skin & same-contract retarget tests. */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {retargetHumanoidRotations} from '../tools/retarget-humanoid.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const dir=await mkdtemp(join(tmpdir(),'office-humanoid-'));
const bones=['root','pelvis','spine','chest','neck','head',...['L','R'].flatMap(s=>['clavicle','upper_arm','forearm','hand','fingers','thumb','thigh','shin','foot','toe'].map(n=>n+'_'+s))];
const getMesh=root=>{const ms=[];root.traverse(o=>{if(o.isSkinnedMesh)ms.push(o);});assert.equal(ms.length,1);return ms[0];};
const frames=m=>{let r=m;while(r.parent)r=r.parent;r.updateMatrixWorld(true);m.skeleton.update();return Array.from({length:m.geometry.attributes.position.count},(_,i)=>m.getVertexPosition(i,new THREE.Vector3()));};
const maxDelta=(a,b)=>Math.max(...a.map((v,i)=>v.distanceTo(b[i])));
const position=(s,n)=>s.getObjectByName(n).getWorldPosition(new THREE.Vector3());
function play(scene,clip,time) {
  const mixer=new THREE.AnimationMixer(scene);
  const a=mixer.clipAction(clip);a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true;a.play();
  mixer.setTime(time);scene.updateMatrixWorld(true);return mixer;
}
try{
  const rigs={};
  for(const [profile,height,width] of [['standard',1.78,1],['compact',1.78*.91,1.10]]){
    const path=join(dir,profile+'.glb');
    const p=spawnSync(process.env.BLENDER_EXECUTABLE||'blender',['-b','--factory-startup','--python-exit-code','1','--python',join(root,'tools/build-humanoid-rig.py'),'--',path,profile],{encoding:'utf8',timeout:120_000});
    assert.equal(p.status,0,p.error?.message||p.stdout+p.stderr);
    assert.match(p.stdout,/RIG_REIMPORT PASS/);console.log(p.stdout.match(/RIG_EXPORT .+/)[0]);
    const buf=await readFile(path);
    assert.equal(buf.toString('ascii',0,4),'glTF');assert.equal(buf.readUInt32LE(4),2);
    assert.equal(buf.readUInt32LE(8),buf.length);
    const manifest=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
    assert.equal(manifest.skins.length,1);assert.equal(manifest.skins[0].joints.length,26);
    assert.ok(buf.length<2.5*1024*1024&&!manifest.buffers.some(b=>b.uri)&&!manifest.images?.some(b=>b.uri));
    const {scene,animations}=await new GLTFLoader().parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
    const m=getMesh(scene);scene.updateMatrixWorld(true);
    assert.deepEqual(m.skeleton.bones.map(b=>b.name).sort(),[...bones].sort());
    assert.equal(m.geometry.index.count/3,1044);
    assert.ok(m.material.isMeshStandardMaterial&&Math.abs(m.material.roughness-.8)<.001);
    const w=m.geometry.attributes.skinWeight,j=m.geometry.attributes.skinIndex;
    const used=new Set();let blended=0;
    for(let i=0;i<w.count;i++){
      const ws=[w.getX(i),w.getY(i),w.getZ(i),w.getW(i)];
      const js=[j.getX(i),j.getY(i),j.getZ(i),j.getW(i)];
      assert.ok(ws.every(v=>Number.isFinite(v)&&v>=0)&&Math.abs(ws.reduce((a,b)=>a+b,0)-1)<1e-4);
      ws.forEach((v,k)=>{if(v>0){assert.ok(js[k]>=0&&js[k]<26);used.add(m.skeleton.bones[js[k]].name);}});
      if(ws.filter(v=>v>0).length>1)blended++;
    }
    assert.equal(used.size,25);assert.ok(!used.has('root'));assert.ok(blended>100);
    const a=frames(m);const box=new THREE.Box3().setFromPoints(a);
    assert.ok(Math.abs(box.min.y)<.001&&Math.abs(box.max.y-height)<.001,JSON.stringify(box));
    assert.ok(position(scene,'toe_L').z>0&&position(scene,'toe_R').z>0,'forward +Z');
    assert.ok(position(scene,'root').length()<1e-5,'floor pivot');
    assert.ok(Math.abs(position(scene,'upper_arm_L').x-.205*width)<.001);
    for(const n of bones.filter(n=>n.endsWith('_L'))){
      const l=position(scene,n),r=position(scene,n.slice(0,-1)+'R');
      assert.ok(l.distanceTo(new THREE.Vector3(-r.x,r.y,r.z))<1e-5,n);
    }
    const clips=Object.fromEntries(animations.map(c=>[c.name,c]));
    assert.deepEqual(Object.keys(clips).sort(),['QALegFlex','QAReach']);
    assert.ok(Math.abs(clips.QAReach.duration-1)<.001&&Math.abs(clips.QALegFlex.duration-1.2)<.001);
    for(const [name,limb,stable] of [['QAReach','fingers_L','foot_R'],['QALegFlex','toe_R','foot_L']]){
      const other=clone(scene),otherMesh=getMesh(other);
      const old=frames(otherMesh);const tip0=position(other,limb),stable0=position(other,stable);
      const c=clips[name];const mixer=play(other,c,c.duration/2);
      const d=maxDelta(old,frames(otherMesh)),tip=tip0.distanceTo(position(other,limb));
      assert.ok(d>.08&&tip>.08,name+' actual limb mesh deformation '+JSON.stringify({d,tip}));
      assert.ok(stable0.distanceTo(position(other,stable))<.001,name+' opposite leg stable');
      assert.ok(position(other,'root').length()<1e-5,'no root motion');
      assert.ok(maxDelta(a,frames(m))<1e-5,'independent clone');
      mixer.setTime(c.duration);const recovery=maxDelta(old,frames(otherMesh));
      assert.ok(recovery<.001,name+' return to rest');
      mixer.stopAllAction();mixer.uncacheRoot(other);otherMesh.skeleton.dispose();
      console.log('PASS',profile,name,{meshDelta:d,limbDelta:tip,recovery});
    }
    rigs[profile]={scene,m,clips,rest:a};
    console.log('PASS',profile,{weightedVertices:w.count,blended,usedBones:used.size,height:box.max.y-box.min.y});
  }
  const {scene:source,clips}=rigs.standard;
  const target=clone(rigs.compact.scene),m=getMesh(target),rest=frames(m);
  const locals=new Map(m.skeleton.bones.map(b=>[b.name,b.position.clone()]));
  const retarget=retargetHumanoidRotations(clips.QAReach,source,target);
  assert.ok(retarget.tracks.length>0&&retarget.tracks.every(t=>t.name.endsWith('.quaternion')));
  const mixer=play(target,retarget,retarget.duration/2);const delta=maxDelta(rest,frames(m));
  assert.ok(delta>.08);
  for(const b of m.skeleton.bones)assert.ok(b.position.distanceTo(locals.get(b.name))<1e-6,'preserved target proportions');
  mixer.setTime(retarget.duration);const recovery=maxDelta(rest,frames(m));assert.ok(recovery<.001);
  assert.ok(maxDelta(rigs.compact.rest,frames(rigs.compact.m))<1e-5);
  console.log('PASS same-contract rotation retarget',{delta,recovery,tracks:retarget.tracks.length});
  const bad=clone(source);bad.getObjectByName('head').name='badHead';
  assert.throws(()=>retargetHumanoidRotations(clips.QAReach,source,bad),/Incompatible hierarchy/);
  console.log('PASS incompatible rig rejected');
  mixer.stopAllAction();mixer.uncacheRoot(target);
  m.skeleton.dispose();for(const r of Object.values(rigs)){r.m.geometry.dispose();r.m.material.dispose();r.m.skeleton.dispose();}
}finally{await rm(dir,{recursive:true,force:true});}
