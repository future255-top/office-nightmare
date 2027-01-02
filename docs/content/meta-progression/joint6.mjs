// Confirmed B03–B06 commands. Only optional content is observed here.
import assert from 'node:assert/strict'
import {api,entry,channels,Journal} from './sources6.mjs'
import {through} from './helpers4.mjs'
import {command,state,path,save,memory,cloneJSON,load,P} from './meeting6.mjs'
import {actions,pay} from './exercise5.mjs'
import {starters} from './sources5.mjs'
import {drain} from './delivery.mjs'

export function cursor(d){
 const {id,status,at}=Journal.nextText(d.book)
 return {id,status,at,seq:d.seq,run:d.run}
}
export const interact=async(db,op,token)=>channels.interact(db,command(await db.read()),api.codecs,op,token)
export async function connect(i){
 const {db}=await through(i)
 const root=await db.read(),cmd=command(root),a={type:'inbox',team:starters,inactive:{}}
 await assert.rejects(entry.step(db,{...cmd,confirmed:false},a,channels.bind(cmd)))
 db.failOnce('checked')
 await assert.rejects(entry.step(db,cmd,a,channels.bind(cmd)),/FAULT_checked/)
 assert.deepEqual(await db.read(),root)
 await entry.step(db,cmd,a,channels.bind(cmd))
 assert.equal(state(await db.read()).dialogue.seq,1)
 return db
}
export async function verify(i){
 let db=await connect(i),pause=false,taken=0,heard=0
 const trace=[],counts=[0,0,0,0]
 const read=async()=>state(await db.read()).dialogue
 async function mark(caseId,result){
   const root=await db.read(),d=state(root).dialogue
   trace.push({caseId,phase:path(root).phase,revision:root.revision,run:d.run,eventId:root.slots[0].receipts.at(-1).id,
    result,ksSeq:d.seq,bdSeq:d.voice?.view.seq??null,attempt:d.cfg?.engineAttempt??null})
 }
 async function texts(){
   let d=await read()
   while(Journal.nextText(d.book)){
     const token=cursor(d)
     assert.equal(token.status,'available')
     await interact(db,'offer',token)
     const first=cursor(await read())
     if(first.id==='05b.K2'){
       const before=await db.read()
       db.failOnce('staged')
       await assert.rejects(interact(db,'next',first),/FAULT_staged/)
       assert.deepEqual(await db.read(),before)
       await interact(db,'next',first)
       db=memory(cloneJSON(await db.read()))
       const restored=await read()
       assert.equal(restored.book.profile.read.includes(first.id),false)
       assert.equal(cursor(restored).at,1)
       assert.equal(Journal.nextText(Journal.resume(JSON.stringify(restored.book),restored.run,restored.seq)).at,1)
       await assert.rejects(interact(db,'next',first),/STALE_CURSOR/)
       await mark('pause-05b-K2','resume:1')
       await interact(db,'next',cursor(restored))
       assert.equal((await read()).book.profile.read.filter(x=>x===first.id).length,1)
       pause=true
     }else await interact(db,'skip',first)
     d=await read()
   }
 }
 await mark('inbox-open','05a')
 await texts()
 for(let stage=3;stage<=6;stage++){
   const list=actions(i,stage)
   for(const action of list){
     const root=await db.read(),cmd=command(root)
     const seq=state(root).dialogue.seq
     const result=await api.step(db,cmd,action)
     assert.equal(result.revision,root.revision+1)
     assert.equal((await api.step(db,cmd,action)).duplicate,true)
     const d=await read()
     assert.ok(d?.voice,JSON.stringify([stage,action,seq]))
     assert.equal(d.seq,seq+1)
     assert.equal(d.cfg.stage,stage)
     assert.equal(d.voice.revision,d.rev)
     assert.equal(d.voice.view.seq,d.voice.bd.run.engine.log.at(-1).seq)
     counts[stage-3]++
     if(!d.voice.view.scene&&taken<3){
       const snapshot=await db.read(),item=await interact(db,'take')
       if(item.output){
         taken++
         const key=item.output.token
         if(taken===1){
           // Lost response: interrupted offer is silenced on boot.
           db=memory(cloneJSON(await db.read()))
           await assert.rejects(interact(db,'ack',key),/EXPIRED/)
           assert.equal((await interact(db,'take')).output,null)
           assert.deepEqual((await read()).heard,d.heard)
           const fork=memory(snapshot)
           const offer=await interact(fork,'take')
           await interact(fork,'pause')
           await assert.rejects(interact(fork,'ack',offer.output.token),/EXPIRED/)
         }else{
           await interact(db,'ack',key)
           assert.ok((await read()).heard.used.length)
           await assert.rejects(interact(db,'ack',key),/EXPIRED/)
           heard++
         }
       }
     }
     await drain(db,1,cmd.run)
     await texts()
   }
   const root=await db.read()
   assert.deepEqual(path(root),path(load('free'+stage+i)))
   const c=command(root)
   if(stage===6){
     const fork=memory(root)
     const ticket=await api.preview(fork,1)
     await api.confirm(fork,c,ticket,false)
     assert.deepEqual(await fork.read(),root)
     await api.confirm(fork,c,await api.preview(fork,1),true)
     const returned=await fork.read()
     assert.equal(path(returned).phase,'room')
     assert.equal(state(returned).dialogue.book.epoch,1)
     assert.equal(state(returned).dialogue.voice,null)
     await assert.rejects(api.step(fork,{...c,id:'late'},pay(path(root))),/STALE/)
     assert.deepEqual(await fork.read(),returned)
     await mark('fork-free6','preview/cancel')
     trace.push({...trace.at(-1),phase:'room',result:'return',ksSeq:state(returned).dialogue.seq,
       bdSeq:null,attempt:null,revision:returned.revision,eventId:c.id})
   }
   await api.step(db,c,pay(path(root)))
   await drain(db,1,c.run)
   await texts()
 }
 await mark('fork-free6','enter')
 assert.equal(path(await db.read()).phase,'room2')
 assert.ok(pause)
 assert.deepEqual(path(await db.read()),path(load('room2'+i)))
 assert.ok(taken>=2&&heard>=1)
 save('joint'+i,trace)
 save('jointRoom'+i,await db.read())
 console.log(i,{counts,taken,heard,pause})
}
for(const i of process.argv.slice(2))await verify(Number(i))
