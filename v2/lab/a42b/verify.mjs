import assert from 'node:assert/strict'
import {make,Path2D} from '../a41/scene.mjs'
import {prepared} from '../../live/display.mjs'
import {creature} from './creature.mjs'
import {land,rest,chestAt} from './motion.mjs'
import {count,jointLength} from './spine.mjs'
const near=(x,y,note)=>assert(Math.abs(x-y)<1e-6,note+' '+x+' != '+y)
const distance=([x,y,z=0],[u,v,w=0])=>Math.hypot(x-u,y-v,z-w)
const bottom=[384,392,382]
const g=make(736,362).getContext('2d')
const mask=new Uint8Array(736*362),queue=new Int32Array(736*362)
function connected(points,left,top,w,h,label){
 const p=g.getImageData(0,0,w,h).data
 const at=([x,y])=>Math.round(x-left)+w*Math.round(y-top)
 // Erode by three pixels before traversing the opaque component. Tiny
 // isolated glints or even a thin stroke cannot bridge an open neck.
 mask.fill(0,0,w*h)
 let low=-1
 for(let y=3;y<h-3;y++)for(let x=3;x<w-3;x++){
  const i=y*w+x,j=i*4+3
  if(p[j]<185)continue
  low=y+top
  if(p[j-12]>=185&&p[j+12]>=185&&p[j-w*12]>=185&&p[j+w*12]>=185&&
     p[j-8-w*8]>=185&&p[j+8+w*8]>=185&&p[j+8-w*8]>=185&&p[j-8+w*8]>=185)mask[i]=1
 }
 const start=at(points[0])
 assert(mask[start]===1,label+' missing socket')
 let n=1
 queue[0]=start;mask[start]=2
 for(let k=0;k<n;k++){
  const s=queue[k]
  for(const a of [s-1,s+1,s-w,s+w])if(mask[a]===1){
   queue[n++]=a;mask[a]=2
  }
 }
 for(const v of points)assert(mask[at(v)]===2,label+' detached at '+v.slice(0,2))
 return low
}
export function inspector(art){
 const draw=creature(prepared(art),art.victory,Path2D,false)
 const measurements={poses:0,necks:0,links:0,armBones:0}
 const hinge=[0,0,0]
 let prev
 assert(chestAt<Math.min(...land)&&Math.max(...land)-Math.min(...land)<.17)
 function check(c,t){
  const tag=t.toFixed(5)+' s'
  for(const [i,k] of c.heads.entries()){
   assert.equal(k.line.length,count+1)
   near(distance(k.root,k.line[0]),0,tag)
   if(!prev)hinge[i]=distance(k.nape,k.eye)
   near(distance(k.nape,k.eye),hinge[i],tag)
   for(let j=1;j<=count;j++){
    near(distance(k.line[j],k.line[j-1]),jointLength[i],tag+' link '+j)
    measurements.links++
   }
   if(prev&&t>1.3)assert(k.eye[1]>=prev.heads[i].eye[1]-1e-6,tag+' head rebounds')
   if(t>=land[i])near(distance(k.eye,rest[i]),0,tag+' shifted eye')
   const left=[554,754,877][i]
   g.reset();g.translate(-left,-50)
   draw.branch(g,k)
   const toe=connected([...k.line,k.eye],left,50,335,362,tag+' neck '+i)
   assert(toe<=bottom[i],tag+' penetrated floor '+i+' '+toe)
   if(t>=land[i])assert.equal(toe,bottom[i])
   measurements.necks++
  }
  for(const {shoulder,elbow,paw} of c.arms){
   near(distance(shoulder,elbow),112,tag+' upper')
   near(distance(paw,elbow),126,tag+' forearm')
   measurements.armBones+=2
  }
  g.reset();g.translate(-480,-50)
  draw.anatomy(g,c,t)
  connected([c.crest,...c.heads.flatMap(k=>[k.root,k.nape,k.eye]),...c.arms.map(a=>a.paw)],480,50,736,362,tag+' body')
  measurements.poses++
  prev=c
 }
 return {check,measurements}
}
