import test from 'node:test'
import assert from 'node:assert/strict'
import {FIRST_RESCUES} from './b1-routes.mjs'
import {dealt} from '../../v2/live/combat.mjs'
import {hydraSteps} from '../../v2/live/replay.mjs'
import {fight} from './b4-controls.mjs'
import {loadModels} from './b4-turns.mjs'
import {rules,startHydra,stepHydra,hydraIntent,replayHydra} from './b7-hydra.mjs'
import {checkHydra} from './b7-hydra-check.mjs'

const [v21]=await loadModels()
const reload=value=>JSON.parse(JSON.stringify(value))
const record=(seed,moves,rescue='elixir')=>({rules,seed,rescue,moves})
const play=(seed,line)=>replayHydra(record(seed,line.split(' ').map(key=>[key])))
const hp=state=>state.heroes.team.map(h=>h.hp)

test('B7.1a · deal 47 needs only the version, first rescue, seed and decisions on all seven routes',()=>{
 for(const rescue of FIRST_RESCUES){
  const input=record(47,hydraSteps.map(k=>[k]),rescue)
  const before=reload(input)
  const sim=replayHydra(input,v21)
  assert.deepEqual(input,before)
  assert.deepEqual(sim.initial.heroes.hand,['w','u','p','g','r'])
  assert.deepEqual(sim.initial.heroes.pile,['v','a','h','d'])
  assert.equal(sim.initial.rng,518694663)
  assert.equal(sim.final.outcome,'win')
  assert.deepEqual(sim,replayHydra(reload(input),v21))
  assert.equal(checkHydra(input,v21,sim).outcome,'win')
 }
})

test('B7.1a · resume a prefix inside a turn with stable state, a loan and no new shuffle',()=>{
 const prefix=play(1,'h a r').final
 const before=structuredClone(prefix)
 assert.deepEqual([prefix.heroes.energy,prefix.loan,prefix.heroes.boss],[2,1,72])
 const step=stepHydra(reload(prefix),['end'])
 const {state:s}=step
 assert.deepEqual(prefix,before)
 assert.deepEqual(step,stepHydra(prefix,['end']))
 assert.deepEqual(prefix,before)
 assert.deepEqual(step,play(1,'h a r end').steps.at(-1))
 assert.deepEqual([s.heroes.energy,s.loan,s.heroes.boss,s.heroes.fire],[3,0,67,[4]])
 assert.deepEqual(s.heroes.hand,['v','u','g','d','h'])
 assert.deepEqual(stepHydra(s,['end']).state.heroes.energy,4)
})

test('B7.1a · changing the action order or shield recipient changes bash damage',()=>{
 const shieldFirst=play(5,'v d p').final
 const bashFirst=play(5,'d v p').final
 const other=replayHydra(record(5,[['v',1],['d'],['p']])).final
 assert.deepEqual([shieldFirst.heroes.boss,bashFirst.heroes.boss,other.heroes.boss],[70,73,73])
 assert.deepEqual(other.heroes.team.map(h=>h.shield),[0,8,0])
 assert.deepEqual(shieldFirst.heroes.hand,bashFirst.heroes.hand)
})

test('B7.1a · a full sweep activates the counter three times and Aegis memory once',()=>{
 const {steps,final}=play(9,'end g p w end')
 const {result}=steps.at(-1)
 assert.equal(result.strike.name,'Trojité hodnotenie')
 assert.deepEqual(result.blocked,[5,5,5])
 assert.deepEqual([result.fullBlocks,result.echo,result.reflected,final.heroes.boss],[3,12,0,65])
 assert.deepEqual(final.heroes.team.map(h=>h.shield),[1,0,0])
 assert.deepEqual([final.perBlock,final.opening.weak],[0,false])
 assert.deepEqual(hp(final),[35,32,28])
})

test('B7.1a · weakening persists through Ochrana dát and expires on the following attack',()=>{
 const {steps,final}=play(1,'end end w end')
 assert.equal(steps.at(-1).result.interrupted,false)
 assert.equal(final.heroes.ward,11)
 assert.equal(hydraIntent(final).force,10)
 const next=stepHydra(final,['end'])
 assert.deepEqual(next.result.loss,[10,0,0])
 assert.equal(hydraIntent(next.state).force,8)
})

test('B7.1a · detonation, Ember and last-energy Chronos consume two doses once',()=>{
 const {steps,final}=play(7,'h u')
 assert.deepEqual(steps[0].state.heroes.fire,[4,4])
 assert.deepEqual([final.heroes.energy,final.heroes.boss,final.heroes.fire],[0,60,[]])
 assert.equal(stepHydra(final,['end']).result.tick,0)
})

