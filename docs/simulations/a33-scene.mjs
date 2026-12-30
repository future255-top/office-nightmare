import {bossShift} from '../../v2/live/space.mjs'
import {createRequire} from 'node:module'
import {prepare} from '../../v2/lab/a2/layers.js'
import {cast} from '../../v2/lab/a2/cast.js'
import {reflections,lights} from '../../v2/lab/a2/currents.js'
import {smooth as S} from '../../v2/lab/a01/pose.js'
import {windowAt as W,path} from './a32-watch.mjs'
import {painter} from './k2-board.mjs'
import {collection} from './k25-collection.mjs'
import {drawRow,layout,guardUI} from './k25-hand.mjs'
import {pose,state,examples} from './a33-action.mjs'
import {lighting,impact,guard as ward,brands} from './a33-impact.mjs'
import {bind,echoBeam} from './a33-sum.mjs'
const {createCanvas,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

function hand(g,set,a,t,red){
 const s=state(a,t).hand
 const q=red?Number(t>=0):S(t,.085,.38)
 const from=layout(a.before.keys),end=layout(a.after.keys)
 const slots=red?layout(s.keys):q===1?end:from.map(f=>{
  const z=end.find(r=>r.key===f.key)
  return z?{...f,x:f.x+q*(z.x-f.x)}:{...f,y:f.y-61*S(t,0,.18),alpha:1-S(t,0,.172)}
 })
 drawRow(g,set,s,{slots,focus:'u',amount:red?0:W(t,-.69,-.32,0,.172),ornaments:1-Math.sin(q*Math.PI)})
 guardUI(g,s.sh)
}
export function hud(g,a,t,red){
 const {hp,ward}=state(a,t)
 const {poly,vert,text,oct,crown}=painter(g,'ruby')
 if(a.turn!==1){
  g.fillStyle=vert(19,40,'#021329','#041326','#001226');g.fillRect(331,18,29,39)
  text(String(a.turn),344,38,33,'#ffe28d',23)
  for(const [i,x] of [426,820,1244].entries()){
   const n=a.life[i],max=[48,32,28][i],w=228
   g.save();g.translate(x,648)
   poly([[-w/2,0],[16-w/2,-14],[w/2-16,-14],[w/2,0],[w/2-16,14],[16-w/2,14]],'#130e1b')
   g.clip()
   const colors=[['#a5eaff','#00a4fa','#064282','#004e91'],['#ff8971','#eb113d','#7d0318','#ad0110'],['#fff394','#ff9811','#a55306','#d57904']]
   g.fillStyle=vert(-14,28,...colors[i]);g.fillRect(-w/2,-14,w*n/max,28)
   g.shadowColor='#080210';g.shadowBlur=4
   for(let j=0;j<3;j++)text(n+' / '+max,0,1,26,j===2?'#fff5c9':'#080716',153)
   g.restore()
  }
 }
 if(ward){
  g.save();g.translate(1088,18)
  oct(-42,-16,84,32,8,vert(-16,32,'#0e8147','#00392d','#06221c'),crown(-40,80),1.6)
  path(g,[[-29,-8],[-19,-11],[-9,-8],[-11,3],[-19,11],[-27,3]],'#2efa94','#c8ffd8',1.45)
  text(String(ward),11,0,25,'#d7ffec',34)
  g.restore()
 }
 if(hp===80)return
 const end=511+637*hp/80
 const trail=a.hits.reduce((r,k)=>r+(red||t<k.at?0:k.lost*(1-S(t-k.at,.04,.32))),0)*637/80
 g.save()
 poly([[510,53],[523,40],[1137,40],[1149,53],[1136,66],[523,66]],'#171427')
 g.clip()
 g.fillStyle=vert(40,26,'#1d0d24','#21132b','#070e1c')
 g.fillRect(510,40,640,26)
 g.fillStyle=vert(40,26,'#4dff4e','#09c82e','#017b17','#026d0e','#043609','#1ace14')
 g.fillRect(510,40,end-510,26)
 for(let x=510;x<end-30;x+=34)poly([[x,43],[x+33,43],[x+12,63]],'#b2ff900f')
 g.fillStyle='#ffcb53';g.fillRect(end,40,trail,26)
 g.fillStyle='#fffab1';g.fillRect(end-1,40,2,26)
 g.restore()
 g.save();g.shadowColor='#080210';g.shadowBlur=4
 for(let i=0;i<3;i++)text(hp+' / 80',833,54,27,i===2?'#fff5b9':'#100912',145)
 g.restore()
}
export function numerals(g,a,t){
 for(const k of a.hits){
  const d=t-k.at
  if(d<0||d>.74)continue
  const i=k.kind==='fire'?1:k.kind==='echo'?2:0
  for(const block of [false,true]){
   const n=block?k.block:k.lost
   if(!n)continue
   const x=[1210,623,1027][i],y=[262,255,324][i]-51*(1-(1-d/.74)**3)+(block&&k.lost?53:0)
   g.save();g.globalAlpha=W(d,0,.046,.46,.74);g.translate(...bossShift(a));g.translate(x,y)
   const size=1+.205*sinAmt(d)
   g.scale(size,size)
   const r=[49,54,36][i]
   g.textAlign='center';g.textBaseline='middle'
   g.font='bold '+r+'px "DejaVu Serif",serif'
   g.lineJoin='round';g.lineWidth=i===2?5:7
   g.strokeStyle=block?'#032f20':i===1?'#702006':'#480518'
   g.shadowColor=block?'#02fe72':i===1?'#ff8b0d':'#ed1106';g.shadowBlur=12
   const v='−'+n
   g.strokeText(v,0,0);g.shadowBlur=0
   g.fillStyle=block?'#abffcd':i===1?'#ffdb4f':'#fff8df'
   g.fillText(v,0,0)
   if(block){
    const j=-g.measureText(v).width/2-18
    path(g,[[j-13,-11],[j,-16],[j+13,-11],[j+11,5],[j,15],[j-11,5]],'#0abb62','#ccffcc',2.45)
    path(g,[[j,-14],[j+10,-10],[j+8,4],[j,12]],'#036744')
   }
   g.restore()
  }
 }
}
const sinAmt=d=>Math.sin(Math.PI*S(d,0,.22))
export async function make(){
 const set=await collection()
 const art=await loadImage('../visuals/bojisko-R2.1.png')
 const office=await loadImage('../../v2/lab/a01/office.webp')
 const l=prepare({art,office,make:createCanvas,Path:Path2D})
 const {guard,man,mage,dragon}=cast(l)
 const tile=createCanvas(268,213),f=tile.getContext('2d')
 function draw(g,a,t,{red=false,time=t+1.6,body=false}={}){
  const p=pose(a,t,time,red)
  g.save()
  if(body){man(g,p.chronos);g.restore();return p}
  l.ground(g)
  g.save();g.beginPath();g.rect(0,79,1672,507);g.clip()
  dragon(g,p.hydra,p.t);reflections(g,p)
  for(const foot of l.feet)foot(g)
  if(!red)lighting(g,p,a,t)
  ward(g,p,a,t,red)
  brands(g,p,a,t,red)
  if(!red)impact(g,p,a,t)
  guard(g,p.aegis);man(g,p.chronos);mage(g,p.ember)
  const hide=red?0:W(t,.006,.136,Math.max(1.11,(a.echo??0)-.12),a.echo?a.echo+.18:1.55)
  if(hide){
   g.save();g.beginPath();g.rect(0,79,1672,507);g.rect(724,262,268,213);g.clip('evenodd')
   lights(g,p);g.restore()
   if(hide<1){
    f.clearRect(0,0,268,213);f.save();f.translate(-724,-262);lights(f,p);f.restore()
    g.save();g.globalAlpha=1-hide;g.globalCompositeOperation='lighter'
    g.drawImage(tile,724,262);g.restore()
   }
  }else lights(g,p)
  if(!red){bind(g,p,a,t);echoBeam(g,p,a,t);numerals(g,a,t)}
  g.restore()
  l.hud(g);hud(g,a,t,red);hand(g,set,a,t,red)
  g.restore()
  return p
 }
 return {draw,tests:examples()}
}
