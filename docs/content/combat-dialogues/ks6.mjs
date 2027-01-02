import {external} from './fixtures6.mjs'
import {routeVoice} from './priority6.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const ks=f=>external(process.env.KS_ROOT,'docs/content/kitchen-story/'+f)
const [{api},{route},{journal,respond,nextText,resume,answer},{project,dispatch},{confirmed},
 {config5,encounter5,readCommit}]=await Promise.all(['reference4','route5','journal5','flow5','source5'].map(ks)
 .concat(external(process.env.BD_ROOT,'docs/content/combat-dialogues/encounter5')))
const p=api.path
const records=[]
for(let i=0;i<3;i++){
 const run='ks-'+i
 let s=journal(run),voice,last=null,checks=0,spoken=0,lessons=0,rescues=0,paused=0,collisions=0
 const log=(caseId,x,step,committed,result)=>records.push({caseId,seed:47,difficulty:x.p.difficulty,slot:null,
  phase:x.p.phase,attempt:x.frame?.attempt??null,step,committed,owner:'KS',result,campaign:x.p.campaignNo,
  revision:x.seq})
 function observe(x){
  s=project(api,s,x)
  assert.equal(s.seq,x.seq)
  const {p:state,event:e,db,before,seq}=x
  if(e.stage<3)return
  const winner=dispatch(s)
  if(e.phase==='inboxOpening'){
   assert.equal(winner.id,'05a')
   log('inbox-open',x,1,true,'05a')
  }
  if(x.frame){
   const logKey=['inbox','dashboard','query','sas'][e.stage-3]+'Log'
   const move=state[logKey]?.events.at(-1)
   const r=readCommit(p,db,{stage:e.stage,source:'commit',prior:before,state,move})
   assert.ok(r,e.phase)
   if(!move){voice=encounter5(config5(r,{run}));last=null}
   const action={window:s.window,revision:seq,confirmed:true,owner:winner.owner,mandatory:s.used===s.window}
   const {a,lock}=routeVoice(voice,r,action,last)
   last=lock
   if(a.count&&winner.owner!=='quiet')collisions++
   assert.equal(routeVoice(voice,r,action,last),null)
   if(winner.owner==='lesson')lessons++
   if(e.phase.startsWith('free')){
    assert.equal(winner.owner,'story')
    assert.equal(a.count,0)
    rescues++
   }
   for(let j=0;j<a.count;j++){assert.ok(voice.next(a.view));spoken++}
   checks++
  }
  for(let n=0;n<150&&nextText(s);n++){
   const x0=nextText(s)
   if(x0.status==='available')s=respond(s,'offer')
   const item=nextText(s)
   if(item.id==='05b.K2'&&item.at===0){
    log('pause-05b-K2',x,1,true,'offered')
    const old={run,seq:s.seq,id:item.id,at:0,status:'offered',type:'next'}
    voice.skip()
    s=resume(JSON.stringify(s),run,s.seq)
    assert.equal(nextText(s).at,0)
    s=answer(s,old)
    assert.equal(nextText(s).at,1)
    log('pause-05b-K2',x,2,true,'resumed:1')
    assert.equal(answer(s,old),s)
    log('pause-05b-K2',x,3,false,'late')
    paused++
   }else s=respond(s,'next')
  }
  assert.ok(!nextText(s))
 }
 const {s:free,seq}=route(i,'Elixir',observe)
 assert.equal(free.phase,'free6')
 const {memory}=await ks('route5')
 for(const [j,decision] of ['cancel','room2','return'].entries()){
  const db=memory(free),preview=p.previewKitchenReturn(db)
  const x=confirmed(api,db,free,()=>decision==='room2'?p.commitKitchen(db,free,['enter']):p.confirmKitchenReturn(db,preview,decision==='return'))
  if(!j){assert.equal(x,null);assert.deepEqual(p.readSave(db),free)}
  else{
   const next=project(api,s,{...x,seq:seq+1})
   assert.equal(next.phase,j===1?'room2':'room')
   assert.equal(next.epoch,j===2?1:0)
  }
  log('fork-free6',{p:x?.p??free,seq:seq+Number(!!x)},j+1,!!x,decision)
 }
 assert.ok(checks>100&&lessons&&rescues===4&&paused===1&&!collisions)
 console.log({i,checks,spoken,lessons,rescues,paused,collisions})
}
writeFileSync(process.env.BD_DATA+'/ks.json',JSON.stringify(records))
