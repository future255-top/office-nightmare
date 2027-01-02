import {changeDifficulty} from '../live/contracts.mjs'
import {trios} from '../../docs/simulations/b3-parties.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'
import {poolIds,rescueHealth,routeIds} from './opening-rewards.mjs'
import {inventory,recordVictory,confirmUpgrade} from './progression.mjs'
import {auditorVictory} from './auditor-path.mjs'
import {gear} from './first-kitchen.mjs'
import * as earlier from './second-kitchen.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const here=p=>p?.phase==='room3'
const heal=p=>poolIds(p).map(id=>recruit(rescueHealth(id)))
const ids=new Map(cards.map(c=>[c.key,c.id]))

// Project the ninth victory from its original contract and battle log.
// The healed pool and all later choices are excluded from the result.
let last
function projection(p){
 const {thirdKitchen,...old}=p
 let d={phase:'room',visit:1,difficulty:p.run.difficulty,lowest:p.run.difficulty}
 for(const visit of [p.kitchen,p.secondKitchen]){
  d.visit=visit.visit
  for(const [kind,value] of visit.events)if(kind==='contract')d=changeDifficulty(d,value)
 }
 const base={...old,phase:'auditorDone',difficulty:d.difficulty,lowest:d.lowest}
 const key=JSON.stringify(base)
 if(last?.key!==key){
  const win=auditorVictory(base)
  if(win?.book.stage!==9||win.book.pending||!win.free)throw Error('Chýba výsledok auditu')
  last={key,win}
 }
 return {base,win:structuredClone(last.win)}
}
export function beforeThird(p){
 if(!here(p))return p
 const {base,win}=projection(p)
 return {...base,pool:win.pool}
}
export function kitchenTeams(p){
 if(!here(p))return earlier.kitchenTeams(p)
 return p.thirdKitchen?.visit===3&&p.rescued.length===7?trios.map(t=>t.slice()):[]
}
// Work only on the private copy of the earned book. The reward and its
// owner stay fixed even if the player changes teams and branches together.
function changeBranches(book,changes){
 if(!Array.isArray(changes)||!changes.length)throw Error('Chýba špecializácia')
 const seen=new Set()
 for(const pair of changes){
  if(!Array.isArray(pair)||pair.length!==2)throw Error('Chybná zmena')
  const [key,branch]=pair,card=book.owned[ids.get(key)]
  if(!ids.has(key)||seen.has(key)||card?.tier!=='III'||!['A','B'].includes(branch)||card.branch===branch)
   throw Error('Neplatná vetva')
  seen.add(key)
  card.branch=branch
 }
}
function read(p){
 const {base,win}=projection(p),{book}=win
 const teams=kitchenTeams(p)
 let d={phase:'room',visit:3,difficulty:base.difficulty,lowest:base.lowest}
 let choice=gear(book,teams,win.inactive,win.team,{},p.discoveries)
 for(const event of p.thirdKitchen.events){
  if(!Array.isArray(event))throw Error('Chybná udalosť')
  const [op,v,changes]=event
  if(op==='contract'&&event.length===2&&v!==d.difficulty)d=changeDifficulty(d,v)
  else if(op==='team'&&event.length===3){
   const next=gear(book,teams,choice.inactive,v,changes,p.discoveries)
   if(same(next.team,choice.team)&&same(next.inactive,choice.inactive))throw Error('Nezmenený tím')
   choice=next
  }else if(op==='branches'&&event.length===2){
   changeBranches(book,v)
   choice=gear(book,teams,choice.inactive,choice.team,{},p.discoveries)
  }else if(op==='return'&&[2,3].includes(event.length)){
   if(v===null&&event.length===2)continue
   // Replay the paid sequence against a disposable book. The actual
   // kitchen inventory stays at stage nine until each boss is won again.
   let prior=book
   for(let i=1;i<event.length;i++){
    const claim=event[i]
    if(!claim?.choice||!same(claim,{team:claim.team,choice:earlier.rewardIdentity(claim.choice)}))
     throw Error('Chybná história odmien po tretej kuchynke')
    const won=recordVictory(prior,9+i,claim.team,routeIds(p),p.run.seed)
    prior=confirmUpgrade(won.book,claim.choice)
   }
  }else throw Error('Neplatná voľba v tretej kuchynke')
 }
 return {...d,...choice,book,roster:poolIds(p),unlocked:win.unlocked,free:win.free}
}
export function kitchenState(p){
 if(!here(p))return earlier.kitchenState(p)
 try{return read(p)}catch{return null}
}
export function previewKitchen(p,team,changes={}){
 if(!here(p))return earlier.previewKitchen(p,team,changes)
 try{
  const {book,inactive}=read(p)
  return gear(book,trios,inactive,team,changes,p.discoveries)
 }catch{return null}
}
export function roomInventory(p,hero){
 const s=kitchenState(p)
 return s?.roster.includes(hero)?inventory(s.book,hero,s.inactive):[]
}
export function proposeKitchen(p,move){
 if(!Array.isArray(move)||move[0]==='return')return null
 if(p.phase==='auditorDone'&&same(move,['enter']))
  return {...p,phase:'room3',thirdKitchen:{visit:3,events:[]},pool:heal(p)}
 if(!here(p))return earlier.proposeKitchen(p,move)
 const events=p.thirdKitchen.events.concat([structuredClone(move)])
 const next={...p,thirdKitchen:{visit:3,events}}
 const {difficulty,lowest}=read(next)
 return {...next,difficulty,lowest}
}
export function validThird(p){
 if(!here(p))return p.thirdKitchen===undefined
 const k=p.thirdKitchen
 if(k?.visit!==3||Object.keys(k).length!==2||!Array.isArray(k.events)||
    p.rescued.length!==7||!same(p.pool,heal(p)))return false
 const s=read(p)
 return s.difficulty===p.difficulty&&s.lowest===p.lowest
}
export function extendsThird(old,p){
 if(!here(old))return !here(p)||old.phase==='auditorDone'&&!p.thirdKitchen.events.length
 if(!here(p))return false
 const a=old.thirdKitchen.events,b=p.thirdKitchen.events
 return same(a,b.slice(0,a.length))&&(a.length===b.length||b.length===a.length+1&&b.at(-1)[0]!=='return')
}
