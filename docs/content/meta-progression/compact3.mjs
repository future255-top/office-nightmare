import {check} from './catalog.mjs'
import {empty} from './campaign.mjs'
import {pack,unpack,limitBytes,parse} from './transfer.mjs'
// Lossless cold storage. Never prune receipt IDs or the global event sequence.
async function transform(input,stream){
 const reader=new Blob([input]).stream().pipeThrough(stream).getReader()
 const chunks=[]
 let size=0
 for(;;){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.byteLength
   if(size>limitBytes){await reader.cancel();throw Error('SIZE')}
   chunks.push(value)
 }
 return new Uint8Array(await new Blob(chunks).arrayBuffer())
}
export async function expand(bytes,codecs={}){
 check(bytes instanceof Uint8Array&&bytes.length<=limitBytes,'SIZE')
 const raw=new TextDecoder('utf-8',{fatal:true}).decode(await transform(bytes,new DecompressionStream('gzip')))
 const {data}=parse(raw)
 check(data.scope==='full')
 const root=unpack(empty(),raw,codecs)
 root.revision=data.revision
 check(pack(root)===raw,'NON_CANONICAL')
 return root
}
export async function compact(root,codecs={}){
 const bytes=await transform(new TextEncoder().encode(pack(root)),new CompressionStream('gzip'))
 const restored=await expand(bytes,codecs)
 check(JSON.stringify(restored.profile)===JSON.stringify(root.profile),'PROFILE_MISMATCH')
 return bytes
}
export async function compactInto(storage,expected,root,codecs={}){
 const data=await compact(root,codecs)
 await storage.cas(expected,{revision:expected+1,format:'ON-GZ/1',data})
}
