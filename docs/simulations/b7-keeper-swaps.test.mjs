import test from 'node:test'
import assert from 'node:assert/strict'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules as hydraRules} from './b7-hydra.mjs'
import {rules as entryRules} from './b7-keeper-entry.mjs'
import {keeperIntent,replayKeeper,rules,startKeeperFight,stepKeeper} from './b7-keeper.mjs'
import {checkKeeper,fightRecord} from './b7-keeper-fight-check.mjs'
import {compareSwaps} from './b7-keeper-swaps-check.mjs'

const [,v21]=await loadModels()
const reload=x=>JSON.parse(JSON.stringify(x))
const team=['aegis','chronos','ember']
const replacements={v:'A',g:'A',a:'B',r:'B',u:'B',w:'C',h:'C',p:'C'}
function entry(seed,replace){
 const {hydra}=afterHydra(seed)
 return {rules:entryRules,team,hydra:{rules:hydraRules,seed,rescue:'elixir',moves:hydra.moves},
  reward:{kind:'NEW',replace,key:replacements[replace]}}
}
const play=(seed,replace,...moves)=>replayKeeper({rules,entry:entry(seed,replace),
 moves:moves.map(m=>Array.isArray(m)?m:[m])}).final

test('B7.1d · all eight swaps keep their original positions and the old slot never reappears',()=>{
 const {hydra,reward}=afterHydra(47)
 const {runs}=rewardEntries(reward,0)
 assert.deepEqual(Object.keys(runs).filter(k=>k[0]==='*').map(k=>k[1]).sort(),Object.keys(replacements).sort())
 for(const [slot,key] of Object.entries(replacements)){
  const run=runs['*'+slot]
  const expected=entry(47,slot)
  const initial=startKeeperFight(expected)
  const original=runs['+a'].s
  assert.deepEqual(initial.heroes.hand,original.hand.map(k=>k===slot?key:k))
  assert.deepEqual(initial.heroes.pile,original.pile.map(k=>k===slot?key:k))
  assert.equal(initial.rng,original.rng)
  assert.equal(initial.upgrade,null)
  const {moves}=fight(run)
  const record=reload(fightRecord(run,hydra.moves,moves))
  assert.deepEqual(record.entry,expected)
  assert.ok(!record.moves.some(([k])=>k===slot))
  const sim=replayKeeper(record,v21)
  checkKeeper(run,record,v21,sim)
  assert.deepEqual(replayKeeper(record).final,sim.final)
  for(const {state:s} of sim.steps){
   const deck=s.heroes.hand.concat(s.heroes.pile,s.discard)
   assert.ok(!deck.includes(slot))
   const owner=s.heroes.team['ABC'.indexOf(key)]
   assert.equal(deck.filter(k=>k===key).length,Number(owner.hp>0))
   assert.equal(new Set(deck).size,deck.length)
  }
 }
})

test('B7.1d · a swapped-out slot cannot be cast or injected through a legacy record',()=>{
 const input=entry(47,'r'),start=startKeeperFight(input)
 assert.ok(start.heroes.hand.includes('B'))
 assert.throws(()=>stepKeeper(start,['r']))
 assert.throws(()=>stepKeeper(start,['C']))
 for(const [key,replace] of [['A','d'],['A','r'],['B','v'],['C','a'],['E','p']])
  assert.throws(()=>startKeeperFight({...input,reward:{kind:'NEW',key,replace}}))
 const old='B7.1c/keeper/v21/1'
 assert.throws(()=>replayKeeper({rules:old,entry:input,moves:[]}))
 const accepted={...input,reward:{kind:'II',key:'a'}}
 const trace={rules,entry:accepted,moves:[['d'],['end']]}
 assert.deepEqual(replayKeeper({...trace,rules:old}),replayKeeper(trace))
})

test('B7.1d · Pressure remembers the actual recipient after Aegis takes over, only for this turn',()=>{
 const s=play(1,'v','end','end','end')
 assert.deepEqual(s.heroes.team.map(h=>h.hp),[11,14,11])
 assert.deepEqual(keeperIntent(s).target,[1])
 const guarded=stepKeeper(s,['A']).state
 assert.equal(guarded.heroes.team[0].shield,11)
 assert.deepEqual(keeperIntent(guarded).target,[0])
 const copy=reload(guarded)
 const {state:next,result}=stepKeeper(copy,['end'])
 assert.deepEqual(copy,guarded)
 assert.deepEqual(result.loss,[4,0,0])
 assert.equal(next.opening.prev,0)
 assert.deepEqual(keeperIntent(next).target,[1])
 assert.equal(next.redirect,undefined)
 assert.deepEqual(next,play(1,'v','end','end','end','A','end'))
})

test('B7.1d · guard redirects a single Overtime, never a spread hit or the signature',()=>{
 const s=play(1,'v','end','A')
 assert.deepEqual(keeperIntent(s).target,[0])
 const spread=play(1,'v','end','A','g','d')
 assert.deepEqual(keeperIntent(spread).forces,[5,5,5])
 assert.deepEqual(stepKeeper(spread,['end']).result.blocked,[5,5,5])
 const signed=play(1,'v','h','a','p','end','u','!0','end','A','a')
 assert.deepEqual(keeperIntent(signed).forces,[8,16,8])
})

