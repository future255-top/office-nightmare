import {ornament} from '../../live/ambient.mjs'
import {add,tau} from '../a01/pose.js'
import {aura,magic} from '../a01/spell.js'
import {wave,duration} from './tracks.js'
const {cos,sin,PI}=Math
function trace(c,pts,ink,w,fill){
 c.beginPath();c.moveTo(...pts[0])
 for(let i=1;i<pts.length;i++)c.lineTo(...pts[i])
 if(fill){c.closePath();c.fillStyle=fill;c.fill()}
 if(ink){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
}
function star(c,[x,y],r,color){
 const k=r*.2
 trace(c,[[x,y-r],[x+k,y-k],[x+r*.7,y],[x+k,y+k],[x,y+r],[x-k,y+k],[x-r*.7,y],[x-k,y-k]],null,0,color)
}
function arc(c,r,a,b,color,w){
 c.beginPath();c.arc(0,0,r,a,b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function space(c,o,color,strength){
 c.save();c.translate(o[0],538);c.scale(.34,1.31)
 aura(c,[0,0],94,color,strength)
 c.restore()
}
export function reflections(c,{t,aegis,chronos,ember}){
 c.save();c.globalCompositeOperation='lighter'
 space(c,aegis.palmR,'12,167,255',.24+.055*wave(t,4))
 space(c,chronos.hand,'255,48,21',.16+.04*wave(t,3,1))
 space(c,ember.palmL,'255,80,7',.18+.04*wave(t,7)+.035*wave(t,13))
 c.restore()
}
// Aegis. A short octahedron pivots in 3D around the axis through its anchored tip.
function ice(c,m,t,phase,baking){
 const hand=m.palmR
 const h=53+1.6*wave(t,4,.5)
 const bottom=[0,0],top=[0,-h],o=[0,-h*.5],yaw=phase+PI*.22
 const points=Array.from({length:4},(_,j)=>{
   const a=j*PI/2+yaw,z=cos(a)
   const scale=1/(1-.11*z)
   return {z,p:[21.4*sin(a)*scale,-h*.5+z*4.6*scale]}
 })
 c.save();c.translate(...hand)
 c.globalCompositeOperation='lighter'
 if(!baking){aura(c,o,53,'4,151,255',.54+.15*wave(t,4));aura(c,bottom,21,'0,172,255',.35)}
 c.restore()
 if(ornament(c,m,0,t))return
 c.save();c.translate(...hand)
 c.globalCompositeOperation='source-over'
 c.lineJoin='round'
 const faces=points.map(({p,z},i)=>({a:p,b:points[(i+1)%4].p,z:z+points[(i+1)%4].z})).sort((a,b)=>a.z-b.z)
 for(const {a,b,z} of faces){
    const fill=z>0?'#049ef3aa':'#11519a9c'
    trace(c,[a,top,b],null,0,fill)
    trace(c,[a,bottom,b],null,0,z>0?'#16d2ffa6':'#054693cc')
    trace(c,[a,o,top],null,0,z>0?'#b3fbff55':'#a0f4ff20')
 }
 c.globalCompositeOperation='lighter'
 for(let {p,z} of points){
   trace(c,[bottom,p,top],z<0?'#55ceff70':'#bdfaffed',z<0?1:1.75)
 }
 for(let {a,b,z} of faces)trace(c,[a,b],z>0?'#e1fcff':'#83dfff80',z>0?1.5:1)
 aura(c,o,17,'10,236,255',.66);star(c,o,7,'#ccffff');star(c,top,5,'#cfffff');star(c,bottom,6,'#ddffff')
 for(let j=0;j<7;j++){
   const a=j*2.39+phase*(j%2?1:-1)
   const d=[(27+3*sin(j))*cos(a),o[1]+34*sin(a)]
   const k=(.5+.5*wave(t,4+j%3,j))**2
   aura(c,d,8,'28,219,255',k*.9);star(c,d,1+3*k,'rgba(189,255,255,'+(.35+.65*k)+')')
 }
 c.restore()
}
// Ember. Independent, tapered tongues flicker upward, fed by a vortex just above her hand.
function fire(c,m,t,phase,baking){
 const hand=m.palmL
 const u=wave(t,9),v=wave(t,17,.4),pulse=.5+.22*u+.14*v+.14*wave(t,21)
 c.save();c.translate(hand[0]-11,hand[1]-16)
 c.globalCompositeOperation='lighter'
 if(!baking){
  aura(c,[0,-3],60,'255,51,3',.59+pulse*.26)
  aura(c,[0,10],37,'255,109,3',.54)
 }
 c.restore()
 if(ornament(c,m,2,t))return
 c.save();c.translate(hand[0]-11,hand[1]-16)
 c.globalCompositeOperation='source-over'
 const r=18+pulse*2
 const core=c.createRadialGradient(0,6,2,0,0,23)
 core.addColorStop(0,'#ffec6e');core.addColorStop(.4,'#ffa306');core.addColorStop(.75,'#f34b05');core.addColorStop(1,'#95111f44')
 c.fillStyle=core;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
 for(let j=0;j<6;j++){
   const z=j*2.4,x=13*sin(z),h=19+6*sin(phase*13+z)+4*sin(phase*18-z)+6*(1-Math.abs(x)/13)
   const l=7*cos(phase*9-z),m=5*sin(phase*11+z)
   const q=[x+l,-h],b=[x+5+m,-h*.56],a=[x-6,-3]
   trace(c,[a,[x-4+m,-h*.64],q,[x+1+m,-h*.56],b,[x+5,6]],null,0,j%2?'#ff6009ca':'#ff9b0fdb')
   trace(c,[[x-3,2],q,[x+m,-h*.39],[x+5,2]],null,0,'#ffdd355e')
 }
 c.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
   const a=phase*(j%2?-4:3)+2*j
   arc(c,r+j*3,a,a+1.4+j*.44,'#ff6e19bc',1.8)
   arc(c,r+j*3,a,a+.53,'#ffeb99d0',1.45)
 }
 for(let j=0;j<16;j++){
   const age=(j*.618+phase/tau*(4+j%5))%1
   const x=(j%2?-1:1)*(10+j%9)+6*sin(age*6+j)-7*age
   const y=12-49*age,h=(1.35+j%4)*sin(age*PI)
   trace(c,[[x,y],[x+h*.52,y-h*.3],[x+u*h*.65,y-h*1.6],[x-h*.36,y-h*.7]],null,0,j%2?'#ffbd2d':'#ff702a')
   if(j%3===0)aura(c,[x,y],6,'255,75,8',.8*sin(age*PI))
 }
 aura(c,[0,7],17,'255,195,74',.74);star(c,[6,13],5,'#ffeda1')
 c.restore()
}
function sum(c,p,t,phase){
 // Reuse the exact A1 seal during its pre-cast interval. One full turn per loop.
 magic(c,{...p,t:-3*phase/(tau*.95),impact:-1,open:0})
 c.save();c.translate(p.hand[0]+2,p.hand[1]-32);c.globalCompositeOperation='lighter'
 for(let i=0;i<12;i++){
   const a=phase*2+i*tau/12
   const x=32*cos(a),y=32*sin(a)
   c.save();c.translate(x,y)
   if(i%3===1){
     c.rotate(.18*wave(t,4,i))
     c.font='bold 10px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
     c.fillStyle='#ffae68';c.fillText(['2','π','7','+'][(i-1)/3],0,0)
   }else star(c,[0,0],1.7+.9*cos(a*3),'#ffab80')
   c.restore()
 }
 aura(c,[0,0],28,'241,37,8',.17+.13*wave(t,5));c.restore()
}
export function lights(c,{t,aegis,chronos,ember},visible=[true,true,true],baking=false){
 const phase=t*tau/duration
 if(visible[0])ice(c,aegis,t,phase,baking)
 if(visible[1]&&!ornament(c,chronos,1,t))sum(c,chronos,t,phase)
 if(visible[2])fire(c,ember,t,phase,baking)
}
