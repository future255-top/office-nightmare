import {home,artId} from './space.mjs'
import {economical} from './ambient.mjs'
import {projectStage} from './layers.mjs'
import {roomLight} from '../lab/a43/room.mjs'
import {land} from '../lab/a42/descent.mjs'

// A single, pixel-aligned ground per visible arena. Never switch from a
// retouched poster to a different office when an opponent takes a turn.
// Live collapse is the only point when an individual pedestal must move.
export function floorPainter(plane,art,bases,band){
 const surface=plane?.getContext('2d')
 // Numeric footprint reused between frames, including a changed order,
 // skin, translated anchor or newly fallen ally. No string keys per tick.
 const feet=new Float64Array(12)
 let last=-1,lastLight
 return (g,b,group,elapsed,time)=>{
  // Warm-up, offline painters and recovery paths use their own target.
  const background=surface&&g.canvas.width===plane.width&&g.canvas.height===plane.height
  const v=background?surface:g
  const hz=economical(g)?12:20
  const light=b?Math.floor(time*hz+.00001)/hz:0
  let relight=false
  if(background){
   let same=b===last,moving=false,clear=true
   for(let j=0;j<group.order.length;j++){
    const i=group.order[j],anchor=group.field?.party?.[i],k=4*j
    const id=artId(group,i),x=anchor?.[0]??home[group.defaultPos?.[i]??group.pos[i]],y=anchor?.[1]??572
    const down=+(elapsed[i]>land+.085)
    if(elapsed[i]>.065&&!down)moving=true
    if(y<=528)clear=false
    if(feet[k]===id&&feet[k+1]===x&&feet[k+2]===y&&feet[k+3]===down)continue
    same=false
    feet[k]=id;feet[k+1]=x;feet[k+2]=y;feet[k+3]=down
   }
   if(same&&!moving){
    if(light===lastLight)return
    // Keeper's rain, lamps, floor ring and motes end above the pedestals.
    // Free placement and collapsing heroes always get the full composition.
    relight=b&&clear
   }
   lastLight=light
   last=moving?-1:b
   v.save();projectStage(v,band)
   v.beginPath();v.rect(0,78,1672,relight?405:509);v.clip()
  }
  v.drawImage(b?art.room:art.office,0,b?79:0)
  if(b)roomLight(v,light,true)
  if(!relight)bases(v,group,elapsed)
  if(background)v.restore()
 }
}
