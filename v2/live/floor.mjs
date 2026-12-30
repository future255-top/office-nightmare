import {feetAt,artId} from './space.mjs'
import {economical} from './ambient.mjs'
import {projectStage} from './layers.mjs'
import {roomLight} from '../lab/a43/room.mjs'
import {land} from '../lab/a42/descent.mjs'

// A single, pixel-aligned ground per visible arena. Never switch from a
// retouched poster to a different office when an opponent takes a turn.
// Live collapse is the only point when an individual pedestal must move.
export function floorPainter(plane,art,bases,band){
 const surface=plane?.getContext('2d')
 let last,lastLight
 return (g,b,group,elapsed,time)=>{
  // Warm-up, offline painters and recovery paths use their own target.
  const background=surface&&g.canvas.width===plane.width&&g.canvas.height===plane.height
  const v=background?surface:g
  const hz=economical(g)?12:20
  const light=b?Math.floor(time*hz+.00001)/hz:0
  let relight=false
  if(background){
   const key=[b,...group.order.flatMap(i=>[artId(group,i),...feetAt(group,i),+(elapsed[i]>land+.085)])].join('/')
   const moving=elapsed.some(t=>t>.065&&t<=land+.085)
   if(key===last&&!moving){
    if(light===lastLight)return
    // Keeper's rain, lamps, floor ring and motes end above the pedestals.
    // Free placement and collapsing heroes always get the full composition.
    relight=b&&group.order.every(i=>feetAt(group,i)[1]>528)
   }
   lastLight=light
   last=moving?null:key
   v.save();projectStage(v,band)
   v.beginPath();v.rect(0,78,1672,relight?405:509);v.clip()
  }
  v.drawImage(b?art.room:art.office,0,b?79:0)
  if(b)roomLight(v,light,true)
  if(!relight)bases(v,group,elapsed)
  if(background)v.restore()
 }
}
