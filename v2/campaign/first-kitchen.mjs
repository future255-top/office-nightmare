import {cards} from '../../docs/simulations/b2-cards.mjs'
import {changeDifficulty} from '../live/contracts.mjs'
import {prepareCards} from './progression.mjs'
import {inboxVictory} from './inbox-path.mjs'
import {routeIds,poolIds} from './opening-rewards.mjs'
import {partyOptions} from '../../docs/simulations/b3-parties.mjs'
import {recruit} from '../../docs/simulations/k29-injury.mjs'

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
// Returns are part of the kitchen history, independent of the discarded fight.
export const returnCount=p=>p.kitchen?.events.filter(e=>e[0]==='return').length??0
export function previousReward(p,stage=4){
 const slot=stage-3
 return p.kitchen?.events.findLast(e=>e[0]==='return'&&e[slot]!=null)?.[slot]??null
}
export const visited=p=>['room','dashboardOpening'].includes(p.phase)
export function kitchenTeams(p){
 if(p.phase!=='room'||p.kitchen?.visit!==1)return []
 return partyOptions(routeIds(p),3).map(row=>row.members.slice())
}

export function gear(book,available,inactive,team,changes,discoveries){
 if(!Array.isArray(team)||team.length!==3||!available.some(t=>t.every(id=>team.includes(id))))
  throw Error('Neplatná zostava')
 return {...prepareCards(book,team,inactive,changes,discoveries),team:team.slice()}
}

// Replay the decisions starting with the contract used by the first
// three bosses. A later increase cannot erase a previous easier visit.
export function readRoom(p){
 const win=inboxVictory(p)
 if(!win||win.book.pending||win.book.stage!==3)throw Error('Chýba tretia výhra')
 const available=partyOptions(routeIds(p),3).map(row=>row.members)
 const {book}=win
 let loadout=gear(book,available,win.inactive,win.team,{},p.discoveries)
 let contract={phase:'room',visit:1,difficulty:p.run.difficulty,lowest:p.run.difficulty}
 for(const event of p.kitchen.events){
  if(!Array.isArray(event))throw Error('Chýba voľba')
  const [kind,value,changes]=event
  if(kind==='contract'&&event.length===2&&contract.difficulty!==value)
   contract=changeDifficulty(contract,value)
  else if(kind==='team'&&event.length===3){
   const next=gear(book,available,loadout.inactive,value,changes,p.discoveries)
   if(same(loadout.team,value)&&same(loadout.inactive,next.inactive))throw Error('Nezmenená zostava')
   loadout=next
  }else if(kind==='return'&&[2,3].includes(event.length)){
   if(event.length===3){
    const fifth=cards.find(c=>c.key===changes)
    if(!value||!fifth||value===changes||![...poolIds(p),routeIds(p)[3]].includes(fifth.heroId)||
       book.owned[fifth.id]?.tier==='II')throw Error('Chybná história piatej odmeny')
   }
   if(value===null)continue
   const c=cards.find(c=>c.key===value)
   if(!c||!poolIds(p).includes(c.heroId)||book.owned[c.id]?.tier==='II'||
      (!book.owned[c.id]&&book.wins[c.heroId]!==1))
    throw Error('Chybná história odmeny')
  }else throw Error('Neplatná voľba v kuchynke')
 }
 return {...contract,...loadout,book,roster:poolIds(p),unlocked:win.unlocked}
}

export function kitchenState(p){
 if(!p||p.phase!=='room')return null
 try{return readRoom(p)}catch{return null}
}

export function previewKitchen(p,team,changes={}){
 const state=kitchenState(p)
 if(!state)return null
 try{return gear(state.book,kitchenTeams(p),state.inactive,team,changes,p.discoveries)}
 catch{return null}
}

export function validKitchen(p){
 if(!visited(p))return p.kitchen===undefined
 try{
  if(p.kitchen?.visit!==1||!Array.isArray(p.kitchen.events)||Object.keys(p.kitchen).length!==2)return false
  const room=readRoom(p)
  return room.difficulty===p.difficulty&&room.lowest===p.lowest
 }catch{return false}
}

export function extendsKitchen(old,next){
 if(!old.kitchen)return !next.kitchen||old.phase==='free3'&&next.phase==='room'&&!next.kitchen.events.length
 if(!next.kitchen)return false
 const a=old.kitchen.events,b=next.kitchen.events
 return same(a,b.slice(0,a.length))&&(a.length===b.length||
  old.phase==='room'&&next.phase==='room'&&b.length===a.length+1&&b.at(-1)[0]!=='return')
}

export function proposeKitchen(p,move){
 if(!Array.isArray(move)||move[0]==='return')return null
 if(p.phase==='free3'&&same(move,['enter'])){
  return {...p,phase:'room',pool:p.pool.map(h=>recruit(h.max)),kitchen:{visit:1,events:[]}}
 }
 if(p.phase!=='room')return null
 const events=p.kitchen.events.concat([structuredClone(move)])
 const next={...p,kitchen:{visit:1,events}}
 const {difficulty,lowest}=readRoom(next)
 return {...next,difficulty,lowest}
}
