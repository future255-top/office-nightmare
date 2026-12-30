import {plate} from '../../live/plates.mjs'
import {instruments,orrery,palmDial,brass} from './clock.mjs'
import {add,spin,tau} from '../a01/pose.js'
import {make,Path2D} from '../a41/scene.mjs'
import {sin,cos,aura,path,arc,glint} from '../../../docs/simulations/a37-jewels.mjs'

// Art-space hinges. The left forearm in the sheet is on the viewer's right.
const hip=[675,546],neck=[645,182],elbow=[916,485],bail=[156,684]
const half=627,start=[679,87],scale=338/1254
const toWorld=([x,y])=>[start[0]+scale*x,start[1]+scale*y]
const sleeve=casting=>casting?'L941 427L943 454L919 488L890 521':'L958 403L939 430L903 459L870 523'
const forearm=casting=>casting?'M859 541L863 502L887 468L912 447L940 426L962 404':'M847 530L884 465L939 404'
const masks=casting=>({
 fixed:'M333 526L470 531L544 492L700 480L796 499L851 593L930 610L1240 745L1254 1254H0V1010L176 954Q224 946 251 893Q283 841 259 766L245 733L285 624Z',
 jacket:'M0 0H476L474 181L575 193L608 182L636 161L690 167L731 193L762 56H990V380'+sleeve(casting)+'L841 547L797 501L751 522L703 555L637 541L565 520L516 555L396 517L321 486L275 615L248 643L227 684L110 683L65 642L32 443Z',
 face:'M442 0H762V190L698 195L680 194L629 202L582 180L501 177Z',
 hand:forearm(casting)+'L1020 358L1038 242L1254 221V524L1030 552L903 593Z',
 timepiece:'M0 678L220 678L242 710L259 765C285 844 255 904 198 938L167 953L0 954Z'
})
export function segments(art,casting){
 // The wider elbow rotation exposes the blue contour of the sleeve.
 // Keep the fold at the joint and the raised edge on the forearm.
 return Object.fromEntries(Object.entries(masks(casting)).map(([name,d])=>{
  const c=make(half,half),g=c.getContext('2d')
  // Release the clip and scale before filtering the extracted pixels.
  // Some canvas backends transform putImageData as well.
  g.save()
  g.imageSmoothingQuality='high';g.scale(.5,.5)
  if(name!=='fixed')g.clip(new Path2D(d))
  // Continue the gold seam behind the suspended watch as it swings.
  if(name==='fixed'){
   path(g,[[185,842],[286,733],[287,880],[180,987],[196,893]],'#38221e')
   path(g,[[236,775],[269,760],[277,791],[219,826]],'#fdaf42')
   path(g,[[181,981],[210,915],[223,938],[179,994]],'#bc6820')
   g.clip(new Path2D(d))
  }
  g.drawImage(art,0,0);g.restore()
  return [name,c]
 }))
}
// Position the entire articulated body by its neutral core. Uniform
// translation leaves every joint length, mask and local angle intact.
const pivot=toWorld([707,388])
export const displacement=field=>field?.boss?[field.boss[0]-pivot[0],field.boss[1]-pivot[1]]:[0,0]
function placed(k,field){
 if(!field?.boss)return k
 const d=displacement(field)
 for(const key of ['head','core','palm','grip','shoulder','elbow','fist','loop','watch'])k[key]=add(k[key],d)
 k.feet=k.feet.map(point=>add(point,d))
 return k
}
export function pose(t,gesture,field){
 const phase=t*tau/12
 const breath=sin(phase*3+.4),weight=sin(phase*2)
 // Optional additive joint angles for combat. Rest and cast share the
 // same pivots, mask edges and world coordinates.
 const heat=gesture?.heat??Number(!!field?.hot)
 const shift=[3*weight+(gesture?.x||0),-6*breath+5*heat+(gesture?.y||0)]
 const lean=.047*heat+.01*weight+.006*breath+(gesture?.lean||0)
 const pitch=.063*heat+.032*sin(phase*2-1.6)+.012*breath+(gesture?.pitch||0)
 const open=-.162*heat-.048*sin(phase*3-.5)-.021*weight+(gesture?.open||0)
 const swing=.083*sin(phase*7-.51)-lean+(gesture?.swing||0)
 const move=p=>add(spin(p,hip,lean),shift)
 const joint=(p,anchor,r)=>toWorld(move(spin(p,anchor,r)))
 return placed({heat,lean,pitch,shift,open,swing,head:joint([653,128],neck,pitch),
  core:toWorld(move([707,388])),palm:joint([1131,322],elbow,open),grip:joint([1105,397],elbow,open),
  shoulder:toWorld(move([874,341])),elbow:toWorld(move(elbow)),
  fist:toWorld(move([165,569])),loop:toWorld(move(bail)),watch:joint([139.5,815],bail,swing),
  feet:[[220,1230],[1028,1205]].map(toWorld)},field)
}
function at(g,[x,y],a,draw){
 g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);draw();g.restore()
}
function shadow(g,[x,y],rx,ry,power){
 g.save();g.translate(x,y);g.scale(rx,ry)
 const a=g.createRadialGradient(0,0,.01,0,0,1)
 a.addColorStop(0,'#08000b');a.addColorStop(.52,'#080211ce');a.addColorStop(1,'#0c001000')
 g.globalAlpha*=power;g.fillStyle=a;g.fillRect(-1,-1,2,2);g.restore()
}
// The intricate brass rim is stationary relative to the set. Keep a single
// small painted plate per colour, away from the hot per-frame path.
export function rims(){
 return [0,1].map(h=>{
  const c=make(616,396),g=c.getContext('2d')
  g.translate(-569,-71);orrery(g,0)
  if(h){
   g.globalCompositeOperation='source-atop'
   g.fillStyle='rgba(232,19,3,.56)';g.fillRect(569,71,616,396)
   g.globalCompositeOperation='lighter'
   arc(g,877,269,266,173,'#ff29118a',6,-3.3,.16)
   arc(g,877,269,220,143,'#ff5e237f',3,-3.3,.16)
  }
  return c
 })
 }
