import {jaw} from '../a41/jaws.mjs'
import {eyes} from '../a2/tracks.js'
import {pt} from '../a01/cuts.js'
import {S,inter,path,stroke,linear,PI,aura} from '../../../docs/simulations/a37-jewels.mjs'
import {rest,chestAt} from './motion.mjs'
import {mask,crown,fallen,back,torso,necks,limbs,mantle,collars,mandible} from './plates.mjs'
import {rupture,shadow,slam,sparks} from './energy.mjs'
import {neck,arm,chest} from './scales.mjs'
const center=[0,0]
export function fade(g,k,paint){
 if(k<=0)return
 g.save();g.globalAlpha*=Math.min(1,k);paint(g);g.restore()
}
const at=(g,src,dst,angle,paint)=>{
 g.save();g.translate(...dst);g.rotate(angle);g.translate(-src[0],-src[1]);paint(g);g.restore()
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
export function creature(l,victory,Path,lit=true){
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
   k.translate(0,-9*(1-w.switch))
   if(!i)path(k,[[454,328],[501,301],[516,321],[491,322]],'#072328')
   if(i)path(k,[[1146,327],[1185,317],[1194,354],[1161,347]],'#08232a')
   plate(k,back[i])
  })
  if(dt>0)slam(g,i?1170:500,348,dt,.36)
 }

 function mouth(g,k){
  if(!k.bite)return jaw(g,k.i,live[k.i],k.open)
  // Rotate just the lower jaw towards the upper row of teeth. Paint the
  // inside of the closing mouth, so the neck behind it stays continuous.
  const hinge=[895,141],a=-.943*k.bite
  const gap=new Path('M793 67 H962 V215 H793 Z M887 139 L903 138 L933 137 L940 143 L948 187 L916 190 L882 163 L867 150 L878 144Z')
  g.save();g.clip(gap,'evenodd');live[1](g);g.restore()
  path(g,[hinge,[932,137],[926,143+23*(1-k.bite)],[910,145+17*(1-k.bite)],[896,147]],linear(g,900,138,0,28,'#03141a','#036024','#22431a'))
  at(g,hinge,hinge,a,b=>clip(b,mandible,live[1]))
  path(g,[[861,134],[876,133],[897,139],[892,147],[882,151],[868,144]],linear(g,872,133,2,18,'#092836','#0b1626','#172934'))
  path(g,[[868,137],[896,139],[887,149],[878,146]],'#605f13')
  path(g,[[882,141],[896,139],[892,145],[884,146]],'#d6d946')
  stroke(g,[[866,135],[885,135],[893,138]],'#224261',1.25)
 }
 function skull(g,k){
  const i=k.i
  // Both drawings of the jaw share the very same eye AND nape. The
  // head rotation to close the mouth is over before contact with the floor.
  if(k.shut<1)fade(g,1-S(k.shut,.27,.87),z=>at(z,eyes[i],k.eye,k.angle,ctx=>{
   const draw=h=>mouth(h,k)
   if(k.blend<1)fade(ctx,1-k.blend,draw)
   clip(ctx,crown[i],draw)
   ctx.translate(...eyes[i]);ctx.rotate([-.56,.41,.62][i])
   const dark=Math.max(k.dim,k.blink)
   if(dark>0){
    ctx.save();ctx.beginPath();ctx.ellipse(0,0,7.2,5.5,0,0,PI*2);ctx.clip()
    ctx.fillStyle='#061322';ctx.fillRect(-8,-6,16,dark*12)
    ctx.fillStyle='#264354';ctx.fillRect(-8,-6+dark*10,16,1.3);ctx.restore()
   }
   ctx.globalCompositeOperation='lighter'
   if(lit)aura(ctx,center,22,'109,255,37',(.36+k.open*.38)*(1-dark))
  }))
  if(k.shut>0)fade(g,S(k.shut,0,.62),h=>at(h,rest[i],k.eye,k.faceAngle,b=>plate(b,fallen[i])))
 }
 function head(g,k){
  neck(g,k)
  skull(g,k)
 }
 function foreleg(g,a){
  const {i,slide,paw}=a
  const src=i?[1047,385]:[672,386]
  arm(g,a)
  const shape=i?'M1031 363L1056 358L1101 358L1111 405H980V365Z':'M620 363L672 358L704 366L734 370V409H615Z'
  const sweep=i?-.065:.086
  at(g,src,paw,slide*sweep,b=>clip(b,shape,d.legs))
 }
 function plateMail(g,c,t){
  const pitch=c.pitch
  const onPlate=draw=>at(g,pt.crest,c.crest,c.tilt,b=>{
   // The upright breast armour recedes as its top edge rolls toward us.
   b.translate(901,278);b.scale(1-.075*pitch,1-.207*pitch);b.translate(-901,-278)
   draw(b)
  })
  onPlate(b=>{
   const s=S(t,1.574,1.738)
   // Keep the two shoulder glyphs in their own local frames until they
   // coincide with the painted collars. Neither glyph is drawn twice.
   if(s<1)fade(b,1-S(s,.56,1),k=>{
    for(const [i,shape] of ['M688 210H847L850 275L819 313L768 364L697 329Z','M947 215H1017L1015 331L978 344L940 315L945 284Z'].entries()){
     const from=i?[975,257]:[810,259]
     const to=i?[978,288]:[824,286]
     const u=S(t,.865,1.643)
     at(k,from,inter(from,to,u),i?.18*u:.26*u,h=>clip(h,shape,d.chest))
    }
   })
   if(s)fade(b,S(s,.1,.76),k=>{
    k.translate(901,278)
    k.scale(1/(1-.075*pitch),1/(1-.207*pitch))
    k.rotate(-c.tilt);k.translate(-868,-246)
    plate(k,collars)
   })
  })
  // The central neck passes in front of the right collar, with its
  // socket behind the crest even as the head crosses the shoulder.
  neck(g,c.heads[1])
  onPlate(b=>{
   clip(b,'M846 235L868 247L917 247L949 235L942 270L959 269L942 302L925 312L904 334L873 313L853 303L837 271L855 278Z',d.chest)
   if(lit)rupture(b,t,c)
  })
 }
 function body(g,c,t){
  chest(g,c)
  for(const a of c.arms)foreleg(g,a)
  if(t<.86)fade(g,1-S(t,.3,.86),k=>{
   clip(k,'M618 406L622 356L715 238L752 259L747 329L766 360L755 406ZM970 406V337L1007 292L1128 341V406Z',d.legs)
  })
  const weight=S(t,1.611,1.901)
  if(weight)fade(g,weight,k=>at(k,[868,246],c.crest,0,b=>plate(b,mantle)))
  // Front armour and skulls never change depth order during the fall.
  for(const i of [0,2])neck(g,c.heads[i])
  plateMail(g,c,t)
  for(const i of [0,2,1])skull(g,c.heads[i])
 }
 function floor(g,c,t){
  // The head and neck silhouettes have already reached these exact
  // landmarks. Keep at least one of the two silhouettes fully opaque.
  support(g)
  for(const p of [...limbs,torso,...necks,...fallen])plate(g,p)
  if(lit)aura(g,[867,246],83,'0,20,20',.87*(1-S(t,2.77,3.54)))
 }
 function anatomy(g,c,t){
  if(c.body<1)fade(g,1-S(c.body,.62,1),k=>body(k,c,t))
  if(c.body)fade(g,S(c.body,0,.62),b=>floor(b,c,t))
 }
 function dragon(g,c,t){
  shadow(g,c,t)
  if(t<2.32)fade(g,1-S(t,1.24,2.18),k=>at(k,[693,305],[693-30*c.bend,305+19*c.bend],c.tail,d.tail))
  for(const w of c.wings)wing(g,w)
  anatomy(g,c,t)
  // Single impulse travelling out from the chest. No head bounces.
  slam(g,844,386,t-chestAt,1.24)
  sparks(g,c,t)
 }
 dragon.anatomy=anatomy
 dragon.branch=head
 return dragon
}
