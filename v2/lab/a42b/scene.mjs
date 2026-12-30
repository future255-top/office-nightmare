// Review-only R2.1 to R2.2 stage. Only this replay has a Chronos lead.
// The fall accepts the settled Hydra pose, independent of the killing card.
import {display,prepared,W,H} from '../../live/display.mjs'
import {make,Path2D} from '../a41/scene.mjs'
import {resources} from '../a42/scene.mjs'
import {dialImage} from '../../live/effects.mjs'
import {partyStage} from '../../live/party.mjs'
import {bossShift} from '../../live/space.mjs'
import {reflections,lights} from '../a2/currents.js'
import {S,W as gate,glint,linear,aura,rgb,path,stroke} from '../../../docs/simulations/a37-jewels.mjs'
import {collapse,duration} from './motion.mjs'
import {creature,fade} from './creature.mjs'
import {embers} from './energy.mjs'
import {champions,rings} from './cheer.mjs'

const ui=(run,ctx,fx=null)=>({run,ctx,key:null,ult:null,fx,reduced:false})
export function reward(art,take){
 const c=make(W,H)
 display(make,Path2D,art)(c.getContext('2d'),ui(take.cut.plate(),take.ctx),1.6,0)
 return c
}
function reveal(g,win,t){
 if(t<=3.066)return
 if(t>=duration){g.drawImage(win,0,0);return}
 // The head and reward bands close independently. Keep the centre locked
 // to the native camera while the red fight lights turn to gold.
 const strip=(y,h,k)=>fade(g,k,b=>b.drawImage(win,0,y,W,h,0,y,W,h))
 strip(79,507,S(t,3.206,3.333))
 strip(0,79,S(t,3.264,3.413))
 const u=S(t,3.321,duration)
 strip(586,114,S(t,3.271,3.43))
 if(u){
  const y=700+(1-u)*(H-700)
  g.drawImage(win,0,700,W,H-700,0,y,W,H-700)
 }
 const power=gate(t,3.066,3.345,3.37,3.745)
 g.save();g.globalCompositeOperation='lighter'
 aura(g,[836,78],143,'255,140,21',power*.35)
 glint(g,[836,78],104*power,'255,184,39',power*.89)
 for(const dir of [-1,1]){
  const x=836+dir*833*S(t,3.12,3.707)
  glint(g,[x,76],51,'255,189,33',power*.84)
  glint(g,[x,702],40,'255,189,33',power*.88)
 }
 g.restore()
}
function combatUI(g,hud,row,t){
 g.drawImage(hud,0,0,W,586,0,0,W,586)
 g.drawImage(row,0,586,W,114,0,586,W,114)
 const leave=S(t,2.904,3.326),veil=S(t,.028,.496)
 if(leave){
  g.fillStyle=linear(g,0,700,0,241,'#020a1a','#041732','#000612');g.fillRect(0,700,W,241)
 }
 g.save()
 g.translate(0,leave*241)
 g.drawImage(row,0,700,W,241,0,700,W,241)
 if(veil){
  g.fillStyle=rgb('0,6,21',.65*veil)
  g.fillRect(0,702,W,239)
 }
 g.restore()
 if(veil){
  g.save()
  const wash=g.createLinearGradient(1178,0,1463,0)
  wash.addColorStop(0,'#06112200');wash.addColorStop(.081,'#041023');wash.addColorStop(.956,'#041023');wash.addColorStop(1,'#04102300')
  g.globalAlpha=veil;g.fillStyle=wash;g.fillRect(1178,4,285,67)
  path(g,[[1211,27],[1226,12],[1422,12],[1437,27],[1437,51],[1422,65],[1226,65],[1211,51]],linear(g,0,12,0,53,'#063232','#071d24','#06101c'),'#dca852',2)
  stroke(g,[[1233,38],[1243,48],[1260,28]],'#c1ff93',4)
  g.fillStyle='#ffdb81';g.font='bold 24px "Liberation Serif",serif';g.textAlign='center'
  g.fillText('PORAZENÁ',1344,46)
  g.restore()
 }
}
export function board(art){
 const hud=make(W,H),buffer=make(32,18).getContext('2d')
 const paint=display(make,Path2D,art,{hud,damage(){},loan(){}})
 const l=prepared(art),actors=champions(l,art,Path2D),dragon=creature(l,art.victory,Path2D)
 const stage=partyStage(make,l,art,dialImage(make))
 let cache,win,paid
 return (g,take,t,reduced=false)=>{
  const {run,a,cut,ctx}=take
  if(cache!==take){
   cache=take;win=reward(art,take)
   // Keep the paid hand visible during the fall. The standard renderer
   // clears the hand when over(s) is true and otherwise exposes stock art.
   const beforeHit={...run,s:{...a.after,boss:a.before.boss,ward:a.before.ward}}
   paid=make(W,H)
   display(make,Path2D,art)(paid.getContext('2d'),ui(beforeHit,ctx),1.6,0)
  }
  if(t>=duration||(reduced&&t>=0)){g.drawImage(win,0,0);return}
  const age=t+cut.at,time=2.4+t
  const attacking=age>=0&&age<a.duration
  const state=ui(age<0?{...run,s:a.before}:run,ctx,attacking?a:null)
  if(t<0){
   state.reduced=reduced
   paint(g,state,time,age)
   if(age<0)g.drawImage(hud,0,0)
   else combatUI(g,hud,paid,t)
   return
  }
  buffer.save();buffer.scale(32/W,18/H);paint(buffer,state,time,age);buffer.restore()
  // The actual action owns the pose, hand, remaining spell and passive hits.
  // Only the dragon layer is replaced by its local, connected R2 anatomy.
  const lit=1-S(t,2.38,2.76)
  const {life}=a.after
  stage(g,a.after,attacking?a:null,age,time,false,null,false,ctx,{
   illumination:lit,
   dragon(g,p){
    dragon(g,collapse(p.hydra,t),t)
    if(!a.custom&&!a.field?.boss)fade(g,lit,b=>reflections(b,p))
   },
   actors(g,p){rings(g,t,a,life);actors(g,p,t,a,life)},
   lights(g,p,active){fade(g,lit,b=>lights(b,p,active))}
  })
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  g.translate(...bossShift(a));embers(g,t)
  g.restore()
  combatUI(g,hud,paid,t)
  reveal(g,win,t)
 }
}
export async function setup(dir){return board(await resources(dir))}
