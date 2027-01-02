// Run from the application's test origin. No server, network or production data.
import {indexed} from './storage.mjs'
import {check} from './catalog.mjs'
export async function probe(factory=globalThis.indexedDB){
 check(factory,'IndexedDB unavailable')
 const name='on-idb-probe-'+crypto.randomUUID()
 const a=await indexed(factory,name)
 let b,c
 try{
   b=await indexed(factory,name)
   const start=await a.read()
   check(start.revision===0)
   const next={...start,revision:1}
   const r=await Promise.allSettled([a.cas(0,next),b.cas(0,next)])
   check(r.filter(x=>x.status==='fulfilled').length===1)
   check(r.some(x=>x.status==='rejected'&&x.reason.message==='STALE'))
   a.close();b.close()
   c=await indexed(factory,name)
   check((await c.read()).revision===1)
   return {commits:1,stale:1,reopened:true}
 }finally{
   a.close();b?.close();c?.close()
   await new Promise((ok,fail)=>{
     const req=factory.deleteDatabase(name)
     req.onsuccess=ok
     req.onerror=()=>fail(req.error)
     req.onblocked=()=>fail(Error('BLOCKED'))
   })
 }
}
