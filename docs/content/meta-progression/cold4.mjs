// Use a dedicated worker and a separate vault. Never await this from a turn.
export function coldCopy(worker,root){
 const expected=root.revision
 return new Promise((resolve,reject)=>{
   function finish(){
     worker.removeEventListener('message',message)
     worker.removeEventListener('error',error)
   }
   function message({data}){
     if(data.revision!==expected)return
     finish()
     if(data.error)reject(Error(data.error))
     else resolve(data)
   }
   function error(e){finish();reject(e.error??Error('worker'))}
   worker.addEventListener('message',message)
   worker.addEventListener('error',error)
   try{worker.postMessage(root)}catch(e){finish();reject(e)}
 })
}
