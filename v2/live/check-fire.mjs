// Compare identical scene coordinates on the two builds. Arguments are the
// distribution and (optionally) a separate v2 checkout, e.g. the v16 backup.
// Count primitive submissions on the moving surface only. This is not FPS.
import {readFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {make,Path2D,loadImage} from '../lab/a41/scene.mjs'
import {sheet} from './fire-plates.mjs'
const dir=resolve(process.argv[2]||'dist-pwa','combat14')
const source=file=>import(pathToFileURL(resolve(process.argv[3]||'.','live',file+'.mjs')))
const {artwork,bossFiles}=await source('boot')
const {display,W,H}=await source('display')
const {trial}=await source('practice')
const {context,cards,action}=await source('combat')
const {timeline}=await source('encounter')
cards()
const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
for(const [id,path] of Object.entries({...artwork.canvas,...bossFiles}))art[id]=await loadImage(resolve(dir,path))
art.down=[art.down0,art.down1,art.down2,art.down3]
for(const name of ['parts-20.png','parts-19.png','parts-18.png'])if(existsSync(resolve(dir,name))){art.tiles=await loadImage(resolve(dir,name));break}
if(existsSync(resolve(dir,'glow-18.webp')))art.glows=await loadImage(resolve(dir,'glow-18.webp'))
if(existsSync(resolve(dir,sheet)))art.fire=await loadImage(resolve(dir,sheet))
const g=make(1116,628).getContext('2d'),draw=display(make,Path2D,art)
let count=0
for(const key of ['drawImage','stroke','fill']){
 const original=g[key]
 g[key]=function(...args){count++;return original.apply(this,args)}
}
g.scale(1116/W,628/H)
const {run,slot}=trial(2,'ult'),ctx=context(run)
const fx=timeline(action(ctx,run.s,slot))
const ui={ctx,run,fx:null,key:null,ult:null,info:null,reduced:false}
draw(g,ui,0,0);g.getImageData(0,0,2,2)
run.s=fx.after;ui.fx=fx
const rows=[]
for(let pass=0;pass<2;pass++)for(let i=0;i<76;i++){
 const t=i*.05
 count=0
 const start=performance.now()
 draw(g,ui,2+t,t)
 g.getImageData(0,0,2,2)
 rows.push({calls:count,ms:performance.now()-start})
}
const median=key=>rows.map(r=>r[key]).sort((a,b)=>a-b)[Math.floor((rows.length-1)/2)]
assert.equal(fx.before.boss-run.s.boss,12)
assert.deepEqual(run.s.fire,[4,4])
assert(rows.every(r=>r.calls>0))
console.log({frames:rows.length,seconds:fx.tempo?.seconds??fx.until,parts:!!art.fire,
 medianCalls:median('calls'),peakCalls:Math.max(...rows.map(r=>r.calls)),medianMs:+median('ms').toFixed(2)})
