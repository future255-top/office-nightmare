// Run with dist folder, optional previous v2 folder and --compare for the older renderer.
// The HUD has a separate canvas on phones. Count both surfaces independently.
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {make,Path2D,loadImage} from '../lab/a41/scene.mjs'
import {sheet} from './fire-plates.mjs'
const source=k=>import(pathToFileURL(resolve(process.argv[3]||'.','live',k+'.mjs')))
const {artwork,bossFiles}=await source('boot'),{display,W,H}=await source('display')
const {context,cards,action}=await source('combat'),{timeline}=await source('encounter')
const {testHydra,testKeeper}=await source('replay'),{trial}=await source('practice')
const dir=resolve(process.argv[2]||'dist-pwa','combat14')
cards()
const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
for(const [id,path] of Object.entries({...artwork.canvas,...bossFiles,fire:sheet}))art[id]=await loadImage(resolve(dir,path))
const old=process.argv.includes('--compare')
if(!old){
 art.glows=await loadImage(resolve(dir,'glow-18.webp'))
 art.tiles=await loadImage(resolve(dir,'parts-19.png'))
 for(const name of ['arena','elixir','keeper'])delete art[name]
}
art.down=[art.down0,art.down1,art.down2,art.down3]
const w=1116,h=628,front=make(w,h),screen=front.getContext('2d')
const g=old?make(w,h).getContext('2d'):screen
const layers={terrain:old?null:make(w,h),hud:make(1856,1044),damage(){},loan(){}}
let main,aux,hud,copy
function meter(g,add){
 for(const k of ['fill','stroke','fillRect','fillText','drawImage','createRadialGradient','createLinearGradient']){
  const fn=g[k]
  g[k]=function(...args){add();return fn.apply(this,args)}
 }
}
function create(x,y){
 const c=make(x,y);meter(c.getContext('2d'),()=>aux++);return c
}
if(layers.terrain)meter(layers.terrain.getContext('2d'),()=>aux++)
meter(g,()=>main++);meter(layers.hud.getContext('2d'),()=>hud++)
if(old)meter(screen,()=>copy++)
g.scale(w/W,h/H)
const draw=display(create,Path2D,art,layers)
const cases=[]
for(const [id,run,key] of [['Hydra',testHydra(),'end'],['Keeper',testKeeper(),'end'],['Ember',trial(2,'ult').run,trial(2,'ult').slot]]){
 const ctx=context(run),fx=timeline(action(ctx,run.s,key))
 const ui={ctx,run:{...run},fx:null,key:null,ult:null,info:null,reduced:false}
 const frame=(playing,time,t)=>{
  ui.fx=playing?fx:null
  ui.run.s=playing?fx.after:run.s
  main=aux=hud=copy=0
  const start=performance.now()
  draw(g,ui,time,t)
  const submitted=performance.now()
  if(old)screen.drawImage(g.canvas,0,52,w,340,0,52,w,340)
  const sent=performance.now()
  layers.terrain?.getContext('2d').getImageData(0,0,1,1)
  screen.getImageData(0,0,1,1)
  return [main,aux,hud,copy,submitted-start,sent-submitted,performance.now()-start]
 }
 if(key==='end'){
  // Constant phase, before the attack vignette. Sample the floor only.
  const floor=()=>{
   const get=g=>g.getImageData(0,Math.ceil(h*480/H),w,Math.floor(h*102/H)).data
   const pixels=get(screen)
   if(!layers.terrain)return pixels
   const base=get(layers.terrain.getContext('2d'))
   for(let i=0;i<base.length;i+=4){
    const alpha=pixels[i+3]/255
    for(let j=0;j<3;j++)base[i+j]+=alpha*(pixels[i+j]-base[i+j])
   }
   return base
  }
  frame(false,1.3,0);const a=floor()
  frame(true,1.3,0);const b=floor()
  function compare(a,b){
   let pixels=0,all=0,error=0
   for(let i=0;i<a.length;i+=4){
    const x=i/4%w*W/w
    if(x>335&&x<561||x>681&&x<963||x>1122&&x<1370)continue
    const diff=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))
    if(diff>6)pixels++
    all++;error+=diff
   }
   return {pixels,all,mean:error/all}
  }
  const {pixels,all,mean}=compare(a,b)
  console.log(id,'floor',pixels,'of',all,'mean max RGB drift',+mean.toFixed(3))
  if(!old)assert(pixels/all<.001,'floor changed on reply')
  if(process.argv.includes('--continuity')){
   // Cover the complete idle loop, the wrap, and switches in light detail.
   let prior,peak=0,drift=0
   for(let i=0;i<=366;i++){
    ui.eco=i>=90&&i<210
    frame(false,i/30,0)
    const current=floor()
    if(prior){
     const d=compare(prior,current)
     peak=Math.max(peak,d.pixels);drift=Math.max(drift,d.mean)
    }
    prior=current
   }
   ui.eco=false
   console.log(id,'idle comparisons',366,'peak',peak,'of',all,'mean max drift',+drift.toFixed(4))
   if(!old)assert(peak/all<.01&&drift<1,'floor flashed at idle')
  }
 }
 if(process.argv.includes('--floor'))continue
 for(const playing of key==='end'?[false,true]:[true]){
  const rows=[]
  for(let i=-1;i<40;i++){
   const age=Math.max(0,i)*(playing?fx.tempo.seconds/40:1/30)
   const result=frame(playing,1.9+age,playing?fx.tempo.sample(age):0)
   if(i>=0)rows.push(result)
  }
  const stat=(j,p)=>+rows.map(r=>r[j]).sort((a,b)=>a-b)[Math.ceil(rows.length*p)-1].toFixed(2)
  cases.push({id:id+(playing?' action':' idle'),main:stat(0,.5),aux:Math.round(rows.reduce((a,r)=>a+r[1],0)/rows.length),hud:stat(2,.5),copies:stat(3,.5),submit:stat(4,.5),copy:stat(5,.5),raster:stat(6,.5),p95:stat(6,.95)})
 }
}
if(cases.length)console.table(cases)
