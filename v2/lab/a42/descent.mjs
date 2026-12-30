// First transfer the weight while the original shoes are planted. The
// standing assembly uses the live R2.1 layers, in world units relative to x.
// Then change to the illustration with the near palm open at the floor.
import {S,W,clamp,add,cos,sin,tau} from '../../../docs/simulations/a37-jewels.mjs'
import {spin} from '../a01/pose.js'

export const cut=.298
export const land=.476
const legs=[
 [[-18,459],[-51,499],[-78,547],[18,459],[44,495],[57,546],'#956b54'],
 [[-23,458],[-56,489],[-80,541],[12,458],[45,493],[66,544],'#271c29'],
 [[-19,461],[-55,498],[-81,543],[17,461],[52,496],[81,543],'#262135'],
 [[-22,458],[-56,495],[-79,544],[18,458],[53,495],[80,546],'#1f3823']
]
function joint(g,o,w,h,c){
 g.beginPath();g.ellipse(...o,w,h,0,0,tau);g.fillStyle=c;g.fill()
}
const length=([x,y],[u,v])=>Math.hypot(u-x,v-y)
const angle=([x,y],[u,v])=>Math.atan2(v-y,u-x)
export function solve(hip,knee,ankle,drop,side){
 const top=add(hip,[0,drop])
 const r=length(hip,knee),l=length(knee,ankle),d=length(top,ankle)
 const theta=angle(top,ankle)-side*Math.acos(Math.max(-1,Math.min(1,(r*r+d*d-l*l)/(2*r*d))))
 const mid=add(top,[r*cos(theta),r*sin(theta)])
 return {top,mid,thigh:theta-angle(hip,knee),shin:angle(ankle,mid)-angle(ankle,knee)}
}
export function bend(id,age){
 const v=S(age,.117,.378)
 const y=[30,32,28,30][id]*v
 const [a,b,c,d,e,f,shade]=legs[id]
 return {y,v,shade,bones:[[a,b,c,-1],[d,e,f,1]].map(([hip,knee,ankle,side])=>
  ({hip,knee,ankle,side,...solve(hip,knee,ankle,y,side)}))}
}
// A second image of a wrist would read as a detached hand. The elbow
// angle changes in the original arm layer, before any knee is cropped.
export function flinch(m,id,age){
 if(age<.108||age>=cut)return
 const k=S(age,.108,.323)
 if(id===1){
  m.lower+=.756*k;m.hand=spin(m.hand,m.elbow,.756*k)
  m.swing-=.193*k;m.tilt+=.362*k
 }else if(id===3){
  m.fore-=.486*k;m.palm=spin(m.palm,m.elbow,-.486*k)
  m.hair+=.213*k;m.tilt-=.292*k
 }else{
  const side=id===2?'L':'R',f=id===2?-.521:.7
  m[id===2?'ll':'rl']+=f*k
  m['palm'+side]=spin(m['palm'+side],m['elbow'+side],f*k)
  m.tilt+=(id===2?-.081:.305)*k
 }
}
export function crouch(make){
 const still=new Map()
 return function draw(g,x,id,age,standing,upper,relaxed){
  if(age<.117){standing(g);return}
  if(!still.has(id)){
   const photo=make(332,320),layer=photo.getContext('2d')
   layer.translate(166-x,-274);relaxed(layer)
   still.set(id,photo)
  }
  const {v,y,shade,bones}=bend(id,age)
  const photo=still.get(id)
  g.save();g.translate(x,0)
  function piece(pivot,target,rot,points){
   g.save();g.translate(...target);g.rotate(rot);g.translate(-pivot[0],-pivot[1])
   g.beginPath();g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();g.clip()
   g.drawImage(photo,-166,274);g.restore()
  }
  for(const {hip,knee,ankle,mid,top,thigh,shin,side} of bones){
   // Cut across, instead of along, each fold. Overlap the two pieces by
   // the width of the trouser seam. Keep the shoes on the floor.
   const cross=(q,w,k,bias)=>[-1,1].map(n=>add(q,[side*n*w,bias-n*w*k]))
   const A=cross(hip,18,.21,-5),B=cross(knee,20,.62,6),C=cross(knee,23,.62,-8)
   const hem=id===3?-18:id===0?(side<0?-1:-11):id===1?-6:-7
   const D=cross(ankle,24,.29,hem+1),E=cross(ankle,31,.29,hem-2)
   joint(g,add(mid,[-side*6,7]),11,11,shade)
   const z=add(mid,[-side*5,4])
   if(id===0||id===2){
    joint(g,z,11,11,id===0?(side<0?'#ab8469':'#dcc2af'):'#293044')
   }
   joint(g,top,13,14,shade)
   piece(ankle,ankle,0,[...E,[side*149,586],[side*28,586]])
   piece(ankle,ankle,shin,[...C,...D.reverse()])
   piece(hip,top,thigh,[...A,...B.reverse()])
  }
  if(id!==3){
   const h=[446,441,451][id]
   joint(g,[id===1?-9:0,458+y],24,13,shade)
   if(id===1)joint(g,[-14,445+y],26,17,shade)
   piece([0,h],[0,h+y],0,id===1?[[-41,h-9],[11,h-4],[23,h+18],[-7,h+33],[-41,h+17]]:[[-34,h-9],[32,h-9],[36,h+15],[5,h+32],[-22,h+21]])
  }
  const pitch=[.374,.495,.171,-.392][id]*v
  g.translate(0,453+y);g.rotate(pitch);g.translate(-x,-453)
  upper(g);g.restore()
 }
}

