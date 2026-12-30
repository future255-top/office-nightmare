import {feetAt,artId} from './space.mjs'
import {economical} from './ambient.mjs'
import {roomLight} from '../lab/a43/room.mjs'
import {land} from '../lab/a42/descent.mjs'

// A single, pixel-aligned ground per visible arena. Never switch from a
// retouched poster to a different office when an opponent takes a turn.
// Live collapse is the only point when an individual pedestal must move.
export function floorPainter(plane,art,bases){
 const surface=plane?.getContext('2d')
 let last
 return (g,b,group,elapsed,time)=>{
  // Warm-up, offline painters and recovery paths use their own target.
  const background=surface&&g.canvas.width===plane.width&&g.canvas.height===plane.height
  const v=background?surface:g
  const hz=economical(g)?12:20
  const light=b?Math.floor(time*hz+.00001)/hz:0
  if(background){
   const key=[b,light,...group.order.flatMap(i=>[artId(group,i),...feetAt(group,i),+(elapsed[i]>land+.085)])].join('/')
   const moving=elapsed.some(t=>t>.065&&t<=land+.085)
   if(key===last&&!moving)return
   last=moving?null:key
   v.save();v.scale(plane.width/1672,plane.height/941)
   v.beginPath();v.rect(0,78,1672,509);v.clip()
  }
  v.drawImage(b?art.room:art.office,0,b?79:0)
  if(b)roomLight(v,light,true)
  bases(v,group,elapsed)
  if(background)v.restore()
 }
}
