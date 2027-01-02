import {prototype} from './prototypes.mjs'
import {cards} from '../b2-cards.mjs'
const basic=prototype('Archivist',0)
const owners=new Map(cards.map(c=>[c.key,c.heroId]))
const shield=h=>h.team.reduce((n,t)=>n+t.shield,0)
const ordinary=k=>!k.startsWith('!')
const feasible=(s,key)=>basic.moves(s).filter(([k,t])=>k!==key&&t!==key)
export function limits(h,d3=false){
 const second=h.boss<(h.maxBoss??162)/2
 if(d3)return {phase:second?2:1,damage:second?16:12,shield:second?11:8,team:second?3:2}
 return {phase:second?2:1,damage:second?10:8,shield:second?7:5,team:2}
}
function progress(seal,h){
 if(seal.kind==='damage')return seal.boss-h.boss
 if(seal.kind==='shield')return shield(h)-seal.sh
 return new Set(Object.keys(h.round.played)).size
}
// Conservative proof: at most three already visible cards. Ignore refunds,
// ults and draws. Never consult a future draw or a player's next action.
function witness(s,seal,depth=0){
 for(const move of feasible(s,seal.key)){
  const [k]=move
  if(!ordinary(k)||['Oracle-0','Oracle-2','Oracle-3'].includes(k))continue
  const n=basic.step(s,move).state
  if(n.outcome!=='active')continue
  if(progress(seal,n.heroes)>=seal.need)return [move]
  if(depth<2&&n.heroes.energy){
   const rest=witness(n,seal,depth+1)
   if(rest)return [move,...rest]
  }
 }
 return null
}
function shuffle(items,seed){
 let v=seed>>>0
 for(let i=items.length-1;i>0;i--){
  v=(Math.imul(v,1664525)+1013904223)>>>0
  const j=v%(i+1)
  ;[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
export function select(s,seed,previous,d3=false){
 const h=s.heroes,l=limits(h,d3)
 if(l.phase===1&&h.turn%2!==0)return null
 const keys=[...new Set(basic.moves(s).map(([k])=>k).filter(ordinary))]
 if(keys.length<2)return null
 const order=shuffle(keys,seed^Math.imul(h.turn,0x9e3779b1))
 for(const key of order){
  if(key===previous)continue
  const kinds=shuffle(['damage','shield','team'],Math.imul(seed+31*h.turn+key.charCodeAt(0),0x45d9f3b))
  for(const kind of kinds){
   if(kind==='team'&&new Set(keys.filter(k=>k!==key).map(k=>owners.get(k))).size<2)continue
   const seal={kind,key,need:l[kind],boss:h.boss,sh:shield(h)}
   const proof=witness(s,seal)
   if(proof)return {seal,proof}
  }
 }
 return null
}
// A combo or a mastery can add the last points after the card itself.
// Rechecking an already open seal must never count it a second time.
export function resolveSeal(s,reward=true){
 if(!s.seal||progress(s.seal,s.heroes)<s.seal.need)return s
 return {...s,seal:null,broken:s.broken+1,archiveBonus:reward&&s.broken===2}
}
export function archivist(seed,reward=true,d3=false,model=basic,defer=false){
 function start(s,broken=0,previous=null,rest=false){
  const next={...s,blocked:[],broken,rest,archiveBonus:false}
  const picked=rest||s.outcome!=='active'?null:select(next,seed,previous,d3)
  return {...next,seal:picked?.seal??null,marked:picked?.seal.key??null}
 }
 function intent(s){
  const p=model.intent(s)
  if(!p)return null
  return {...p,phase:limits({boss:s.opening.before,maxBoss:s.heroes.maxBoss}).phase,seal:s.seal?{...s.seal,remaining:s.seal.need-progress(s.seal,s.heroes)}:null}
 }
 function step(s,move){
  if(move[0]==='end'){
   const r=model.step(s,move)
   // The live encounter finishes counters, shields and delayed combo effects
   // before examining the new hand. Historical experiments keep their order.
   if(defer)return {...r,state:{...r.state,blocked:[],broken:s.broken,rest:s.archiveBonus}}
   return {...r,state:start(r.state,s.broken,s.marked,s.archiveBonus)}
  }
  if(s.seal&&move.includes(s.seal.key))throw Error('Zapečatená karta')
  const r=model.step(s,move)
  return {...r,state:resolveSeal(r.state,reward)}
 }
 return {start,intent,step,moves:s=>feasible(s,s.seal?.key??null),special:()=>[]}
}
