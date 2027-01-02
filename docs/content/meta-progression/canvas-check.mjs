// Optional offline renderer. Run with @napi-rs/canvas installed.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {render,png} from './share.mjs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const r={mode:'free',boss:'keeper',difficulty:'Pracovný deň',team:['chronos','aegis','ember'],
 turns:9,losses:1,outcome:'win',title:'Nočná zmena',achievements:['ACH-01','ACH-02','ACH-25']}
for(const h of [1350,1920]){
 const c=render(createCanvas(1,1),r,h)
 if(!c.toBlob)c.toBlob=fn=>fn(new Blob([c.toBuffer('image/png')],{type:'image/png'}))
 const bytes=Buffer.from(await (await png(c)).arrayBuffer())
 assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 const img=await loadImage(bytes)
 assert.deepEqual([img.width,img.height],[1080,h])
 assert.ok(bytes.length>10000)
 if(process.argv.includes('--preview')){
   const thumb=createCanvas(432,h*.4)
   thumb.getContext('2d').drawImage(img,0,0,432,h*.4)
   console.log(thumb.toDataURL('image/png'))
 }else console.log('OK',h,bytes.length)
}
