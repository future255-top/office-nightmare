import {byId} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
export const bossAt=n=>n===10?11:n===11?10:n
export const required={9:'hex',10:'aurora',12:'nox',13:'nexus'}
export function storyEntry(p,n){
 const hero=required[n],entry={notice:required[n+1]??null}
 if(!hero)return entry
 if(p.hp[hero].down){
  const fresh=initialHealth([hero])[hero]
  p.hp[hero]={...fresh,hp:Math.ceil(fresh.hp/2)}
  entry.recovered=true
 }
 const own=Object.values(p.owned).filter(x=>byId.get(x.id).heroId===hero)
 if(own.every(x=>x.tier==='I')){
  if(p.d4?.shield)return {...entry,temporary:true}
  const c=own.find(x=>byId.get(x.id).kind==='base')
  p.book.owned[c.id]={tier:'II'}
  p.owned[c.id]={id:c.id,tier:'II'}
  p.slots=p.slots.map(x=>x.id===c.id?p.owned[c.id]:x)
  entry.catchup=byId.get(c.id).key
 }
 return entry
}
// Public mechanics guide the first attempt. Retries use the old role rotation.
const preference={
 8:['volt','nox','aegis'],9:['oracle','chronos','hex'],10:['aegis','elixir','aurora'],
 11:['aegis','ember','chronos'],12:['chronos','ember','nox'],13:['oracle','volt','nexus'],
 14:['oracle','aegis','ember'],15:['aegis','chronos','ember']
}
export function line(p,n,team,attempt){
 const hero=required[n]
 if(n>=8&&!attempt&&['tactic','collector'].includes(p.d4.policy)){
  const score=id=>p.d4.policy==='tactic'?Math.max(0,3-preference[n].indexOf(id))*(preference[n].includes(id)?1:0):
   Object.values(p.owned).filter(x=>byId.get(x.id).heroId===id).reduce((a,x)=>a+(x.branch?2:x.tier==='II'?1:0),0)
  team=Object.keys(p.hp).filter(id=>!p.hp[id].down).sort((a,b)=>score(b)-score(a)).slice(0,3)
 }
 if(n===9&&p.d4.auditPair&&!attempt){
  const pair=p.d4.auditPair
  if(pair.some(id=>!p.hp[id]||p.hp[id].down))return null
  return [...pair,hero]
 }
 if(hero&&!team.includes(hero))team[2]=hero
 return team
}
export function storyAction(s,stats,who,when,plan,alt){
 if(!who||stats.power||!s.heroes.team.some(t=>t.id===who&&t.hp))return
 const h=s.heroes
 if(who==='hex'&&when==='end'&&!alt&&plan.bonus>0){
  s.waive=plan.bonus
 }else if(who==='aurora'&&when==='after'&&s.event==='success'&&h.ward){
  s.opening.ward=h.ward=0
 }else if(who==='nox'&&when==='end'&&s.scan.left===1&&!s.scan.broken&&!s.replaceCopy&&Object.keys(s.scan.copies).length){
  s.replaceCopy=true
 }else if(who==='nexus'&&when==='begin'&&s.locks.includes('access')&&h.hand.length<5&&h.pile.length){
  h.hand.push(h.pile.shift())
  s.locks=s.locks.filter(x=>x!=='access')
 }else return
 stats.power=who
 stats.powerTurn=h.turn
}
export function storyPlan(s,p){
 if(!s.waive||!p)return p
 return {...p,bonus:0,forces:p.forces.map(x=>Math.max(0,x-s.waive)),force:Math.max(0,p.force-s.waive)}
}
