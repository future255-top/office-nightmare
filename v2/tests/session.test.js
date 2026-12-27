import test from 'node:test';
import assert from 'node:assert/strict';
import {createGameSession} from '../src/game/game-session.js';
import {PROFILE_KEY,readCampaign} from '../src/game/profile-storage.js';
import {pick,invariant} from './strategy.mjs';

const LEGACY='office-nightmare-profile-v3',TEAM=['chronos','aegis','ember'];
function memory(initial={}){
  const values=new Map(Object.entries(initial)),calls=[];
  return {values,calls,blocked:false,failWrite:false,
    getItem(key){calls.push(['get',key]);if(this.blocked)throw Error('blocked');return values.get(key)??null;},
    setItem(key,value){calls.push(['set',key]);if(this.failWrite)throw Error('quota');values.set(key,value);}
  };
}
function session(storage=memory(),extra={}){
  let n=0;
  return createGameSession({storage,createId:()=>`campaign-${++n}`,createSeed:()=>42,...extra});
}
const rev=s=>s.snapshot().revision;
const ok=r=>{assert.equal(r.ok,true,r.error);return r.snapshot;};
const create=s=>ok(s.newGame({},rev(s)));
const begin=(s,bossId='excel-hydra',team=TEAM,seed=42)=>ok(s.startBattle({bossId,team,seed},rev(s)));
async function battle(s,{attack=true,beforeAction=()=>{}}={}){
  let last;
  for(let i=0;i<200;i++){
    const snap=s.snapshot(),state=snap.battle.state;
    if(state.phase!=='player')return {snapshot:snap,last};
    const best=attack?pick(state):null;
    const action=best?{type:'playCard',cardId:best.id,targetId:best.targetId}:{type:'endTurn'};
    beforeAction(snap,action);
    last=await s.dispatch(action,snap.revision);ok(last);invariant(last.snapshot.battle.state);
  }
  throw Error('battle timeout');
}
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};

