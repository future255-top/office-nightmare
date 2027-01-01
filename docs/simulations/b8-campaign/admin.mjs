import {prototype} from './prototypes.mjs'
import {recipes,allRecipes} from './synergy.mjs'
import {makeArena} from '../k14-arena.mjs'
const basic=prototype('Admin',0,true),arena=makeArena()
const shield=h=>h.team.reduce((t,x)=>t+x.shield,0)
const ordinary=k=>!k.startsWith('!')
const conflict=(a,b)=>a===b||[a,b].sort().join('/')==='access/power'
export function pick(h,seed){
 let v=Math.imul(seed+31*h.turn,0x45d9f3b)
 v=(v^(v>>>16))>>>0
 const pool=['power','wall','heal','watch']
 if(h.team.filter(t=>t.hp).length>1)pool.push('access')
 const a=pool[v%pool.length],rest=pool.filter(b=>!conflict(a,b))
 return h.boss<87?[a,rest[(v>>>12)%rest.length]]:[a]
}
function draw(s,count){
 const d={hand:s.heroes.hand,pile:s.heroes.pile,discard:s.discard,rng:s.rng}
 arena.draw(d,count)
 s.heroes.pile=d.pile;s.discard=d.discard;s.rng=d.rng
}
export function activate(s,locks){
 const h=s.heroes
 h.ward=s.opening.ward=locks.includes('wall')?12:0
 if(locks.includes('power'))h.energy=Math.max(0,h.energy-1)
 if(locks.includes('access')&&h.hand.length>4)h.pile.unshift(h.hand.pop())
 return {...s,locks,damage:0,generated:0}
}
function check(s,n,list){
 const h=n.heroes
 n.damage=s.damage+s.heroes.boss-h.boss
 n.generated=s.generated+Math.max(0,shield(h)-shield(s.heroes))
 const played=n.played.filter(ordinary)
 let pair=false,triple=false
 for(const {keys} of list){
  let i=0
  for(const k of played)if(k===keys[i])i++
  if(i===keys.length){if(i===2)pair=true;else triple=true}
 }
 const secret=triple&&!s.secret
 const done={power:pair,wall:!h.ward,heal:n.generated>=10,watch:n.damage>=15,access:Object.keys(h.round.played).length>=2}
 n.locks=s.locks.filter(k=>!secret&&!done[k])
 if(secret&&s.locks.includes('wall'))h.ward=0
 n.secret=s.secret||secret
 const gained=s.locks.length-n.locks.length
 n.wasted=s.wasted+Math.max(0,n.keys+gained-3)
 n.keys=Math.min(3,n.keys+gained)
 if(s.locks.includes('power')&&!n.locks.includes('power'))h.energy++
 if(s.locks.includes('access')&&!n.locks.includes('access')&&n.outcome==='active')draw(n,1)
 return n
}
function reduceHeal(s,h,before){
 if(s.locks.includes('heal'))h.team.forEach((t,i)=>{t.hp-=Math.ceil(Math.max(0,t.hp-before[i])/2)})
}
export function administrator(seed,policy='hold',expanded=false){
 function start(state){
  const s=structuredClone(state)
  return activate({...s,keys:0,wasted:0,secret:false},pick(s.heroes,seed))
 }
 function step(s,move){
  const [k,choice]=move
  if(k==='keys'){
   if(s.keys!==3||s.outcome!=='active')throw Error('Chýbajú kľúče')
   const n=structuredClone(s),h=n.heroes
   n.keys=0
   if(choice==='attack')h.boss=Math.max(0,h.boss-20)
   else if(choice==='shield')h.team.forEach(t=>{if(t.hp)t.shield+=8})
   else if(choice==='energy'){h.energy+=2;draw(n,2)}
   else throw Error('Neplatná voľba')
   if(!h.boss)n.outcome='win'
   return {state:check(s,n,expanded?allRecipes:recipes)}
  }
  const r=basic.step(s,move),n=r.state
  if(k!=='end'){
   reduceHeal(s,n.heroes,s.heroes.team.map(t=>t.hp))
   return {...r,state:check(s,n,expanded?allRecipes:recipes)}
  }
  if(n.outcome!=='active')return r
  const h=n.heroes
  Object.assign(n,{keys:s.keys,secret:s.secret,wasted:s.wasted})
  const remaining=s.locks.filter(k=>!(k==='wall'&&!h.ward||k==='watch'&&s.damage+s.heroes.boss-h.boss>=15))
  const total=s.keys+s.locks.length-remaining.length
  n.keys=Math.min(3,total);n.wasted+=Math.max(0,total-3)
  if(h.turn%2===1)Object.assign(n,activate(n,pick(h,seed)))
  else {
   Object.assign(n,{locks:remaining,damage:s.damage+s.heroes.boss-h.boss,generated:s.generated})
   if(remaining.includes("power"))h.energy=Math.max(0,h.energy-1)
   if(remaining.includes("access")&&h.hand.length>4)h.pile.unshift(h.hand.pop())
  }
  reduceHeal(n,h,r.result.after.life)
  n.opening.life=n.opening.openingLife=h.team.map(t=>t.hp)
  return r
 }
 function special(s){
  if(policy==='none'||s.keys!==3)return []
  const h=s.heroes,plan=basic.intent(s)
  if(policy==='reserve'&&s.opening.before>=87)return []
  const danger=h.team.some((t,i)=>t.hp&&t.hp+t.shield<=plan.forces[i])
  const choice=h.boss<=20?'attack':danger?'shield':h.energy<=1&&h.hand.length<=3?'energy':plan.spread?'shield':'attack'
  if(policy==='hold'&&h.boss>20&&!danger&&choice!=='energy'&&!(plan.spread&&!s.played.length))return []
  return [['keys',choice]]
 }
 return {...basic,start,step,special,intent(s){
  const p=basic.intent(s)
  return p&&{...p,locks:s.locks,keys:s.keys}
 }}
}
