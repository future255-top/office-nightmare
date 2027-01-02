import {mandatory,check,heroes,cards,card,teamOK,unique,difficulties,count,bosses} from './catalog.mjs'
import {createProfile,commit} from './profile.mjs'
import {token,versions} from './contracts.mjs'

// Key insertion order differs between B11.6a and B11.11a. Array order is significant.
export function samePath(a,b){
 if(a===b)return true
 if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false
 const keys=Object.keys(a)
 return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&samePath(a[k],b[k]))
}
export const clone=structuredClone
export const object=x=>!!x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype
export function keys(x,names){
 check(object(x)&&Object.keys(x).length===names.length&&names.every(k=>Object.hasOwn(x,k)),'Neplatné polia')
}
export const slotOK=i=>[1,2,3].includes(i)
const cast=heroes.map(h=>h.id)
export const bossAt=chapter=>bosses[chapter-1]?.id
export {mandatory}
export function empty(){
 return {format:versions.campaign,revision:0,slots:[null,null,null],profile:createProfile(),archive:null}
}
export function fresh(run,difficulty,route){
 const team=cast.slice(0,3)
 const health=Object.fromEntries(heroes.map(({id,hp})=>[id,{hp,down:false,injured:false}]))
 const owned={},equipped={}
 for(const h of team)unlockCards(owned,equipped,h)
 return {run,chapter:1,route:[...route],rescued:[],health,team,owned,equipped,difficulty,lowest:difficulty,
   playedMs:0,story:{phase:'intro',seen:[],notes:[]},kitchen:null,battle:null,dialogue:null,claims:[]}
}
export function unlockCards(owned,equipped,h){
 const ids=cards.filter(c=>c.heroId===h&&c.kind==='base').map(c=>c.id)
 for(const id of ids)owned[id]??={tier:'I'}
 equipped[h]??=ids
}
export function validateState(s,codecs={}){
 const fields='run chapter route rescued health team owned equipped difficulty lowest playedMs story kitchen battle dialogue claims'.split(' ')
 if(s&&Object.hasOwn(s,'path4'))fields.push('path4')
 if(s&&Object.hasOwn(s,'clock5')){
   fields.push('clock5')
   keys(s.clock5,['session','mark'])
   check(token(s.clock5.session)&&count(s.clock5.mark))
 }
 if(s&&Object.hasOwn(s,'path5'))fields.push('path5')
 if(s&&Object.hasOwn(s,'study'))fields.push('study')
 keys(s,fields)
 check(token(s.run)&&count(s.chapter)&&s.chapter>=1&&s.chapter<=15&&count(s.playedMs))
 check(unique(s.route)&&s.route.length===7&&s.route.every(h=>cast.slice(3).includes(h)))
 check(s.route.slice(1).join()===cast.slice(3).filter(h=>h!==s.route[0]).join(),'Poradie B1')
 check(unique(s.rescued)&&s.rescued.length<=Math.min(7,s.chapter)&&s.rescued.every((id,i)=>s.route[i]===id))
 const active=cast.slice(0,3).concat(s.rescued)
 check(teamOK(s.team)&&s.team.every(h=>active.includes(h)))
 keys(s.health,cast)
 for(const {id,hp} of heroes){
   const h=s.health[id]
   keys(h,['hp','down','injured'])
   check(count(h.hp)&&h.hp<=hp&&(h.down===(h.hp===0)||((s.path4||s.path5)&&h.down===true&&h.hp>0))&&typeof h.injured==='boolean')
 }
 check(difficulties.includes(s.lowest)&&difficulties.indexOf(s.lowest)<=difficulties.indexOf(s.difficulty))
 check(object(s.owned))
 keys(s.equipped,active)
 for(const [id,x] of Object.entries(s.owned)){
   check(active.includes(card(id)?.heroId))
   keys(x,x.tier==='III'?['tier','branch']:['tier'])
   check(['I','II'].includes(x.tier)||(x.tier==='III'&&['A','B'].includes(x.branch)&&s.chapter>=7))
 }
 for(const h of active){
   const eq=s.equipped[h]
   check(unique(eq)&&eq.length===3&&eq.every(id=>card(id)?.heroId===h&&Object.hasOwn(s.owned,id)))
   check(cards.filter(c=>c.heroId===h&&c.kind==='base').every(c=>s.owned[c.id]))
 }
 if(Object.hasOwn(s.story,'ks')){
   keys(s.story,['phase','seen','notes','ks','page'])
   check(codecs.story?.(s.story,s)===true,'KS/1')
 }else keys(s.story,['phase','seen','notes'])
 check(token(s.story.phase)&&[s.story.seen,s.story.notes,s.claims].every(a=>unique(a)&&a.every(token)))
 if(s.battle!==null){
   const b=s.battle
   keys(b,['engine','id','boss','rng','payload'])
   check(token(b.engine)&&token(b.id)&&b.boss===bossAt(s.chapter)&&b.rng!=null&&object(b.payload))
   check(!mandatory[s.chapter]||s.team.includes(mandatory[s.chapter]))
   check(codecs.battle?.(b,s)===true,'Chýba platný adaptér boja')
 }
 if(s.path5!==undefined)check(!s.path4&&!s.study&&codecs.path5?.(s)===true,'B11.11a')
 if(s.path4!==undefined)check(codecs.path4?.(s)===true,'B11.6a')
 if(s.study!==undefined)check(codecs.study?.(s)===true,'KS33')
 if(s.kitchen!==null)check(codecs.kitchen?.(s.kitchen,s)===true,'Chybná kuchynka')
 if(s.dialogue!==null)check(codecs.dialogue?.(s.dialogue,s)===true,'Chybný dialóg')
 return s
}
export function install(root,slot,state,codecs={}){
 check(slotOK(slot)&&!root.slots[slot-1])
 const current=validateState(clone(state),codecs)
 check(current.chapter===1&&!current.rescued.length&&!current.claims.length&&current.lowest===current.difficulty)
 const next=clone(root)
 next.profile=commit(next.profile,{type:'start',mode:'campaign',key:'start/'+state.run,slot,run:state.run,difficulty:state.difficulty}).profile
 next.slots[slot-1]={current,previous:null,opening:current.battle?clone(current):null,kitchen:null,
   receipts:[],pending:[],delivered:[],offset:0,updated:0}
 return next
}
export function readSlot(root,slot){
 check(slotOK(slot)&&root.slots[slot-1])
 return clone(root.slots[slot-1])
}
// Snapshot is the complete v21 Path value. Never infer the next draw from seed.
export function v21Battle(path,attempt){
 return {engine:'v21',id:attempt,boss:path.phase,rng:path.run.s.rng,payload:clone(path)}
}
export function v21Check(Path){
 return (b,s)=>{
   const p=b.payload
   return b.engine==='v21'&&['hydra','keeper'].includes(p.phase)&&b.boss===p.phase&&
     Path.ready(p)&&count(b.rng)&&p.run.s.rng===b.rng&&
     Path.partyFor(p).map(n=>n.toLowerCase()).join()===s.team.join()&&
     p.route.map(n=>n.toLowerCase()).join()===s.route.join()&&
     p.rescued.map(n=>n.toLowerCase()).join()===s.rescued.join()&&
     p.run.s.life.every((hp,i)=>hp===s.health[s.team[i]].hp)
 }
}
