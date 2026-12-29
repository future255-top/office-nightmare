import test from 'node:test';
import assert from 'node:assert/strict';
import {rewardCard,rewardPage,rewardKey} from '../src/game/reward-view.js';
import {spellAnchor,spellMirror,drawHandSpell,drawSpellTravel} from '../src/hero-spells.js';
test('reward displays actual attack totals and rank changes; no cost change',()=>{
 const r={kind:'upgrade',cardId:'chrono-rez',heroId:'chronos',rank:2};
 assert.equal(rewardCard(r,1).effects[0].amount,9);
 assert.equal(rewardCard(r).effects[0].amount,11);
 assert.equal(rewardCard(r).cost,1);
 assert.equal(rewardCard({kind:'unlock',cardId:'chrono-uzavierka',rank:1}).effects[0].amount,21);
});
test('reward pages cover every choice once and filter by hero',()=>{
 const options=Array.from({length:16},(_,i)=>({kind:'upgrade',cardId:'r'+i,heroId:i%2?'ember':'chronos'}));
 assert.deepEqual([0,1,2,3].flatMap(i=>rewardPage(options,'all',i).items.map(rewardKey)),options.map(rewardKey));
 assert.equal(rewardPage(options,'ember',99).index,1);
 assert.ok(rewardPage(options,'ember',0).items.every(r=>r.heroId==='ember'));
});
test('palm origin remains attached to mirrored Ember poses',()=>{
 for(const pose of ['idle','cast','charge','signature','release']){
  const [u,v]=spellAnchor('ember',pose),[mu,mv]=spellAnchor('ember',pose,true);
  assert.equal(mu,1-u);assert.equal(v,mv);assert.equal(spellMirror('ember',2,pose),true);
 }
 assert.equal(spellMirror('chronos',2,'release'),false);
});
test('all four spell renderers and target-directed travel use finite coordinates and balance canvas state',()=>{
 for(const id of ['chronos','aegis','ember','elixir']){
  const calls=[];let depth=0;const grad={addColorStop(){}};
  const ctx=new Proxy({globalAlpha:1},{get(o,k){if(k in o)return o[k];if(k==='save')return()=>depth++;if(k==='restore')return()=>depth--;return (...args)=>{assert.ok(args.filter(x=>typeof x==='number').every(Number.isFinite),String(k));calls.push(k);if(k.startsWith('create'))return grad;};},set(o,k,v){if(typeof v==='number')assert.ok(Number.isFinite(v),String(k));o[k]=v;return true;}});
  drawHandSpell(ctx,{id,x:100,y:150,h:200,p:.4});
  drawSpellTravel(ctx,{id,source:{anchorX:100,anchorY:150,spriteH:200},target:{cx:450,cy:90},progress:.55,H:460,ultimate:true});
  assert.equal(depth,0);assert.ok(calls.includes('quadraticCurveTo'));assert.ok(calls.includes('stroke'));
 }
});
