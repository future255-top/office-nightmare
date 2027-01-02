import {check,count} from './catalog.mjs'
import {empty,clone} from './campaign.mjs'
export function gate(current,expected,next){
 check(count(expected)&&current.revision===expected,'STALE')
 check(count(next.revision)&&next.revision===expected+1,'REVISION')
}
export function memory(initial=empty()){
 let root=clone(initial),fault=null
 function point(name){
   if(fault===name){fault=null;throw Error('FAULT_'+name)}
 }
 return {
   failOnce(name){fault=name},
   async read(){point('read');return clone(root)},
   async cas(expected,next){
     point('before')
     gate(root,expected,next)
     point('checked')
     const staged=clone(next)
     point('staged')
     root=staged
     point('after')
   }
 }
}
// One readwrite transaction covers the revision check and the complete root.
export async function indexed(factory=globalThis.indexedDB,name='office-nightmares-meta-ON1'){
 if(!factory)throw Error('UNAVAILABLE')
 const db=await new Promise((ok,fail)=>{
   const req=factory.open(name,1)
   let blocked=false
   req.onupgradeneeded=()=>req.result.createObjectStore('vault')
   req.onsuccess=()=>blocked?req.result.close():ok(req.result)
   req.onerror=()=>fail(req.error)
   req.onblocked=()=>{blocked=true;fail(Error('BLOCKED'))}
 })
 db.onversionchange=()=>db.close()
 function request(write,expected,next){
   return new Promise((ok,fail)=>{
     const tx=db.transaction('vault',write?'readwrite':'readonly')
     const store=tx.objectStore('vault'),req=store.get('root')
     let value,cause
     req.onsuccess=()=>{
       try{
         value=req.result??empty()
         if(write){gate(value,expected,next);store.put(next,'root')}
       }catch(e){cause=e;tx.abort()}
     }
     tx.oncomplete=()=>ok(write?undefined:value)
     tx.onabort=()=>fail(cause??tx.error??Error('ABORT'))
   })
 }
 return {read:()=>request(false),cas:(n,next)=>request(true,n,clone(next)),close:()=>db.close()}
}
export async function change(store,expected,fn){
 const root=await store.read()
 check(root.revision===expected,'STALE')
 const next=fn(root)
 next.revision=expected+1
 await store.cas(expected,next)
 return next
}
