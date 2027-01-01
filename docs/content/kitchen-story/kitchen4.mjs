import * as K from './kitchen.mjs'
import {route,roster} from './rescues.mjs'
import {readExit} from './bridges.mjs'

// A visit is reconstructed from the B11 ledger immediately BEFORE this win.
export function kitchenPort({progression:g,cards,changeDifficulty,packetEvents},input){
 const {run,slot,first,seed,before,team,inactive={},win}=structuredClone(input)
 if(![3,6,9,12].includes(win)||before.stage!==win-1||![1,2,3].includes(slot))throw Error('C2 boundary')
 const path=route(first),present=roster(first,win)
 const keys=new Map(cards.map(x=>[x.key,x.id])),key=id=>cards.find(x=>x.id===id)?.key
 const settle=changes=>g.recordVictory(before,win,team,path,seed,changes)
 const {book,free,unlocked}=settle([])
 const updates={},gear={}
 for(const h of present){
  const inv=g.inventory(book,h,inactive)
  gear[h]=inv.filter(c=>c.active).map(c=>keys.get(c.key))
  for(const item of inv)updates[keys.get(item.key)]=book.owned[keys.get(item.key)]
 }
 const entry={type:'enter',win,team,rescued:present.slice(3),updates,gear,
  settledReserve:free?{hero:free.hero,id:keys.get(free.key)}:null}
 function ledger(s){
  if(s.id!==run||s.visit*3!==win)throw Error('Wrong visit')
  const changes=[],hidden={}
  for(const h of present){
   const ids=K.cards[h].filter(id=>book.owned[id])
   for(const id of ids){
    const a=book.owned[id],b=s.owned[id]
    if(a.tier!==b?.tier)throw Error('tier')
    if(a.branch!==b.branch)changes.push({key:key(id),branch:b.branch})
   }
   if(ids.length===4)hidden[h]=key(ids.find(id=>!s.equipped[h].includes(id)))
   const list=g.inventory(book,h,hidden).filter(t=>t.active)
   if(!list.every(t=>s.equipped[h].includes(keys.get(t.key))))throw Error('gear')
  }
  const done=settle(changes)
  if(done.free?.key!==free?.key)throw Error('reserve drift')
  return {book:done.book,changes,inactive:hidden,unlocked,team:[...s.team],difficulty:s.difficulty,lowest:s.lowest}
 }
 function advance(s,command,decision){
  if(s.id!==run||command.type==='enter'&&s.visit*3!==win-3)throw Error('different campaign')
  const action=command.type==='enter'?entry:command
  const x=K.step(s,action)
  if(action.type==='difficulty'){
   const check=changeDifficulty(s,action.value)
   if(check.difficulty!==x.difficulty||check.lowest!==x.lowest)throw Error('contract drift')
  }
  const result=ledger(x)
  const packet={campaign:run,visit:x.visit,revision:x.history.length,expected:s.history.length,events:x.events}
  const out=packetEvents(slot,packet,decision)
  const exit=action.type==='leave'?readExit(first,win,x):null
  return {next:x,snapshot:K.save(x),packet,out,result,exit}
 }
 return {advance,ledger}
}
