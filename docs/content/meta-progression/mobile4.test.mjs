import test from 'node:test'
import assert from 'node:assert/strict'
import {indexed} from './storage.mjs'
import {session,play} from './helpers4.mjs'
// Simulated IDB transaction lifecycle. No actual browser APIs exercised here.
function simulated(initial){
 let root=structuredClone(initial),cause=null,tail=Promise.resolve()
 const factory={open(){
   let closed=false
   const db={
     close(){closed=true},
     transaction(){
       if(closed)throw new DOMException('Closed','InvalidStateError')
       let aborted=false,write
       const tx={abort(){aborted=true},objectStore(){return {
         get(){
           const read={}
           tail=tail.then(()=>{
             read.result=structuredClone(root)
             read.onsuccess()
             if(write&&cause){
               tx.error=new DOMException(cause,cause)
               cause=null
               aborted=true
             }
             if(aborted)tx.onabort()
             else{if(write)root=write;tx.oncomplete()}
           })
           return read
         },put(x){write=structuredClone(x)}
       }}}
       return tx
     }
   }
   const req={result:db}
   queueMicrotask(()=>req.onsuccess())
   return req
 }}
 return {factory,fail:name=>cause=name}
}
test('MP47 replacement only · abort, quota, reopen and two sessions',async()=>{
 const h=session(),start=await h.db.read()
 await h.act(play('u'))
 const state=await h.db.read()
 const fake=simulated(start)
 const a=await indexed(fake.factory),b=await indexed(fake.factory)
 for(const name of ['AbortError','QuotaExceededError','UnknownError']){
   fake.fail(name)
   await assert.rejects(a.cas(0,state),{name})
   assert.deepEqual(await b.read(),start)
 }
 const r=await Promise.allSettled([a.cas(0,state),b.cas(0,state)])
 assert.equal(r.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(r.find(x=>x.status==='rejected').reason.message,'STALE')
 a.close();b.close()
 await assert.rejects(a.read(),{name:'InvalidStateError'})
 const opened=await indexed(fake.factory)
 assert.deepEqual(await opened.read(),state)
 opened.close()
})
