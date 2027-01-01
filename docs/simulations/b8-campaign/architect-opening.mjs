import {models} from './models.mjs'
import {initial} from './length.mjs'
import {initialHealth} from '../b5/recovery.mjs'
import {decision} from './play.mjs'
import {base,recipes} from './synergy.mjs'
import {heroes} from '../b1-heroes.mjs'
export const ids=heroes.map(t=>t.id)
const pairs=recipes.filter(r=>r.id<=45)
export const teams=[]
for(const [i,a] of ids.entries())for(const [j,b] of ids.entries())if(j>i)
 for(const c of ids.slice(j+1))teams.push([a,b,c])
export function choices(team){
 const pool=ids.filter(id=>!team.includes(id)),out=[]
 for(const [i,a] of pool.entries())for(const b of pool.slice(i+1))
  for(const p of pool)if(a!==p&&b!==p)out.push([a,b,p])
 return out
}
export function fresh(team,seed){
 const hp=initialHealth(ids.slice(3))
 const slots=base.map((c,i)=>({id:c.id,tier:i%3===seed%3?'II':'I'}))
 return initial({hp,seed},10,team,slots)
}
// The first 144 HP are common. B4 operates on a 192-point coordinate,
// with the other 0/24/48 points held in reserve until the last protocol.
export function opening(team,seed){
 const m=models[10]
 let s=fresh(team,seed),repeat=null,door=false,guesses=0,misses=0
 for(let turn=1;turn<=60;turn++){
  const plan=m.intent(s)
  const late=plan.phase===2
  if(plan.pending){
   s=m.step(s,decision(m,s,'average')).state
   door=true
  }
  const predict=(turn-1)%3===0&&!plan.pending
  const again=late&&repeat!==null
  const test=again?repeat:(seed+Math.floor(turn/3))%3
  const played=[]
  let paid=0,guard=false
  for(let i=0;i<30;i++){
   const move=decision(m,s,'average')
   if(move[0]==='end')break
   const old=s.heroes
   s=m.step(s,move).state
   if(!s.heroes.boss)break
   guard||=s.heroes.team.some((t,j)=>t.shield>old.team[j].shield)
   for(const {keys:[a,b]} of pairs)if(paid<2&&move[0]===b&&played.includes(a)){
    s.heroes.energy++;paid++
   }
   if(!move[0].startsWith('!'))played.push(move[0])
  }
  if(predict&&s.heroes.boss){
   guesses++
   const correct=[guard,!s.heroes.energy,played.length>=3][test]
   if(correct)s.heroes.ward+=6
   else{
    misses++
    s.heroes.boss=Math.max(0,s.heroes.boss-(again?12:8))
    if(again){s.heroes.ward=0;s.heroes.round.bonusEnergy++}
   }
   repeat=late&&!again&&!correct?test:null
  }
  if(!s.heroes.boss)throw Error('Check phase overshoot')
  s=m.step(s,['end']).state
  if(s.outcome!=='active')return {turn,door,guesses,misses,loss:s.outcome}
  s.heroes.energy++
  if(s.heroes.boss<=48&&door)return {turn,door,guesses,misses,s}
 }
 return {turn:60,door,guesses,misses,loss:'limit'}
}
