// Shared opaque-mask and hinge checks for Keeper previews, without VFX.
import assert from 'node:assert/strict'
import {make} from '../a41/scene.mjs'
import {bodies} from '../a42/scene.mjs'
import {frame,age} from '../a42/motion.mjs'
import {registered} from './scene.mjs'
import {pose,clockwork} from './keeper.mjs'
import {place} from '../../../docs/simulations/a39-actions.mjs'

export const dist=([x,y],[u,v])=>Math.hypot(x-u,y-v)
export const near=(x,y)=>assert(Math.abs(x-y)<1e-6,[x,y].join(' vs '))
export function continuity(art,take,gesture,stats,probe){
 const {a,plan,clock}=take
 const boss=clockwork(art.keeper,true),{layers,media}=registered(art),heroes=bodies(layers,media)
 const w=404,h=364,n=w*h
 const mask=make(w,h).getContext('2d')
 const live=new Uint8Array(n),queue=new Int32Array(n)
 // The boss must be connected without the watch glow, cast or background.
 // Verify each hero separately, including an already fallen hero.
 function inspect(label,x0,y0,joints=[]){
  const pixels=mask.getImageData(0,0,w,h).data
  let total=0,biggest=0
  for(let j=0;j<n;j++){
   live[j]=+(pixels[4*j+3]>113)
   total+=live[j]
  }
  const at=([x,y])=>Math.round(x-x0)+w*Math.round(y-y0)
  for(const j of joints)assert(live[at(j)],label+' missing '+j)
  for(let start=0;start<n;start++)if(live[start]===1){
   let count=1
   queue[0]=start;live[start]=2
   for(let i=0;i<count;i++){
    const k=queue[i]
    if(k<w||k>=n-w||k%w===0||k%w===w-1)assert.fail(label+' clipped')
    for(const a of [k-1,k+1,k-w,k+w])if(live[a]===1){
     queue[count++]=a;live[a]=2
    }
   }
   if(count>biggest){
    biggest=count
    if(count>12000)for(const j of joints)assert.equal(live[at(j)],2,label+' detached '+j)
   }
   for(let j=0;j<count;j++)live[queue[j]]=0
  }
  const lost=total-biggest
  assert(biggest>9400,label+' small '+biggest)
  stats.loose=Math.max(stats.loose,lost)
  assert(lost<25,label+' loose '+lost)
 }
 const neutral=pose(clock)
 let prior
 for(let f=0;f<take.frames*2;f++){
  const t=take.start+f/120,time=clock+t
  const label=take.id+' '+f
  const m=gesture(a,plan,t),k=pose(time,m)
  for(const [a,b] of [['loop','watch'],['fist','loop'],['elbow','grip'],['core','elbow'],['shoulder','elbow']])
   near(dist(k[a],k[b]),dist(neutral[a],neutral[b]))
  assert.deepEqual(k.feet,neutral.feet)
  if(prior)for(const q of ['head','grip','watch'])assert(dist(k[q],prior[q])<7,label+' jump '+q)
  prior=k
  probe?.(t,k,label)
  mask.reset();mask.translate(-646,-72);boss.body(mask,time,m)
  inspect(label,646,72,[k.core,k.head,k.elbow,k.grip,k.fist,k.loop,k.watch,...k.feet])
  stats.frames++
  if(f%2===0){
   const p=frame(a,plan,t,time)
   for(const slot of a.order){
    const from=place(a,slot)-w/2
    mask.reset();mask.translate(-from,-250)
    heroes.draw(mask,p,a,slot,age(a,slot,t))
    inspect(label+' hero '+a.slots[slot],from,250)
    stats.heroes++
   }
  }
 }
}