test('empty session creates explicit profile, read model lists only Hydra unlocked; no legacy key touched',()=>{
  const storage=memory({[LEGACY]:'{"coins":77}'}),s=session(storage);
  assert.equal(s.snapshot().stage,'new');assert.equal(storage.values.has(PROFILE_KEY),false);
  const c=create(s);assert.equal(c.stage,'ready');assert.equal(c.revision,1);
  assert.deepEqual(c.bosses.map(b=>b.unlocked),[true,false]);assert.equal(c.roster.length,4);
  assert.equal(Object.keys(c.ranks).length,12);assert.throws(()=>{c.profile.completed.push(1)},TypeError);
  assert.equal(storage.values.get(LEGACY),'{"coins":77}');assert.ok(storage.calls.every(([,k])=>k===PROFILE_KEY));
});
test('full two-level campaign uses real battle commands, persistent first rewards and upgraded card',async()=>{
  const storage=memory(),s=session(storage);create(s);
  assert.equal(s.startBattle({bossId:'deadline-keeper',team:TEAM,seed:42},rev(s)).error,'BOSS_LOCKED');
  begin(s);const h=await battle(s);
  assert.equal(h.snapshot.stage,'reward');assert.equal(h.last.saved,true);
  assert.equal(h.snapshot.rewardLevel,1);assert.deepEqual(readCampaign(storage).profile.completed,[1]);
  assert.equal(s.startBattle({bossId:'deadline-keeper',team:TEAM,seed:42},rev(s)).error,'REWARD_PENDING');
  const reload=session(storage);assert.equal(reload.snapshot().stage,'reward');
  const choiceRev=rev(reload);const chosen=ok(reload.claim({kind:'unlock',cardId:'ember-makro'},choiceRev));
  assert.equal(chosen.ranks['ember-makro'],1);assert.equal(reload.claim({kind:'unlock',cardId:'chrono-uzavierka'},choiceRev).error,'STALE_SESSION');
  const k=begin(reload,'deadline-keeper');assert.ok(k.battle.state.deck.includes('ember-makro'));
  const won=await battle(reload);assert.equal(won.snapshot.stage,'reward');assert.equal(won.snapshot.rewardLevel,2);
  assert.equal(won.snapshot.lastResult.campaignCompleted,true);
  const final=ok(reload.claim({kind:'upgrade',cardId:'ember-makro'},rev(reload)));
  assert.equal(final.stage,'completed');assert.equal(final.ranks['ember-makro'],2);
  assert.deepEqual(final.profile.completed,[1,2]);assert.equal(final.profile.rewards.length,2);
  assert.equal(session(storage).snapshot().stage,'completed');
});
test('repeat boss victory does not award another reward',async()=>{
  const s=session();create(s);begin(s);await battle(s);
  ok(s.claim({kind:'upgrade',cardId:'chrono-rez'},rev(s)));
  begin(s);const r=await battle(s);
  assert.equal(r.snapshot.stage,'result');assert.equal(r.snapshot.lastResult.firstVictory,false);
  assert.equal(r.snapshot.rewardLevel,null);assert.equal(r.snapshot.profile.rewards.length,1);
  assert.equal(s.claim({kind:'unlock',cardId:'ember-makro'},rev(s)).error,'NO_PENDING_REWARD');
});
test('defeat persists, retry starts fresh same seed/team with new attempt ID',async()=>{
  const storage=memory(),s=session(storage);create(s);const first=begin(s);
  const lost=await battle(s,{attack:false});
  assert.equal(lost.snapshot.lastResult.result,'defeat');assert.equal(lost.snapshot.stage,'result');
  assert.equal(readCampaign(storage).profile.activeBattle,null);
  const fresh=ok(s.retryBattle({},rev(s)));
  assert.equal(fresh.battle.state.turn,1);assert.deepEqual(fresh.battle.state,first.battle.state);
  assert.notEqual(fresh.attempt.attemptId,first.attempt.attemptId);
});
test('interrupted stored attempt resumes only by new attempt; stale old session cannot overwrite',async()=>{
  const storage=memory(),old=session(storage);create(old);const a=begin(old);
  await old.dispatch({type:'endTurn'},rev(old));
  const resumed=session(storage);assert.equal(resumed.snapshot().stage,'interrupted');
  assert.equal(resumed.snapshot().interruptedAttempt.id,a.attempt.attemptId);
  assert.equal(resumed.startBattle({bossId:'excel-hydra',team:TEAM,seed:1},rev(resumed)).error,'INTERRUPTED_BATTLE');
  const b=ok(resumed.retryBattle({},rev(resumed)));
  assert.equal(b.battle.state.turn,1);assert.notEqual(b.attempt.attemptId,a.attempt.attemptId);
  assert.equal(old.abandon({confirmed:true},rev(old)).error,'STALE_PROFILE');
  const result=await battle(old);
  assert.equal(result.snapshot.stage,'save-error');assert.equal(result.snapshot.saveError,'STALE_PROFILE');
  assert.equal(old.retrySave(rev(old)).error,'STALE_PROFILE');
  assert.equal(readCampaign(storage).profile.activeBattle.id,b.attempt.attemptId);
  assert.equal(old.reload({},rev(old)).error,'RELOAD_CONFIRMATION_REQUIRED');
  assert.equal(ok(old.reload({confirmed:true},rev(old))).stage,'interrupted');
});
test('save terminal victory before first terminal animation event, reload sees reward during animation',async()=>{
  const storage=memory(),started=deferred(),hold=deferred();
  let checked=0;
  const s=session(storage,{present:async(_,ctx)=>{
    if(ctx.after.phase==='victory'&&checked++===0){
      assert.deepEqual(readCampaign(storage).profile.completed,[1]);
      started.resolve();await hold.promise;
    }
  }});
  create(s);begin(s);const run=battle(s);
  await started.promise;
  assert.equal(s.snapshot().busy,true);
  assert.equal(session(storage).snapshot().stage,'reward');
  assert.equal(s.claim({kind:'unlock',cardId:'ember-makro'},rev(s)).error,'BUSY');
  hold.resolve();const done=await run;assert.equal(done.snapshot.stage,'reward');
});
test('failed terminal write retains terminal battle, blocks reward/resetless progression, retry saves exact result once',async()=>{
  const storage=memory(),s=session(storage);create(s);begin(s);
  storage.failWrite=true;
  const outcome=await battle(s);
  assert.equal(outcome.last.saved,false);assert.equal(outcome.snapshot.stage,'save-error');
  assert.equal(outcome.snapshot.saveError,'STORAGE_WRITE_FAILED');
  assert.deepEqual(outcome.snapshot.profile.completed,[]);
  assert.equal(readCampaign(storage).profile.activeBattle.id,outcome.snapshot.attempt.attemptId);
  assert.equal(s.claim({kind:'unlock',cardId:'ember-makro'},rev(s)).error,'SAVE_PENDING');
  assert.equal(s.retryBattle({},rev(s)).error,'SAVE_PENDING');
  assert.equal(s.newGame({},rev(s)).error,'RESET_CANCELLED');
  assert.equal(s.retrySave(rev(s)).error,'STORAGE_WRITE_FAILED');
  storage.failWrite=false;const saved=ok(s.retrySave(rev(s)));
  assert.equal(saved.stage,'reward');assert.equal(saved.rewardLevel,1);
  assert.equal(s.retrySave(rev(s)).error,'NO_PENDING_SAVE');assert.equal(readCampaign(storage).profile.completed.length,1);
});
test('failed start, claim, abandon or reset preserve previous state and profile',async()=>{
  const storage=memory(),s=session(storage);create(s);
  const before=s.snapshot();storage.failWrite=true;
  assert.equal(s.startBattle({bossId:'excel-hydra',team:TEAM,seed:42},rev(s)).error,'STORAGE_WRITE_FAILED');
  assert.deepEqual(s.snapshot(),before);
  storage.failWrite=false;begin(s);const active=s.snapshot();storage.failWrite=true;
  assert.equal(s.abandon({confirmed:true},rev(s)).error,'STORAGE_WRITE_FAILED');
  assert.equal(s.retryBattle({confirmed:true},rev(s)).error,'STORAGE_WRITE_FAILED');
  assert.equal(s.newGame({confirmed:true},rev(s)).error,'STORAGE_WRITE_FAILED');
  assert.deepEqual(s.snapshot(),active);
  storage.failWrite=false;await battle(s);const pending=s.snapshot();
  storage.failWrite=true;
  assert.equal(s.claim({kind:'upgrade',cardId:'chrono-rez'},rev(s)).error,'STORAGE_WRITE_FAILED');
  assert.deepEqual(s.snapshot(),pending);
  storage.failWrite=false;
  assert.equal(ok(s.claim({kind:'upgrade',cardId:'chrono-rez'},rev(s))).ranks['chrono-rez'],2);
});
test('confirmed new game clears only v2 progress and invalidates controls from old attempt',async()=>{
  const storage=memory({[LEGACY]:'{"completed":[1,2]}'}),s=session(storage);create(s);begin(s);await battle(s);
  ok(s.claim({kind:'unlock',cardId:'ember-makro'},rev(s)));
  begin(s,'deadline-keeper');const before=rev(s),id=s.snapshot().profile.campaignId;
  assert.equal(s.newGame({},before).error,'RESET_CANCELLED');
  const fresh=ok(s.newGame({confirmed:true},before));
  assert.notEqual(fresh.profile.campaignId,id);assert.deepEqual(fresh.profile.completed,[]);
  assert.equal(Object.keys(fresh.ranks).length,12);assert.equal(fresh.stage,'ready');
  assert.equal((await s.dispatch({type:'endTurn'},before)).error,'STALE_SESSION');
  assert.equal(storage.values.get(LEGACY),'{"completed":[1,2]}');
});
test('corrupt save remains untouched without explicit confirmation; changed raw snapshot cannot be replaced',()=>{
  const storage=memory({[PROFILE_KEY]:'broken'}),s=session(storage);
  assert.equal(s.snapshot().loadError,'CORRUPT_PROFILE');
  assert.equal(s.newGame({},rev(s)).error,'RESET_CANCELLED');
  assert.equal(storage.values.get(PROFILE_KEY),'broken');storage.values.set(PROFILE_KEY,'different');
  assert.equal(s.newGame({confirmed:true},rev(s)).error,'STALE_PROFILE');
  assert.equal(s.reload({},rev(s)).error,'CORRUPT_PROFILE');
  assert.equal(ok(s.newGame({confirmed:true},rev(s))).stage,'ready');
});
test('unavailable storage is recoverable, reloading blocked storage cannot discard live battle',()=>{
  const storage=memory();storage.blocked=true;const s=session(storage);
  assert.equal(s.snapshot().stage,'storage-error');
  assert.equal(s.newGame({},rev(s)).error,'STORAGE_UNAVAILABLE');
  storage.blocked=false;assert.equal(ok(s.reload({},rev(s))).stage,'new');
  create(s);begin(s);const snap=s.snapshot();storage.blocked=true;
  assert.equal(s.reload({confirmed:true},rev(s)).error,'STORAGE_UNAVAILABLE');
  assert.deepEqual(s.snapshot(),snap);
});
test('double click, reset and retry during animation are blocked; stale revision rejected after completion',async()=>{
  const started=deferred(),hold=deferred();
  const s=session(memory(),{present:async()=>{started.resolve();await hold.promise;}});
  create(s);begin(s);const old=rev(s),run=s.dispatch({type:'endTurn'},old);
  await started.promise;
  assert.equal((await s.dispatch({type:'endTurn'},rev(s))).error,'BUSY');
  assert.equal(s.newGame({confirmed:true},rev(s)).error,'BUSY');
  assert.equal(s.retryBattle({confirmed:true},rev(s)).error,'BUSY');
  assert.equal(s.skipPresentation(),true);
  const r=await run;assert.equal(r.presentation,'skipped');assert.equal(r.snapshot.busy,false);
  hold.resolve();
  assert.equal((await s.dispatch({type:'endTurn'},old)).error,'STALE_SESSION');
  assert.equal(s.snapshot().battle.state.turn,2);
});
test('retry/abandon require confirmation for live battle and old attempt revision cannot act on replacement',async()=>{
  const s=session();create(s);const a=begin(s);
  assert.equal(s.retryBattle({},rev(s)).error,'RETRY_CONFIRMATION_REQUIRED');
  assert.equal(s.abandon({},rev(s)).error,'ABANDON_CANCELLED');
  const b=ok(s.retryBattle({confirmed:true,seed:99},rev(s)));
  assert.notEqual(b.attempt.attemptId,a.attempt.attemptId);
  assert.equal((await s.dispatch({type:'endTurn'},a.revision)).error,'STALE_SESSION');
  assert.equal(ok(s.abandon({confirmed:true},rev(s))).stage,'ready');
  assert.equal(s.snapshot().battle,null);
});
test('invalid battle command returns settled state and unchanged session revision; publish is not reentrant',async()=>{
  let s,attempted;
  s=session(memory(),{publish:snap=>{if(s&&snap.stage==='battle'&&!snap.busy)attempted=s.newGame({confirmed:true},snap.revision);}});
  create(s);begin(s);
  assert.equal(attempted.error,'BUSY');
  const before=s.snapshot();
  const r=await s.dispatch({type:'garbage'},before.revision);
  assert.equal(r.ok,false);assert.equal(r.error,'INVALID_ACTION');assert.equal(r.snapshot.busy,false);
  assert.deepEqual(s.snapshot(),before);
});
test('disposal aborts presentation; saved terminal progress is not lost and no further session commands run',async()=>{
  const storage=memory(),started=deferred(),hold=deferred();
  const s=session(storage,{present:async(_,ctx)=>{if(ctx.after.phase==='victory'){started.resolve();await hold.promise;}}});
  create(s);begin(s);const run=battle(s);
  await started.promise;s.dispose();hold.resolve();
  const result=await run;assert.equal(result.snapshot.stage,'disposed');
  assert.deepEqual(readCampaign(storage).profile.completed,[1]);
  assert.equal(s.newGame({confirmed:true},rev(s)).error,'DISPOSED');
});