function halo(media){
 const layers=media?.tiles?null:rims()
 const rim=(g,i)=>layers?g.drawImage(layers[i],569,71):plate(media,'rim-'+i,g,569,71)
 return (g,t,heat,alpha)=>{
  g.save();g.translate(877,269);g.rotate(.01*sin(t*1.07));g.translate(-877,-269)
  g.globalAlpha*=alpha
  if(heat<1)rim(g,0)
  if(heat){
   g.save();g.globalAlpha*=heat;rim(g,1);g.restore()
  }
  g.globalCompositeOperation='lighter'
  for(let i=0;i<5;i++){
   const j=(i+.5)*Math.PI/5+.037*sin(t+i)
   glint(g,[877+267*cos(j),269-173*sin(j)],11+6*sin(3*t+i),heat>.5?'255,28,8':brass,.66)
  }
  g.restore()
 }
}
export function clockwork(art,casting=false,cached=false,media=null){
 const rim=cached?halo(media):null
 const part=media?.tiles&&casting?null:segments(art,casting),dial=instruments(make)
 const paint=(g,name,x,y,w)=>part?g.drawImage(part[name],x,y,w,w):plate(media,'boss-'+name,g,x,y,w/half)
 function draw(g,k,t,fx){
  if(fx?.elapsed!=null)t-=Math.max(0,fx.elapsed-.58)
  const heat=k.heat,red='255,12,4',dialFx={...fx,heat}
  const show=name=>paint(g,name,0,0,1254)
  g.save();g.translate(...start);g.scale(scale,scale)
  show('fixed')
  g.translate(...k.shift)
  at(g,hip,k.lean,()=>{
   path(g,[[589,157],[640,126],[684,164],[686,211],[614,205]],'#633d26')
   path(g,[[845,464],[907,420],[942,466],[926,539],[853,524]],'#221624')
   if(casting)path(g,[[890,442],[938,419],[954,468],[948,505],[899,539],[870,507]],'#201a28')
   show('jacket')
   at(g,neck,k.pitch,()=>{
    show('face')
    g.save();g.globalCompositeOperation='lighter'
    if(heat){
     aura(g,[655,126],104,red,.76*heat)
     glint(g,[635,126],28,red,heat);glint(g,[681,126],24,red,heat)
    }
    aura(g,[633,127],46,brass,.58);aura(g,[681,126],38,brass,.53)
    g.restore()
   })
   at(g,elbow,k.open,()=>show('hand'))
   dial(g,t,false,dialFx)
   at(g,bail,k.swing,()=>{
    show('timepiece');dial(g,t,true,dialFx)
   })
  })
  g.restore()
 }
 function frame(g,t,marked,gesture,field){
  g.save();g.translate(...displacement(field))
  const k=pose(t,gesture,{hot:field?.hot})
  if(rim)rim(g,t,k.heat,gesture?.halo??1)
  else orrery(g,t)
  const opacity=gesture?.opacity??1
  g.globalAlpha*=opacity
  if(marked){
   arc(g,875,410,269,41,'#ffa424',7);arc(g,875,410,269,41,'#fffada',2)
  }
  g.save()
  // Reflection fades into the foreground. Only the shoes and shins
  // are bright enough to reflect in the polished inlay.
  g.save();g.beginPath();g.rect(676,415,368,86);g.clip()
  g.translate(0,832);g.scale(1,-1)
  g.globalAlpha*=.132
  paint(g,'fixed',start[0],start[1],338)
  g.restore()
  shadow(g,[864,413],187,23,.85)
  for(const foot of k.feet)shadow(g,foot,41,7,.99)
  draw(g,k,t,gesture)
  g.globalCompositeOperation='lighter'
  const ruby='255,16,2'
  if(k.heat){
   aura(g,k.core,99,ruby,k.heat*(.39+.08*sin(4*t)))
   arc(g,...k.core,28,28,'rgba(255,24,7,'+k.heat+')',3)
   aura(g,k.watch,59,ruby,.366*k.heat)
   arc(g,...k.watch,27,27,'rgba(255,19,4,'+k.heat+')',3)
  }
  if(gesture?.burst)glint(g,k.core,96*gesture.burst,ruby,gesture.burst)
  aura(g,k.core,57,brass,.15+.04*sin(t*tau/4))
  glint(g,add(k.watch,[-18,-20]),9+2*cos(t*tau/3),brass,.75)
  g.restore()
  const light=gesture?.light??1
  if(light>0){
   g.save();g.globalAlpha*=light;palmDial(g,k.palm,t,k.heat);g.restore()
  }
  g.restore()
  return placed(k,field)
 }
 frame.body=(g,t,gesture,field)=>{
  g.save();g.translate(...displacement(field));draw(g,pose(t,gesture,{hot:field?.hot}),t,gesture);g.restore()
 }
 return frame
}
