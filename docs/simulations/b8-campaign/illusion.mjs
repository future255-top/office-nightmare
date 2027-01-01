import {models} from './models.mjs'
import {offer} from '../b4/hallucination.mjs'
import {recipes} from './synergy.mjs'
const base=models[9],triples=recipes.filter(x=>x.keys.length===3)
function roll(seed,turn,salt){
 let n=seed^Math.imul(turn,0x9e3779b1)^Math.imul(salt,0x85ebca6b)
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
// Puzzle positions never alter the playable hand or the roster.
export function puzzle(s,seed){
 const {cards,copies}=offer(s.opening),turn=s.heroes.turn
 const types=['symbol','portrait','clock','shadow']
 return {copies,items:cards.map((c,i)=>({
  kind:'card',id:c.face,error:c.clock===c.reflection?null:types[Math.floor(roll(seed,turn,10+i)*types.length)]
 }))}
}
function score(n,points,burst){
 n.points+=points
 if(n.points<3)return
 n.points-=3
 n.bursts++
 n.heroes.energy++
 n.heroes.boss=Math.max(0,n.heroes.boss-burst)
 if(!n.heroes.boss){n.outcome='win';n.opening=null;return}
 // Suppress the next resistance turn, including one already in progress.
 const t=n.heroes.turn
 n.skip=t+(2-t%3+3)%3
 n.opening={...n.opening,boss:n.heroes.boss,learned:[]}
}
export function illusion(seed,{accuracy=1,burst=15}={}){
 function start(s){
  return {...structuredClone(s),secret:false,points:0,bursts:0,skip:0,played:[]}
 }
 function special(s){
  if(!base.intent(s).pending)return []
  const {items}=puzzle(s,seed)
  return [['mirror',items.flatMap((x,i)=>x.error&&roll(seed,s.heroes.turn,30+i)<accuracy?[i]:[])]]
 }
 function step(s,move){
  const k=move[0],r=base.step(s,move),n=r.state
  if(k==='end'){
   Object.assign(n,{secret:s.secret,points:s.points,bursts:s.bursts,skip:s.skip,played:[]})
   if(n.opening&&n.heroes.turn===s.skip)n.opening.learned=[]
   return r
  }
  if(k==='mirror'){
   n.heroes=structuredClone(s.heroes)
   const {copies,missed}=n.opening.check
   if(copies===2&&!missed)n.opening.weak=true
   score(n,copies-missed,burst)
  }else if(!k.startsWith('!')&&n.outcome==='active'){
   n.played=s.played.concat(k)
   if(!s.secret&&s.opening.before<=88&&triples.some(({keys:[a,b,c]})=>
    c===k&&s.played.includes(a)&&s.played.indexOf(a)<s.played.indexOf(b))){
    n.secret=true
    score(n,1,burst)
   }
  }
  return r
 }
 return {...base,start,special,step,puzzle:s=>puzzle(s,seed)}
}
