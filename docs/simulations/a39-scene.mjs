import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {artwork} from '../../v2/live/boot.mjs'
import {prepared,W,H} from '../../v2/live/display.mjs'
import {stage} from '../../v2/live/effects.mjs'
import {pose,examples,state,place,source,boss,target} from './a39-actions.mjs'
import {actors,pedestal} from './a39-actor.mjs'
import {board} from './a39-board.mjs'
import {windowAt as gate,glint,aura,mint,lime} from './a39-water.mjs'
import {transfer,share,serum,renewal,response,pending,palm} from './a39-spells.mjs'
import {garden,receive} from './a39-garden.mjs'
const {createCanvas:make,loadImage}=createRequire(import.meta.url)('@napi-rs/canvas')

const spells={l:transfer,t:share,x:serum,E:renewal,ult:garden}
const colors=['16,143,249','240,36,64','255,157,24',mint]
function number(g,text,x,y,dt,span,kind,red){
 if(!Number.isFinite(dt)||dt<0||dt>span)return
 const k=red?1:gate(dt,0,.048,span*.594,span)
 const f=red?1:1+.16*gate(dt,0,.063,.089,.172)
 g.save();g.globalAlpha*=k
 g.translate(x,red?y:y-37*(1-(1-dt/span)**3));g.scale(f,f)
 g.lineJoin='round';g.textAlign='center';g.textBaseline='middle'
 g.font='bold '+[54,46,54,33][kind]+'px "Liberation Serif",serif'
 g.lineWidth=7.6
 g.strokeStyle=['#003822','#053771','#620512','#15360c'][kind]
 g.shadowColor=['#00bd65','#019ee8','#fc3702','#c6bd20'][kind]
 g.shadowBlur=9;g.strokeText(text,0,0);g.shadowBlur=0
 g.fillStyle=['#deffbc','#ccffff','#fff2c2','#ffe690'][kind]
 g.fillText(text,0,0)
 g.restore()
}
function marks(g,a,p,t,red){
 const b=boss(p)
 if(a.power)number(g,'−'+a.power,b[0]+142,b[1]+24,t-a.hit,.823,2,red)
 for(const i of a.order){
  const [x,y]=target(a,p,i)
  if(a.delta[i])number(g,'+'+a.delta[i],x,y-52,t-(a.mendAt||a.hit),a.id==='ult'?1.09:.739,0,red)
  if(a.guard[i])number(g,'+'+a.guard[i],x+(a.pos[i]===2?-86:84),y-23,t-a.shieldAt,a.id==='ult'?.969:.719,1,red)
  if(!a.strike)continue
  if(a.loss[i])number(g,'−'+a.loss[i],x,y-25,t-a.impact,.602,2,red)
  const n=a.next.gains[i]
  if(n){
   const bonus=+(a.patient===i&&n===a.after.recover[i]&&n>1)
   number(g,'+'+(n-bonus),x-(bonus?23:0),y-14,t-a.release,.825,0,red)
   if(bonus)number(g,'+1',x+39,y-14,t-a.release,.825,3,red)
  }
 }
}
export async function scene(dir){
 const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
 for(const [k,file] of Object.entries({...artwork.canvas,office:'office.webp',arena:'arena.webp'}))
  art[k]=await loadImage(resolve(dir,file))
 art.elixir=await loadImage(readFileSync(new URL('../../v2/src/art/heroes/elixir-idle.webp',import.meta.url)))
 const cases=examples(),l=prepared(art),team=actors(l,art),empty=()=>{}
 const background=stage(make,{...l,ground:g=>g.drawImage(art.office,0,0),feet:[]},
  {guard:empty,man:empty,mage:empty,dragon:empty})
 const layer=make(W,507),actor=layer.getContext('2d')
 const overlay=board(make,l,art)
 function draw(g,a,t,{time=t+1.6,red=false,detail=false,bodyOnly=false}={}){
  const p=pose(a,t,time,red),s=state(a,t)
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  if(!bodyOnly){
   background(g,{...s,life:[0,0,0]},null,0,red?1.6:time,red,null)
   for(const i of a.order)if(s.life[i])pedestal(g,place(a,i),colors[a.slots[i]])
   if(!red&&a.id==='ult'){
    g.fillStyle='rgba(0,12,23,'+.635*gate(t,.027,.91,2.095,3.376)+')';g.fillRect(0,79,W,507)
   }
   if(!red){
    spells[a.id](g,a,p,t)
    response(g,a,p,t);receive(g,a,p,t)
   }
  }
  actor.clearRect(0,0,W,507)
  actor.save();actor.translate(0,-79)
  for(const i of a.order){
   if(bodyOnly&&a.slots[i]!==3)continue
   actor.save()
   if(!s.life[i])actor.globalAlpha=.25
   if(!red&&a.loss?.[i]){
    const x=place(a,i),k=gate(t-a.impact,-.018,.087,.12,.362)
    actor.translate(x,571);actor.rotate((a.pos[i]===2?.037:-.037)*k);actor.translate(-x,-571)
   }
   team.draw(actor,p,a,i)
   actor.restore()
  }
  if(!red&&!bodyOnly){
   actor.save();actor.globalCompositeOperation='source-atop'
   const ult=a.id==='ult',k=gate(t,0,.195,a.hit,a.hit+.317)
   aura(actor,source(p),ult?201:126,mint,.51*k)
   if(ult)aura(actor,[836,278],695,mint,.516*gate(t,.631,1.708,2.259,3.316))
   for(const i of a.order){
    const o=[place(a,i),384]
    const lit=a.delta[i]||a.guard[i]?gate(t-(a.mendAt||a.hit),-.065,.121,.22,.716):0
    const late=a.next?.gains[i]?gate(t-a.release,-.15,.053,.136,.628):0
    const struck=a.loss?.[i]?gate(t-a.impact,-.014,.077,.101,.379):0
    if(lit+late)aura(actor,o,217,mint,.567*(lit+late))
    if(struck)aura(actor,o,206,'255,73,53',struck*.74)
   }
   actor.restore()
  }
  actor.restore();g.drawImage(layer,0,79)
  if(!bodyOnly){
   team.items(g,p,a,s)
   if(s.life[a.caster])palm(g,p,a,t,red)
   pending(g,a,p,t,red)
   marks(g,a,p,t,red)
  }
  g.restore()
  if(!detail&&!bodyOnly)overlay(g,a,s,t,red)
  return p
 }
 return {cases,draw}
}
