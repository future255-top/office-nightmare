// Exercise the actual high-density HUD and the low-resolution stage together.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {cards,context,dealt,action} from './combat.mjs'
import {trial} from './practice.mjs'
import {timeline} from './encounter.mjs'
import {artwork,bossFiles} from './boot.mjs'
import {testHydra,testKeeper} from './replay.mjs'
import {display,W,H} from './display.mjs'
import {battleLayers,projectStage,stageBand} from './layers.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')
const dir=resolve(process.argv[2]||'dist-pwa','combat14')
const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
for(const [k,path] of Object.entries(artwork.canvas))art[k]=await loadImage(resolve(dir,path))
cards()
const nodes=[]
const el=()=>({setAttribute(){},append(n){nodes.push(n)},classList:{toggle(){}}})
globalThis.document={createElement:el}
const make=(w,h)=>Object.assign(createCanvas(w,h),{style:{},addEventListener(){}})
const layers=battleLayers(el(),{getBoundingClientRect:()=>({width:768,height:432})},make,assert.fail,2.5)
const d=display(make,Path2D,art,layers)
const g=make(984,554).getContext('2d')
g.scale(984/W,554/H)
const hud=layers.hud.getContext('2d')
const stripe=(y,h)=>Buffer.from(hud.getImageData(0,y,1920,h).data)
const visible=cls=>{
 const c=nodes.find(n=>n.className===cls)
 return c&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((n,i)=>i%4===3&&n>0)
}
let warm=0
for(const prize of ['','+r','*u'])for(let seed=1;seed<=6;seed++){
 const r=dealt(seed)
 if(prize){r.prize=prize;r.s=context(r).begin(seed)}
 const old=JSON.stringify(r)
 assert(d.warm(r)>0)
 assert.equal(JSON.stringify(r),old)
 warm++
}
const run=dealt(),ctx=context(run),initial=run.s
const ui={run,ctx,key:null,info:null,seq:1,ult:null,fx:null,reduced:false}
function frame(t){g.save();d(g,ui,1.6+t,t);g.restore()}
frame(0)
const before=stripe(812,256)
frame(.5)
assert(before.equals(stripe(812,256)))
ui.fx=action(ctx,initial,'a');run.s=ui.fx.after
frame(0)
const hand=stripe(812,256),boss=stripe(0,88)
assert(!before.equals(hand))
frame(.614)
assert(hand.equals(stripe(812,256)))
assert(!boss.equals(stripe(0,88)))
assert(visible('damage145'))
assert(visible('hpBoss19'))
const settled=stripe(0,88)
frame(.74)
assert(settled.equals(stripe(0,88)))
assert(visible('hpBoss19'))
frame(1.14)
assert(!visible('hpBoss19'))
ui.fx=action(ctx,initial,'r');run.s=ui.fx.after
frame(1.37)
assert(!visible('damage145'))
assert(visible('loan145'))
frame(2.2);ui.fx=null;frame(0)
assert(!visible('loan145'))
ui.fx=action(ctx,initial,'a');run.s=ui.fx.after
ui.info=['Chýba energia','Potrebuješ 2 energie.']
frame(1)
assert(stripe(135,28).every(n=>n===0))
ui.fx=null;frame(0)
assert(stripe(135,28).some(n=>n!==0))
ui.info=null;frame(0)
assert(stripe(150,300).every(n=>n===0))
assert.deepEqual([layers.hud.width,layers.hud.height],[1920,1080])
const attack=timeline(action(ctx,initial,'end'))
ui.fx=attack;run.s=attack.after
frame(attack.impact+.03)
assert(visible('hpParty19'))
frame(attack.until)
assert(!visible('hpParty19'))
const fire=trial(2,'ult')
ui.run=fire.run;ui.ctx=context(ui.run)
ui.fx=timeline(action(ui.ctx,ui.run.s,fire.slot));ui.run.s=ui.fx.after
frame(0)
const paid=stripe(812,256),initialHp=stripe(0,88)
let redraws=0
const clear=hud.clearRect.bind(hud)
hud.clearRect=(x,y,w,h)=>{if(y+h>703)redraws++;clear(x,y,w,h)}
frame(ui.fx.at)
assert(!stripe(0,88).equals(initialHp))
frame(2.69)
const one=stripe(94,57)
assert(one.some(n=>n>0))
frame(2.86)
assert(!stripe(94,57).equals(one))
assert(stripe(812,256).equals(paid))
assert.equal(redraws,0)
// A lifted card reaches the last 15 pixels of the meeting room. A local
// hand repaint must never put the Hydra floor there, even for one frame.
hud.clearRect=clear
for(const [k,path] of Object.entries(bossFiles))art[k]=await loadImage(resolve(dir,path))
art.down=[art.down0,art.down1,art.down2,art.down3]
let switches=0
for(const battle of [testHydra(),testKeeper()]){
 const panel=make(W,H),v=panel.getContext('2d')
 const paint=display(make,Path2D,art,{hud:panel,terrain:make(984,554),damage(){},loan(){}})
 const input={run:battle,ctx:context(battle),key:null,info:null,ult:null,fx:null,reduced:false}
 const next=()=>{g.save();paint(g,input,1.6,0);g.restore()}
 next()
 for(const key of [...battle.s.hand,null]){
  input.key=key;next()
  const partial=Buffer.from(v.getImageData(0,0,W,H).data)
  input.ctx=context(battle);next()
  assert(partial.equals(Buffer.from(v.getImageData(0,0,W,H).data)),`stale HUD after changing card to ${key} on board ${battle.s.b}`)
  switches++
 }
}
// Validate both planes at the actual presentation density. The vertical
// origin shifts by an integer. Filtering may round a few edge samples.
const band=stageBand(675),width=1200
function sampleStage(crop){
 const plane=make(width,crop?.rows??band.height),ctx=plane.getContext('2d')
 const terrain=make(width,plane.height),ground=terrain.getContext('2d')
 const draw=display(make,Path2D,art,{hud:make(W,H),terrain,band:crop,damage(){},loan(){}})
 projectStage(ctx,crop)
 return input=>{
  ctx.save();draw(ctx,input,1.6,.64);ctx.restore()
  return [ctx,ground].map(g=>g.getImageData(0,crop?0:band.top,width,band.rows).data)
 }
}
const original=sampleStage(),cropped=sampleStage(band)
let comparisons=0,delta=0
for(const run of [testHydra(),testKeeper()]){
 const ctx=context(run)
 for(const op of [null,'end']){
  const fx=op?timeline(action(ctx,run.s,op)):null
  const input={run:fx?{...run,s:fx.after}:run,ctx,key:null,info:null,ult:null,fx,reduced:false}
  const a=original(input),b=cropped(input)
  for(const [i,pixels] of a.entries()){
   let count=0
   for(let j=0;j<pixels.length;j++)if(Math.abs(pixels[j]-b[i][j])>6)count++
   delta=Math.max(delta,count/pixels.length)
   assert(count<pixels.length*.001,`shifted stage ${run.s.b} ${op} plane ${i} count ${count}`)
   comparisons++
  }
 }
}
console.log({warm,handStableAtImpact:true,damageCleared:true,loanCleared:true,fireTrayRedraws:redraws,switches,comparisons,delta})
