// Host must call only on the success path of its transaction. No write APIs.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const names={8:'Firewall',9:'Auditor'}
export function branch7(s,stage){
 return JSON.stringify([s.campaignNo,s.run.seed,s.difficulty,s.route,s.kitchen?.events,
  s.secondKitchen?.events,s.meetingLog,s.firewallChoice,stage===9?s.firewallLog:null,
  stage===9?s.auditorChoice:null,s.claims])
}
const verified=new WeakMap()
export const verified7=r=>verified.has(r)&&verified.get(r)===JSON.stringify(r)
export function readBattle7(path,storage,input){
 try{
  const r=read(path,storage,input)
  if(r)verified.set(r,JSON.stringify(r))
  return r
 }catch{return null}
}
function read(path,storage,input){
 try{
  const {source,stage,state,prior,move}=input
  if(![8,9].includes(stage)||source!=='commit'||state?.edition!=='D5'||
    storage.getItem(path.checkpoint)!==JSON.stringify(state)||!same(path.readSave(storage),state))return null
  const name=names[stage],id=name.toLowerCase(),read=path['current'+name]
  const log=s=>s[id+'Log']?.events??[]
  const events=log(state),after=read(state)
  if(!after)return null
  const branch=branch7(state,stage)
  const base={source,stage,confirmed:true,branch,offset:events.length,after,move:null,before:null}
  if(!move){
   if(state.phase!==id+'Opening'||events.length||after.last||after.attempt!==0)return null
   if(prior&&(prior.phase!==(stage===8?'meetingDone':'firewallDone')||
    !same([prior.campaignNo,prior.difficulty,prior.run.seed,prior.secondKitchen,prior.claims],
     [state.campaignNo,state.difficulty,state.run.seed,state.secondKitchen,state.claims])))return null
   return base
  }
  if(![id,id+'Opening'].includes(prior?.phase)||move[0]==='draw'||
    ![id,id+'Done',...(stage===8?['prize8']:[])].includes(state.phase))return null
  const old=log(prior),tail=events.slice(old.length),before=read(prior)
  if(!before||!same(old,events.slice(0,old.length))||!same(move,tail[0]))return null
  const restored=state.phase==='firewallDone'
  if(restored&&(!path.firewallClaim(prior)?.previous||
     !same(path.firewallClaim(prior).previous,path.firewallClaim(state)?.confirmed)))return null
  // An automatic specialization restore occupies only claim 6. Keep the same battle identity.
  if(restored)base.branch=branch7({...state,claims:state.claims.slice(0,5)},stage)
  if(base.branch!==branch7(prior,stage))return null
  const draw=tail.length===2&&same(tail[1],['draw']),retry=move[0]==='retry'
  if(!draw&&tail.length!==1)return null
  if(draw||retry){
   if(draw&&retry||state.phase!==id||after.last||after.battle.heroes.turn!==1||
    after.attempt!==before.attempt+Number(retry)||before.battle.outcome!==(retry?'loss':'active'))return null
   return {...base,reset:retry?'retry':'draw'}
  }
  if(before.battle.outcome!=='active'||after.attempt!==before.attempt||!same(after.last?.move,move)||
   !same(after.last.announcement,before.announcement)||!before.legal.moves.some(m=>same(m,move)))return null
  return {...base,before,move}
 }catch{return null}
}
