import test from 'node:test';
import assert from 'node:assert/strict';
import {animateTray} from '../src/battle-card-motion.js';
import {createBattleController,battleView} from '../src/game/battle-controller.js';
import {createBattlePresentation} from '../src/game/battle-presentation.js';
import {createProxyMotion} from '../src/battle-motion.js';
import * as THREE from 'three';
const config={team:['aegis','chronos','ember'],bossId:'excel-hydra',seed:99};
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
const rect=()=>({left:0,top:0,width:20,height:30});
const spec={kind:'discard',duration:180,cardIds:['x','y']};

test('hung Web Animation completion cannot prevent abort, every created animation cancelled',async()=>{
  let cancelled=0;
  const animations=spec.cardIds.map(id=>({dataset:{cardId:id},getBoundingClientRect:rect,
    animate:()=>({finished:new Promise(()=>{}),cancel:()=>cancelled++})}));
  const signal=new AbortController();
  const promise=animateTray(spec,signal.signal,{querySelectorAll:()=>animations},{getBoundingClientRect:rect});
  signal.abort();
  await promise;assert.equal(cancelled,2);
});
test('failed animation creation cleans up previously created animations',async()=>{
  let cancelled=0;
  const animations=[{dataset:{cardId:'x'},getBoundingClientRect:rect,
    animate:()=>({finished:new Promise(()=>{}),cancel:()=>cancelled++})},
    {dataset:{cardId:'y'},getBoundingClientRect:rect,animate:()=>{throw Error('test WAAPI failure');}}];
  await assert.rejects(animateTray(spec,new AbortController().signal,{querySelectorAll:()=>animations},{getBoundingClientRect:rect}),/test WAAPI failure/);
  assert.equal(cancelled,1);
});
test('actual controller timeout clears busy and late adapter resolution never overwrites newer action',async()=>{
  const delayed=deferred(),started=deferred();let count=0,signal;
  const p=createBattlePresentation({animate:async(_,s)=>{if(++count===1){signal=s;started.resolve();await delayed.promise;}}});
  const diagnostics=[],ctl=createBattleController(config,{present:p.present,eventTimeoutMs:20,onPresentationError:e=>diagnostics.push(e)});
  const pending=ctl.dispatch({type:'playCard',cardId:'chrono-rez'},0);
  await started.promise;assert.equal(ctl.snapshot().state.boss.hp,71);assert.equal(p.view().boss.hp,80);
  const timed=await pending;
  assert.equal(timed.presentation,'timeout');assert.equal(timed.snapshot.busy,false);assert.equal(signal.aborted,true);
  assert.equal(diagnostics.at(-1).stage,'timeout');
  p.reset();const next=await ctl.dispatch({type:'playCard',cardId:'aegis-validacia',targetId:'ember'},1);assert.equal(next.ok,true);
  const latest=structuredClone(p.view());delayed.resolve();await Promise.resolve();await Promise.resolve();
  assert.deepEqual(p.view(),latest);assert.deepEqual(p.view(),battleView(next.snapshot.state,{revision:2,busy:true}));
});
test('repeated proxy motion disposal and reduced-motion toggle release transient geometry',async()=>{
  const scene=new THREE.Scene(),markers=['aegis','ember'].map((id,i)=>{
    const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.4),new THREE.MeshBasicMaterial());
    mesh.position.x=i*2;mesh.userData.entityId=id;scene.add(mesh);return {mesh,baseX:i*2,baseZ:0};
  });
  const base=scene.children.length;let reduced=false;
  const motion=createProxyMotion({scene,markers,reduced:()=>reduced,clock:()=>0});
  const cast={kind:'cast',source:'aegis',targets:['ember'],color:'#62d9ff',duration:480};
  for(let i=0;i<80;i++){
    const a=new AbortController(),pending=motion.animate(cast,a.signal);
    motion.tick(240);assert.equal(scene.children.length,base+1);
    if(i%2===0)a.abort();else motion.tick(480);
    await pending;assert.equal(scene.children.length,base);assert.equal(markers[0].mesh.position.x,0);
  }
  const pending=motion.animate(cast,new AbortController().signal);reduced=true;motion.tick(200);await pending;assert.equal(scene.children.length,base);
  reduced=false;const last=motion.animate(cast,new AbortController().signal);motion.dispose();await last;assert.equal(scene.children.length,base);
  for(const x of markers){x.mesh.geometry.dispose();x.mesh.material.dispose();}
});
