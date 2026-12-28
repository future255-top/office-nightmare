import {ULTIMATE_DURATION_MS,ultimatePose} from '../src/game/ultimate-timing.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattleController,battleView,replayBattle} from '../src/game/battle-controller.js';
import {createBattlePresentation,motionFor} from '../src/game/battle-presentation.js';
import {createBattle,playCard,endTurn} from '../src/game/battle.js';
import {pick} from './strategy.mjs';
import {createProxyMotion} from '../src/battle-motion.js';
import * as THREE from 'three';
const config={team:['aegis','chronos','ember'],bossId:'excel-hydra',seed:99};
const action=(cardId,targetId=null)=>({type:'playCard',cardId,targetId});
const settledView=s=>battleView(s.state,{revision:s.revision,busy:true});
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};

test('support animation precedes real shield HUD change and affects only chosen ally',async()=>{
  const casts=[],p=createBattlePresentation({animate:async(spec)=>{casts.push({spec,view:structuredClone(p.view())});}});
  const ctl=createBattleController(config,{present:p.present});
  const result=await ctl.dispatch(action('aegis-validacia','ember'),0);
  assert.equal(result.ok,true);assert.deepEqual(casts.map(x=>x.spec.kind),['cast','shield']);
  assert.deepEqual(casts[0].spec.targets,['ember']);assert.equal(casts[0].spec.source,'aegis');
  assert.equal(casts[0].view.energy,4);assert.equal(casts[1].view.energy,3);
  assert.ok(casts.every(x=>x.view.heroes.every(h=>h.shield===0)));
  assert.equal(p.view().heroes.find(h=>h.id==='ember').shield,8);
  assert.ok(p.view().heroes.filter(h=>h.id!=='ember').every(h=>h.shield===0));
  assert.deepEqual(p.view(),settledView(result.snapshot));assert.deepEqual(result.snapshot.state,playCard(createBattle(config),'aegis-validacia','ember').state);
});

test('cast before boss damage; turn-end discards, boss action targets engine values, then draw and turn',async()=>{
  const trace=[],p=createBattlePresentation({animate:async(spec)=>trace.push({spec,v:structuredClone(p.view())})});
  const ctl=createBattleController(config,{present:p.present});
  let r=await ctl.dispatch(action('chrono-rez'),0);assert.equal(r.ok,true);
  assert.deepEqual(trace.map(x=>x.spec.kind),['cast','hit']);
  assert.ok(trace.every(x=>x.v.boss.hp===80));assert.equal(p.view().boss.hp,71);
  trace.length=0;
  const before=ctl.snapshot().state,expected=endTurn(before);
  r=await ctl.dispatch({type:'endTurn'},1);assert.equal(r.ok,true);
  assert.equal(trace[0].spec.kind,'discard');assert.deepEqual(trace[0].spec.cardIds,before.hand);
  const boss=trace.find(x=>x.spec.kind==='boss'),event=expected.events.find(e=>e.type==='bossAction');
  assert.deepEqual(boss.spec.targets,event.targets);assert.equal(boss.v.hand.length,0);
  const draw=trace.find(x=>x.spec.kind==='draw');assert.ok(draw);assert.deepEqual(draw.spec.cardIds,expected.events.find(e=>e.type==='draw').cardIds);
  assert.deepEqual(draw.v.hand.map(c=>c.id),expected.state.hand);
  assert.equal(draw.v.turn,1);assert.equal(p.view().turn,2);assert.equal(p.view().energy,4);
  assert.deepEqual(p.view(),settledView(r.snapshot));
  assert.deepEqual(replayBattle(ctl.exportReplay()).state,r.snapshot.state);
});

test('all supported team combinations and both bosses end with authoritative projection despite draw and status effects',async()=>{
  for(const bossId of ['excel-hydra','deadline-keeper'])for(const team of [['aegis','chronos','ember'],['chronos','ember','elixir'],['aegis','chronos','elixir'],['aegis','ember','elixir']]){
    const p=createBattlePresentation(),ctl=createBattleController({...config,bossId,team},{present:p.present});
    for(let i=0;i<180&&ctl.snapshot().state.phase==='player';i++){
      const s=ctl.snapshot(),c=pick(s.state),r=await ctl.dispatch(c?action(c.id,c.targetId):{type:'endTurn'},s.revision);
      assert.equal(r.ok,true);assert.deepEqual(p.view(),settledView(r.snapshot));
    }
    assert.notEqual(ctl.snapshot().state.phase,'player');
    assert.deepEqual(replayBattle(ctl.exportReplay()).state,ctl.snapshot().state);
  }
});
test('skip prevents stale presentation overwrites; next action reconciles to latest state',async()=>{
  const started=deferred(),held=deferred();let count=0;
  const p=createBattlePresentation({animate:async()=>{if(++count===1){started.resolve();await held.promise;}}});
  const ctl=createBattleController(config,{present:p.present});
  const pending=ctl.dispatch(action('chrono-rez'),0);await started.promise;
  assert.equal(p.view().boss.hp,80);assert.equal(ctl.snapshot().state.boss.hp,71);
  assert.equal((await ctl.dispatch({type:'endTurn'},1)).error,'BUSY');assert.equal(ctl.skipPresentation(),true);
  const r=await pending;assert.equal(r.presentation,'skipped');p.reset();assert.equal(p.view(),null);
  const next=await ctl.dispatch(action('aegis-validacia','ember'),1);assert.equal(next.ok,true);
  const latest=structuredClone(p.view());held.resolve();await Promise.resolve();await Promise.resolve();
  assert.deepEqual(p.view(),latest);assert.deepEqual(p.view(),settledView(next.snapshot));
});

