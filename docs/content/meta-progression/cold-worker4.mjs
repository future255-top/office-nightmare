import {compact} from './compact3.mjs'
// Profile-only backups. A snapshot with any live module needs host codecs.
export async function compressProfile(root){
 if(root.archive||root.slots.some(Boolean))throw Error('PROFILE_ONLY')
 const data=await compact(root)
 return {revision:root.revision,format:'ON-GZ/1',data}
}
if(typeof self!=='undefined'&&typeof window==='undefined'){
 self.onmessage=async({data:root})=>{
   try{
     const x=await compressProfile(root)
     self.postMessage(x,[x.data.buffer])
   }catch(e){self.postMessage({revision:root.revision,error:e.message})}
 }
}
