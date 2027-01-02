import {auditorLoadout,previewAuditor} from './auditor-prep.mjs'
import {firewallVictory,firewallReturn} from './firewall-path.mjs'
import {poolIds} from './opening-rewards.mjs'
import {inventory} from './progression.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {auditorHP,auditorFirst} from '../live/auditor-rules.mjs'

export const atAuditor=p=>p?.phase==='auditorOpening'
export function beforeAuditor(p){
 if(!atAuditor(p))return p
 const {auditorChoice,...base}=p
 return {...base,phase:'firewallDone'}
}
export function proposeAuditor(p,{team,changes}){
 const gear=previewAuditor(p,team,changes)
 return gear?{...p,phase:'auditorOpening',auditorChoice:{team:gear.team,changes:structuredClone(changes)}}:null
}
export function auditorParty(base,gear){
 if(!gear.recovered)return base
 const hex=poolIds(base).indexOf('hex')
 const pool=base.pool.slice()
 pool[hex]={...pool[hex],wound:false,hp:gear.life[gear.team.indexOf('hex')]}
 return {...base,pool}
}
export function auditorAttempt(base,gear,attempt=0,choice='none'){
 // Stage 9 uses D5's original Auditor draw stream (8).
 const {state,seed,aid}=encounterDeal(auditorParty(base,gear),gear,
  {stage:9,maximum:auditorHP,drawIndex:8,attempt,choice})
 state.opening.recent=[]
 state.opening.findings=0
 return {...auditorFirst({...state,actions:[],previousHero:null},base.difficulty,seed),seed,aid}
}
export function auditorEntry(p){
 if(!atAuditor(p)||p.auditorLog!==undefined)return null
 try{
  const c=p.auditorChoice,base=beforeAuditor(p)
  if(Object.keys(c).length!==2||c.changes===undefined)return null
  const choice=auditorLoadout(base,firewallVictory(base),c.team,c.changes)
  if(!choice)return null
  const {battle,announcement}=auditorAttempt(base,choice)
  return {battle,announcement,choice}
 }catch{return null}
}
export function validAuditor(p){
 return atAuditor(p)?!!auditorEntry(p):p.auditorChoice===undefined&&p.auditorLog===undefined
}
export function extendsAuditor(old,p){
 if(!atAuditor(old))return !atAuditor(p)||old.phase==='firewallDone'
 return atAuditor(p)&&JSON.stringify(old.auditorChoice)===JSON.stringify(p.auditorChoice)
}
export function auditorInventory(p,hero){
 const gear=auditorEntry(p)?.choice
 if(!gear||!poolIds(p).includes(hero))return []
 return inventory(firewallVictory(beforeAuditor(p)).book,hero,gear.inactive)
  .map(c=>c.key===gear.temporaryKey?{...c,tier:'II',temporary:true}:c)
}
export function auditorReturn(p){
 const plan=firewallReturn(beforeAuditor(p)),{battle,choice}=auditorEntry(p)
 plan.preview.from=p.phase
 Object.assign(plan.preview.lost,{team:choice.team,inactive:choice.inactive,
  turn:1,attempt:0,won:false,health:battle.heroes.team.map(t=>({id:t.id,hp:t.hp}))})
 return plan
}
