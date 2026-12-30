import {plate} from '../../v2/live/plates.mjs'
import {artId,shiftAt} from '../../v2/live/space.mjs'
// Independent articulated pieces traced on the original transparent Elixir
// combat sprite. The boots and legs always use the same world transform.
import {createRequire} from 'node:module'
import {cast} from '../../v2/lab/a2/cast.js'
import {lights} from '../../v2/lab/a2/currents.js'
import {scale,project,body} from './a39-actions.mjs'
import {aura,arc,tau,path,linear} from './a37-jewels.mjs'
const {createCanvas:make,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')

const parts={
 legs:'M11 414L177 311L182 288Q234 251 294 269L303 290L285 315L281 375L351 394L389 394L488 569L489 607L0 607L0 451Z',
 bag:'M279 290L305 284L396 298L402 388Q389 414 277 387L273 344Z',
 trunk:'M164 151L210 121L280 157L374 259L350 293L306 288L274 306L259 271Q224 269 179 296L166 279L170 214Z',
 upper:'M157 144Q193 140 201 189L176 246L154 282L125 294L117 279L104 252L138 193Z',
 fore:'M2 194L84 202L104 234L124 221L145 238L161 268L144 297L92 300L6 247Z',
 head:'M146 0L325 0L338 86L321 143L333 194L295 212L249 207L212 169L191 147L180 130L147 125Z',
 hair:'M207 49L242 86L295 84L308 66L388 94L429 171L380 254L338 247L309 219L281 209L253 205L245 169L202 161L185 130Z'
}
// The same decoded illustration appears in the idle and reaction layers
// in both rooms. Cut it once, release it with its owning set of images.
const shared=new WeakMap()
export function split(art){
 const cache={}
 for(const [id,d] of Object.entries(parts)){
  const c=make(art.width,art.height),g=c.getContext('2d')
  g.clip(new Path2D(d));g.drawImage(art,0,0)
  cache[id]=c
 }
 return cache
}
function healer(media){
 const art=media.tiles||media.elixir
 if(shared.has(art))return shared.get(art)
 const cache=media.tiles?null:split(art)
 const draw=(g,name)=>cache?g.drawImage(cache[name],0,0):plate(media,'care-'+name,g)
 const paint=(g,m)=>{
  g.save();g.translate(...project([0,0]));g.scale(scale,scale)
  const put=(name,base,loc,ang)=>{
   g.save();g.translate(...loc);g.rotate(ang);g.translate(-base[0],-base[1]);draw(g,name);g.restore()
  }
  function joint([x,y],w,h,c,angle=0){
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,angle,0,tau);g.fill()
  }
  draw(g,'legs')
  joint([241,290],52,17,'#24341f',-.169)
  joint([296,333],35,54,'#243221')
  joint(m.head,37,29,'#533020')
  put('trunk',body.hip,m.hip,m.lean)
  put('bag',body.strap,m.strap,m.bag)
  joint(m.shoulder,24,27,'#c7ab8e')
  joint(m.elbow,30,26,'#b19373',m.arm)
  put('upper',body.shoulder,m.shoulder,m.arm)
  put('fore',body.elbow,m.elbow,m.fore)
  put('head',body.neck,m.head,m.tilt)
  put('hair',body.neck,m.head,m.tilt+m.hair)
  g.restore()
 }
 shared.set(art,paint)
 return paint
}

const pants=[
 'M403 454L407 446Q429 436 459 449L477 462L497 483L487 502L444 486L415 496L386 481Z',
 '',
 'M1206 450Q1232 442 1258 450L1277 469L1293 492L1257 503L1224 493L1180 504L1178 480Z'
]
export function actors(l,art){
 const drawing=cast(l),elixir=healer(art)
 const lower=pants.map(d=>{
  if(!d)return
  const p=new Path2D(d)
  return g=>{g.save();g.clip(p);g.drawImage(art.arena,0,0);g.restore()}
 })
 function draw(g,p,a,i,localY=false){
  const id=artId(a,i)
  const [dx,dy]=shiftAt(a,i)
  g.save();g.translate(dx,localY?0:dy)
  if(id===3)elixir(g,p.elixir)
  else{
   if(id!==1){
    if(!l.fullLegs)lower[id](g)
    for(const f of l.feet.slice(id,id+2))f(g)
   }
   ;[drawing.guard,drawing.man,drawing.mage][id](g,[p.aegis,p.chronos,p.ember][id])
  }
  g.restore()
 }
 function items(g,p,a,s){
  for(const [i,id] of (a.rigs??a.slots).entries())if(id!==3&&s.life[i]){
   g.save();g.translate(...shiftAt(a,i));lights(g,p,[0,1,2].map(k=>k===id));g.restore()
  }
 }
 return {draw,items}
}
export function pedestal(g,x,color){
 g.save();g.translate(x,572);g.scale(1,.154)
 const shade=g.createRadialGradient(0,0,4,0,0,176)
 shade.addColorStop(0,'#000510f5');shade.addColorStop(.70,'#020619b0');shade.addColorStop(1,'#02142100')
 g.fillStyle=shade;g.fillRect(-177,-177,354,354)
 g.globalCompositeOperation='lighter'
 for(const [w,c] of [[47,'#067aed38'],[21,'#00bcff66'],[6,'#80faff'],[1.9,'#ffffff']]){
  arc(g,0,0,139,139,c,w)
 }
 g.restore()
 g.save();g.translate(x,530);g.scale(.4,1.43);g.globalCompositeOperation='lighter'
 aura(g,[0,0],86,color,.146)
 g.restore()
}
