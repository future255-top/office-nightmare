import {auditorLoadout,previewAuditor} from './auditor-prep.mjs'
import {firewallVictory} from './firewall-path.mjs'
import {poolIds} from './opening-rewards.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {auditorHP,auditorFirst} from '../live/auditor-rules.mjs'

export const atAuditor=p=>['auditorOpening','auditor','auditorDone'].includes(p?.phase)
export function beforeAuditor(p){
 if(!atAuditor(p))return p
 const {auditorChoice,auditorLog,...base}=p
 base.phase='firewallDone'
 if(p.phase==='auditorDone')base.pool=firewallVictory(base).pool
 return base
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
 if(p?.phase!=='auditorOpening'||p.auditorLog!==undefined)return null
 try{
  const c=p.auditorChoice,base=beforeAuditor(p)
  if(Object.keys(c).length!==2||c.changes===undefined)return null
  const choice=auditorLoadout(base,firewallVictory(base),c.team,c.changes)
  if(!choice)return null
  const {battle,announcement}=auditorAttempt(base,choice)
  return {battle,announcement,choice}
 }catch{return null}
}
