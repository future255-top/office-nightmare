import {check,count} from './catalog.mjs'
import {token} from './contracts.mjs'
import {clone,keys} from './campaign.mjs'
import {commit} from './profile.mjs'
import {openFight} from './archive.mjs'
import {prepare} from './challenges.mjs'
import {openDaily,generator} from './daily.mjs'
import {startRush,settleRush,replayRush} from './rush.mjs'
import {change} from './storage.mjs'

export function resume(p,a,verify){
 keys(a,['v','attempt','mode','source','snapshot'])
 const {v,attempt,mode,source,snapshot}=a
 check(v===1&&token(attempt)&&!p.log.some(e=>e.attempt===attempt||e.log?.run===attempt))
 let plan
 if(mode==='rush'){
   check(source.run===attempt)
   plan=replayRush(p,source).next
 }else if(mode==='daily'){
   keys(source,['date','version','generator'])
   check(source.generator===generator)
   plan=openDaily(p,source.date,source.version)
 }else if(mode==='special')plan=prepare(p,source.challenge,source.setup)
 else{
   check(mode==='free')
   plan=openFight(p,{...source.setup,mode})
 }
 check(plan)
 const key=plan.key??attempt
 if(snapshot!==null){
   check(snapshot.key===key&&count(snapshot.revision)&&verify?.(snapshot,plan)===true,'SNAPSHOT')
 }
 return {key,plan,snapshot:clone(snapshot)}
}
export const archiveCodec=verify=>({archive:(a,p)=>!!resume(p,a,verify)})
export function begin(db,revision,{attempt,mode,setup,challenge,date,version,size}){
 return change(db,revision,root=>{
   check(!root.archive)
   const source=mode==='rush'?startRush(root.profile,attempt,size,setup):
     mode==='daily'?{date,version,generator}:mode==='special'?{setup,challenge}:{setup}
   root.archive={v:1,attempt,mode,source:clone(source),snapshot:null}
   resume(root.profile,root.archive)
   return root
 })
}
export function saveArchive(db,revision,snapshot,verify){
 return change(db,revision,root=>{
   check(snapshot&&snapshot.revision>(root.archive.snapshot?.revision??-1))
   root.archive.snapshot=clone(snapshot)
   resume(root.profile,root.archive,verify)
   return root
 })
}
export function reset(db,revision,attempt){
 return change(db,revision,root=>{
   check(root.archive?.attempt===attempt)
   root.archive=null
   return root
 })
}
export function settle(db,revision,key,result,verify){
 return change(db,revision,root=>{
   const a=root.archive,p=root.profile
   const x=resume(p,a,verify)
   check(key===x.key)
   const {attempt,mode,source}=a
   const common={mode,key:'archive/'+attempt}
   let e
   if(mode==='rush'){
     const log=settleRush(p,source,{key,boss:x.plan.boss,result})
     if(replayRush(p,log).next){
       a.source=log
       a.snapshot=null
       return root
     }
     e={...common,type:'rush',log}
   }else e={...common,type:'battle',attempt,...source,result}
   root.profile=commit(p,e).profile
   root.archive=null
   return root
 })
}
