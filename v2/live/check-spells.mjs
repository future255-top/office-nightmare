// Run after live/build.mjs with the same version of @napi-rs/canvas.
// Rebuild outside the release, then check every tile the no-canvas player uses.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {copyFileSync,mkdtempSync,mkdirSync,readFileSync,rmSync} from 'node:fs'
import {bakeSpells,samples} from './bake-spells.mjs'
import {action,rules} from './combat.mjs'
import {tracks} from './presentation.mjs'
const {createCanvas,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const dest=resolve(process.argv[2]||'dist-pwa')
const path=f=>join(dest,'combat14',f)
const temp=mkdtempSync(join(tmpdir(),'office-spell-check-'))
let tiles=0,pages=0,casts=0
try{
 mkdirSync(join(temp,'spells-15'))
 for(const f of ['rig-142.png','arena.webp','elixir.webp'])copyFileSync(path(f),join(temp,f))
 const book=await bakeSpells(temp,JSON.parse(readFileSync(path('rig-142.json'))))
 const worker=readFileSync(join(dest,'sw.js'),'utf8')
 const ctx=createCanvas(2048,2048).getContext('2d')
 for(const [key,clip] of Object.entries(book.clips)){
  assert(clip.files.length>0&&clip.frames.some(Boolean),key)
  for(const [page,file] of clip.files.entries()){
   assert(worker.includes(JSON.stringify('combat14/'+file)),file+' missing from cache')
   assert(readFileSync(path(file)).equals(readFileSync(join(temp,file))),file+' does not match the current spell')
   const img=await loadImage(path(file))
   ctx.clearRect(0,0,2048,2048)
   ctx.drawImage(img,0,0)
   assert(img.width<=2048&&img.height<=2048,file)
   pages++
   for(const frame of clip.frames){
    if(!frame||frame[0]!==page)continue
    const [,x,y,w,h,u,v]=frame
    assert(x>=0&&y>=0&&x+w<=836&&y+h<=471,key)
    assert(u>=2&&v>=2&&u+w+2<=img.width&&v+h+2<=img.height,file)
    const {data}=ctx.getImageData(u,v,w,h)
    assert(data.some((n,i)=>i%4===3&&n>0),key+' has an empty tile')
    tiles++
   }
  }
  assert(clip.frames.every(f=>!f||clip.files[f[0]]),key)
 }
 const seen=new Set()
 function verify(fx){
  if(!fx)return
  const layers=tracks(fx)
  for(const {key,start} of layers){
   const clip=book.clips[key]
   assert(clip,key+' missing')
   assert(start<fx.duration&&start+clip.frames.length/book.fps>0,key)
   seen.add(key)
  }
  // No gaps where the moving caster would flash back into the idle pose.
  assert(book.clips[layers[0].key].frames.every(Boolean),fx.id)
  casts++
 }
 for(const [,fx] of samples())verify(fx)
 for(const prize of ['','+a','+r','+u','*a','*r','*u','*v','*g','+d','*p','*w','*h']){
  const battle=rules(prize)
  for(const t of [0,1])for(let seed=1;seed<=12;seed++){
   const s=battle.begin(seed)
   Object.assign(s,{t,charge:6,marks:seed%8,watchTurn:s.turn,atLoan:s.loan,direct:seed%6,fire:[4],burn:1})
   for(const key of [...s.hand,'!0','!1','!2']){
    for(const aim of [0,1,2])for(const e of [key[0]==='!'?2:battle.a.cost(key),4]){
     verify(action(battle,{...s,e},key,aim))
    }
   }
  }
 }
 for(const key of Object.keys(book.clips))assert(seen.has(key),'Unexercised spell '+key)
 console.log({clips:seen.size,pages,tiles,casts})
}finally{rmSync(temp,{recursive:true,force:true})}
