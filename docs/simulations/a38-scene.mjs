import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {artwork} from '../../v2/live/boot.mjs'
import {display,prepared,W,H} from '../../v2/live/display.mjs'
import {stage} from '../../v2/live/effects.mjs'
import {cast} from '../../v2/lab/a2/cast.js'
import {lights} from '../../v2/lab/a2/currents.js'
import {seal} from './k26-design.mjs'
import {pose,examples,state,footX,source,focus,sockets,shoulders} from './a38-actions.mjs'
import {S,W as gate,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
  zero,glint,line,arc,curve,flame,gold,red,sun,shine,sparkle,fire,flicker,strip,spurt,emberRing} from './a38-fire.mjs'
import {fracture,overheat,fuse,cover} from './a38-cards.mjs'
import {meltdown} from './a38-collapse.mjs'
const {createCanvas:make,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

const spells={w:fracture,h:overheat,p:fuse,C:cover,'!2':meltdown}
export function coals(g,p,a,t){
 const b=focus(a,p),at=sockets(p,a),flow=a.flow??t
 const dt=t-a.tick
 const ready=Number.isFinite(dt)
 for(const i of [0,1,2,3]){
  const index=i-a.before.fire.length
  if(index>=a.burn.length)continue
  const born=index<0?-.75:a.id==='!2'?(index===0?2.676:2.842):a.id==='h'?(index===0?.48:.64):a.hit
  if(t<born)continue
  const k=S(t,born,born+.12),shift=ready?S(dt,.178,.578):0
  let c=at[i],v=1
  if(i===0&&ready){
   const u=S(dt,-.224,0)
   c=curve(c,b,u,-6,-37)
   v=1+.495*gate(dt,-.574,-.243,-.14,.026)-S(dt,-.003,.061)
   if(dt>.076)continue
  }
  if(i>0)c=curve(c,at[i-1],shift,0,-52)
  const grade=(a.before.fire[i]??a.burn[index])===5?2:1
  g.save();g.globalAlpha*=k
  shine(g,c,64)
  emberRing(g,c[0],c[1]+13,38,v,flow)
  fire(g,c,25*v,flow+i*1.49,grade,.047*sin(flow*8),a.sheet)
  flicker(g,c,29,81,flow+i*.7,13,1.56,a.sheet)
  g.restore()
 }
 if(!ready)return
 // The passive turns the oldest available dose into a miniature furnace.
 // The core pulse is visual only, the resolver already applied the +1 once.
 if(a.core&&dt>-.603&&dt<.256){
  const k=gate(dt,-.603,-.391,.048,.224)
  const c=curve(at[0],b,S(dt,-.224,0),-6,-37),r=k*(42+10*sin(10*dt))
  g.save();g.globalAlpha*=k
  for(let j=0;j<3;j++){
   const h=t*6+j*tau/3
   g.save();g.translate(...c);g.rotate(h)
   const z=(angle,f)=>point(angle,r*f)
   path(g,[z(-.298,.71),z(.33,1.32),z(.917,1.362),z(1.575,.798),z(.65,.975)],'#b42604','#ffef72',2)
   path(g,[z(-.298,.71),z(.33,1.32),z(.65,.975)],'#fff185')
   sparkle(g,z(.918,1.361),11*k)
   g.restore()
  }
  sparkle(g,c,23*k)
  g.restore()
 }
 spurt(g,b,dt,137,32,.556)
 if(dt>0&&dt<.77){
  const k=gate(dt,0,.068,.25,.739)
  g.save();g.globalAlpha*=k
  for(let j=0;j<5;j++)fire(g,add(b,[(j-2)*24,28+11*cos(j*4)]),18+11*cos(j*3)**2,t+j*.329,1,(j-2)*.162)
  flicker(g,b,97,135,t,27,1.416)
  g.restore()
 }
}
function number(g,text,x,y,dt,span=.72,kind=0,red=false){
 if(!Number.isFinite(dt)||dt<0||dt>span)return
 g.save()
 const k=red?1:gate(dt,0,.041,span*.59,span)
 const f=red?1:1+.16*gate(dt,0,.067,.095,.196)
 g.globalAlpha*=k;g.translate(x,red?y:y-37*(1-(1-dt/span)**3));g.scale(f,f)
 g.lineJoin='round';g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+[54,41,31,43][kind]+'px "Liberation Serif",serif'
 g.lineWidth=7.8
 g.strokeStyle=['#540706','#5d1a02','#341202','#092650'][kind]
 g.shadowColor=['#ff3a00','#fb560a','#d63902','#019ee8'][kind]
 g.shadowBlur=9;g.strokeText(text,0,0);g.shadowBlur=0
 g.fillStyle=['#fff5c3','#ffe092','#ffedb9','#d5ffff'][kind]
 g.fillText(text,0,0)
 g.restore()
}
function marks(g,a,p,t,red){
 const h=focus(a,p),x=h[0]+176,y=h[1]+6
 if(a.id==='w')number(g,a.intent.force+' → '+a.plan.force,x+19,y,t-a.hit,.823,1,red)
 if(a.power)number(g,'−'+a.power,x,y,t-a.hit,.754,0,red)
 if(a.tick){
  if(a.core)number(g,'+1',h[0]-156,y-25,t-a.tick+(red?0:.482),red?.62:.576,1,red)
  number(g,'−'+a.strike.tick,x,y,t-a.tick,.732,0,red)
 }
 for(const [i,n] of a.extra.entries())if(n)
  number(g,'+'+n,footX[i]+[-152,147,153][i],387,t-a.finish,.77,3,red)
 if(a.counter){
  for(const [i,n] of a.block.entries())if(n)number(g,'Blok '+n,footX[i]+[-142,152,152][i],368,t-a.impact,.493,2,red)
  number(g,'−'+a.strike.echo,x,y,t-a.counter,.795,0,red)
 }
}
export function decorate(g,p,a,t){
 const b=focus(a,p),o=source(p)
 const ult=a.id==='!2'
 const k=ult?gate(t,.01,.593,2.52,3.669):gate(t,.006,.197,a.finish+.04,a.finish+.72)
 const h=a.counter?gate(t,.86,1.35,2.144,2.925):0
 const v=a.tick?gate(t,a.tick-.588,a.tick-.276,a.tick+.084,a.tick+.763):0
 g.save()
 g.fillStyle='rgba(6,1,16,'+Math.max(k*(ult?.625:.365),h*.386,v*.29)+')'
 g.fillRect(0,79,W,507)
 g.translate(b[0],480);g.scale(1.257,.489)
 aura(g,zero,ult?385:178,red,ult?.89*k:.352*Math.max(k,h,v))
 g.restore()
 if(ult&&k){
  g.save();g.globalAlpha*=k
  for(let i=0;i<18;i++){
   const age=(i*1.351+(a.flow??t)*.55)%1,r=.255+.751*N(i)
   const x=405+N(i+94)*982
   flicker(g,[x,558],21,196*r,(a.flow??t)*1.423+i*.3819,4,1,a.sheet)
   g.save();g.translate(x,507);g.scale(.127,.97)
   aura(g,[0,0],143,flame,.376*(.35+.65*sin(PI*age)))
   g.restore()
  }
  g.restore()
 }
 spells[a.id](g,p,a,t)
 coals(g,p,a,t)
}
export async function scene(dir){
 const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
 for(const [k,file] of Object.entries(artwork.canvas))art[k]=await loadImage(resolve(dir,file))
 const cases=examples(),l=prepared(art),actors=cast(l),empty=()=>{}
 let current
 const background=stage(make,l,{guard:empty,man:empty,mage:empty,dragon(g){actors.dragon(g,current.hydra,current.t)}})
 const figures=[actors.guard,actors.man,actors.mage],keys=['aegis','chronos','ember']
 const layer=make(W,507),actor=layer.getContext('2d')
 const hud=make(W,H),dummy=make(2,2).getContext('2d')
 const hudDraw=display(make,Path2D,art,{hud,damage:empty,loan:empty})
 let last
 function overlay(g,a,t,red){
  const s=state(a,t)
  if(s!==last){
   const run={s,prize:a.prize,reward:null}
   const ctx=a.demo?{...a.ctx,a:{...a.ctx.a,up:k=>k===a.key}}:a.ctx
   hudDraw(dummy,{ctx,run,fx:null,key:t<0&&a.id!=='!2'?a.key:null,ult:t<0&&a.id==='!2'?2:null,info:null,reduced:true},1.6,0)
   last=s
  }
  g.drawImage(hud,0,0)
  if(a.core){
   const dt=t-a.tick,k=red?Number(dt>=0&&dt<.62):gate(dt,-.598,-.289,.166,.637)
   if(k>.01){
    seal(g,2,1132,605,21,k)
    if(!red)glint(g,[1132,605],35,gold,k*.67)
   }
  }
 }
 function draw(g,a,t,{time=t+1.6,red=false,detail=false,bodyOnly=false}={}){
  const p=pose(a,t,time,red),s=state(a,t)
  current=p
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  if(!bodyOnly){
   background(g,{...s,life:[0,0,0]},null,0,red?1.6:time,red,null)
   if(!red)decorate(g,p,a,t)
  }
  actor.clearRect(0,0,W,507)
  actor.save();actor.translate(0,-79)
  for(const [i,fn] of figures.entries()){
   if(bodyOnly&&i!==2)continue
   actor.save()
   if(!s.life[i])actor.globalAlpha=.25
   if(i!==1)for(const foot of l.feet.slice(i===0?0:2,i===0?2:4))foot(actor)
   fn(actor,p[keys[i]])
   actor.restore()
  }
  if(!red&&!bodyOnly){
   actor.save();actor.globalCompositeOperation='source-atop'
   const ult=a.id==='!2',k=gate(t,0,.163,a.hit,a.finish+.4)
   aura(actor,source(p),ult?201:126,flame,.55*k)
   const peak=ult?gate(t,1.462,2.51,2.597,3.47):0
   if(peak)aura(actor,[897,275],673,gold,.674*peak)
   const points=shoulders(p)
   for(let i=0;i<3;i++){
    const lit=a.extra[i]?gate(t,.427,.739,1.07,1.46):a.counter?gate(t,1.289,1.68,1.72,2.19):0
    if(lit)aura(actor,points[i],231,flame,.45*lit)
   }
   actor.restore()
  }
  actor.restore();g.drawImage(layer,0,79)
  if(!bodyOnly){
   lights(g,p,s.life.map(n=>n>0))
   if(!red){
    const kon=gate(t,0,.126,a.id==='!2'?1.964:.203,a.id==='!2'?2.399:.465)
    if(kon)shine(g,source(p),71,.65*kon)
   }
   marks(g,a,p,t,red)
  }
  g.restore()
  if(!detail&&!bodyOnly)overlay(g,a,t,red)
  return p
 }
 return {cases,draw}
}
