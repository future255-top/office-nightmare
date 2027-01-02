import {kpiVictory} from './kpi-path.mjs'
import {archivistDeal,previewArchivist} from './archivist-prep.mjs'
import {archivistFirst} from '../live/archivist-rules.mjs'

export const atArchivist=p=>['archivistOpening','archivist','prize11','archivistDone'].includes(p?.phase)
export function beforeArchivist(p){
 if(!atArchivist(p))return p
 const {archivistChoice,archivistLog,...base}=p
 base.phase='kpiDone'
 if(['prize11','archivistDone'].includes(p.phase)){
  if(p.phase==='archivistDone')base.claims=p.claims.slice(0,7)
  base.pool=kpiVictory(base).pool
 }
 return base
}
export function proposeArchivist(p,{team,changes}){
 const gear=previewArchivist(p,team,changes)
 if(!gear)return null
 return {...p,phase:'archivistOpening',archivistChoice:{team:gear.team,changes:structuredClone(changes)}}
}
export function archivistAttempt(base,gear,attempt=0,choice='none'){
 const {state,seed,aid}=archivistDeal(base,gear,attempt,choice)
 return {...archivistFirst(state,base.difficulty,seed),seed,aid}
}
export function archivistEntry(p){
 if(p?.phase!=='archivistOpening'||p.archivistLog!==undefined)return null
 try{
  const base=beforeArchivist(p)
  if(Object.keys(p.archivistChoice).length!==2||p.archivistChoice.changes===undefined)return null
  const gear=previewArchivist(base,p.archivistChoice.team,p.archivistChoice.changes)
  if(!gear)return null
  const {battle,announcement}=archivistAttempt(base,gear)
  return {battle,announcement}
 }catch{return null}
}
