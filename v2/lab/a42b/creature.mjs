import {jaw} from '../a41/jaws.mjs'
import {eyes} from '../a2/tracks.js'
import {pt} from '../a01/cuts.js'
import {spin} from '../a01/pose.js'
import {S,W,add,inter,path,stroke,linear,cos,sin,PI,aura} from '../../../docs/simulations/a37-jewels.mjs'
import {rest} from './motion.mjs'
import {mask,crown,fallen,back,torso,necks,limbs} from './plates.mjs'
import {rupture,shadow,slam,sparks} from './energy.mjs'

const center=[0,0]
export function fade(g,k,paint){
 if(k<=0)return
 g.save();g.globalAlpha*=Math.min(1,k);paint(g);g.restore()
}
const at=(g,src,dst,angle,paint)=>{
 g.save();g.translate(...dst);g.rotate(angle);g.translate(-src[0],-src[1]);paint(g);g.restore()
}
// Segmented throat, from the shoulder to the moving nape. Bend both
// tangents, then offset along the local normal for each ring of scales.
function throat(g,k,c){
 const i=k.i,middle=i===1,dir=i===0?-1:1
 const a=inter(add(c.crest,[[-85,-35],[-9,-33],[48,-35]][i]),
  [[796,305],[900,294],[978,321]][i],S(k.q,.24,1))
 const b=add(k.eye,spin([i===1?-31:-23*dir,i===1?10:4],center,k.angle))
 const rise=1-S(k.q,.035,.68)
 const u=add(a,[dir*(midArc(i,rise)),-64*rise+(1-rise)*(middle?22:14)])
 const v=add(b,[-dir*(middle?23:35),rise*(middle?-8:1)+(1-rise)*13])
 function point(t){
  const x=inter(a,u,t),y=inter(u,v,t),z=inter(v,b,t)
  return inter(inter(x,y,t),inter(y,z,t),t)
 }
 const prev=[]
 for(let j=0;j<=10;j++){
  const t=j/10,o=point(t),l=point(t-.003),r=point(t+.003)
  const angle=Math.atan2(r[1]-l[1],r[0]-l[0])+dir*PI/2
  const w=(middle?35:32)-12*t+1.6*sin(PI*t)
  const ring=[-1,-.82,-.38,-.16,.11,.44,.72,1].map((scale,z)=>{
   const x=w*scale,y=(z===3||z===6?3:0)+(-.4+(j%2))*.93
   return add(o,[cos(angle)*x+sin(angle)*y,sin(angle)*x-cos(angle)*y])
  })
  if(j){
   const palette=['#466989','#153c5c','#052339','#123e39','#a8c342','#c9df57','#56721b']
   const shade=['#abc9bf','#23618a','#05192a','#105356','#829e27','#bbd852','#344d19']
   for(let z=0;z<7;z++){
    const p=prev[z],q=prev[z+1],b=ring[z+1],a=ring[z]
    path(g,[p,a,b,q],palette[z],palette[z],.74)
    path(g,[q,b,a],shade[z])
   }
   stroke(g,[ring[4],ring[5],ring[6],ring[7]],'#223508c4',1.45)
   stroke(g,[prev[0],ring[0]],'#a1d9f9',1.4)
   if(j===3||j===6||j===9){
    const tip=add(ring[0],[-dir*14,-12])
    path(g,[prev[2],ring[1],tip,prev[0]],'#126548')
    path(g,[prev[0],ring[0],tip],'#91f683')
    stroke(g,[tip,ring[0]],'#e5ffc5',1.35)
   }
  }
  prev.splice(0,8,...ring)
 }
}
function midArc(i,rise){return i===1?24-67*rise:41-18*rise}
function face(g,k,clip,layer){
 const i=k.i
 at(g,eyes[i],k.eye,k.angle,ctx=>{
  const draw=h=>jaw(h,i,layer,k.open)
  // Same eyes, horns and articulated jaw from take A4.1.
  if(k.bridge<1)fade(ctx,1-k.bridge,draw)
  if(k.bridge>0)clip(ctx,crown[i],draw)
  ctx.translate(...eyes[i]);ctx.rotate([-.56,.41,.62][i])
  const dark=Math.max(k.dim,k.blink)
  if(dark>0){
   ctx.save();ctx.beginPath();ctx.ellipse(0,0,7.2,5.5,0,0,PI*2);ctx.clip()
   ctx.fillStyle='#061322';ctx.fillRect(-8,-6,16,dark*12)
   ctx.fillStyle='#264354';ctx.fillRect(-8,-6+dark*10,16,1.3);ctx.restore()
  }
  ctx.globalCompositeOperation='lighter'
  aura(ctx,center,22,'109,255,37',(.36+k.open*.38)*(1-dark))
 })
}
function joint(g,c){
 const [x,y]=c.crest
 // The upper arms overlap the shoulder sockets as the elbows give way.
 path(g,[[662,370],[704,301],[x-122,y-29],[x+59,y-24],[1026,318],[1046,355],[974,349],[916,342],[849,363],[764,338],[726,341]],'#061d27')
 path(g,[[716,307],[x-114,y-22],[x-60,y+28],[769,340]],'#0c3c39')
 path(g,[[915,288],[953,269],[1004,289],[1037,342],[972,323]],'#0c3b39')
 path(g,[[750,309],[787,284],[782,327]],'#32665a')
}
function support(g){
 // Keep the final upper-arm and head occlusions dark behind the heroes.
 path(g,[[564,358],[698,302],[759,292],[831,257],[974,295],[1111,348],[1103,361],[975,364],[807,376],[610,369]],linear(g,734,262,0,116,'#123b4c','#0b3937','#031224','#000913'))
 path(g,[[823,307],[873,265],[898,296],[868,327],[842,333]],'#123838')
 path(g,[[828,286],[869,269],[891,284],[880,292],[849,305]],'#154144')
 path(g,[[825,302],[848,286],[879,302],[873,321],[846,329]],linear(g,848,283,4,36,'#155052','#082a36'))
 path(g,[[808,328],[837,308],[868,332],[854,352],[822,355]],linear(g,830,305,7,44,'#103637','#041623'))
 path(g,[[788,312],[813,298],[783,340],[748,358],[752,335]],linear(g,767,307,3,44,'#1c4826','#7c9c24','#283917'))
 path(g,[[795,329],[842,300],[853,347],[818,364]],'#0a2737')
}
export function creature(l,victory,Path){
 const d=l.dragon,live=[d.neckL,d.neckC,d.neckR],clip=mask(Path)
 const plate=(g,p)=>clip(g,p,k=>k.drawImage(victory,0,0))
 function wing(g,w){
  const {i,fold:f,hinge,angle,dt}=w
  const source=i?d.wingR:d.wingL
  if(w.switch<1)fade(g,1-S(w.switch,.19,1),k=>{
   // Perspective of the spars rotating down about their horizontal hinge.
   k.translate(...hinge);k.rotate(angle);k.scale(1+.145*f,1-.655*f)
   k.translate(-pt.wings[i][0],-pt.wings[i][1]);source(k)
   if(i){
    // The R2.1 wing shares painted pixels with the right snout.
    // Continue the spar and its rim beneath the moving jaw.
    path(k,[[977,240],[963,225],[1010,202],[1042,185],[1072,166],[1082,184],[1070,220],[1051,231],[1005,251],[974,262]],'#071833')
    path(k,[[947,248],[983,218],[1013,206],[1064,181],[1039,224],[970,267]],linear(k,1012,218,10,38,'#1b3853','#0e2527','#081721'))
    path(k,[[955,243],[1000,212],[1045,201],[996,238]],'#304868')
    path(k,[[999,217],[1038,194],[1078,170],[1061,222],[1047,237],[1008,237]],'#04251e')
    path(k,[[992,216],[1046,189],[1076,166],[1068,198],[1038,224],[1006,229]],linear(k,1012,199,0,23,'#28496b','#0e1931'))
    path(k,[[991,216],[1047,186],[1078,164],[1054,192],[1026,211]],'#345376')
    stroke(k,[[950,246],[991,216],[1045,188],[1077,163]],'#a7c3e3',2.4)
   }
  })
  if(w.switch)fade(g,w.switch,k=>{
   k.translate(0,-w.lift-19*(1-w.switch))
   if(!i)path(k,[[454,328],[501,301],[516,321],[491,322]],'#072328')
   if(i)path(k,[[1146,327],[1185,317],[1194,354],[1161,347]],'#08232a')
   plate(k,back[i])
  })
  if(dt>0)slam(g,i?1170:500,348,dt,.52)
 }
 function skull(g,k){
  const {i,dt,bounce}=k
  if(k.rest<1)fade(g,1-S(k.rest,.68,1),h=>face(h,k,clip,live[i]))
  if(k.rest>0){
   const q=rest[i],p=add(k.eye,[(i===0?1:-1)*bounce*.28,0])
   fade(g,k.rest,h=>at(h,q,p,(i===0?1:-1)*bounce*.008+(i===1?.49:-.02)*(1-S(dt,-.18,.004)),b=>plate(b,fallen[i])))
  }
  slam(g,rest[i][0]+(i===0?-14:15),[384,392,382][i],dt,i===1?1.12:.87)
 }
 function throatLayer(g,k,c){
  const mix=S(k.dt,-.041,.051)
  const p=k.i
  if(k.bridge&&mix<1)fade(g,k.bridge*(1-mix),h=>throat(h,k,c))
  if(mix)fade(g,mix,h=>{
   if(p===2){
    path(h,[[925,315],[955,293],[981,292],[1017,315],[1051,344],[1041,363],[967,348]],linear(h,979,298,-3,49,'#112739','#1a5063','#092630','#061921'))
    path(h,[[950,316],[988,311],[1017,321],[1051,344],[1046,356],[965,342]],linear(h,954,315,-5,31,'#334615','#95ad28','#c3d349','#384712'))
    path(h,[[941,310],[965,289],[1000,301],[1039,324],[1010,318],[985,312]],'#103744')
    path(h,[[948,311],[974,300],[1008,309],[1030,322],[981,309]],'#215571')
    stroke(h,[[969,305],[986,310],[1018,314]],'#75b2b3',1.25)
    for(let j=0;j<4;j++)stroke(h,[[968+14*j,312+2*j],[960+14*j,324+4*j],[962+14*j,342+3*j]],'#27380e',2)
   }
   plate(h,necks[p])
  })
 }
 return function dragon(g,c,t){
  shadow(g,c,t)
  if(t<2.32)fade(g,1-S(t,1.52,2.32),k=>at(k,[693,305],[693,305],c.tail,d.tail))
  for(const w of c.wings)wing(g,w)
  const spread=S(t,1.97,2.38)
  if(spread)fade(g,spread,support)

  if(c.body<1)fade(g,1-c.body,k=>{
   joint(k,c)
   for(const i of [0,1]){
    const slide=S(t,i?1.31:.887,i?2.16:1.689)
    const v=S(slide,.749,.839),side=i?1:-1
    const base=i?[987,330]:[725,323],tip=i?[1052,386]:[674,386]
    if(slide){
     const x=base[0],y=base[1],u=tip[0]+side*93*slide
     path(k,[[x-side*64,y],[x,y-45],[u+side*22,360],[u,372],[x-side*34,349]],linear(k,x,y-46,0,93,'#245767','#0f3437','#02132a'))
    }
    const dest=add(tip,[side*slide*(i?86:119),-22*slide])
    if(v<1)fade(k,1-v,b=>at(b,tip,dest,side*slide*(-.31),h=>clip(h,i?'M1006 295L985 332L956 332L994 353L987 386L980 406H1160V260Z':'M572 247H753L742 334L728 408H571Z',d.legs)))
    if(v>0)fade(k,v,h=>plate(h,limbs[i]))
   }
  })
  if(c.body)fade(g,c.body,k=>{for(const p of limbs)plate(k,p)})
  // From rear to front. The long snouts clear the shoulders before their
  // next segment comes down. A landed head is never lifted with the chest.
  for(const i of [1,0,2]){
   const k=c.heads[i]
   if(i!==1||!k.front)throatLayer(g,k,c)
   if(!k.front)skull(g,k)
  }
  if(c.body<1)fade(g,1-S(c.body,.26,.88),k=>at(k,pt.crest,c.crest,c.tilt,b=>{
   d.chest(b);rupture(b,t,c)
  }))
  if(c.body)fade(g,S(c.body,.03,.68),k=>{
   plate(k,torso)
   aura(k,[867,246],83,'0,20,20',.92*(1-S(t,2.77,3.54)))
  })
  for(const i of [0,2,1]){
   const k=c.heads[i]
   if(k.front){
    if(i===1)throatLayer(g,k,c)
    skull(g,k)
   }
  }
  sparks(g,c,t)
 }
}
