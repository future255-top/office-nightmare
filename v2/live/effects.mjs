import {motif} from './motifs.mjs'
import {artId,profile,joints,plus} from './space.mjs'
import {zodiac,toll} from './meridian.mjs'
import {targets} from './presentation.mjs'
import {spell as absoluteSpell} from '../../docs/simulations/a31-spell.mjs'
import {sample} from '../lab/a2/tracks.js'
import {spin,smooth as S} from '../lab/a01/pose.js'
import {lights,reflections} from '../lab/a2/currents.js'
import * as absolute from '../../docs/simulations/a31r-force.mjs'
import * as loan from '../../docs/simulations/a32-action.mjs'
import * as watch from '../../docs/simulations/a32-spell.mjs'
import {dial,windowAt as W} from '../../docs/simulations/a32-watch.mjs'
import {pose as sum} from '../../docs/simulations/a33-action.mjs'
import * as fire from '../../docs/simulations/a33-impact.mjs'
import {bind,echoBeam} from '../../docs/simulations/a33-sum.mjs'
import {numerals} from '../../docs/simulations/a33-scene.mjs'
import {pose as echo} from '../../docs/simulations/a34-action.mjs'
import * as glass from '../../docs/simulations/a34-spell.mjs'
import {pose as seal} from '../../docs/simulations/a35-action.mjs'
import * as ultimate from '../../docs/simulations/a35-spell.mjs'

