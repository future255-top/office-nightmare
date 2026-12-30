import {add,smooth as S,clamp,tau} from '../../v2/lab/a01/pose.js'
import {aura} from '../../v2/lab/a01/spell.js'
import {path,stroke,noise,flash,windowAt as W,inter} from './a32-watch.mjs'
import {facetFrame,shield,plane} from './a36-shield.mjs'
import {geometry,hit,release} from './a36-action.mjs'
const {cos,sin,PI}=Math
const cyan='22,204,255',ice='7,111,255',white='197,249,255'
function alpha(rgb,k){return 'rgba('+rgb+','+clamp(k)+')'}
const origin=[0,0]
const point=(a,r)=>[r*cos(a),r*sin(a)]
function sliver(g,x,y,w,h,ang,k,n){
 g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha*=k
 const a=[0,-h],b=[w,-h*.35],c=[-w,h*.23],d=[0,h]
 path(g,[a,b,d,c],n%4?'#24baffb5':'#defffcb5','#bdfcff',.66)
 path(g,[a,b,c],n%4?'#bdfbff':'#fff4c4')
 path(g,[b,d,origin],'#539dff')
 g.restore()
}
// Two tapered families of trajectories are tied to the moving crystal, rather
// than a fixed screen point. The longer path passes above Chronos.
function wakes(g,t,geo){
 if(t<=release||t>.46)return
 g.save();g.globalCompositeOperation='lighter'
 for(let i=0;i<14;i++){
  const m=facetFrame(i,t,geo)
  if(!m.visible||t>m.stop+.053)continue
  const glow=W(t,m.start,m.start+.034,m.stop-.042,m.stop+.046)
  const n=10,vectors=[]
  for(let j=0;j<=n;j++){
   const k=j/n
   vectors.push(facetFrame(i,t-.057*(1-k),geo).c)
  }
  g.save();g.globalAlpha*=glow
  for(const [w,c] of [[11,'#0a6aff53'],[3.3,'#01d3ff9f'],[1.1,'#e3ffffdb']]){
   const rail=[[],[]]
   for(let j=0;j<n;j++){
    const [x,y]=vectors[j],b=vectors[j+1]
    const normal=point(Math.atan2(b[1]-y,b[0]-x)+PI/2,w*j/n)
    rail[0].push([x+normal[0],y+normal[1]]);rail[1].push([x-normal[0],y-normal[1]])
   }
   path(g,[...rail[0],m.c,...rail[1].reverse()],c)
  }
  aura(g,m.c,27,cyan,.52)
  g.restore()
 }
 g.restore()
}
function orbit(g,geo,t){
 const {ground:x}=geo
 const v=S(t,.248,.586),k=W(t,.243,.421,.559,.938)
 if(k<=0)return
 g.save()
 g.translate(x+(geo.sign===1?0:-2),geo.y-9);g.globalCompositeOperation='lighter';g.globalAlpha*=k
 g.save();g.scale(1,.145)
 aura(g,origin,175,ice,.87)
 for(let i=0;i<2;i++){
  const r=28+123*v+i*6
  g.beginPath();g.arc(0,0,r,0,tau)
  g.strokeStyle=i?'#99ffff99':'#009fff9e';g.lineWidth=i?3:12;g.stroke()
 }
 for(let i=0;i<16;i++){
  const a=i*tau/16+.58*v
  const r=153*v+3
  const u=[point(a-.074,r-3),point(a,r+8),point(a+.07,r-3),point(a,r+1)]
  path(g,u,i%4?'#d1ffffae':'#ffffd2')
 }
 g.restore()
 for(let i=-6;i<=6;i++){
  const dx=23*i+5*sin(2*i+1),h=(.26+.85*noise(i+9))*137
  const y=-8+8*sin(i*11)
  const col=g.createLinearGradient(0,y-h,0,y)
  col.addColorStop(0,'#0060ff00');col.addColorStop(.83,'#00cbff42');col.addColorStop(1,'#007bee00')
  path(g,[[dx+2,y-h],[dx-5,y],[dx+9,y]],col)
  if(i%2===0)flash(g,[dx,y-14-73*S(t,.30,.79)*noise(i+310)],3.3,'#d4ffff')
 }
 g.restore()
}
function sparks(g,geo,t){
 if(t<.27||t>1.055)return
 g.save()
 const P=plane(geo,t)
 for(let i=0;i<38;i++){
  const d=clamp((t-.302-.264*noise(i))/(.326+.219*noise(i+33)))
  if(!d||d>=1)continue
  const a=(i*.618%1)*tau
  const k=sin(d*PI)**.7,R=90+(1-(1-d)**2)*(32+noise(i+72)*67)
  const [x,y]=P([cos(a)*R,sin(a)*R*.794-d*56-17])
  const s=1+3.1*noise(i+90)
  if(i%3===0){
   aura(g,[x,y],s*3.1,cyan,.35*k)
   flash(g,[x,y],s*1.9*k,'#affaff')
  }else sliver(g,x,y,s*.7,s*2.08,d*4+i,k,i)
 }
 g.restore()
}
export function barrier(g,p,a,t){
 const geo=geometry(p,a)
 const v=W(t,0,.151,.575,.969)
 if(!v)return
 g.save()
 // Darken the distant arena only. Keep the HUD and foreground legible.
 g.fillStyle=alpha('1,6,25',v*.38)
 g.fillRect(0,79,1672,507)
 orbit(g,geo,t)
 wakes(g,t,geo)
 shield(g,geo,t,a.rank)
 sparks(g,geo,t)
 g.restore()
}
export function gather(g,p,a,t){
 const {source}=geometry(p,a)
 const v=W(t,0,.155,.224,.431)
 if(!v)return
 g.save();g.translate(...source);g.globalCompositeOperation='lighter'
 g.globalAlpha*=v
 const pulse=W(t,.086,.18,.194,.276)
 aura(g,origin,82,ice,.61);aura(g,origin,51,cyan,.31+.34*pulse)
 for(let i=0;i<15;i++){
  const q=clamp((t-.056*noise(i))/.198)
  const a=2.4*i+1.6*q
  const [x,y]=point(a,21+(1-q)*(27+noise(43+i)*48))
  sliver(g,x,y,1.9,5,a+.5*PI,1-q,i)
 }
 for(let i=0;i<2;i++){
  g.save();g.rotate(i?.83:-.58)
  g.scale(1,.32)
  const r=42-14*v+5*i
  for(let j=0;j<2;j++){
   const a=t*10+PI*j+i
   g.beginPath();g.arc(0,0,r,a,a+2.55)
   g.strokeStyle='#a0eaff';g.lineWidth=2;g.stroke()
  }
  g.restore()
 }
 g.scale(1,.092);aura(g,origin,94,white,.70*pulse)
 g.restore()
}
// Blue light on a silhouette comes from the same world location as the FX.
// This pass is clipped to the actual recipient and caster, never their neighbours.
export function bounce(g,p,a,t,i){
 const geo=geometry(p,a)
 if(i===0){
  const k=W(t,0,.156,.226,.459)
  aura(g,geo.source,115,cyan,k*.56)
 }
 if(i===a.aim){
  const k=W(t,.31,.419,.54,.88)
  aura(g,geo.center,192,cyan,k*.27)
  for(const sign of [-1,1])aura(g,add(geo.center,[sign*83,103]),74,ice,k*.36)
 }
}
export function foreground(g,p,a,t,red=false){
 const d=t-hit
 if(d<0||d>=.637)return
 const {center,ground:x,sign}=geometry(p,a)
 const k=red?1:W(d,0,.043,.384,.637)
 // The number is outside the silhouette. No additional hit is resolved here.
 const side=sign===1?-1:1
 const o=[x+side*156,red?352:center[1]+87-54*(1-(1-d/.637)**3)]
 g.save()
 g.globalAlpha*=k
 g.translate(...o)
 const u=red?1:1+.16*W(d,0,.084,.085,.219)
 g.scale(u,u)
 g.lineJoin='round';g.font='bold 43px "Liberation Serif",serif'
 g.textAlign='center';g.textBaseline='middle'
 g.strokeStyle='#031431';g.lineWidth=7
 g.shadowBlur=10;g.shadowColor='#0295ff'
 g.strokeText('+'+a.amount,0,0)
 g.shadowBlur=0;g.fillStyle='#b9ffff';g.fillText('+'+a.amount,0,0)
 g.restore()
}
