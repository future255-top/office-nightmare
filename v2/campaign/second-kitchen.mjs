import {changeDifficulty} from '../live/contracts.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'
import {poolIds,routeIds,rescueHealth} from './opening-rewards.mjs'
import {inventory,recordVictory,confirmUpgrade} from './progression.mjs'
import {sasVictory} from './sas-path.mjs'
import {gear,kitchenState as firstState,kitchenTeams as firstTeams,
 previewKitchen as previewFirst,proposeKitchen as proposeFirst} from './first-kitchen.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const here=p=>p?.phase==='room2'
const heal=p=>poolIds(p).map(id=>recruit(rescueHealth(id)))
export function kitchenTeams(p){
 if(!here(p))return firstTeams(p)
 if(p.secondKitchen?.visit!==2||p.rescued.length!==6)return []
 return partyOptions(routeIds(p),6).map(t=>t.members.slice())
}

// The second visit can change difficulty. Reconstruct the earlier contract
// from the first visit before replaying SAS, never from the current setting.
function previous(p){
 const {secondKitchen,...old}=p
 let d={phase:'room',visit:1,difficulty:p.run.difficulty,lowest:p.run.difficulty}
 for(const [kind,value] of p.kitchen.events)if(kind==='contract')d=changeDifficulty(d,value)
 return {...old,phase:'free6',difficulty:d.difficulty,lowest:d.lowest}
}

// During a visit only the kitchen commands change. Reuse a single immutable
// victory across roster previews. The full previous input keys the cache.
let cached
function result(old){
 const key=JSON.stringify(old)
 if(key!==cached?.key){
  const win=sasVictory(old)
  if(!win||win.book.pending||win.book.stage!==6)throw Error('Chýba šiesta výhra')
  cached={key,win}
 }
 return structuredClone(cached.win)
}
export function beforeSecond(p){
 if(!here(p))return p
 const old=previous(p)
 return {...old,pool:result(old).pool}
}
export function rewardIdentity({key,tier,branch}){
 return tier==='III'?{key,tier,branch}:{key,tier}
}
function read(p){
 const old=previous(p),win=result(old),available=kitchenTeams(p)
 const {book}=win
 let choice=gear(book,available,win.inactive,win.team,{},p.discoveries)
 let d={phase:'room',visit:2,difficulty:old.difficulty,lowest:old.lowest}
 for(const event of p.secondKitchen.events){
  if(!Array.isArray(event))throw Error('Neplatná voľba')
  const [kind,value,changes]=event
  if(kind==='contract'&&event.length===2&&value!==d.difficulty)d=changeDifficulty(d,value)
  else if(kind==='team'&&event.length===3){
   const next=gear(book,available,choice.inactive,value,changes,p.discoveries)
   if(same(next.team,choice.team)&&same(next.inactive,choice.inactive))throw Error('Nezmenená zostava')
   choice=next
  }else if(kind==='return'&&[2,3].includes(event.length)){
   // Check both discarded rewards in order, without mutating this visit.
   if(event.length===2&&value===null)continue
   let prior=book
   for(const [i,grant] of event.slice(1).entries()){
    if(!grant?.choice||!same(grant,{team:grant.team,choice:rewardIdentity(grant.choice)}))
     throw Error('Neplatný záznam odmeny')
    const won=recordVictory(prior,7+i,grant.team,routeIds(p),p.run.seed)
    prior=confirmUpgrade(won.book,grant.choice)
   }
  }else throw Error('Neplatná voľba v druhej kuchynke')
 }
 return {...d,...choice,book,roster:poolIds(p),unlocked:win.unlocked}
}
export function kitchenState(p){
 if(!here(p))return firstState(p)
 try{return read(p)}catch{return null}
}
export function previewKitchen(p,team,changes={}){
 if(!here(p))return previewFirst(p,team,changes)
 try{
  const {book,inactive}=read(p)
  return gear(book,kitchenTeams(p),inactive,team,changes,p.discoveries)
 }catch{return null}
}
export function roomInventory(p,hero){
 const state=kitchenState(p)
 return state?.roster.includes(hero)?inventory(state.book,hero,state.inactive):[]
}
export function proposeKitchen(p,move){
 if(!Array.isArray(move)||move[0]==='return')return null
 if(p.phase==='free6'&&same(move,['enter'])){
  return {...p,phase:'room2',pool:heal(p),secondKitchen:{visit:2,events:[]}}
 }
 if(!here(p))return proposeFirst(p,move)
 const next={...p,secondKitchen:{visit:2,events:p.secondKitchen.events.concat([structuredClone(move)])}}
 const {difficulty,lowest}=read(next)
 return {...next,difficulty,lowest}
}
export function validSecond(p){
 if(!here(p))return p.secondKitchen===undefined
 const visit=p.secondKitchen
 if(visit?.visit!==2||Object.keys(visit).length!==2||!Array.isArray(visit.events)||
    p.rescued.length!==6||!same(p.pool,heal(p)))return false
 const state=read(p)
 return state.difficulty===p.difficulty&&state.lowest===p.lowest
}
export function extendsSecond(old,p){
 if(!here(old))return !here(p)||old.phase==='free6'&&!p.secondKitchen.events.length
 if(!here(p))return false
 const a=old.secondKitchen.events,b=p.secondKitchen.events
 return same(a,b.slice(0,a.length))&&b.length<=a.length+1
}
