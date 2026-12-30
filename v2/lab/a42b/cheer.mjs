import {shiftAt,artId,feetAt} from '../../live/space.mjs'
import {cast} from '../a2/cast.js'
import {spin} from '../a01/pose.js'
import {add,S,W,inter,arc,glint,PI,sin,rgb} from '../../../docs/simulations/a37-jewels.mjs'
import {aegis,ember} from '../a2/tracks.js'
import {mask,victoryFists} from './plates.mjs'
import {fade} from './creature.mjs'

// A half-beat after the last wing hits, the spell lights go out, the
// fingers close and each elbow leads its own salute. Soles stay planted.
export function lift(p,t){
 const a=p.aegis,c=p.chronos,e=p.ember
 const A=S(t,2.833,3.237),B=S(t,2.758,3.186),C=S(t,2.875,3.277)
 const spring=W(t,2.985,3.159,3.188,3.332)
 function arm(m,f,q,side,alpha,beta,dx,dy){
  const upper=side==='L'?'lu':'ru',lower=side==='L'?'ll':'rl',root=side==='L'?'left':'right'
  m[root]=add(m[root],[dx*q,dy*q])
  m[upper]+=(alpha-m[upper])*q
  m[lower]+=(beta-m[lower])*q
  const joint=(v,u,x,n)=>add(x,spin([v[0]-u[0],v[1]-u[1]],[0,0],n))
  m['elbow'+side]=joint(f['elbow'+side],f[root],m[root],m[upper])
  m['palm'+side]=joint(f['palm'+side],f['elbow'+side],m['elbow'+side],m[lower])
 }
 arm(a,aegis,A,'R',-2.373,-1.536,2,-16)
 arm(a,aegis,A,'L',-.033,-.316,-6,-2)
 a.head=add(a.head,[-12*A,-3*A]);a.hair=add(a.hair,[-12*A,-3*A])
 a.tilt-=A*.107;a.tail+=A*.12
 arm(e,ember,C,'L',2.183,1.635,-1,-13)
 arm(e,ember,C,'R',-1.98,-.402,8,-15)
 e.head=add(e.head,[14*C,-4*C]);e.tilt-=.11*C
 for(let j=0;j<3;j++){
  const item=e.scarf[j]
  item.angle-=S(t,2.838+j*.037,3.264+j*.037)*[.58,.394,.174][j]
  if(j<2){
   const next=e.scarf[j+1]
   next.dst=add(item.dst,spin([next.src[0]-item.src[0],next.src[1]-item.src[1]],[0,0],item.angle))
  }
 }
 c.head=add(c.head,[-6*B,-6*B]);c.tilt-=.129*B
 c.base[1]-=B*3.2;c.shoulder=add(c.shoulder,[-1*B,-15*B])
 c.upper+=(-2.024-c.upper)*B;c.lower+=(-1.615-c.lower)*B
 c.elbow=add(c.shoulder,spin([18,30],[0,0],c.upper))
 c.hand=add(c.elbow,spin([42,2],[0,0],c.lower))
 c.expose=B;c.farHand=inter(c.farHand,[751,460],B)
 c.swing+=.16*spring
 return [A,B,C]
}
export function champions(l,art,Path){
 const clip=mask(Path)
 let closed=0,far=0
 const hand=(i,layer,shape,pos,origin,rot)=>g=>{
  if(!closed)return layer(g)
  clip(g,shape,layer)
  fade(g,1-closed,h=>layer(h))
  fade(g,closed,h=>{
   h.translate(...pos);h.rotate(rot);h.translate(-origin[0],-origin[1])
   clip(h,victoryFists[i],v=>v.drawImage(art.victory,0,0))
  })
 }
 const player=cast({...l,
  layer:shape=>{
   const draw=l.layer(shape)
   if(!shape.startsWith('M884 423'))return draw
   return g=>fade(g,1-far,draw)
  },
  a:{...l.a,fore:hand(0,l.a.fore,'M436 402H493V457H436Z',[500,430],[484,314],1.44)},
  man:{...l.man,fore:hand(1,l.man.fore,'M832 390H887V451H832Z',[894,428],[865,297],1.54)},
  e:{...l.e,fist:hand(2,l.e.fist,'M1160 405H1206V466H1160Z',[1152,442],[1196,313],-1.455)}
 })
 return (g,p,t,group,life)=>{
  closed=S(t,2.755,2.859);far=S(t,2.977,3.072)
  if(t>2.72)lift(p,t)
  for(const slot of group.order){
   const i=artId(group,slot),key=['aegis','chronos','ember'][i]
   g.save();g.translate(...shiftAt(group,slot))
   if(!life[slot])g.globalAlpha*=.27
   if(i!==1)for(const foot of l.feet.slice(i,i+2))foot(g)
   if(i===1&&far)fade(g,far,b=>{
    b.translate(...p.chronos.farHand);b.translate(-751,-461)
    clip(b,victoryFists[4],k=>k.drawImage(art.victory,0,0))
   })
   ;[player.guard,player.man,player.mage][i](g,p[key])
   g.restore()
  }
 }
}
export function rings(g,t,group,life){
 for(const slot of group.order){
  if(!life[slot])continue
  const i=group.pos[slot],[x,y]=feetAt(group,slot)
  const u=S(t,2.69+.06*i,3.238+.05*i)
  if(!u)continue
  const a=PI*.5+PI*u
  g.save();g.globalCompositeOperation='lighter'
  for(const [w,c] of [[15,'#fe6c0123'],[7,'#ffb10b84'],[2.62,'#ffebc9']]){
   arc(g,x,y+4,136,24,c,w,PI-a,a)
  }
  for(const v of [PI-a,a])glint(g,[x+Math.cos(v)*136,y+4+sin(v)*24],30,'255,158,12',.79)
  g.restore()
 }
}
