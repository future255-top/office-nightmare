// Glass and metal shared by the five effects. All dimensions in R2.1 units.
import {economical} from '../../v2/live/ambient.mjs'
import {smooth as S,clamp,tau,add} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {noise as N,point,inter,path,stroke,linear,flash,windowAt as W} from './a32-watch.mjs'
export {S,W,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau}
export const blue='9,122,255',ice='60,226,255',gold='255,152,26',lime='105,255,42'
export const rgb=(c,k)=>'rgba('+c+','+clamp(k)+')'
export const {cos,sin,PI}=Math
export const zero=[0,0]
export function glint(g,o,r,c=ice,amt=1){
 if(r<.1||amt<=0)return
 g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=amt
 aura(g,o,r*1.41,c,.32);aura(g,o,r*.48,c,.79)
 flash(g,o,r*.38,'#f1ffff',1.68)
 g.translate(...o);g.rotate(.748);flash(g,zero,r*.19,'#fffada',1.14);g.restore()
}
export function line(g,v,c=ice,w=1){
 g.save();g.globalCompositeOperation='lighter'
 for(const [scale,k] of [[6,.095],[2.25,.25],[1,.77]])stroke(g,v,rgb(c,k),scale*w)
 stroke(g,v,'#faffffdd',.47*w);g.restore()
}
export function arc(g,x,y,rx,ry,col,w=1,a=0,b=tau){
 if(rx<=0||ry<=0||b<=a)return
 g.beginPath();g.ellipse(x,y,rx,ry,0,a,b);g.strokeStyle=col;g.lineWidth=w;g.stroke()
}
export function gem(g,o,r,yaw=0,tilt=0,hot=false){
 if(r<.15)return
 g.save();g.translate(...o);g.rotate(tilt);g.scale(r,r)
 const top=[0,-1],bot=[0,1],w=hot?gold:ice
 const rim=Array.from({length:5},(_,i)=>{
  const a=i*tau/5+yaw,depth=cos(a)
  return {z:depth,p:[.525*sin(a)*(1+.09*depth),-.06+.147*depth]}
 })
 const cuts=rim.map(({p,z},i)=>({a:p,b:rim[(i+1)%5].p,k:z+rim[(i+1)%5].z}))
 cuts.sort((p,q)=>p.k-q.k)
 aura(g,zero,1.58,w,.38)
 const cols=hot?['#8d4614','#de8417','#ffcf58','#fffbb5']:['#042469','#0456d8','#13bbfa','#c8ffff']
 for(const {a,b,k} of cuts){
  const m=inter(inter(a,b,.5),top,.33)
  path(g,[a,b,top],cols[k>.65?2:1])
  path(g,[a,b,bot],cols[k>.82?1:0])
  path(g,[a,m,top],cols[k>0?3:2]);path(g,[m,a,b],cols[k>.8?3:1])
  path(g,[bot,b,inter(a,b,.61)],cols[k>.6?2:1])
  stroke(g,[top,a,bot],k>0?'#efffff':'#86f9ff55',.035)
  stroke(g,[a,b],k>0?'#ffffff':'#bdfcee6b',.023)
 }
 g.restore();glint(g,o,r*.53,w,.76)
}
export function curve(a,b,k,dx,dy){return add(inter(a,b,k),[dx*sin(PI*k),dy*sin(PI*k)])}
export function ribbon(g,fn,u,breadth=7,color=blue,span=.43){
 if(u<=0)return
 const v=Math.max(0,u-span),q=Math.min(1,u)
 if(v>=q)return
 const pts=Array.from({length:17},(_,j)=>fn(v+(q-v)*j/16))
 g.save();g.globalCompositeOperation='lighter'
 for(const [scale,col] of [[2.27,rgb(color,.18)],[.93,rgb(color,.55)],[.41,rgb(ice,.59)],[.138,'#faffffed']]){
  const L=[],R=[]
  for(let i=0;i<17;i++){
   const prev=pts[Math.max(0,i-1)],next=pts[Math.min(16,i+1)]
   const w=Math.atan2(next[1]-prev[1],next[0]-prev[0])+PI/2
   const r=scale*breadth*(.01+.99*sin(i/16*1.85)**1.5)
   L.push(add(pts[i],point(w,r)));R.push(add(pts[i],point(w,-r)))
  }
  path(g,[...L,...R.reverse()],col)
 }
 g.restore()
}
export function burst(g,o,dt,r,n=28,col=ice,duration=.54){
 if(dt<0||dt>duration)return
 if(economical(g)&&n>16)n=Math.ceil(n*.62)
 const t=dt/duration,k=(1-t)**1.54
 g.save();g.translate(...o);g.globalCompositeOperation='lighter'
 g.globalAlpha*=k
 for(let j=0;j<n;j++){
  const a=j*2.399+N(j+4)*.43
  const d=r*(.26+.85*N(j+15))*(1-(1-t)**3)
  const [x,y]=point(a,d)
  const s=(1+N(72+j)*3.25)*(.5+Math.min(r,165)/180)
  g.save();g.translate(x,y*.91+39*t*t);g.rotate(a+t*(j%3-1))
  const len=s*(1.9+5.7*k)
  path(g,[[len*.56,0],[0,-s],[-len,0],[-s,s*.62]],rgb(j%4?col:gold,.87))
  path(g,[[len*.56,0],[0,-s],[-len*.44,0]],'#ffffffce')
  g.restore()
 }
 g.scale(1,.125);aura(g,zero,r*1.4,col,.82);g.restore()
 glint(g,o,r*.62*k,col,k)
}
export function floor(g,x,y,w,k,t,rank=1){
 if(k<=0)return
 g.save();g.translate(x,y);g.scale(1,.15);g.globalCompositeOperation='lighter';g.globalAlpha*=k
 aura(g,zero,w*1.28,blue,.83)
 for(const [r,c,b] of [[.82,'#a5efffc7',2],[.98,'#3fb1ff9f',11],[1,'#c7ffff',2.45],[1.13,'#6cf1ffd9',rank===2?3:.1]])arc(g,0,0,w*r,w*r,c,b)
 for(let i=0;i<12;i++){
  const v=i*PI/6+t
  const q=point(v,w*.91)
  path(g,[point(v-.061,w*.94),point(v,w*.84),point(v+.061,w*.94),point(v,w*.98)],i%3?'#acffff88':'#fff4b1')
  if(i%3===0)aura(g,q,w*.129,ice,.87)
 }
 g.restore()
}
// The dome is a cut hemispherical lattice. Project only the far cap behind
// actors. The rim and its reflection reach the floor at each end.
export function dome(g,o,w,h,t,k,rank=1,total=false){
 if(k<=0||w<1||h<2)return
 const [x,y]=o
 g.save();g.translate(x,y);g.globalAlpha*=k
 const lat=total?9:5,lon=total?28:12
 const P=(u,j)=>{
  const phi=u/lat*PI/2,theta=clamp((j+(u%2)*.5)/lon)*PI
  return [w*sin(phi)*cos(theta),-h*cos(phi)-w*.118*sin(phi)*sin(theta)]
 }
 g.beginPath();g.ellipse(0,0,w,h,0,PI,2*PI);g.closePath()
 g.fillStyle=linear(g,0,-h,0,h,'#049fff88','#075ad535','#044ab512','#03bfff3a');g.fill()
 for(let u=0;u<lat;u++)for(let j=-1;j<lon;j++){
  const a=P(u,j),b=P(u+1,j),c=P(u+1,j+1),d=P(u,j+1)
  const i=u*lon+j,phase=.5+.5*cos(i*3+t*5)
  const lit=phase**4*(.25+.75*N(i+2))
  const edge=rgb(ice,.12+.28*lit)
  path(g,[a,b,c],rgb(blue,.059+lit*.23),edge,.8)
  path(g,[a,c,d],rgb(ice,lit*.135),edge,.68)
  if(lit>.52&&N(i+41)>.39)flash(g,a,(total?6:3)*lit,'#b3ffff')
 }
 g.globalCompositeOperation='lighter'
 for(const [size,col] of [[22,'#056bff45'],[8,'#00cbff7c'],[2.6,'#ddffff']])arc(g,0,0,w,h,col,size,PI,2*PI)
 arc(g,0,0,w-4,h-4,'#fff1c8b3',1.2,PI,2*PI)
 if(rank===2)arc(g,0,0,w+9,h+9,'#94eaff',2.35,PI,2*PI)
 for(const j of [0,1,2,3]){
  const a=PI+(PI*(j+1)/5+.157*sin(t*4+j))
  glint(g,[w*cos(a),h*sin(a)],total?30:14,ice,.92)
 }
 g.restore()
}
