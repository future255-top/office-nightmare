import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {simulateArchivist} from './archivist-fixtures.mjs'
import {archivistAttempt} from './archivist-opening.mjs'
import {archivistRules,replayArchivist} from '../live/archivist-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {tenthWin} from './archivist-fixtures.mjs'
import {contracts} from '../live/contracts.mjs'

let campaign
const standard=()=>campaign??=tenthWin(1)

test('240 D5 comparisons with seals evaluated after settlement including delayed effects, follow-up, cooldown and replays',()=>{
 const done=standard(),win=p.kpiVictory(done),{teams,hp}=p.archivistPlan(done)
 let wins=0,runs=0,variants=0,areas=0,reflections=0,redirected=0
 for(const team of teams)for(const seed0 of [47,40001]){
  const gear=p.previewArchivist(done,team),base={...done,run:{...done.run,seed:seed0}}
  const {battle,seed}=archivistAttempt(base,gear)
  const slots=battle.deck.map(({id,tier,branch})=>({id,tier,branch}))
  const ref=duel({hp,book:win.book,d2:true,d3:true,free:[],d4:{powers:true,shield:12}},10,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,settledSeals:true,aid:'none'})
  const run=simulateArchivist({battle,seed,difficulty:done.difficulty})
  const {s,count}=run
  const msg=team.join()+' '+seed0
  assert.equal(ref.limit,false,msg)
  assert.notEqual(s.outcome,'active',msg)
  assert.deepEqual(run.history,ref.history,msg)
  assert.deepEqual(run.resolved,ref.resolved,msg)
  assert.equal(run.redirects,ref.redirect,msg)
  assert.deepEqual(s.heroes.team.map(t=>t.hp),ref.life,msg)
  assert.equal(count.turns,ref.turns,msg)
  assert.equal(s.outcome==='win',ref.win,msg)
  assert.equal(count.pairs,ref.pairs,msg)
  assert.equal(count.triples,ref.secret,msg)
  assert.equal(count.ult,ref.ult,msg)
  const replay=replayArchivist(battle,done.difficulty,seed,JSON.parse(JSON.stringify(run.line)))
  assert.equal(replay.turns,ref.turns,msg)
  assert.deepEqual(replay.battle,s,msg)
  assert.equal(run.seals.length,ref.seals,msg)
  assert.equal(s.broken,ref.broken,msg)
  runs++
  variants+=Number(ref.history.includes('10a'))
  areas+=Number(ref.history.includes('10b'))
  reflections+=Number(ref.history.includes('10c'))
  redirected+=ref.redirect
  wins+=Number(ref.win)
 }
 console.log({wins,runs,variants,areas,reflections,redirected})
 assert.equal(runs,240)
 assert.ok(variants>0&&areas>0&&reflections>0&&redirected>0)
})

import {select,limits} from '../../docs/simulations/b8-campaign/archivist.mjs'
test('a late ward cannot invalidate the promised route through a seal',()=>{
 const done=standard(),gear=p.previewArchivist(done,['chronos','aegis','ember'])
 const {battle:s}=archivistAttempt(done,gear)
 const m=archivistRules(contracts[1],13)
 delete s.tactics
 s.opening.before=s.heroes.boss=s.opening.boss=65
 s.opening.turn=s.heroes.turn=5
 s.heroes.hand=['a','u','g','v','w']
 s.heroes.pile=s.deck.map(c=>c.key).filter(k=>!s.heroes.hand.includes(k))
 assert.equal(select(s,13,null,true).seal.kind,'damage')
 const prior={tactics:{variant:''},marked:null,seal:{key:'p'}}
 const next=m.advance(prior,{result:{fullBlocks:0},state:s}).state
 assert.equal(next.heroes.ward,12)
 const {seal,proof}=select(next,13,null,true)
 assert.equal(seal.kind,'shield')
 assert.deepEqual(next.seal,seal)
 assert.ok(!('proof' in m.intent(next).seal))
 assert.throws(()=>replayArchivist(next,contracts[1],13,[[seal.key]]),/Neplatný/)
 const result=replayArchivist(next,contracts[1],13,proof)
 assert.equal(result.battle.broken,1)
 assert.equal(result.battle.seal,null)
})
test('phase boundary is below half the actual HP on each contract',()=>{
 for(const maxBoss of [146,162,167]){
  const hp=Math.ceil(maxBoss/2)
  assert.equal(limits({maxBoss,boss:hp},true).phase,1)
  assert.equal(limits({maxBoss,boss:hp-1},true).phase,2)
 }
})

test('Časový štít breaks a third seal immediately, even when only the combo crosses 11',()=>{
 const done=standard(),gear=p.previewArchivist(done,['chronos','aegis','ember'])
 const {battle:s,seed}=archivistAttempt(done,gear)
 s.opening.before=s.heroes.boss=s.opening.boss=65
 s.opening.turn=s.heroes.turn=5
 s.heroes.hand=['r','d','g','v','w']
 s.heroes.pile=s.deck.map(c=>c.key).filter(k=>!s.heroes.hand.includes(k))
 s.seal={kind:'shield',key:'w',need:11,boss:65,sh:0}
 s.marked='w'
 s.broken=s.tactics.broken=2
 const before=[['v',0],['r']]
 assert.equal(replayArchivist(s,done.difficulty,seed,before).announcement.seal.remaining,1)
 const after=replayArchivist(s,done.difficulty,seed,[...before,['d']])
 assert.equal(after.battle.broken,3)
 assert.equal(after.announcement.seal,null)
 assert.ok(after.legal.moves.some(([key])=>key==='w'))
 const next=replayArchivist(s,done.difficulty,seed,[...before,['d'],['w'],['end']])
 assert.equal(next.battle.broken,3)
 assert.equal(next.battle.rest,true)
 assert.ok(next.battle.heroes.hand.length>=6)
})
