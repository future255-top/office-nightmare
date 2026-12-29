import {createRequire} from 'node:module'
import {painter} from './k2-board.mjs'
import {collection,rankMarker} from './k25-collection.mjs'
import {drawRow,layout,W} from './k25-hand.mjs'
import {prepare} from '../../v2/lab/a2/layers.js'
import {cast} from '../../v2/lab/a2/cast.js'
import {reflections,lights} from '../../v2/lab/a2/currents.js'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {slot,scene,pose,stateAt} from './a32-action.mjs'
import {shadow,ritual,route,streams,bolt} from './a32-spell.mjs'
import {badgeArt,dial,path,windowAt as pulse} from './a32-watch.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

function loanCard(rank){
 const art=createCanvas(768,512)
 badgeArt(art.getContext('2d'),rank)
 const f=createCanvas(336,473),g=f.getContext('2d')
 const card={...slot,tile:0,name:'Požičaný čas',face:'Získaj '+(rank+1)+' energie|Ďalší ťah −1'}
 painter(g,'ruby',art,{small:true}).card(card,0,0)
 if(rank===2)rankMarker(g)
 return f
}
function debt(g,a,t,red){
 const u=red?1:S(t,a.commit,a.commit+.21)
 if(!u)return
 g.save();g.globalAlpha=u
 g.translate(399,817+9*(1-u))
 const {oct,vert,text,line,diamond,crown}=painter(g,'ruby')
 const metal=crown(-92,184)
 g.shadowColor='#080c22';g.shadowBlur=11
 oct(-96,-63,192,126,17,vert(-63,126,'#551c21','#1f0c1a','#0d0f21','#3f1315'),metal,2.4)
 g.shadowBlur=0
 oct(-91,-58,182,116,14,null,'#b36324',1.25)
 for(const i of [-1,1]){
  diamond(i*95,0,5,'#ffb34e')
  line([[i*76,-48],[i*58,-48],[i*49,-39],[i*28,-39]],'#ffac39',1.4)
 }
 g.save();g.translate(0,-51);g.rotate(red?0:-Math.PI*(1-u))
 oct(-25,-26,50,51,12,'#751725',metal,2.4)
 for(const i of [-1,1]){
  path(g,[[-11,i*15],[11,i*15],[9,i*9],[0,0],[-9,i*9]],'#ffbe44','#fff7ac',1.6)
  line([[-14,i*16],[14,i*16]],'#ffe48b',3)
 }
 g.restore()
 text('Ďalší ťah',0,-6,28,'#ffdf95',156,true,.5)
 bolt(g,[-45,30],15)
 text(a.next+' / 4',15,30,31,'#fff6ca',100)
 g.restore()
}
function hand(g,set,a,t,red){
 const info=stateAt(a,t)
 const u=red?Number(t>=a.commit):S(t,.085,.418)
 const active=red?0:pulse(t,-.69,-.38,0,.2)
 const from=layout(a.before.keys),end=layout(a.after.keys)
 const slots=from.map(f=>{
  const z=end.find(r=>r.key===f.key)
  return z?{...f,x:f.x+u*(z.x-f.x)}:{...f,y:f.y-67*S(t,0,.198),alpha:1-S(t,.012,.191)}
 })
 drawRow(g,set,{...info,upgraded:a.before.upgraded},{slots:u===1?end:red?from:slots,focus:'r',amount:active,ornaments:red?1-u:1-S(t,.06,.33)})
 debt(g,a,t,red)
 const gain=red?0:pulse(t-a.commit,0,.085,.56,.96)
 if(gain){
  const {text,oct,vert,crown}=painter(g,'sapphire')
  g.save();g.translate(176,664-23*S(t-a.commit,0,.85));g.globalAlpha=gain
  g.shadowColor='#00bafa';g.shadowBlur=11
  oct(-71,-28,142,56,14,vert(-28,56,'#103a68','#02182b','#06253d'),crown(-71,142),2.1)
  g.shadowBlur=0;bolt(g,[-36,0],19)
  text('+'+a.net,17,0,45,'#d1ffff',75)
  g.restore()
 }
}
export async function make(){
 const set=await collection()
 set.medium.set('r',loanCard(1));set.upgraded.set('r',loanCard(2))
 const art=await loadImage('../visuals/bojisko-R2.1.png')
 const office=await loadImage('../../v2/lab/a01/office.webp')
 const l=prepare({art,office,make:createCanvas,Path:Path2D})
 const {guard,man,mage,dragon}=cast(l)
 const face=createCanvas(664,664),d=face.getContext('2d')
 d.scale(4,4);d.translate(83,83);dial(d)
 const tests=[1,2].map(rank=>{
  const a=scene(rank)
  a.paths=Array.from({length:a.refund},(_,i)=>route(a,i))
  return a
 })
 function draw(g,a,t,{red=false,time=t+1.4,body=false}={}){
  const p=pose(time,t,a.rank,red)
  g.save()
  if(body){man(g,p.chronos);g.restore();return p}
  l.ground(g)
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  dragon(g,p.hydra,p.t);reflections(g,p)
  for(const foot of l.feet)foot(g)
  if(!red)shadow(g,p,t,a.rank)
  guard(g,p.aegis);man(g,p.chronos);mage(g,p.ember)
  // Hide only the idle sigma while its caster's hands are occupied.
  const blend=red?0:pulse(t,0,.152,1.32,1.655)
  if(blend){
   g.save();g.beginPath();g.rect(0,79,W,507);g.rect(704,253,295,250);g.clip('evenodd')
   lights(g,p);g.restore()
   if(blend<1){
    g.save();g.globalAlpha=1-blend;g.beginPath();g.rect(704,253,295,250);g.clip()
    lights(g,p);g.restore()
   }
  }else lights(g,p)
  if(!red)ritual(g,p,t,a.rank,face)
  g.restore()
  l.hud(g);hand(g,set,a,t,red)
  if(!red){
   g.save();g.beginPath();g.rect(0,79,W,862);g.clip()
   streams(g,a,t);g.restore()
  }
  g.restore()
  return p
 }
 return {draw,tests,set}
}
