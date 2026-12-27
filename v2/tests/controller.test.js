import test from 'node:test';
import assert from 'node:assert/strict';
import {createBattleController,replayBattle,battleView,REPLAY_SCHEMA} from '../src/game/battle-controller.js';
import {createBattle,canPlay,playCard,endTurn} from '../src/game/battle.js';
import {initialRanks,CARD_BY_ID,HEROES} from '../src/game/catalog.js';
import {pick,invariant} from './strategy.mjs';

const config={team:['chronos','aegis','ember'],bossId:'excel-hydra',seed:42};
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve}};
const firstAction=s=>{
  const c=s.hand.find(id=>CARD_BY_ID[id].target!=='ally')??s.hand[0];
  return {type:'playCard',cardId:c,targetId:CARD_BY_ID[c].target==='ally'?s.heroes[0].id:null};
};

test('HUD read model exposes live targets, actual effects, boss intent and revision, no mutable engine data',()=>{
  const state=createBattle(config);
  const view=battleView(state,{revision:7});
  assert.equal(view.revision,7);assert.equal(view.hand.length,5);assert.equal(view.energy,4);
  assert.equal(view.boss.name,'Excel Hydra');
  assert.equal(view.heroes.length,3);assert.ok(view.intent);
  for(const c of view.hand) for(const t of c.targets) assert.equal(t.error,canPlay(state,c.id,t.targetId));
  assert.throws(()=>{view.heroes[0].hp=0},TypeError);
  const busy=battleView(state,{busy:true});assert.equal(busy.endTurnEnabled,false);
  assert.ok(busy.hand.every(c=>!c.enabled));
});
test('commits once before presentation; rapid duplicate click and stale controls never execute',async()=>{
  const d=deferred(),started=deferred(),snapshots=[];
  const ctl=createBattleController(config,{publish:s=>snapshots.push(s),present:async()=>{started.resolve();await d.promise;}});
  const initial=ctl.snapshot(),action=firstAction(initial.state);
  const p=ctl.dispatch(action,initial.revision);
  await started.promise;
  assert.equal(ctl.snapshot().busy,true);
  assert.equal(ctl.snapshot().revision,1);
  assert.equal((await ctl.dispatch(action,0)).error,'BUSY');
  assert.equal((await ctl.dispatch({type:'endTurn'},1)).error,'BUSY');
  d.resolve();
  const r=await p;
  assert.equal(r.ok,true);assert.equal(r.presentation,'complete');
  assert.equal(r.snapshot.state.energy,initial.state.energy-CARD_BY_ID[action.cardId].cost);
  assert.equal(r.snapshot.busy,false);
  assert.equal((await ctl.dispatch(action,0)).error,'STALE_REVISION');
  assert.equal(ctl.exportReplay().actions.length,1);
  assert.deepEqual(snapshots.map(s=>[s.revision,s.busy]),[[0,false],[1,true],[1,false]]);
});

test('same revision cannot end two turns even after a synchronous presenter',async()=>{
  const ctl=createBattleController(config);
  const a=await ctl.dispatch({type:'endTurn'},0);
  assert.equal(a.snapshot.state.turn,2);
  assert.equal((await ctl.dispatch({type:'endTurn'},0)).error,'STALE_REVISION');
  assert.equal(ctl.snapshot().state.turn,2);
  assert.equal((await ctl.dispatch({type:'endTurn'},1)).snapshot.state.turn,3);
});

