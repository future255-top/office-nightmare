import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {api,P,act,at,load,path,command,contracts,meetingLines,open,play,back,finish,state} from './meeting6.mjs'
import {lose} from './exercise5.mjs'
const rows=[]
for(const i of [0,1,2]){
 const difficulty=contracts[i],counts={}
 const record=(caseId,phase,attempt,result,root,override={})=>{
   counts[caseId]=(counts[caseId]??0)+1
   const row={caseId,seed:47,difficulty,slot:1,phase,attempt,step:counts[caseId],
    committed:true,owner:'MP',result,run:root?state(root).run:null,revision:root?.revision??null,
    eventId:root?.slots[0].receipts.at(-1)?.id??null,...override}
   rows.push(row)
 }
 for(const v of load('joint'+i)){
   const cancelled=v.result==='preview/cancel'
   record(v.caseId,v.phase,v.attempt,v.result,null,{...v,...cancelled?{eventId:null,committed:false}:{}})
 }
 const root=load('free7'+i)
 for(const x of load('b07trace'+i)){
   record('b07-win',x.phase,x.attempt,x.result,root,{revision:x.revision,eventId:x.eventId})
 }
 const paid=load('meetingDone'+i)
 record('b07-win','meetingDone',0,JSON.stringify(P.meetingClaim(path(paid)).confirmed),paid)
 const db=at('meetingDone',i)
 const ticket=await api.preview(db,1)
 const cmd=command(paid)
 await api.confirm(db,cmd,ticket,true)
 record('b07-return','room2',null,'lost:7',await db.read())
 await assert.rejects(api.confirm(db,cmd,ticket,true))
 record('b07-return','room2',null,'expired',await db.read(),{committed:false,eventId:cmd.id})
 await act(db,open)
 record('b07-rewin','meetingOpening',0,'previous',await db.read())
 const won=await finish(db,meetingLines[i].line)
 assert.equal(won.phase,'meetingDone')
 assert.deepEqual(won.claims,path(paid).claims)
 counts['b07-rewin']=meetingLines[i].line.length
 record('b07-rewin',won.phase,0,'restored',await db.read())
 const retry=at('room2',i)
 await act(retry,open)
 record('b07-retry','meetingOpening',0,'open',await retry.read())
 const lost=await lose(retry,'Meeting')
 counts['b07-retry']=lost.meetingLog.events.length
 record('b07-retry',lost.phase,0,'loss',await retry.read())
 const p=await act(retry,play(['retry',meetingLines[i].team,{},'energy']))
 assert.equal(P.currentMeeting(p).attempt,1)
 record('b07-retry',p.phase,1,'energy',await retry.read())
 assert.equal(Object.keys(counts).length,7)
}
const body=rows.map(x=>JSON.stringify(x)).join('\n')+'\n'
if(process.argv.includes('--record'))writeFileSync('trace6.jsonl',body)
else assert.equal(readFileSync('trace6.jsonl','utf8'),body)
console.log('MP79 trace',rows.length)