test('B7.1d · Echo copies raw damage up to five, not absorption, triggers, burning or debt',()=>{
 const base=play(4,'u','d')
 assert.equal(base.previousDirect,4)
 assert.equal(stepKeeper(base,['B']).state.heroes.boss,136-4-8-4)
 const shielded=play(4,'u','v','d','B')
 assert.equal(shielded.heroes.boss,136-7-8-5-1)
 const ward=play(1,'r')
 ward.heroes.ward=8
 const hit=stepKeeper(ward,['a']).state
 assert.equal(hit.heroes.boss,136)
 assert.equal(stepKeeper(hit,['B']).state.heroes.boss,136-8-5)
 const burning=play(1,'r','h','B')
 assert.deepEqual([burning.heroes.fire,burning.heroes.boss],[[4,4],136-8-1])
 assert.deepEqual([hit.loan,stepKeeper(hit,['B']).state.loan],[0,0])
})

test('B7.1d · a shield, weakening, loan, ultimate or new turn breaks the Echo chain',()=>{
 assert.equal(play(4,'u','d','v','B').heroes.boss,136-4-8-1)
 assert.equal(play(1,'r','a','w','B').heroes.boss,136-8-8-1)
 const loan=play(13,'u','a','r','B')
 assert.deepEqual([loan.heroes.boss,loan.loan,loan.heroes.energy],[136-8-8,1,2])
 assert.equal(stepKeeper(loan,['end']).state.heroes.energy,3)
 const ult=play(27,'u','h','B','end','a','g','d','end','!1')
 assert.equal(ult.heroes.boss-stepKeeper(ult,['B']).state.heroes.boss,9)
 const newTurn=play(2,'a','d','end')
 assert.equal(newTurn.heroes.boss-stepKeeper(newTurn,['B']).state.heroes.boss,8)
})

test('B7.1d · Cover Fire checks Overtime after payment and gives the shield only at cast time',()=>{
 const s=play(13,'p','end','g','d')
 assert.equal(s.heroes.energy,1)
 assert.deepEqual(keeperIntent(s).target,[1])
 const late=stepKeeper(s,['C',1]).state
 const early=play(13,'p','end',['C',1],'g','d')
 for(const state of [early,late]){
  assert.deepEqual(keeperIntent(state).forces,[5,5,5])
  assert.deepEqual(state.heroes.fire,[4])
  assert.equal(state.heroes.energy,0)
 }
 assert.deepEqual(early.heroes.team.map(h=>h.shield),[5,5,5])
 assert.deepEqual(late.heroes.team.map(h=>h.shield),[5,9,5])
 assert.equal(stepKeeper(late,['end']).result.tick,5)
 const full=reload(s)
 full.heroes.fire=[4,4,4,4]
 const capped=stepKeeper(full,['C',2]).state
 assert.deepEqual(capped.heroes.fire,full.heroes.fire)
 assert.equal(capped.heroes.team[2].shield,9)
 assert.throws(()=>stepKeeper(late,['C',2]))
})

test('B7.1d · Cover Fire cannot target a fallen ally even without a shield bonus',()=>{
 const s=play(1,'w','h','a','p','end','u','!0','end','a','h',['v',1],'end',
  'u','d',['v',1],'end','u','a','r','p','end','g','d','end')
 assert.deepEqual(s.heroes.team.map(h=>h.hp),[0,18,1])
 assert.deepEqual(keeperIntent(s).target,[1])
 assert.throws(()=>stepKeeper(s,['C',0]),/cieľ/)
 const live=stepKeeper(s,['C',2]).state
 assert.equal(live.heroes.team[2].shield,0)
 assert.deepEqual(live.heroes.fire,[4])
})

test('B7.1d · both forced returns are covered, deal 1028 wins only with guard in slot v',()=>{
 const stats=compareSwaps(v21,1027,2,'firstTwo')
 assert.deepEqual([stats.hydraWins,stats.fights,stats.win,stats.loss,stats.draw],[2,16,1,15,0])
 assert.deepEqual([stats.byDown[1].neither,stats.byDown[2].onlySwap,stats.bySlot.v.gained],[1,1,1])
 const {hydra,reward}=afterHydra(1028,'Oracle','firstTwo')
 const {runs}=rewardEntries(reward,0)
 const run=runs['*v'],{moves}=fight(run)
 const record=fightRecord(run,hydra.moves,moves)
 const final=checkKeeper(run,reload(record),v21)
 assert.deepEqual([final.heroes.turn,final.heroes.team.map(h=>h.hp),final.outcome],[9,[5,1,0],'win'])
})

test('B7.1d · the oracle catches a stale slot or a wrong direct hit before the next cast',()=>{
 const {hydra,reward}=afterHydra(47)
 const run=rewardEntries(reward,0).runs['*r']
 const record=fightRecord(run,hydra.moves,fight(run).moves)
 for(const mutate of [s=>s.initial.heroes.hand[3]='r',s=>s.steps[0].state.previousDirect=99]){
  const sim=replayKeeper(record,v21)
  mutate(sim)
  assert.throws(()=>checkKeeper(run,record,v21,sim),e=>e.code==='ERR_ASSERTION'&&e.message.includes('Keeper · 47'))
 }
})