export const launch=(a,t,time)=>{
 switch(a&&motif(a).name){
  case 'pillars':return absolute.force(time,t,a.rank,a.passive,false)
  case 'loan':return loan.pose(time,t,a.rank)
  case 'sum':return sum(a,t,time)
  case 'echo':return echo(a,t,time)
  case 'seal':return seal(a,t,time)
 }
 const p=sample(time)
 if(a&&a.owner!==-1){
  const rig=artId(a,a.owner),ice=rig===0,m=ice?p.aegis:p.ember
  if(!ice&&rig!==2)return p
  const lift=(ice?-1:1)*.34*W(t,0,a.at*.53,a.at*.72,a.at+.3)
  if(ice){m.rl+=lift;m.palmR=spin(m.palmR,m.elbowR,lift)}
  else{m.ll+=lift;m.palmL=spin(m.palmL,m.elbowL,lift)}
 }
 return p
}
const pos=[[431,408],[817,403],[1222,402]]
function arc(g,x,y,r,fill,n=8){
 g.beginPath()
 for(let i=0;i<n;i++){
  const t=i*Math.PI*2/n
  g.lineTo(x+r*Math.cos(t),y+r*Math.sin(t))
 }
 g.closePath();g.fillStyle=fill;g.fill()
}
export function projectile(g,start,end,t,at,color,large=false){
 const v=S(t,at*.46,at),k=W(t,0,at*.26,at,at+.32),u=S(t,at,at+.37)
 if(!k)return
 const x=start[0]+(end[0]-start[0])*v,y=start[1]+(end[1]-start[1])*v
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha=k
 const r=large?39:23
 if(v>0&&v<1){
  const a=Math.atan2(y-start[1],x-start[0])
  g.save();g.translate(x,y);g.rotate(a)
  const l=Math.min(167,Math.hypot(x-start[0],y-start[1]))
  for(const s of [-1,0,1]){
   g.fillStyle=s?color+'77':'#fff7b4'
   g.beginPath();g.moveTo(-l,s*r*.56);g.lineTo(0,-r*.45);g.lineTo(r,0);g.lineTo(0,r*.45);g.closePath();g.fill()
  }g.restore()
 }
 g.save();g.translate(x,y);g.rotate(t*4)
 for(let i=0;i<3;i++)arc(g,0,0,r*(2-i*.6),color+(i===0?'3a':i===1?'66':'ee'),5+i)
 arc(g,0,0,r*.53,'#fff8df',5)
 for(let i=0;i<(large?27:13);i++){
  g.rotate(2.4)
  const d=r*(.92+Math.cos(i*13+t*7)*.4)+u*(63+i%6*15)
  arc(g,d,0,(1-u)*(i%4+3),i%2?color:'#fffacb',4)
 }
 g.restore();g.restore()
}
export function auxiliary(g,p,a,t,recipients=targets(a)){
 const {owner,at,before}=a
 const anchors=p.points
 if(owner<0){
  for(const i of recipients){
   const head=p.hydra.heads[recipients.length===1?1:i]
   const from=a.field?.source??(before.b?(anchors?.boss??p.hydra.crest):head.jaw)
   const to=a.field?.target??(anchors?plus(anchors.heads[i],[0,20]):pos[i])
   projectile(g,from,to,t,at,before.b?'#de71ff':'#83f61e',true)
  }
  return
 }
 const src=a.field?.source??anchors?.source??joints(p,a,owner).light
 for(const i of recipients){
  const to=a.field?.target??(i<0?p.hydra.crest:plus(joints(p,a,i).head,[0,20]))
  projectile(g,src,to,t,at,profile(a,owner).ink,a.code?.startsWith('!'))
 }
}
export function keeper(g,p,time,face){
 const [x,y]=p.hydra.crest
 g.save();g.translate(x,y-38);g.scale(.92,.92)
 g.shadowColor='#ad47ff';g.shadowBlur=22
 for(let side of [-1,1]){
  g.save();g.scale(side,1)
  for(let i=0;i<6;i++){
   g.rotate(-.11+.007*Math.cos(time*2+i))
   g.beginPath();g.moveTo(75,35);g.lineTo(145,56);g.lineTo(311-i*16,-18);g.lineTo(180,14);g.closePath()
   g.fillStyle=i%2?'#362267':'#523795';g.strokeStyle='#e7b369';g.lineWidth=2;g.fill();g.stroke()
  }
  g.restore()
 }
 g.shadowBlur=0;g.drawImage(face,-136,-136,272,272)
 for(const [angle,r] of [[time*.37,89],[time*.032+2,57]]){
  g.save();g.rotate(angle);g.fillStyle='#ffe2a3';g.fillRect(-3,-r,6,r);g.restore()
 }
 arc(g,0,0,10,'#ffc758');g.restore()
}
export function dialImage(make){
 const face=make(664,664),d=face.getContext('2d')
 if(!d)throw Error('Grafické vrstvy nie sú dostupné.')
 d.scale(4,4);d.translate(83,83);dial(d)
 return face
}
export function impact(g,p,a,t){
 switch(motif(a).name){
  case 'pillars':absolute.light(g,p,t,a.rank);absolute.rupture(g,p,t,a.rank);break
  case 'sum':fire.brands(g,p,a,t);fire.impact(g,p,a,t);break
  case 'echo':glass.rupture(g,p,a,t);break
  case 'seal':if(a.wide)toll(g,p,a,t);ultimate.fracture(g,p,a,t);break
 }
}
export function magic(g,p,a,t,face){
 switch(motif(a).name){
  case 'pillars':
   // A3.1 R2 adds force and debris to the original pillars, shot and passive.
   // The base layer runs on the pose clock, not on wall-clock seconds.
   absolute.charge(g,p,t,a.rank)
   absoluteSpell(g,p,absolute.phase(t),a,false)
   break
  case 'loan':
   watch.ritual(g,p,t,a.rank,face)
   if(!a.paths)a.paths=Array.from({length:a.refund},(_,i)=>watch.route(a,i,p.t-(a.tempo?.real(t)??t)))
   break
  case 'sum':bind(g,p,a,t);echoBeam(g,p,a,t);break
  case 'echo':glass.castEcho(g,p,a,t);echoBeam(g,p,a,t);break
  case 'seal':if(a.wide)zodiac(g,p,a,t);ultimate.invoke(g,p,a,t);break
  default:auxiliary(g,p,a,t)
 }
}
export function stage(make,l,cast,face=dialImage(make)){
 return (g,s,a,t,time,reduced,focus,externalNumbers=false)=>{
  const p=reduced?sample(1.6):launch(a,t,time)
  const style=a&&motif(a).name
  g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
  l.ground(g)
  if(focus==='boss'){
   g.save();g.translate(838,392);g.scale(1,.105);g.beginPath();g.arc(0,0,369+6*Math.cos(time*5),0,Math.PI*2)
   g.strokeStyle='#ffe55e';g.shadowColor='#ffad17';g.shadowBlur=17;g.lineWidth=17;g.stroke();g.restore()
  }
  if(s.b)keeper(g,p,time,face)
  else cast.dragon(g,p.hydra,p.t)
  if(!reduced)reflections(g,p)
  for(const foot of l.feet)foot(g)
  if(a&&!reduced){
   if(style==='loan')watch.shadow(g,p,t,a.rank)
   if(style==='sum')fire.lighting(g,p,a,t)
   if(style==='echo')glass.darken(g,p,a,t)
   if(style==='seal')ultimate.shade(g,a,p,t)
   impact(g,p,a,t)
  }
  if(s.ward||a?.ward)fire.guard(g,p,a?.ward?a:{ward:s.ward,hp:s.boss,hits:[]},t,reduced)
  for(const [i,name] of ['aegis','chronos','ember'].entries()){
   const x=pos[i][0]
   g.save()
   if(!s.life[i])g.globalAlpha=.28
   if(!reduced&&style==='response'&&a.intent.target.includes(i)&&!a.intent.fortify){
    const j=W(t,.70,.79,.80,1.14)
    g.translate(x,465);g.rotate((i===2?.045:-.045)*j);g.translate(-x,-465+4*j)
   }
   ;[cast.guard,cast.man,cast.mage][i](g,p[name]);g.restore()
  }
  lights(g,p,s.life.map((hp,i)=>hp>0&&(reduced||a?.owner!==i||t<=.06||t>=a.duration-.18)))
  if(a&&!reduced){
   magic(g,p,a,t,face)
   if(!externalNumbers)numerals(g,a,t)
  }
  g.restore()
 }
}