test('B7.1a · deal 104 spends all fire even when the direct part of detonation kills Hydra',()=>{
 const moves='a v d w end g !2 end a h d end u g end a h w end u'.split(' ').map(k=>[k])
 const input=record(104,moves)
 const sim=replayHydra(input,v21)
 const {heroes:h}=sim.steps.at(-2).state
 assert.deepEqual([h.boss,h.fire],[10,[4]])
 assert.deepEqual([sim.final.outcome,sim.final.heroes.fire,sim.steps.at(-1).result],['win',[],null])
 assert.equal(hydraIntent(sim.final),null)
 checkHydra(input,v21,sim)
 assert.throws(()=>stepHydra(sim.final,['end']),/skončil/)
})

test('B7.1a · lethal fire stops the next attack and leaves the other two doses untouched',()=>{
 const input=record(20,fight(dealt(20)).moves)
 const sim=replayHydra(input,v21)
 const {result}=sim.steps.at(-1)
 assert.deepEqual([result.strike,result.tick,result.outcome,sim.final.heroes.fire],[null,5,'win',[4,4]])
 assert.deepEqual(hp(sim.final),hp(sim.steps.at(-2).state))
 checkHydra(input,v21,sim)
})

test('B7.1a · all three ultimates branch from the same charge without changing the saved prefix',()=>{
 const prefix=play(1,'h p a end u').final
 const before=structuredClone(prefix)
 assert.deepEqual([prefix.heroes.boss,prefix.heroes.energy,prefix.heroes.charge],[48,2,6])
 for(const [slot,boss,hpAfter] of [[0,40,[35,32,28]],[1,34,[27,24,20]],[2,32,[27,24,20]]]){
  const {state:cast}=stepHydra(prefix,['!'+slot])
  const {state:next,result}=stepHydra(cast,['end'])
  assert.equal(next.heroes.usedBy,prefix.heroes.team[slot].id)
  assert.deepEqual([next.heroes.charge,next.heroes.boss,hp(next)],[0,boss,hpAfter])
  assert.equal(result.reflected,slot===0?8:0)
  assert.equal(result.tick,slot===2?4:0)
  assert.deepEqual(prefix,before)
 }
})

test('B7.1a · fallen heroes lose their cards before dealing but the team still repays the loan',()=>{
 const before=play(1,'end end end end end end end r').final
 const {state}=stepHydra(before,['end'])
 assert.deepEqual(hp(state),[0,0,4])
 assert.deepEqual([state.heroes.energy,state.loan],[3,0])
 assert.deepEqual(state.heroes.hand.toSorted(),['h','p','w'])
 assert.deepEqual([state.heroes.pile,state.discard],[[],[]])
 const loss=checkHydra(record(1,Array.from({length:10},()=>['end'])),v21)
 assert.deepEqual([loss.outcome,loss.heroes.turn,loss.heroes.hand,loss.discard],['loss',10,[],[]])
})

test('B7.1a · victories with one and two casualties retain the pre-reward HP for B5',()=>{
 for(const [seed,expected] of [[1027,[4,0,7]],[1028,[0,2,0]]]){
  const {moves}=fight(dealt(seed),'firstTwo')
  const state=checkHydra(record(seed,moves),v21)
  assert.equal(state.outcome,'win')
  assert.deepEqual(hp(state),expected)
 }
})

test('B7.1a · reject unsupported rules, injected state, bad decisions and actions after a knockout',()=>{
 const entry=record(7,[])
 for(const change of [{rules:'old'},{rescue:'aegis'},{hand:['v']},{seed:0},{seed:2**32},{seed:2.5},{moves:null}])
  assert.throws(()=>replayHydra({...entry,...change}))
 for(const move of [['v',3],['v',-1],['v',1.5],['a'],['!2'],['!3'],['C'],['u',0,1],null,[]])
  assert.throws(()=>stepHydra(startHydra(7),move))
 for(const line of ['h h','h g d','end end end end end end end end end end end'])
  assert.throws(()=>play(7,line),/Rozdanie 7/)
 const moves=fight(dealt(1002),'firstTwo').moves.slice(0,33)
 const down=replayHydra(record(1002,moves)).final
 assert.deepEqual(hp(down),[1,0,7])
 assert.equal(stepHydra(down,['v',0]).state.heroes.team[0].shield,8)
 assert.throws(()=>stepHydra(down,['v',1]),/cieľ/)
})

test('B7.1a · detect a corrupted shuffle or damage calculation at its first divergent action',()=>{
 const input=record(47,hydraSteps.map(k=>[k]))
 const simulated=replayHydra(input,v21)
 for(const change of [s=>s.heroes.pile.reverse(),s=>s.heroes.boss++,s=>s.loan++]){
  const trial=structuredClone(simulated)
  change(trial.steps[0].state)
  assert.throws(()=>checkHydra(input,v21,trial),error=>error.code==='ERR_ASSERTION'&&error.message.includes('action 1'))
 }
})
