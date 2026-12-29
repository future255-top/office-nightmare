// The same faceted timepiece is used on the card and in both hands.
// Signed local y coordinates run from -60 to 60. The rings and pillars turn in depth.
import {tau,add,clamp} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {point,noise as N,stroke,path,flash,linear,circle,gild} from './a32-watch.mjs'
import {crystal,ruby} from './a33-sum.mjs'
const {cos,sin,PI}=Math
export const violet='164,54,255',pink='255,24,106',peach='255,142,36'
function jewel(g,x,y,w,r){
 g.save();g.translate(x,y);g.scale(w,r)
 path(g,[[0,-1],[1,0],[0,1],[-1,0]],'#a40027','#ffec95',.22)
 path(g,[[0,-.8],[.82,0],[-.83,0]],'#ff632e')
 path(g,[[0,-.7],[.32,-.04],[-.67,-.03]],'#fff9ad')
 g.restore()
}
export function glass(g,pos,size,t,spin,tilt,flow,level=1,ghost=false){
 if(size<.012)return
 g.save();g.translate(...pos);g.rotate(tilt);g.scale(size,size)
 g.lineJoin='round'
 const gold=gild(g,57)
 const metal=linear(g,-44,-10,88,10,'#541020','#ffe897','#f08d23','#9e3713','#fff8c4','#f6992e','#fff4bd','#74260e')
 if(ghost){
  g.globalCompositeOperation='lighter'
  aura(g,[0,0],76,violet,.53)
  for(const s of [-1,1]){
   const y=49*s
   path(g,[[-32,y],[-29,y*.72],[0,0],[29,y*.72],[32,y]],'#ab245c44','#ffafed',2)
   path(g,[[-27,y*.84],[0,0],[27,y*.84]],'#9c2fc954')
   stroke(g,[[-42,y],[42,y]],'#ffcefb',6)
   stroke(g,[[-36,y*1.164],[36,y*1.164]],'#ff9397',2)
   stroke(g,[[s*36,49],[s*39,0],[s*36,-49]],'#ee9eff',2.6)
  }
  g.restore();return
 }
 const pillar=(a,z)=>{
  const x=cos(a)*36,rx=36*sin(a),h=46+Math.abs(z)*1.6,s=1+z*.09
  const p=y=>[x*s*(1+.11*(1-Math.abs(y)/h)),y+rx*.16]
  const tube=linear(g,x*s-4,0,9,0,'#812804','#ff9d26','#fffdc9','#ffd74a','#a0370a')
  path(g,[add(p(-h),[-3,0]),add(p(0),[-3.4,0]),add(p(h),[-3,0]),add(p(h),[3,0]),add(p(0),[3.4,0]),add(p(-h),[3,0])],tube,'#682219',.89)
  for(const edge of [1,-1]){
   const [u,v]=p(edge*37)
   path(g,[[u-6,v+edge*8],[u-5,v],[u,v-edge*7],[u+5,v],[u+6,v+edge*8]],gold,'#ffb351',1)
  }
  const [u,v]=p(0)
  jewel(g,u,v,5,8)
 }
 const posts=Array.from({length:3},(_,i)=>spin+tau*i/3).sort((a,b)=>sin(a)-sin(b))
 for(const a of posts)if(sin(a)<0)pillar(a,sin(a))
 const neck=linear(g,-30,0,60,0,'#ffb667','#f33750','#820e37','#2a082d','#580421','#fa3439','#ffa74b')
 for(const d of [-1,1]){
  g.save();g.scale(1,d)
  const outline=[[-32,-48],[-30,-33],[-23,-21],[-5,-3],[-3,1],[3,1],[5,-3],[23,-21],[30,-33],[32,-48]]
  path(g,outline,neck,'#ffdf9a',1.65)
  g.save();g.clip()
  for(let i=0;i<8;i++){
   const x=-35+9*i
   path(g,[[x,-47],[x+10,-47],[3.3*sin(i),0]],i%2?'#ff949a3d':'#36041f42')
  }
  const fill=d===1?1-flow:flow
  const h=d===1?-Math.sqrt(Math.max(.02,fill))*36:-45+33*fill
  const sand=linear(g,0,-42,0,38,'#ff6015','#ff8e12','#fff771','#ffac18')
  if(d===1){
   path(g,[[-35,h],[-7,h-1],[0,h+2],[22,h-2],[35,h],[0,3]],sand)
   stroke(g,[[-30,h],[-6,h],[0,h+2],[18,h-2],[29,h]],'#fffcbc',2.2)
  }else{
   path(g,[[-36,-52],[-33,h-11],[0,h+6],[33,h-11],[36,-52]],sand)
   path(g,[[-28,h-9],[0,h+6],[22,h-6],[0,h]],'#fff6a0')
   stroke(g,[[0,0],[0,h+2]],'#ffef88',2.7)
   for(let j=0;j<20;j++){
    const u=(N(j+14)+t*(.9+N(j+48)))%1
    const x=(N(j+3)-.5)*(1+u*12)
    path(g,[[x,-u*37-1.6],[x+1.6,-u*37],[x-1.5,-u*37+1.2]],'#fff9ba')
   }
  }
  path(g,[[-28,-43],[-20,-43],[-18,-23],[-25,-31]],'#fff8d6a1')
  stroke(g,[[-26,-37],[-20,-24],[-6,-7]],'#fffbf6',1.6)
  stroke(g,[[25,-37],[21,-25],[9,-11]],'#ffd4dd',1.7)
  g.restore();g.restore()
 }
 g.save();g.globalCompositeOperation='lighter'
 aura(g,[0,0],18,peach,.88);flash(g,[0,0],7,'#fffada',1.4);g.restore()
 for(const a of posts)if(sin(a)>=0)pillar(a,sin(a))
 for(const d of [-1,1]){
  g.save();g.scale(1,d)
  const p=(a,y,r)=>[r*cos(a),y+sin(a)*6.8]
  const rim=Array.from({length:14},(_,i)=>p(i*tau/14,-53,43))
  path(g,rim,'#9b2516','#ffd461',1.7)
  for(let i=0;i<10;i++){
   let a=i*PI/10,b=a+PI/10
   path(g,[p(a,-55,44),p(b,-55,44),p(b,-47,42),p(a,-47,42)],i%3?metal:'#f4a32b','#ffcf69',.61)
  }
  stroke(g,Array.from({length:15},(_,i)=>p(i*PI/14,-55,44)),'#fff9c9',1.9)
  path(g,[[-43,-52],[-46,-48],[-22,-42],[0,-40],[22,-42],[46,-48],[43,-52],[21,-46],[0,-44],[-21,-46]],metal,'#ffdb68',1)
  jewel(g,0,-48,9,8)
  for(const side of [-1,1]){
   jewel(g,side*27,-49,4,4)
   if(level===2)path(g,[[side*37,-52],[side*48,-64],[side*46,-46]],gold,'#ffed9f',1)
  }
  flash(g,[-32,-52],4.6,'#ffffe4',1.5)
  g.restore()
 }
 g.restore()
}
export function cardArt(g,rank){
 g.fillStyle=linear(g,30,0,635,512,'#200021','#850824','#330428','#180525')
 g.fillRect(0,0,768,512)
 g.save();g.translate(384,261);g.rotate(.15)
 g.globalCompositeOperation='lighter'
 for(let i=0;i<65;i++){
  const a=i*2.39,r=230+300*N(i+2)
  path(g,[point(a,59),point(a-.07*N(i),r),point(a-.018*N(i+5),r*.7)],i%3?'#ea0a212d':'#ff551f66')
 }
 aura(g,[0,0],356,ruby,.75)
 for(let i=0;i<6;i++)circle(g,185+8*i,null,i%2?'#fb6879':'#ff7d43',2.9,i*.7,i*.7+2.6)
 for(let j of [-1,1])for(let i=0;i<3;i++){
  const x=j*(186+31*i)
  stroke(g,[[x,119],[x+j*109,0],[x,-119]],i%2?'#ff592a':'#ffb36b',i%2?7:13)
 }
 for(let i=0;i<66;i++){
  let a=N(i)*tau,o=point(a,130+255*N(i+31))
  crystal(g,o,3+N(i+12)*11,a,i%2)
  if(i%3===0)flash(g,o,6)
 }
 g.restore()
 for(const j of [-1,1]){
  g.save();g.globalAlpha=.73
  glass(g,[384+j*177,252+j*27],2.08,.35,.55,j*.32,.4,rank,true)
  g.restore()
 }
 glass(g,[384,252],3.62,.65,-1.47,.15,.57,rank)
}
// Aegis' current shield bash is visible in the fourth hand. Reuse the faceted shield motif.
export function bashArt(g){
 g.fillStyle=linear(g,0,0,650,510,'#113b88','#06102c','#0672be')
 g.fillRect(0,0,768,512);g.save();g.translate(408,251)
 g.globalCompositeOperation='lighter';aura(g,[0,0],320,'12,114,255',.87)
 for(let i=0;i<58;i++){
  const a=i*2.39,r=256+265*N(i)
  path(g,[point(a,51),point(a+.06,r),point(a+.025,r*.79)],i%2?'#129af368':'#80daff45')
 }
 g.globalCompositeOperation='source-over'
 const pts=[[0,-212],[183,-146],[170,21],[114,129],[0,218],[-114,129],[-170,21],[-183,-146]]
 for(let j=0;j<8;j++){
  const a=pts[j],b=pts[(j+1)%8]
  path(g,[a,b,[0,-6]],['#033666','#0582bf','#05518e','#06629c'][j%4],'#a8feff',4)
 }
 path(g,pts,null,'#fff3b7',12);path(g,pts.map(q=>q.map(v=>v*.87)),null,'#6aecff',6)
 crystal(g,[0,-6],94,.02,2)
 g.globalCompositeOperation='lighter';aura(g,[0,-6],108,'3,109,255',.95)
 flash(g,[-7,-6],25,'#efffff',2.6);g.restore()
}
