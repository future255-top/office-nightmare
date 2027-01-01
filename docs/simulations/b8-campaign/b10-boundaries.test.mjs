import {test} from 'node:test'
import assert from 'node:assert/strict'
import {models} from './models.mjs'
import {setup,engine} from './synergy.mjs'
import {match} from './architect-last.mjs'
import {withTrialPlan} from '../b4/turn.mjs'
import {cards} from '../b2-cards.mjs'
import {rewardPlan,setWeakBonus} from './b10-weak.mjs'
const model=models[8]
function fixture(first,turn=1){
 const s=setup(8,['ember','nox','aegis'],1,2),h=s.heroes,o=s.opening
 const n=cards.find(c=>c.key==='Nox-3')
 s.deck[s.deck.findIndex(c=>c.key==='Nox-0')]={id:n.id,key:n.key,tier:'I'}
 const w=s.deck.find(c=>c.key==='w')
 w.tier=first==='I'?'I':'II'
 if(first==='A'||first==='B')w.branch=first
 h.turn=o.turn=turn
 h.hand=['w','Nox-3','g','v','h']
 h.pile=s.deck.map(c=>c.key).filter(k=>!h.hand.includes(k))
 s.discard=[]
 return s
}
for(const [branch,value] of [['I',3],['II',4],['A',5],['B',4]])for(const turn of [1,2]){
 test('Výpadok systému '+branch+' turn '+turn,()=>{
  const s=fixture(branch,turn)
  const m={...model,intent:x=>rewardPlan(x,model.intent(x)),
   step:(x,move)=>withTrialPlan(z=>rewardPlan(x,z),()=>model.step(x,move))}
  const skill=engine(8,'C',5,2,m,null,true)
  const cast=skill.play(s,['w']).state
  assert.equal(cast.weakPower,value)
  const next=skill.play(cast,['Nox-3']).state
  const p=m.intent(next)
  assert.equal(next.heroes.energy,1)
  assert.equal(p.target.length,turn===1?1:3)
  for(const i of p.target)assert.equal(p.forces[i],(turn===1?16:8)-value-2)
  const end=skill.play(next,['end'])
  assert.deepEqual(end.result.strike.forces,p.forces)
  assert(!end.state.comboWeak)
  assert(!end.state.opening.weak)
 })
}
test('Inbox caps only model input, never reduces a zero or inactive target',()=>{
 const next={opening:{weak:true}}
 setWeakBonus(next,{weakPower:3},3)
 assert.equal(next.weakPower,4)
 assert.deepEqual(rewardPlan(next,{forces:[1,0,9]}).forces,[0,0,8])
 next.opening.weak=false
 assert.deepEqual(rewardPlan(next,{forces:[1,0,9]}).forces,[1,0,9])
})
test('extra energy leaves the Formula at original power',()=>{
 const s=fixture('A');s.heroes.energy=3
 const skill=engine(8,'C',5,2,model,null,true)
 const n=skill.play(skill.play(s,['w']).state,['Nox-3']).state
 assert.equal(n.weakPower,5)
 assert(!n.comboWeak)
})
test('Last protocol counts two different pairs and one interrupt, no ordinary attack',()=>{
 const h=fixture('I').heroes
 const f={order:[],real:[],pairs:new Set(),paid:0,interrupts:0}
 const hp=h.boss
 for(const k of ['w','Nox-3','r','d'])match(h,f,k,true)
 assert(f.pairs.has(84))
 assert.equal(f.paid,2)
 assert.equal(f.interrupts,1)
 assert.equal(hp-h.boss,10)
})
for(const limit of [5,6,7])test('Náhradný termín respects maximum '+limit,()=>{
 const s=setup(8,['chronos','oracle','aegis'],8,4)
 const extra=cards.find(c=>c.key==='Oracle-3')
 s.deck[s.deck.findIndex(c=>c.key==='Oracle-2')]={id:extra.id,key:extra.key,tier:'I'}
 s.heroes.hand=['r','Oracle-3','d']
 s.heroes.pile=s.deck.map(c=>c.key).filter(k=>!s.heroes.hand.includes(k))
 s.discard=[]
 const m={...model,step:(x,move)=>{
  const result=model.step(x,move)
  if(move[0]==='end')result.state.heroes.round.handLimit=limit
  return result
 }}
 const e=engine(8,'C',5,2,m,null,true)
 const after=e.play(e.play(e.play(s,['r']).state,['Oracle-3','d']).state,['end']).state
 assert.equal(after.heroes.hand.length,Math.min(limit,6))
 assert.deepEqual([...after.heroes.hand,...after.heroes.pile,...after.discard].sort(),s.deck.map(c=>c.key).sort())
})
