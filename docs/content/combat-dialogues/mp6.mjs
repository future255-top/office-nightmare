// Node only. Resolve MP's fixed fixture imports to the three immutable checkouts.
import {registerHooks} from 'node:module'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {external} from './fixtures6.mjs'
const hook=registerHooks({resolve(id,ctx,next){
 const dir='./.inputs/mp4/'
 if(!id.startsWith(dir))return next(id,ctx)
 const f=id.slice(dir.length)
 const k=f.startsWith('v2/')?'B11_ROOT':f.includes('kitchen-story')?'KS_ROOT':'BD_ROOT'
 return {shortCircuit:true,url:pathToFileURL(resolve(process.env[k],f)).href}
}})
const {api,P,state,path,memory,origin,act,command,actions,pay}=await external(process.env.MP_ROOT,'docs/content/meta-progression/exercise5')
hook.deregister()
const rows=[]
const copy=x=>memory(JSON.parse(JSON.stringify(x)))
for(const i of [0,1,2]){
 let db=copy(await origin(i))
 const trace=async(caseId,step,result)=>{
  const root=await db.read(),p=path(root)
  rows.push({caseId,seed:p.run.seed,difficulty:p.difficulty,slot:1,phase:p.phase,attempt:({inboxOpening:P.currentInbox,free3:P.currentInbox,free6:P.currentSas})[p.phase]?.(p)?.attempt??null,
   step,committed:true,owner:'MP',result,campaign:state(root).run,revision:root.revision,eventId:root.slots[0].receipts.at(-1)?.id??null})
 }
 await trace('inbox-open',1,'reloaded')
 for(let stage=3;stage<=6;stage++){
  for(const a of actions(i,stage))await act(db,a)
  const root=await db.read()
  assert.equal(path(root).phase,'free'+stage)
  if(stage===3){
   db=copy(root)
   assert.deepEqual(await db.read(),root)
   await trace('pause-05b-K2',1,'checkpoint only')
  }
  if(stage<6)await act(db,pay(path(root)))
 }
 const root=await db.read()
 await trace('fork-free6',1,'snapshot')
 const ticket=await api.preview(db,1)
 await api.confirm(db,command(root),ticket,true)
 assert.equal(path(await db.read()).phase,'room')
 await assert.rejects(api.confirm(db,command(root),ticket,true))
 await trace('fork-free6',2,'return')
 db=copy(root)
 const room=await act(db,['commitKitchen',['enter']])
 assert.equal(room.phase,'room2')
 await trace('fork-free6',3,'enter on copy')
 console.log(i,room.phase)
}
writeFileSync(resolve(process.env.BD_DATA,'mp.json'),JSON.stringify(rows))
