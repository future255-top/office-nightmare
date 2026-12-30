// Exercise the actual high-density HUD and the low-resolution stage together.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {cards,context,dealt,action} from './combat.mjs'
import {trial} from './practice.mjs'
import {timeline} from './encounter.mjs'
import {artwork} from './boot.mjs'
import {display,W,H} from './display.mjs'
import {battleLayers} from './layers.mjs'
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
console.log({warm,handStableAtImpact:true,damageCleared:true,loanCleared:true,fireTrayRedraws:redraws})