test('proxy motion moves only actual source and targets, releases temporary meshes on abort and completion',async()=>{
  const scene=new THREE.Scene(),markers=['aegis','ember','excel-hydra'].map((id,i)=>{
    const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.4),new THREE.MeshBasicMaterial());
    mesh.position.x=i*2;mesh.userData.entityId=id;scene.add(mesh);return {mesh,baseX:i*2,baseZ:0};
  });
  const a=new AbortController(),now=()=>0,m=createProxyMotion({scene,markers,clock:now});
  const before=scene.children.length;
  const pending=m.animate({kind:'cast',source:'aegis',targets:['ember'],color:'#62d9ff',duration:400},a.signal);
  m.tick(200);assert.ok(markers[0].mesh.position.x>0);assert.equal(markers[1].mesh.position.x,2);assert.equal(markers[2].mesh.position.x,4);
  assert.equal(scene.children.length,before+1);
  a.abort();await pending;assert.equal(scene.children.length,before);assert.equal(markers[0].mesh.position.x,0);
  const b=new AbortController(),next=m.animate({kind:'hit',source:'excel-hydra',targets:['ember'],color:'#d84b4e',duration:230},b.signal);
  m.tick(115);assert.ok(markers[1].mesh.position.x<2);m.tick(230);await next;assert.equal(markers[1].mesh.position.x,2);assert.equal(scene.children.length,before);
  m.dispose();for(const x of markers){x.mesh.geometry.dispose();x.mesh.material.dispose();}
});
test('engine target list is used for fortify and other boss motions, and reduced proxy does not allocate',async()=>{
  const before=createBattle({...config,bossId:'deadline-keeper'});
  assert.deepEqual(motionFor({type:'bossAction',bossId:before.boss.id,kind:'fortify',targets:[]},{before}).targets,[before.boss.id]);
  const scene=new THREE.Scene(),m=createProxyMotion({scene,markers:[],reduced:true});
  await m.animate({kind:'boss',source:before.boss.id,targets:['aegis'],duration:650},new AbortController().signal);assert.equal(scene.children.length,0);m.dispose();
});

test('three-phase ultimate is selected only for designated high-impact cards; sources and targets stay authoritative',()=>{
 const before=createBattle({...config,team:['aegis','chronos','ember']});
 const examples=[['chrono-prepocet','chronos'],['chrono-uzavierka','chronos'],['aegis-zaloha','aegis'],['aegis-sklad','aegis'],['ember-pretazenie','ember'],['ember-makro','ember'],['elixir-hodnoty','elixir'],['elixir-autoobnova','elixir']];
 for(const [cardId,heroId] of examples){
  const spec=motionFor({type:'cardPlayed',cardId,heroId,targetId:'aegis'},{before});assert.equal(spec.kind,'cast');assert.equal(spec.pose,'ultimate');assert.equal(spec.cardId,cardId);assert.equal(spec.source,heroId);assert.equal(spec.duration,ULTIMATE_DURATION_MS);
 }
 assert.equal(motionFor({type:'cardPlayed',cardId:'chrono-rez',heroId:'chronos',targetId:null},{before}).pose,'cast');
 assert.deepEqual(motionFor({type:'cardPlayed',cardId:'chrono-prepocet',heroId:'chronos',targetId:null},{before}).targets,['excel-hydra']);
 assert.deepEqual(motionFor({type:'cardPlayed',cardId:'aegis-zaloha',heroId:'aegis'},{before}).targets,['aegis','chronos','ember']);
 assert.deepEqual(motionFor({type:'cardPlayed',cardId:'aegis-sklad',heroId:'aegis'},{before}).targets,['aegis']);
 assert.deepEqual(motionFor({type:'cardPlayed',cardId:'elixir-autoobnova',heroId:'elixir',targetId:'ember'},{before}).targets,['ember']);
 assert.equal(motionFor({type:'cardPlayed',cardId:'aegis-validacia',heroId:'aegis',targetId:'ember'},{before}).pose,'cast');
});

test('ultimate timing holds three distinct poses for a 3.2 second cast',()=>{
 assert.equal(ULTIMATE_DURATION_MS,3200);
 assert.deepEqual([0,.349,.35,.679,.68,1].map(ultimatePose),['charge','charge','signature','signature','release','release']);
});
