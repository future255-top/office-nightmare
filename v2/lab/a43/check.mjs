import assert from 'node:assert/strict'
import {assets,entry,stage} from './scene.mjs'
import {clockwork,pose} from './keeper.mjs'
import {hands} from './clock.mjs'
import {make} from '../a41/scene.mjs'
import {W,H} from '../../live/display.mjs'
import {goal} from '../../live/combat.mjs'
import {handTap} from '../../live/input.mjs'

const art=await assets(process.argv[2])
assert.deepEqual([art.keeper.width,art.keeper.height,art.room.width,art.room.height],[1254,1254,1672,621])
const stats={frames:0,signs:0,teams:0,boards:0,taps:0}
const actor=clockwork(art.keeper)
const w=368,h=360,x0=661,y0=75
const mask=make(w,h).getContext('2d')
const q=new Int32Array(w*h),used=new Uint8Array(w*h)
const index=([x,y])=>Math.round(x-x0)+w*Math.round(y-y0)
const length=([x,y],[a,b])=>Math.hypot(x-a,y-b)
const start=pose(0)
let prev
// Flood only the textured body, never the room, magic or reflection.
for(let n=0;n<480;n++){
 const t=n/60,k=pose(t)
 mask.reset();mask.translate(-x0,-y0)
 actor.body(mask,t)
 const d=mask.getImageData(0,0,w,h).data
 for(let j=0;j<w*h;j++)used[j]=Number(d[j*4+3]>140)
 const root=index(k.core)
 assert(used[root])
 q[0]=root;used[root]=2
 let size=1
 for(let j=0;j<size;j++){
  const i=q[j]
  assert(i>3*w&&i<(h-3)*w&&i%w>1&&i%w<w-1,'out of bounds '+n)
  for(const a of [i-1,i+1,i-w,i+w])if(used[a]===1){q[size++]=a;used[a]=2}
 }
 for(const v of [k.head,k.elbow,k.grip,k.fist,k.loop,k.watch,...k.feet])
  assert.equal(used[index(v)],2,'detached '+n+' '+v)
 assert.deepEqual(k.feet,start.feet)
 for(const [a,b] of [['loop','watch'],['fist','loop'],['elbow','grip'],['core','elbow']])
  assert(Math.abs(length(k[a],k[b])-length(start[a],start[b]))<1e-5)
 if(prev)for(const id of ['core','watch','grip','head'])assert(length(k[id],prev[id])<.9,'motion '+n+' '+id)
 const [hour,minute,seconds]=hands(t)
 assert(Math.abs(12*hour-10*2*Math.PI-minute)<1e-7)
 assert(Math.abs(60*minute-10*2*Math.PI-seconds)<1e-7)
 prev=k;stats.frames++
}
const battle=make(W,H).getContext('2d'),clear=make(W,H).getContext('2d')
function pixels(g,x=0,y=0,w=W,h=H){return Buffer.from(g.getImageData(x,y,w,h).data)}
for(let team=0;team<4;team++){
 const take=entry(team),{run,ctx}=take
 const saved=structuredClone(run),{s}=run
 assert.deepEqual([s.turn,s.b,s.boss,s.e,s.hand.length],[1,1,136,4,5])
 assert.equal(ctx.a.intent(s).force,15)
 assert.deepEqual(take.group.order.map(i=>ctx.a.slots[i]),[[0,1,2],[1,2,3],[0,2,3],[0,1,3]][team])
 const key=s.hand.find(k=>goal(ctx.a,k)==='boss')
 assert(key)
 const paint=stage(art,take)
 for(let j=0;j<16;j++){
  const t=(j+.23)*.5
  battle.reset();clear.reset()
  const k=paint(battle,t)
  paint(clear,t,false,true)
  for(const [p,r] of [[k.head,17],[k.core,23],[k.watch,27],[k.grip,16]]){
   const area=[Math.floor(p[0])-r,Math.floor(p[1])-r,r*2,r*2]
   assert(pixels(battle,...area).equals(pixels(clear,...area)),'hidden part '+p+' team '+team)
   stats.signs++
   let fired=0
   const ui={...take,key:null,ult:null,fx:null}
   const submit=(id,target)=>{assert.equal(id,key);assert.equal(target,0);fired++}
   handTap(ui,key,0,0,submit)
   handTap(ui,undefined,...p,submit)
   assert.equal(fired,1);stats.taps++
  }
  stats.boards++
 }
 battle.reset();paint(battle,0,true)
 const reduced=pixels(battle)
 battle.reset();paint(battle,7.89,true)
 assert(reduced.equals(pixels(battle)))
 assert.deepEqual(run,saved)
 stats.teams++
}
console.log(stats)