// All paths below are in original, uncropped *-fallen.webp pixels. Hold
// the weight-bearing boot in place. The supporting shin stays planted,
// the near palm reaches out from the cuff, the head follows at the neck.
// The head outline includes hair. No interpolation between silhouettes.
export const rig=[
 {cuff:[239,318],reach:-.913,skin:'#b1603b',
  arm:'M218 316Q237 308 263 313L267 325L266 390L281 420L306 450L311 472L220 474L224 444L224 416L222 379L217 322Z',
  knee:[348,307],neck:[269,100],
  head:'M95 0H411V146L301 143L282 111Q265 89 229 84L173 145L111 163Z',
  boot:'M277 320L412 287L450 363V476H310L307 445L293 431L276 420Z',
  collar:'#453347',shade:'#b99e8e',s:.42,pin:229,base:463,turn:.24},
 {cuff:[251,303],reach:-.957,skin:'#ab593a',
  arm:'M227 301Q250 291 278 300L281 313L288 396L304 421L322 441L332 450L325 470H231L237 420L235 391L228 341Z',
  knee:[351,298],neck:[298,103],
  head:'M248 0H453V167L358 144L323 147L295 102L272 72L226 48Z',
  boot:'M299 307L410 279L463 330V469H331L331 447L307 431Z',
  collar:'#673723',shade:'#292331',s:.446,pin:237,base:459,turn:.247},
 {cuff:[88,330],reach:.51,skin:'#aa4c32',
  arm:'M68 324L107 336L94 373L89 461H0V383L51 353Z',
  knee:[310,274],neck:[226,102],
  head:'M124 0H380V154L322 139L277 101Q198 68 142 108Z',
  boot:'M277 295L368 270L405 332V479H256L256 341Q276 318 277 295Z',
  collar:'#87172d',shade:'#30293d',s:.42,pin:224,base:466,turn:.239},
 {cuff:[194,333],reach:.831,skin:'#bd7245',
  arm:'M173 332Q195 324 215 329L211 380L207 431L212 468H120V435L159 403Z',
  knee:[99,290],neck:[170,127],
  head:'M28 0H389V189L314 181L241 163L191 126L153 121L123 141L28 131Z',
  boot:'M0 277L155 308L132 396L120 467H0Z',
  collar:'#90573b',shade:'#36442c',s:.425,pin:197,base:462,turn:-.241}
]
export function joints(id,t){
 const r=rig[id],sg=Math.sign(r.turn)
 const fall=clamp((t-cut)/(land-cut))
 const rem=1-.34*fall-.66*fall*fall
 const pitch=r.turn*rem
 const head=sg*(-.23*(1-S(t,cut,.56))+.075*W(t,.427,.617,.62,.939))
 const neck=spin(r.neck,r.knee,pitch)
 return {pitch,head,neck}
}
export function kneeling(make,Path2D,source,id){
 const r=rig[id]
 const layers={}
 const names=['head','boot','arm','body']
 for(const name of names){
  const c=make(source.width,source.height),g=c.getContext('2d')
  if(name!=='body')g.clip(new Path2D(r[name]))
  g.drawImage(source,0,0)
  g.globalCompositeOperation='destination-out'
  if(name==='body')for(const other of ['head','boot','arm'])g.fill(new Path2D(r[other]))
  layers[name]=c
 }
 return function draw(g,x,t){
  const {pitch,head,neck}=joints(id,t)
  g.save();g.translate(x,575);g.scale(r.s,r.s);g.translate(-r.pin,-r.base)
  function part(name,src,dst,k){
   g.save();g.translate(...dst);g.rotate(k);g.translate(-src[0],-src[1])
   g.drawImage(layers[name],0,0);g.restore()
  }
  if(t>=.94)g.drawImage(source,0,0)
  else{
   if(t<land)joint(g,r.knee,52,36,r.shade)
   joint(g,neck,54,33,r.collar)
   if(id===0)joint(g,add(neck,[-70,15]),48,21,r.collar)
   part('boot',r.knee,r.knee,0)
   const cuff=spin(r.cuff,r.knee,pitch)
   joint(g,cuff,19,17,r.skin)
   part('body',r.knee,r.knee,pitch)
   const angle=pitch+r.reach*(1-S(t,cut-.034,land+.032))
   part('arm',r.cuff,cuff,angle)
   part('head',r.neck,neck,pitch+head)
  }
  g.restore()
 }
}
