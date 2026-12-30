// K2.7. First reward after Hydra, in memory only. No campaign or client imports.
import assert from 'node:assert/strict'
import {setup as starter,matrix} from './k21-cards.mjs'
import {cards,byKey} from './k25-collection.mjs'
import {parties,tradable,training} from './k15-rules.mjs'
import {recover,keeperSeed} from './k16-match.mjs'
import {fight} from './k16-run.mjs'
import {profile} from './k161-keeper.mjs'

export const ids=['aegis','chronos','ember','elixir']
export const names=['Aegis','Chronos','Ember','Elixir']
export const owner=k=>ids.indexOf(byKey.get(k).heroId)
const byHero=h=>cards.filter(c=>c.heroId===ids[h]).map(c=>c.key)
export const slotsFor=h=>byHero(h).filter(k=>byKey.get(k).starter)
const newFor=h=>byHero(h).find(k=>!byKey.get(k).starter)
export const active=s=>parties[s.team]
export const initial=s=>training({team:s.team}).deck
export function victory(seed=13){
 const result=fight(starter(),0,seed,'greedy')
 assert(result.win)
 return {seed,won:result.win,hp:result.life}
}
// A substitute in the next battle need not be eligible for this victory.
export const recipients=s=>s.options?.ids??active(s)
export function open({seed,won,hp},team=0,saved=null){
 assert(won&&Number.isInteger(seed)&&seed>0)
 assert(Number.isInteger(team)&&parties[team]&&(team===0||saved==='elixir'))
 return {seed,team,before:hp.slice(),healed:recover(hp,'half'),filter:null,page:0,
  selected:null,replacing:false,out:null,prize:null}
}
export const entryHP=s=>active(s).map(h=>s.healed[h])
export function pages(s){
 const eligible=recipients(s)
 if(s.filter!==null&&eligible.includes(s.filter))return [byHero(s.filter)]
 // With fewer than three eligible recipients give each a full page.
 if(eligible.length<3)return eligible.map(byHero)
 const team=eligible.slice(0,3)
 const [left,centre,right]=team
 const extra=eligible.slice(3)
 return [centre,left,right].map((h,i)=>[
  slotsFor(centre)[i],newFor(h),slotsFor(left)[i],slotsFor(right)[(i+1)%3]
 ]).concat(extra.map(byHero))
}
export function candidates(s){
 assert(s.replacing&&s.selected&&!byKey.get(s.selected).starter)
 return slotsFor(owner(s.selected)).map(key=>({key,locked:!tradable(key),
  warning:key==='l'&&!active(s).includes(0)}))
}
export function preview(s){
 if(s.prize||!s.selected||!recipients(s).includes(owner(s.selected)))return null
 const card=byKey.get(s.selected)
 if(card.starter)return {prize:'+'+card.key,id:card.id,cost:card.cost,level:2,
  from:card.value,to:card.upgraded,oldCost:card.cost,removed:null,warning:false}
 if(!s.replacing||!s.out)return null
 const item=candidates(s).find(v=>v.key===s.out)
 assert(item&&!item.locked)
 const out=byKey.get(s.out)
 return {prize:'*'+s.out,id:card.id,level:1,from:null,to:card.value,
  cost:card.cost,oldCost:out.cost,removed:out.id,warning:item.warning}
}
export function act(s,type,key){
 // Pure transitions. A committed choice consumes the only claim for this victory.
 if(s.prize)return s
 const empty={team:s.options?.base??s.team,selected:null,replacing:false,out:null}
 switch(type){
  case 'filter':
   assert(!s.replacing&&(key===null||recipients(s).includes(key)))
   return {...s,...empty,filter:key,page:0}
  case 'page':{
   assert(!s.replacing&&(key===1||key===-1))
   const n=pages(s).length
   return n===1?s:{...s,...empty,page:(s.page+key+n)%n}
  }
  case 'select':
   assert(!s.replacing&&pages(s)[s.page].includes(key)&&recipients(s).includes(owner(key)))
   return {...s,...empty,selected:key,team:s.options?.teams[owner(key)]??s.team}
  case 'replace':
   assert(!s.replacing&&s.selected&&!byKey.get(s.selected).starter)
   return {...s,replacing:true}
  case 'remove':{
   const c=candidates(s).find(v=>v.key===key)
   assert(c&&!c.locked)
   return {...s,out:key}
  }
  case 'back':return s.replacing?{...s,replacing:false,out:null}:{...s,...empty}
  case 'confirm':{
   const offer=preview(s)
   return offer?{...s,prize:offer.prize}:s
  }
  default:throw Error(type)
 }
}
export function deck(s){
 return initial(s).map(key=>({key:s.prize==='*'+key?s.selected:key,rank:s.prize==='+'+key?2:1}))
}
// Translate the one chosen reward into the existing K2 simulator. A new card enters at I.
export function keeper(s){
 assert(s.prize)
 const a=training({team:s.team,prize:s.prize,keeper:profile(),handSize:5,
  matrixPower:matrix.value,guardPower:byKey.get('A').value,sparkPower:byKey.get('C').value,
  regenPower:byKey.get('E').value,rememberRedirect:true})
 const state=a.begin(1,keeperSeed(s.seed),entryHP(s))
 assert.deepEqual(a.deck.map(k=>({key:a.active(k),rank:a.up(k)?2:1})),deck(s))
 return {a,state}
}
