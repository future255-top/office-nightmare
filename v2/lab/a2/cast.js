import {actors} from '../a01/players.js'
import {pt} from '../a01/cuts.js'
import {aura} from '../a01/spell.js'
import {aegis as a,ember as e,eyes,wave} from './tracks.js'
function place(c,draw,[u,v],[x,y],angle=0){
 c.save();c.translate(x,y);c.rotate(angle);c.translate(-u,-v);draw(c);c.restore()
}
function oval(c,x,y,rx,ry,col,angle=0){
 c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=col;c.fill()
}
export function cast(layers){
 const {a:A,e:E,dragon:d}=layers
 const {man}=actors(layers)
 const wings=[d.wingL,d.wingR],heads=[d.neckL,d.neckC,d.neckR]
 function guard(c,p){
   place(c,A.back,a.left,p.left,p.lu)
   oval(c,...p.elbowL,9,8,'#393241')
   place(c,A.fist,a.elbowL,p.elbowL,p.ll)
   oval(c,430,440,27,6,'#4e3535')
   oval(c,...p.head,9,8,'#8e4d32')
   place(c,A.shirt,a.waist,p.waist,p.lean)
   oval(c,...p.right,11,11,'#746780')
   place(c,A.sleeve,a.right,p.right,p.ru)
   oval(c,...p.elbowR,13,10,'#4b4358')
   place(c,A.fore,a.elbowR,p.elbowR,p.rl)
   place(c,A.head,a.neck,p.head,p.tilt)
   place(c,A.hair,a.hair,p.hair,p.tail)
 }
 function mage(c,p){
   place(c,E.back,e.left,p.left,p.lu)
   oval(c,...p.elbowL,10,9,'#510b23')
   place(c,E.fist,e.elbowL,p.elbowL,p.ll)
   // The hem stays on the pelvis. Let the fabric stretch between the
   // anchored waist and the moving shoulders, keeping the collar registered.
   const [x,y]=e.waist,angle=p.lean,s=Math.sin(angle),k=Math.cos(angle)
   const neckY=e.neck[1]-y
   c.save();c.translate(x,y)
   c.transform(1,0,-s+(p.waist[0]-x)/neckY,k+(p.waist[1]-y)/neckY,0,0)
   c.translate(-x,-y);E.shirt(c);c.restore()
   oval(c,...p.right,8,7,'#761731')
   place(c,E.high,e.right,p.right,p.ru)
   oval(c,...p.elbowR,11,8,'#55172a')
   place(c,E.fore,e.elbowR,p.elbowR,p.rl)
   const scarf=[E.knot,E.middle,E.end]
   for(let j=2;j>=0;j--){
     let {src,dst,angle}=p.scarf[j]
     place(c,scarf[j],src,dst,angle)
   }
   place(c,E.collar,e.waist,p.waist,p.lean)
   place(c,E.head,e.neck,p.head,p.tilt)
 }
 function dragon(c,p,t){
   place(c,d.tail,[693,305],[693,305],p.tail)
   for(let i=0;i<2;i++)place(c,wings[i],pt.wings[i],pt.wings[i],p.wings[i])
   d.legs(c)
   oval(c,807+p.chest[0],299+p.chest[1],31,35,'#0e2422')
   for(const i of [1,0,2]){
     const h=p.heads[i]
     place(c,ctx=>{
       heads[i](ctx)
       ctx.save();ctx.translate(...eyes[i]);ctx.rotate([-.56,.41,.62][i])
       if(h.blink>.002){
         ctx.beginPath();ctx.ellipse(0,0,6.9,5,0,0,Math.PI*2);ctx.clip()
         ctx.fillStyle='#061322';ctx.fillRect(-8,-5,16,h.blink*10.4)
         ctx.fillStyle='#214037';ctx.fillRect(-8,-5+h.blink*10,16,.65)
       }
       ctx.globalCompositeOperation='lighter'
       aura(ctx,[0,0],14,'80,255,42',(.33+.17*wave(t,4,i*1.35))*(1-h.blink))
       ctx.restore()
     },h.src,h.dst,h.angle)
   }
   place(c,d.chest,pt.crest,p.crest)
   c.save();c.globalCompositeOperation='lighter'
   aura(c,p.crest,54,'74,255,51',.12+.09*p.breath)
   c.restore()
 }
 return {guard,mage,man,dragon}
}
