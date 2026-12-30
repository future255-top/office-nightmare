import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {artwork} from '../../v2/live/boot.mjs'
import {display,prepared,W,H} from '../../v2/live/display.mjs'
import {stage} from '../../v2/live/effects.mjs'
import {cast} from '../../v2/lab/a2/cast.js'
import {lights} from '../../v2/lab/a2/currents.js'
import {painter} from './k2-board.mjs'
import {seal} from './k26-design.mjs'
import {pose,examples,state,feet,source,targets} from './a37-actions.mjs'
import {S,W as gate,N,add,point,inter,path,stroke,linear,flash,aura,clamp,tau,cos,sin,PI,
  blue,ice,gold,rgb,glint,line,arc,gem,curve,ribbon,burst,floor} from './a37-jewels.mjs'
import {barrier,gather,bounce,foreground} from './a36-spell.mjs'
import {bash,copies,intercept,wardPoint} from './a37-combat.mjs'
import {inscription,returnFire} from './a37-archive.mjs'
const {createCanvas:make,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

export function afterimage(g,a,p,t){
 if(!a.next?.remembered)return
 const dt=t-a.memory
 if(dt<-.22||dt>1.025)return
 const o=source(p)
 const start=a.id==='A'?wardPoint(p,t):add(p.points?.base??[feet[0],572],[54,-286])
 const u=S(dt,-.17,.322)
 const k=gate(dt,-.185,.045,.36,.78)
 if(k){
  g.save();g.globalAlpha*=k
  for(let i=0;i<6;i++){
   const h=i*tau/6+dt*5
   const F=v=>add(curve(start,o,v,68,-31),point(h,44*(1-v)))
   ribbon(g,F,u+.54*S(dt,.322,.566),2.52,blue,.56)
   gem(g,F(u),7.6*(1-u),t+i)
  }
  g.restore()
 }
 burst(g,o,dt-.322,74,16,ice,.479)
 if(dt>.186&&dt<.745){
  g.save();g.translate(...o);g.globalAlpha*=gate(dt,.186,.326,.425,.745)
  const r=31+26*S(dt,.26,.735)
  for(const s of [-1,1]){
   const a=s*dt*4+(s===1?0:PI)
   arc(g,0,0,r,r,'#82faff',2.45,a,a+1.79)
   gem(g,point(a,r),6,t*3,0,true)
  }
  g.restore()
 }
}
function number(g,text,x,y,dt,seconds=.73,tone=0,red=false){
 if(dt<0||dt>seconds)return
 g.save()
 const v=red?1:gate(dt,0,.043,seconds*.58,seconds)
 const r=red?1:1+.16*gate(dt,0,.082,.086,.21)
 g.globalAlpha*=v
 g.translate(x,red?y:y-38*(1-(1-dt/seconds)**3));g.scale(r,r)
 g.textBaseline='middle';g.textAlign='center';g.lineJoin='round'
 g.font='bold '+[43,54,30][tone]+'px "Liberation Serif",serif'
 g.lineWidth=tone===2?6:8
 g.strokeStyle=['#031431','#4b0d0a','#042755'][tone]
 g.shadowColor=['#0387ff','#f03016','#0bb2ff'][tone]
 g.shadowBlur=9;g.strokeText(text,0,0);g.shadowBlur=0
 g.fillStyle=['#bcffff','#fff2c3','#edffff'][tone];g.fillText(text,0,0)
 g.restore()
}
function marks(g,a,p,t,red){
 const dt=t-a.at
 if(a.id==='v')return foreground(g,p,a,t,red)
 if(a.id==='d'){
  const dmg=a.before.boss-a.after.boss
  if(dmg)number(g,'−'+dmg,1099,270,dt,.701,1,red)
  return
 }
 for(const [i,n] of a.gain.entries())if(n){
  number(g,'+'+n,feet[i]+[-154,156,163][i],386,dt,.74,0,red)
 }
 if(!a.next)return
 for(const [i,n] of a.stop.entries())if(n){
  number(g,'Blok '+n,feet[i]+[-143,164,154][i],363,t-a.last,.557,2,red)
 }
 if(a.strike.reflected)number(g,'−'+a.strike.reflected,1080,271,t-a.back,.701,1,red)
 if(a.next.remembered)number(g,'+1',568,358,t-a.memory-.322,.705,0,red)
}
export function decorate(g,p,a,t){
 const o=source(p)
 const k=a.id==='!0'?gate(t,.01,.46,4.59,5.21):a.id==='A'?gate(t,0,.3,1.81,2.4):gate(t,.002,.249,.665,1.249)
 if(k){
  g.save();g.fillStyle=rgb('0,5,23',k*(a.id==='!0'?.53:.356));g.fillRect(0,79,W,507);g.restore()
 }
 if(a.id==='d')bash(g,p,a,t)
 if(a.id==='g')copies(g,p,a,t)
 if(a.id==='A')intercept(g,p,a,t)
 if(a.id==='!0'){inscription(g,p,a,t);returnFire(g,p,a,t)}
 afterimage(g,a,p,t)
}
export function rune(g,p,a,t){
 const o=source(p),id=a.id
 const peak=id==='!0'?.876:id==='g'?.19:.227
 const k=gate(t,0,peak*.81,peak+.027,1.72*peak)
 if(k<=0)return
 g.save();g.globalAlpha*=k
 g.globalCompositeOperation='lighter'
 aura(g,o,76,blue,.65)
 for(let i=0;i<11;i++){
  const h=2.4*i+t*3,d=(1-S(t,0,peak))*(i*3+16)+23
  const x=add(o,point(h,d))
  flash(g,x,1.3+3*N(121+i),i%4?'#b3ffff':'#fff5b0')
 }
 glint(g,o,29,ice,k);g.restore()
}
export async function scene(dir){
 const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
 for(const [k,file] of Object.entries(artwork.canvas))art[k]=await loadImage(resolve(dir,file))
 const cases=examples()
 const l=prepared(art),actors=cast(l),empty=()=>{}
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
   const ctx=a.rewardII?{...a.ctx,a:{...a.ctx.a,up:k=>k===a.key}}:a.ctx
   const ui={ctx,run,fx:null,key:t<0&&a.id!=='!0'?a.key:null,ult:t<0&&a.id==='!0'?0:null,info:null,reduced:true}
   hudDraw(dummy,ui,1.6,0)
   last=s
  }
  g.drawImage(hud,0,0)
  if(a.next?.remembered&&t>=a.memory){
   const k=red?1:gate(t,a.memory,a.memory+.297,a.memory+.59,a.memory+1.04)
   if(k>.01){
    seal(g,0,327,605,21,k)
    if(!red)glint(g,[327,605],35,ice,k*.7)
   }
  }
 }
 function draw(g,a,t,{time=t+1.6,red=false,detail=false,bodyOnly=false}={}){
  const p=pose(a,t,time,red),s=state(a,t)
  current=p
  g.save()
  g.beginPath();g.rect(0,79,W,507);g.clip()
  if(!bodyOnly){
   background(g,{...s,life:[0,0,0]},null,0,red?1.6:time,red,null)
   if(!red){
    if(a.id==='v')barrier(g,p,a,t)
    else decorate(g,p,a,t)
   }
  }
  actor.clearRect(0,0,W,507)
  actor.save();actor.translate(0,-79)
  for(const [i,fn] of figures.entries()){
   if(bodyOnly&&i!==0)continue
   actor.save()
   if(!s.life[i])actor.globalAlpha=.25
   if(i!==1)for(const foot of l.feet.slice(i===0?0:2,i===0?2:4))foot(actor)
   fn(actor,p[keys[i]])
   actor.restore()
   if(!red&&!bodyOnly){
    actor.save();actor.globalCompositeOperation='source-atop'
    if(a.id==='v')bounce(actor,p,a,t,i)
    else{
     const k=gate(t,0,.26,a.at,a.at+.485)
     if(!i)aura(actor,source(p),127,ice,.48*k)
     const lit=i===0||a.gain[i]
     if(lit&&a.id!=='d'){
      const h=gate(t,a.at-.21,a.at+.088,a.last||a.at+.24,(a.last||a.at)+.586)
      aura(actor,targets(p)[i],246,ice,h*.29)
     }
    }
    actor.restore()
   }
  }
  actor.restore();g.drawImage(layer,0,79)
  if(!bodyOnly){
   lights(g,p,s.life.map(n=>n>0))
   if(!red){
    if(a.id==='v')gather(g,p,a,t)
    else rune(g,p,a,t)
   }
   marks(g,a,p,t,red)
  }
  g.restore()
  if(!detail&&!bodyOnly)overlay(g,a,t,red)
  return p
 }
 return {cases,draw}
}