test('events run sequentially in engine order and carry frozen context',async()=>{
  const seen=[],contexts=[],c=firstAction(createBattle(config));
  const expected=playCard(createBattle(config),c.cardId,c.targetId);
  let concurrent=0;
  const ctl=createBattleController(config,{present:async (event,ctx)=>{
    assert.equal(++concurrent,1);seen.push(event);contexts.push(ctx);
    await Promise.resolve();
    assert.throws(()=>{ctx.after.energy=99},TypeError);concurrent--;
  }});
  const r=await ctl.dispatch(c,0);
  assert.deepEqual(seen,expected.events);
  assert.deepEqual(r.snapshot.state,expected.state);
  assert.deepEqual(contexts.map(c=>c.index),seen.map((_,i)=>i));
  assert.ok(contexts.every(c=>c.total===seen.length&&c.revision===1&&c.before.turn===1));
});
test('invalid actions or targets do not mutate state or enter replay',async()=>{
  const ctl=createBattleController(config),before=ctl.snapshot();
  assert.equal((await ctl.dispatch({type:'other'},0)).error,'INVALID_ACTION');
  assert.equal((await ctl.dispatch({type:'playCard',cardId:'bad'},0)).error,'CARD_NOT_IN_HAND');
  assert.equal((await ctl.dispatch({type:'endTurn'})).error,'STALE_REVISION');
  assert.deepEqual(ctl.snapshot(),before);assert.equal(ctl.exportReplay().actions.length,0);
});
test('skip interrupts a hung animation, settles committed state and ignores late adapter rejection',async()=>{
  let rejectLate;
  const started=deferred(),seen=[];
  const ctl=createBattleController(config,{present:event=>{seen.push(event);started.resolve();return new Promise((_,reject)=>{rejectLate=reject;});}});
  const action=firstAction(ctl.snapshot().state);
  const p=ctl.dispatch(action,0);await started.promise;
  assert.equal(ctl.skipPresentation(),true);
  const r=await p;
  assert.equal(r.presentation,'skipped');assert.equal(r.snapshot.busy,false);
  assert.equal(seen.length,1);assert.equal(ctl.skipPresentation(),false);
  rejectLate(new Error('late'));
  assert.deepEqual(r.snapshot.state,replayBattle(ctl.exportReplay()).state);
});
test('presentation timeout releases input and skips rest of batch',async()=>{
  const errors=[],calls=[];
  const ctl=createBattleController(config,{eventTimeoutMs:15,present:(event,ctx)=>{calls.push(ctx);return new Promise(()=>{});},onPresentationError:e=>errors.push(e)});
  const r=await ctl.dispatch({type:'endTurn'},0);
  assert.equal(r.ok,true);assert.equal(r.presentation,'timeout');assert.equal(r.snapshot.busy,false);
  assert.equal(r.snapshot.state.turn,2);assert.equal(calls.length,1);
  assert.equal(calls[0].signal.aborted,true);assert.equal(errors[0].stage,'timeout');
});
test('throwing renderer or HUD cannot roll back accepted state or leave controller busy',async()=>{
  const errors=[];
  const ctl=createBattleController(config,{publish:()=>{throw Error('HUD');},present:()=>{throw Error('renderer');},onPresentationError:e=>errors.push(e)});
  const r=await ctl.dispatch({type:'endTurn'},0);
  assert.equal(r.presentation,'failed');assert.equal(r.snapshot.state.turn,2);assert.equal(r.snapshot.busy,false);
  assert.ok(errors.some(e=>e.stage==='event'));assert.ok(errors.some(e=>e.stage==='publish'));
});
test('dispose during animation aborts queued events, rejects future actions and stops notifications',async()=>{
  const started=deferred(),notified=[];
  const ctl=createBattleController(config,{publish:s=>notified.push(s),present:()=>{started.resolve();return new Promise(()=>{});}});
  const p=ctl.dispatch({type:'endTurn'},0);await started.promise;ctl.dispose();ctl.dispose();
  const r=await p;
  assert.equal(r.presentation,'skipped');assert.equal(r.snapshot.disposed,true);assert.equal(r.snapshot.busy,false);
  assert.equal((await ctl.dispatch({type:'endTurn'},1)).error,'DISPOSED');
  assert.equal(notified.length,2);
});
test('seeded replay matches engine state and event batches for full battles across teams, bosses and ranks',async()=>{
  const ranks={...initialRanks(),'chrono-rez':2,'ember-makro':1,'elixir-autoobnova':2,'aegis-sklad':1};
  let wins=0,losses=0;
  for(const omitted of HEROES)for(const bossId of ['excel-hydra','deadline-keeper']){
    const team=HEROES.filter(h=>h.id!==omitted.id).map(h=>h.id);
    const ctl=createBattleController({team,bossId,seed:12345,ranks});
    const batches=[];
    for(let i=0;i<200&&ctl.snapshot().state.phase==='player';i++){
      const s=ctl.snapshot(),p=pick(s.state);
      const action=p?{type:'playCard',cardId:p.id,targetId:p.targetId}:{type:'endTurn'};
      const r=await ctl.dispatch(action,s.revision);assert.equal(r.ok,true,r.error);invariant(r.snapshot.state);
      batches.push({revision:r.snapshot.revision,action,events:r.events});
    }
    const s=ctl.snapshot();assert.notEqual(s.state.phase,'player');
    const replay=replayBattle(JSON.parse(JSON.stringify(ctl.exportReplay())));
    assert.deepEqual(replay.state,s.state);assert.deepEqual(replay.batches,batches);
    assert.equal(s.view.endTurnEnabled,false);
    assert.equal((await ctl.dispatch({type:'endTurn'},s.revision)).error,'BATTLE_OVER');
    if(s.state.phase==='victory')wins++;else losses++;
  }
  assert.equal(wins+losses,8);assert.ok(wins>0);
});
test('defeat remains authoritative and replayable, no actions after battle end',async()=>{
  const ctl=createBattleController({...config,bossId:'deadline-keeper'});
  while(ctl.snapshot().state.phase==='player'){
    const s=ctl.snapshot();await ctl.dispatch({type:'endTurn'},s.revision);
    assert.ok(ctl.snapshot().state.turn<50);
  }
  const s=ctl.snapshot();assert.equal(s.state.phase,'defeat');
  assert.deepEqual(replayBattle(ctl.exportReplay()).state,s.state);
  assert.equal((await ctl.dispatch({type:'endTurn'},s.revision)).error,'BATTLE_OVER');
});
test('replay rejects invalid schema, impossible or sparse actions; exported logs are independent copies',()=>{
  const ctl=createBattleController(config),record=ctl.exportReplay();
  assert.equal(record.schema,REPLAY_SCHEMA);
  assert.throws(()=>replayBattle({...record,schema:0}),/INVALID_REPLAY/);
  assert.throws(()=>replayBattle({...record,actions:[{type:'bad'}]}),/INVALID_REPLAY_ACTION/);
  assert.throws(()=>replayBattle({...record,actions:[{type:'playCard',cardId:'bad'}]}),/REPLAY_REJECTED/);
  assert.throws(()=>replayBattle({...record,actions:Array(1)}),/INVALID_REPLAY_ACTION/);
  record.initial.team[0]='bad';assert.deepEqual(ctl.exportReplay().initial.team,config.team);
});

test('synchronous HUD publication cannot reenter dispatch before prior result returns',async()=>{
  let ctl,reentrant;
  ctl=createBattleController(config,{publish:s=>{
    if(ctl&&s.revision===1&&!s.busy) reentrant=ctl.dispatch({type:'endTurn'},s.revision);
  }});
  const result=await ctl.dispatch({type:'endTurn'},0);
  assert.equal((await reentrant).error,'BUSY');
  assert.equal(result.snapshot.revision,1);
  assert.equal(result.snapshot.state.turn,2);
});
