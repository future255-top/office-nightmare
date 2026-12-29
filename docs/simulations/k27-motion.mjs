// One scripted path, with no writes to the game. Timings are for the review film.
import {createRequire} from 'node:module'
import {paint} from './k27-view.mjs'
import {painter} from './k2-board.mjs'
import {panel} from './k27-panel.mjs'
import {act} from './k27-rewards.mjs'
import {byKey,box} from './k25-collection.mjs'
import {slab} from './k26-design.mjs'
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
export const seconds=16
const ramp=(t,a,b)=>{
 const u=Math.max(0,Math.min(1,(t-a)/(b-a)))
 return u*u*(3-2*u)
}
export const commands=[
 [1.05,'select','v',950,826],
 [3.42,'page',1,1235,816],
 [4.98,'page',-1,486,816],
 [6.24,'select','B',776,827],
 [8.14,'replace',null,1464,850],
 [9.97,'remove','r',656,812],
 [12.42,'confirm',null,1410,844]
]
export function script(start){
 const steps=[{at:0,state:start}]
 for(const [at,type,key,x,y] of commands){
  const state=act(steps.at(-1).state,type,key)
  steps.push({state,at,type,key,x,y})
 }
 return steps
}
function sparkles(g,t){
 const {poly,haze,shine}=painter(g,'ruby')
 g.save()
 for(let n=0;n<36;n++){
  const phase=(n*.618+t/(3.7+n%4))%1
  const x=836+Math.cos(2.4*n)*(24+(n*47)%481)*(1+.3*phase)+15*Math.sin(1.7*t+n)
  const y=77+phase*(90+((n*71)%213))
  const r=1.6+n%3
  g.save();g.translate(x,y)
  g.globalAlpha=Math.sin(Math.PI*phase)*(.58+.26*Math.sin(n+3*t))
  g.rotate(phase*5+n)
  haze(0,0,r*3.1,'#ffb721bf')
  poly([[0,-r*1.6],[r*.63,0],[0,r*1.6],[-r*.63,0]],n%4?'#ffe576':'#69ff91')
  g.restore()
 }
 g.globalAlpha=.6+.3*Math.sin(t*3)
 shine(836,76,45,19)
 g.restore()
}
export function frame(v,t){
 v.steps??=script(v.states.start)
 const i=v.steps.findLastIndex(e=>e.at<=t),step=v.steps[i],s=step.state
 const dt=t-step.at,final=step.type==='confirm'
 const heal=final?ramp(dt,.14,1.05):0
 const flash=final?ramp(dt,0,.24)*(1-ramp(dt,.93,1.6)):0
 const f=paint(v,s,t,final?1-ramp(dt,.12,.87):0,heal,flash)
 const g=f.getContext('2d')
 const {haze,oct,diamond}=painter(g,'ruby')
 sparkles(g,t)
 if(step.type==='select'){
  const end=v.steps[i+1].at-.05
  const power=ramp(dt,.18,.38)*(1-ramp(t,end-.22,end))
  if(power>0)detail(g,v,s.selected,power)
 }
 if(step.type==='page'&&dt<.34){
  const old=v.steps[i-1].state,progress=ramp(dt,0,.34)
  const segment=v.segment??=createCanvas(700,218)
  const left=514,top=707,w=segment.width,h=segment.height
  const ctx=segment.getContext('2d')
  ctx.save();ctx.translate(-left,-top);panel(ctx,v,old,t);ctx.restore()
  const incoming=v.incoming??=createCanvas(w,h)
  incoming.getContext('2d').drawImage(f,left,top,w,h,0,0,w,h)
  g.save();g.beginPath();g.rect(left,top,w,h);g.clip()
  g.drawImage(segment,left-step.key*progress*w,top)
  g.drawImage(incoming,left+step.key*(1-progress)*w,top)
  g.restore()
 }
 if(step.type==='replace'&&dt<.24){
  g.save()
  g.globalAlpha=1-ramp(dt,0,.24)
  panel(g,v,v.steps[i-1].state,t)
  g.restore()
 }
 for(const cmd of v.steps.slice(1)){
  const u=t-cmd.at
  if(u<-.11||u>.35)continue
  g.save();g.translate(cmd.x,cmd.y)
  g.globalAlpha=ramp(u,-.11,0)*(1-ramp(u,.03,.35))
  const r=13+ramp(u,-.11,.35)*33
  haze(0,0,r+8,'#ffda5caa')
  oct(-r,-r,r*2,r*2,r*.65,null,'#fff0a7',2)
  diamond(0,0,5,'#fff7b2')
  g.restore()
 }
 return f
}

// Proposed hold gesture from K2.5. This overlay only reads the card catalogue.
export function detail(g,v,key,power=1){
 const c=byKey.get(key),{vert,text}=painter(g,'ruby')
 const w=273,h=w*box.height/box.width
 g.save();g.translate(23,143+14*(1-power));g.globalAlpha=power
 g.save();g.shadowBlur=23;g.shadowColor='#030612';g.shadowOffsetY=9
 g.drawImage(v.offers.get(key),0,0,w,h);g.restore()
 slab(g,0,h+5,w,63,14,vert(h,70,'#142d4a','#061428'))
 const notes={A:'Nezmení cieľ|plošného útoku',B:'Dva samostatné|zásahy',C:'Pridá jednu|dávku ohňa',E:'Prebytok sa nemení|na štít'}
 const lines=(c.starter?c.rankII:notes[key]).split('|')
 for(const [j,l] of lines.entries())text(l,w/2,h+36+(j-(lines.length-1)/2)*25,lines.length===1?25:22,'#fff0bd',250)
 g.restore()
}
