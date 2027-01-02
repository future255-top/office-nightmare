// Simulated IDB transaction lifecycle. No actual browser APIs exercised here.
export function simulated(initial){
 let root=structuredClone(initial),cause=null,tail=Promise.resolve()
 const handles=new Set()
 let newer=false
 const factory={open(){
   if(newer){
     const req={error:new DOMException('version','VersionError')}
     queueMicrotask(()=>req.onerror())
     return req
   }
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
   handles.add(db)
   const req={result:db}
   queueMicrotask(()=>req.onsuccess())
   return req
 }}
 return {factory,fail:name=>cause=name,upgrade(){
   newer=true
   for(const db of handles)db.onversionchange?.()
 }}
}
