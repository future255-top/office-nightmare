import {artwork} from './boot.mjs'
// Exercise a complete idle animation cycle through the same two opaque
// surfaces as the game. Compare motion and stationary UI separately.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {cards,dealt,context} from './combat.mjs'
import {display,W,H} from './display.mjs'
import {bufferedScreen} from './screen.mjs'
import {duration} from '../lab/a2/tracks.js'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const dir=resolve(process.argv[2]||'dist-pwa','combat14')
const get=file=>loadImage(resolve(dir,file))
const art={
 packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
for(const [k,path] of Object.entries(artwork.canvas))art[k]=await get(path)
cards()
const w=960,h=540
for(const [prize,team] of [['',0],['*u',0],['+l',1]]){
 const run=dealt(3)
 run.prize=prize;run.team=team
 const ctx=context(run)
 run.s=ctx.begin(3)
 assert.equal(run.s.b,Number(!!prize))
 const ui={run,ctx,key:null,info:null,seq:1,ult:null,fx:null,reduced:false}
 const original=JSON.stringify(run)
 const surface=bufferedScreen(createCanvas(w,h),()=>createCanvas(w,h))
 const render=display(createCanvas,Path2D,art)
 surface.draw.scale(w/W,h/H)
 let header,footer,last,peak=0,motion=0
 const steps=duration*30
 for(let i=0;i<=steps;i++){
  const t=i/30
  const whole=render(surface.draw,ui,t,t)
  assert.equal(whole,!i)
  surface.submit(whole)
  const {data}=surface.view.getImageData(0,0,w,h)
  const a=Buffer.from(data.buffer,0,4*w*42),b=Buffer.from(data.buffer,4*w*340)
  if(i===0){header=Buffer.from(a);footer=Buffer.from(b)}
  assert(header.equals(a)&&footer.equals(b),'HUD changed at '+t)
  let delta=0,n=0
  for(let y=53;y<331;y+=5)for(let x=0;x<w;x+=5){
   const j=4*(x+y*w)
   assert.equal(data[j+3],255)
   if(last)for(let k=j;k<j+3;k++)delta+=Math.abs(data[k]-last[k])
   n+=3
  }
  peak=Math.max(peak,delta/n)
  if(delta)motion++
  last=data
 }
 assert(peak<8,'Abrupt scene-wide change in idle animation')
 assert.equal(motion,steps)
 assert.equal(JSON.stringify(run),original)
 console.log({boss:run.s.b,frames:steps+1,peakMeanChannelDelta:peak.toFixed(3),stableHUD:true})
}
