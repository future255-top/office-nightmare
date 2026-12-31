import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as p from '../../v2/campaign/path.mjs'
import {action,context,retryRun} from '../../v2/live/combat.mjs'
import {testKeeper,beforeKeeperDraw} from '../../v2/live/replay.mjs'
import {benchmark,fight,keeperControls,upgrades} from './b4-controls.mjs'

function play(ctx,s,moves){
 for(const [key,aim] of moves){
  const step=action(ctx,s,key,aim)
  assert(step,'Illegal move '+key)
  s=step.after
 }
 return s
}
const keys=line=>line.split(' ').map(key=>[key,0])

test('B4 reference uses the actual Hydra, recovery and reward path for every upgrade',()=>{
 const {hydra,runs}=keeperControls(4)
 let st=p.next(p.next(p.choose(p.next(p.fresh()),'Elixir',4)))
 const ctx=context(st.run)
 for(const move of hydra.moves)st=p.saveTurn(st,{...st.run,s:play(ctx,st.run.s,[move])})
 assert.equal(st.phase,'03b')
 assert.deepEqual(st.run.s,hydra.s)
 assert.deepEqual(hydra.s.life,[27,29,25])
 for(let i=0;i<4;i++)st=p.next(st)
 const offered=p.eligible(st,0).flatMap(i=>p.offers(st,0,i)).filter(x=>x.kind==='II')
 assert.deepEqual(offered.map(x=>x.key).sort(),[...upgrades].sort())
 for(const choice of offered){
  const run=runs[choice.key]
  assert.deepEqual(run,p.next(p.commitReward(st,0,choice)).run)
  assert.deepEqual(run.s.life,[38,31,27])
  assert.equal(run.s.hand.join(''),'vdurh')
  assert.equal(run.s.pile.join(''),'gawp')
  assert.equal(run.s.rng,3559254427)
  assert.deepEqual(retryRun(run).s,run.s)
 }
})

test('B4 reference controls share the shuffle and correctly rebuild all HP-dependent fields',()=>{
 const {runs}=keeperControls(47)
 assert.equal(Object.keys(runs).length,13)
 assert.deepEqual(runs.a.s.life,[40,31,27])
 assert.deepEqual(runs.plan,runs.a)
 assert.deepEqual(runs.noUpgrade.s,runs.a.s)
 assert.deepEqual(runs.fullHP.s,runs.fullNoUpgrade.s)
 for(const [key,run] of Object.entries(runs)){
  const s=run.s
  assert.deepEqual(s.life,key.startsWith('full')?[48,32,28]:[40,31,27])
  assert.deepEqual(s,runs[key].entry)
  assert.notEqual(s,run.entry)
  assert.equal(s.startLife,s.life.reduce((a,b)=>a+b,0))
  assert.deepEqual([s.b,s.turn,s.boss,s.base,s.prev,s.signer,s.target],[1,1,136,15,0,0,[0]])
  assert.equal(s.hand.join('')+s.pile.join(''),'vdhrwpuag')
  assert.equal(s.rng,4076061872)
  const {a}=context(run)
  const chosen=upgrades.filter(k=>a.up(k))
  assert.deepEqual(chosen,run.prize?[run.prize[1]]:[])
  assert.deepEqual(a.intent(s).forces,[15,0,0])
 }
 assert.equal(runs.fullHP.prize,'+a')
 assert.equal(runs.noUpgrade.prize,'')
 assert.equal(runs.fullNoUpgrade.prize,'')
})

test('B4 reference plays are repeatable from moves and isolated from retries and sibling variants',()=>{
 const {runs}=keeperControls(500),before=structuredClone(runs)
 for(const id of ['a','v','plan','fullHP','noUpgrade']){
  const strategy=id==='plan'?'plan':'greedy'
  const run=runs[id],out=fight(run,strategy)
  assert.deepEqual(play(context(run),run.s,out.moves),out.s)
  assert.deepEqual(fight(run,strategy),out)
 }
 assert.deepEqual(runs,before)
 runs.a.s.hand.pop()
 runs.a.s.life[0]=0
 for(const k of Object.keys(runs))if(k!=='a')assert.deepEqual(runs[k],before[k])
 assert.deepEqual(retryRun(runs.a),before.a)
})

test('B4 reference deal 4: same cost and shield, last caster decides who takes the signature',()=>{
 const {runs:{a:run}}=keeperControls(4),ctx=context(run)
 const s=play(ctx,run.s,keys('u h end u !0 end u h end a g d end a u r v end'))
 assert.deepEqual([s.turn,s.e,s.boss,s.life],[6,3,42,[12,13,11]])
 const turn=line=>{
  const x=play(ctx,s,keys(line))
  assert.deepEqual([x.e,x.boss,x.sh],[0,42,[5,5,5]])
  const step=action(ctx,x,'end')
  assert.deepEqual(ctx.a.intent(x).forces,step.strike.forces)
  const finish=fight({...run,s:step.after})
  return [step.strike.forces,step.after.life,finish.result,finish.s.turn,finish.s.boss]
 }
 assert.deepEqual(turn('w g'),[[16,8,8],[1,10,8],'win',9,0])
 assert.deepEqual(turn('g w'),[[8,8,16],[9,10,0],'loss',9,11])
})

test('B4 reference deal 13: spending the last energy changes the preview before the strike',()=>{
 const {runs:{a:run}}=keeperControls(13),ctx=context(run)
 const s=play(ctx,run.s,keys('u a v end u !0 end a h w end u g end a h'))
 assert.deepEqual([s.turn,s.e,s.boss,s.late],[5,1,59,false])
 const v=action(ctx,s,'v',1).after
 assert.deepEqual([v.e,v.sh],[0,[0,8,0]])
 for(const [state,power,life] of [[s,[0,9,0],[19,17,14]],[v,[5,5,5],[14,26,9]]]){
  const hit=action(ctx,state,'end')
  assert.deepEqual(ctx.a.intent(state).forces,power)
  assert.deepEqual(hit.strike.forces,power)
  assert.deepEqual(hit.after.life,life)
  assert.equal(hit.after.late,true)
 }
})

test('B4 reference counts a real simultaneous knockout separately from wins and losses',()=>{
 const run=testKeeper(0)
 const s=play(context(run),run.s,beforeKeeperDraw.map(k=>[k,0]))
 const end=fight({...run,s})
 assert.equal(end.result,'draw')
 assert.deepEqual(end.s.life,[0,0,0])
 assert.equal(end.s.boss,0)
})

test('B4 reference counts matched reversals and rejects invalid seeds and strategy names',()=>{
 const {rows,otherUpgradeWins,near}=benchmark(1,10)
 for(const {win,loss,draw,intact,gained,lost} of Object.values(rows)){
  assert.equal(win+loss+draw,10)
  assert.equal(win-rows.a.win,gained-lost)
  assert(intact<=win)
 }
 assert.deepEqual([rows.a.win,rows.noUpgrade.win,rows.fullNoUpgrade.win,rows.fullHP.win,rows.plan.win],[9,7,9,10,10])
 assert.deepEqual([otherUpgradeWins,near],[1,[1,1,1]])
 for(const n of [0,-1,1.1,NaN,0x100000000])assert.throws(()=>keeperControls(n))
 assert.throws(()=>benchmark(1,0))
 assert.throws(()=>benchmark(0xffffffff,2))
 assert.throws(()=>fight(testKeeper(0),'other'))
})
