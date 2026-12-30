import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {artwork} from '../../v2/live/boot.mjs'
import {display,prepared,W,H} from '../../v2/live/display.mjs'
import {stage} from '../../v2/live/effects.mjs'
import {cast} from '../../v2/lab/a2/cast.js'
import {lights} from '../../v2/lab/a2/currents.js'
import {state,pose,examples} from './a36-action.mjs'
import {barrier,gather,bounce,foreground} from './a36-spell.mjs'
const {createCanvas:make,Path2D,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

// Reuse v14.5's actual creature, rig, cards and high-density interface.
// The game never imports this module. The HUD is sampled in three states.
export async function scene(dir){
 const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
 for(const [k,file] of Object.entries(artwork.canvas))art[k]=await loadImage(resolve(dir,file))
 const cases=examples()
 const l=prepared(art),actors=cast(l),empty=()=>{}
 const background=stage(make,l,{...actors,guard:empty,man:empty,mage:empty})
 const castHeroes=[actors.guard,actors.man,actors.mage],keys=['aegis','chronos','ember']
 const layer=make(W,507),actor=layer.getContext('2d')
 const hud=make(W,H),dummy=make(2,2).getContext('2d')
 const hudDraw=display(make,Path2D,art,{hud,damage:empty,loan:empty})
 let last
 function overlay(g,a,t){
  const s=state(a,t)
  if(s!==last){
   const run={s,prize:a.prize,reward:null}
   const ui={ctx:a.ctx,run,fx:null,key:t<0?'v':null,ult:null,info:null,reduced:true}
   hudDraw(dummy,ui,1.6,0)
   last=s
  }
  g.drawImage(hud,0,0)
 }
 function draw(g,a,t,{time=t+1.6,red=false,detail=false,bodyOnly=false}={}){
  const p=pose(a,t,time,red),s=state(a,t)
  g.save()
  g.beginPath();g.rect(0,79,W,507);g.clip()
  if(!bodyOnly){
   background(g,{...s,life:[0,0,0]},null,0,red?1.6:time,red,null)
   if(!red)barrier(g,p,a,t)
  }
  actor.clearRect(0,0,W,507)
  actor.save();actor.translate(0,-79)
  for(const [i,fn] of castHeroes.entries()){
   if(bodyOnly&&i!==0)continue
   if(i!==1)for(const foot of l.feet.slice(i===0?0:2,i===0?2:4))foot(actor)
   fn(actor,p[keys[i]])
   if(!red&&!bodyOnly){
    actor.save();actor.globalCompositeOperation='source-atop'
    bounce(actor,p,a,t,i)
    actor.restore()
   }
  }
  actor.restore()
  g.drawImage(layer,0,79)
  if(!bodyOnly){
   lights(g,p)
   if(!red)gather(g,p,a,t)
   foreground(g,p,a,t,red)
  }
  g.restore()
  if(!detail&&!bodyOnly)overlay(g,a,t)
  return p
 }
 return {cases,draw}
}
