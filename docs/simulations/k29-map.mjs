// Campaign simulator only. No dependency on client saves or changes to its map.
import assert from 'node:assert/strict'
import {roster,victory,lock,kitchenAfter} from './k29-injury.mjs'
import {byKey} from './k25-collection.mjs'
import {slotsFor,owner} from './k27-rewards.mjs'
import {tradable} from './k15-rules.mjs'

const basic=id=>slotsFor(id).map(key=>({key,rank:1}))
export function start(){
 return {won:0,party:[0,1,2],pool:roster(),books:[0,1,2].map(basic),pending:null,history:[]}
}
// A node is a stop *after* a boss. It does not increment the boss counter.
export function route(s,total=10){
 assert(Number.isInteger(total)&&total>=s.won&&total>=1&&total<=10)
 const out=[]
 for(let level=1;level<=total;level++){
  const status=level<=s.won?'done':level===s.won+1&&!s.pending?'open':'locked'
  out.push({kind:'boss',level,status})
  if(kitchenAfter(level))out.push({kind:'kitchen',after:level,
   status:level>s.won?'locked':s.pending?.boss===level?'open':'done'})
 }
 return out
}
export function clear(s,level,hp,rescue=null){
 assert(Number.isInteger(level)&&level>=1&&level<=10)
 if(level<=s.won)return s
 assert(!s.pending&&level===s.won+1)
 // The sequence beyond the two implemented bosses is fed fixtures, not invented AI.
 if(hp.length===3&&hp.every(v=>v===0))return s
 const unlock=rescue!==null
 if(unlock)assert(level===1&&rescue==='elixir'&&s.pool.length===3)
 const pending=victory(level,s.pool,s.party,hp,unlock?[34]:[])
 // The finale has no next party, emergency levy or extra kitchen.
 if(level===10)return {...s,won:level,pool:pending.pool}
 return {...s,won:level,pending,books:unlock?[...s.books,basic(3)]:s.books}
}
export function preview(s,party,choice){
 assert(s.pending&&s.pending.boss===s.won)
 const t=lock(s.pending,party,choice.kind)
 const books=structuredClone(s.books)
 if(choice.kind==='heal'){
  assert(!choice.key&&!choice.replace)
 }else{
  const {kind,key,replace}=choice
  const id=owner(key)
  assert(party.includes(id))
  const book=books[id]
  if(kind==='II'){
   const item=book.find(x=>x.key===key)
   assert(!replace&&item?.rank===1)
   item.rank=2
  }else{
   const i=book.findIndex(x=>x.key===replace)
   assert(i>=0&&tradable(replace)&&!byKey.get(key).starter&&!book.some(x=>x.key===key))
   book[i]={key,rank:1}
  }
 }
 return {...t,books}
}
// Confirm against the outstanding victory. Stale clicks cannot claim a later stop.
export function confirm(s,level,party,choice){
 if(!s.pending||s.pending.boss!==level)return s
 const p=preview(s,party,choice)
 return {won:level,party:p.party,pool:p.pool,books:p.books,pending:null,
  history:[...s.history,{after:level,choice:{...choice},rest:p.rest,give:p.give,receive:p.receive}]}
}
