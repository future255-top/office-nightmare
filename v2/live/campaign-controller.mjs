import {action,cards,outcome,finish,context,over,names,heroes,byKey} from './combat.mjs'
import {passivesLabel} from './guide.mjs'

import {display,W,H} from './display.mjs'
import {memberAt,bindBoard,handTap,takePending,ultiTap,queueEnd} from './input.mjs'
import {battleLayers,projectStage} from './layers.mjs'
import {groupFor} from './space.mjs'
import {bufferedScreen} from './screen.mjs'


import {make} from './platform.mjs'
import {imageBoard} from './images.mjs'
import {pacing} from './pacing.mjs'
import {playbackClock} from './frames.mjs'
import {timeline} from './encounter.mjs'

import {boardReserve,fullBoard,checkFrame,exitStory,within,initialMode,nextMode,presentWithFallback} from './boot.mjs'
const $=q=>document.querySelector(q)
const el=(tag,parent,label,cls='')=>{
 const n=document.createElement(tag);if(cls)n.className=cls
 if(label)n.textContent=label;parent.append(n);return n
}
const btn=(parent,label,fn,cls='')=>{
 const b=el('button',parent,label,cls);b.type='button';b.onclick=fn;return b
}
function sound(fn){
 try{return fn()}catch(e){console.warn('Zvuk nie je dostupný',e)}
}
import {prepareIdle,remaining} from './idle-preparation.mjs'
export function install({packed,book,audio,full,store,back,onWin,retry,settings,progress}){
 cards()
 const menu=$('#front-menu'),home=$('.menu-home')
 const wrap=el('section',menu,null,'live14');wrap.hidden=true
 let canvas,surface,g,images,buffer,layers,primed=null,cancelPreparation
 function lost(event){
  if((event.target!==surface&&event.target!==canvas&&event.target!==layers?.terrain&&!layers?.group.contains(event.target))||!active||busy)return
  recover(new Error('Prehliadač prerušil vykresľovanie.'))
 }
 function newCanvas(){
  cancelPreparation?.()
  layers?.terrain?.remove();layers?.group.remove();layers=null
  canvas?.remove()
  primed=images=buffer=draw=null;canvas=el('canvas',wrap);surface=canvas;g=null
  canvas.setAttribute('aria-label','Bojisko • zvoľ kartu a jej cieľ')
  bindBoard(canvas,readBoard,onTap)
  canvas.addEventListener('contextlost',lost)
 }

 const panel=el('div',wrap,null,'panel14');panel.hidden=true
 const box=el('section',panel)
 let lesson=null
 const controls=el('div',wrap,null,'tools15')
 controls.hidden=true


 // One native control shared by both renderers. No panel, game pause,
 // target change or per-frame layout work when inspecting a passive.
 const passives=el('aside',wrap,null,'passives20')
 const toggle=btn(passives,passivesLabel,()=>setDetails(details.hidden))
 toggle.setAttribute('aria-label',passivesLabel)
 const details=el('div',passives,null,'passiveList20')
 details.id='passiveList20'
 toggle.setAttribute('aria-controls',details.id)
 function setDetails(open){
  if(open){
   details.replaceChildren()
   for(const i of groupFor(ui.ctx).order){
    const hero=heroes[ui.ctx.a.slots[i]]
    const row=el('div',details)
    const title=el('strong',row,hero.name+'  ·  '+hero.passive)
    title.style.color=hero.color
    el('span',row,hero.trigger.join(' '))
   }
  }
  toggle.setAttribute('aria-expanded',String(open))
  details.hidden=!open
 }
 passives.hidden=true;setDetails(false)
 const q=new URLSearchParams()
 const still=q.has('still')
 const motionKey='office-nightmares:14:motion'
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 let choice=null,mode
 try{choice=localStorage.getItem(motionKey)}catch{}
 const reduced=()=>!auto&&(choice==='reduce'||choice!=='full'&&preference.matches)
 function setMotion(){
  choice=ui.reduced?'full':'reduce'
  try{localStorage.setItem(motionKey,choice)}catch{}
  ui.reduced=reduced();ui.seq++;close()
 }
 let draw,active=false,busy=false,storeOK=true,auto=null,temporary=false
 let assisted=false,late=false
 let totalTime=0,age=0,track=0,last=0,stamps=[],displayAt=0,tickAt=0,summary='',worst=new Map()
 let ui={seq:0,key:null,ult:null,info:null,fx:null,reduced:false}
 const portrait=matchMedia('(orientation:portrait)')
 const stopped=()=>!panel.hidden||document.hidden||portrait.matches||!!document.querySelector('dialog[open]')
 const clock=playbackClock(loop),pace=pacing()
 const resting=()=>still&&!auto&&!ui.fx
 const schedule=()=>{
  if(document.hidden||portrait.matches||resting()||!panel.hidden||ui.run?.reward||ui.reduced&&!ui.fx&&!auto){clock.stop();return}
  const watch=!stopped()
  clock.schedule(images&&watch?book.fps:0,age,watch&&!images?pace.timeout:false,last)
 }
 function keep(run=ui.run){storeOK=store(run)}
 function show(title,message){
  setDetails(false)
  controls.hidden=true;panel.classList.remove('outcome');box.className='';panel.hidden=false;box.replaceChildren();el('h2',box,title)
  if(message)el('p',box,message)
 }
 function close(){pace.reset();panel.hidden=true;controls.hidden=!lesson;last=0;displayAt=0;paint();if(active)schedule()}
 function hide(){
  cancelPreparation?.()
  active=false;auto=null;lesson=null;controls.hidden=true;wrap.hidden=true;home.inert=false;canvas.hidden=false
  clock.stop();panel.hidden=true
  back()
 }
 function fail(e,retry){
  console.error(e);auto=null;busy=false;active=false;clock.stop()
  wrap.hidden=false;home.inert=true
  show('Súboj sa zastavil',String(e.message||e).slice(0,125))
  if(retry)btn(box,'Skúsiť znova',retry)
  
  btn(box,'Hlavné menu',hide);btn(box,'Obnoviť',()=>location.reload())
 }
 function paint(){
  if(images){images(ui,track,'');return}
  if(!draw||!g)return
  if(g.isContextLost?.()||layers?.terrain?.getContext('2d').isContextLost?.())throw Error('Strata grafického kontextu.')
  ui.eco=pace.eco
  g.save()
  let complete
  try{projectStage(g,layers?.band);complete=draw(g,ui,totalTime,track)
   layers?.label('')
  }
  finally{g.restore()}
  buffer?.submit(complete)
 }
 newCanvas()
 mode=initialMode(q)
 const reserve=boardReserve()
 function prepareBoard(){
  if(mode!=='frames'&&!draw&&!document.hidden)void reserve.prepare()
 }
 async function present(candidate){
  // CSS fits the viewport without reallocating or clearing either bitmap
  // when mobile browser controls change the visible height.
  if(!g){
   if(candidate==='buffer'){
    buffer=bufferedScreen(canvas,()=>document.createElement('canvas'))
    g=buffer.draw;surface=g.canvas
    surface.addEventListener('contextlost',lost)
   }else{
    if(candidate==='transfer'){
     surface=canvas.transferControlToOffscreen()
     surface.addEventListener('contextlost',lost)
    }
    g=surface.getContext('2d',candidate==='layered'?{alpha:true,desynchronized:false}:{alpha:false,willReadFrequently:true})
   }
  }
  if(!g)throw Error('Chýba podpora grafiky Canvas 2D.')
  paint()
  // Chrome treats images loaded via file:// as opaque origins. They can
  // be drawn normally, but reading those pixels would reject the frame.
  if(location.protocol==='file:'&&candidate==='layered')return
  if(candidate==='layered'){
   // Only the tiny verification surface ever requests pixel readback.
   const probe=make(144,81),p=probe.getContext('2d')
   const check=(node,rows)=>{
    if(node.getContext('2d').isContextLost?.())throw Error('Strata vrstvy bojiska.')
    p.clearRect(0,0,144,81);p.drawImage(node,0,0,144,81);checkFrame(p,rows)
   }
   check(layers.hud,[.055,.69,.88])
   if(!ui.run.reward){
    const rows=ys=>ys.map(y=>(y*layers.band.height-layers.band.top)/layers.band.rows)
    check(layers.terrain,rows([.24,.39,.56]))
    check(canvas,rows([.25,.39,.46,.54]))
   }
   return
  }
  if(layers)checkFrame(layers.hud.getContext('2d'),[.055,.69,.88])
  if(!layers||!ui.run.reward)checkFrame(buffer?.view||g)
  if(buffer||surface===canvas)return
  // Reading the drawing context alone cannot tell whether Chrome has
  // delivered the pixels to its placeholder. Check the actual element once.
  const probe=document.createElement('canvas')
  probe.width=96;probe.height=54
  const p=probe.getContext('2d',{willReadFrequently:true})
  const deadline=performance.now()+800
  do{
   await within(new Promise(resolve=>requestAnimationFrame(resolve)),900,'Obrazovka nereaguje.')
   p.clearRect(0,0,96,54);p.drawImage(canvas,0,0,96,54)
   try{checkFrame(p);return}catch{}
  }while(performance.now()<deadline)
  throw Error('Prenos snímky zlyhal.')
 }
 async function mount(){
  let art
  mode=await presentWithFallback(mode,async candidate=>{
   if(candidate==='frames'){
    if(!images){
     canvas.remove()
     g=surface=draw=buffer=null
     canvas=el('div',wrap)
     canvas.setAttribute('role','img')
     canvas.setAttribute('aria-label','Bojisko • animované snímky')
     bindBoard(canvas,readBoard,onTap)
     images=imageBoard(canvas,await fullBoard(true),book)
    }
    paint()
    return
   }
   if(candidate==='transfer'&&!canvas.transferControlToOffscreen)throw Error('Prenos nie je dostupný.')
   if(!draw){
    art??=reserve.get()
    const ready=await art
    // One size per fight. The fixed floor stays on its own surface.
    const cap=candidate==='layered'?1200:1120
    const w=Math.round(Math.max(960,Math.min(cap,canvas.clientWidth*devicePixelRatio)))
    canvas.width=w;canvas.height=Math.round(w*H/W)
    if(candidate==='buffer'||candidate==='layered')layers=battleLayers(wrap,canvas,make,lost,devicePixelRatio,candidate==='layered')
    draw=display(make,globalThis.Path2D,{...ready,packed},layers)
   }
   await present(candidate)
  },(error,failed)=>{
   console.warn('Vykreslenie '+failed,error.message)
   newCanvas()
  })
 }
 // A graphics reset can happen mid-cast. Remount the presentation only.
 // Preserve the clock, selected card, paid action, benchmark and pause.
 async function recover(error){
  if(images||!active){fail(error);return}
  if(busy)return
  busy=true;active=false;clock.stop()
  mode=nextMode(mode)
  try{
   newCanvas();await mount()
   pace.reset();last=0;active=true;schedule()
  }catch(e){fail(e)}
  finally{busy=false}
 }
 function resetStats(){pace.reset(true);assisted=late=false;last=displayAt=0}
 function reset(run){
  ui={run,ctx:context(run),key:null,info:null,fx:null,seq:ui.seq+1,ult:null,reduced:reduced()}
  setDetails(false)
  passives.hidden=!!(auto||run.reward||over(run.s))
  if(run===lesson?.run&&!lesson.started){ui.key=lesson.key;ui.ult=lesson.ult}
  track=age=0
 }
 function prime(run){
  if(!draw||ui.reduced||run.reward||over(run.s))return
  const tag=[run.s.b,run.team,run.prize,run.trialII,lesson?.slot].join('/')
  if(primed===tag)return
  primed=tag
  cancelPreparation?.()
  try{
   const completed=new Set()
   draw.warm(run,lesson?.slot,completed)
   if(lesson||auto||!window.requestIdleCallback)return
   const {keys,sample}=remaining(run,completed)
   cancelPreparation=prepareIdle(window,()=>{
    if(!active||ui.run!==run||run.reward||over(run.s)||ui.reduced)return 'stop'
    return !busy&&!ui.fx&&!ui.key&&ui.ult===null&&!stopped()&&!pace.eco&&age>.16
   },keys,key=>draw.warm(sample,key,null,true))
  }catch(e){console.warn('Príprava prvého kúzla',e.message)}
 }
 async function launch(run){
  if(busy)return
  busy=true;active=false;clock.stop()
  // Preserve the menu under a cold load until the first verified frame.
  // Visibility leaves the layout measurable for the high-density HUD.
  if(wrap.hidden)wrap.style.visibility='hidden'
  wrap.hidden=false;home.inert=true;canvas.hidden=false
  if(!run.training)lesson=null
  temporary=false;auto=null
  totalTime=0
  panel.hidden=true;controls.hidden=true
  sound(()=>audio.unlock())
  try{
   reset(run);resetStats()
   await mount()
   prime(run)
   active=true
   panel.hidden=true;controls.hidden=!lesson;keep()
   schedule()
   sound(()=>audio.setScene('battle'))
   if(over(run.s)&&!run.reward)terminal()
  }catch(e){
   draw=null
   fail(e,()=>{newCanvas();launch(run)})
  }finally{wrap.style.visibility='';busy=false}
 }
 function loop(now,delayed=false,stamp=now){
  if(!active)return
  try{
   if(stopped()||images?.waiting()){pace.reset();last=0}
   else{
    const playing=!!ui.fx
    if(!images&&!pace.ready(stamp,playing,delayed)){schedule();return}
    const dt=last?Math.max(0,now-last):0;last=now
    const elapsed=pace.elapsed(dt)
    totalTime+=elapsed
    if(!ui.run.reward&&!over(ui.run.s)||ui.fx){
     if(delayed)assisted=late=true
     age+=elapsed
     track=ui.fx?ui.fx.tempo.sample(age):age
     if(ui.fx&&age>=ui.fx.tempo.seconds){
      const response=ui.fx.demonstrate
      ui.fx=null;track=age=0;ui.seq++
      if(!lesson&&!auto)finish(ui.run)
      keep()
      const result=outcome(ui.run.s)
      if(result==='win'){active=false;clock.stop();cancelPreparation?.();onWin(ui.run);return}
      else if(result!=='active')terminal()
      else if(response&&!ui.next&&!ui.key)cast('end')
      else takePending(ui,cast)
     }
     try{paint()}catch(e){recover(e);return}
     if(!images)pace.observe(dt,performance.now()-now,playing)
    }
   }
   schedule()
  }catch(e){fail(e)}
 }
 function cast(k,aim=0){
  if(ui.fx)return false
  ui.reduced=reduced()
  const f=timeline(action(ui.ctx,ui.run.s,k,aim),ui.reduced)
  if(!f)return false
  if(lesson?.passive&&!f.passive&&k===lesson.slot&&!lesson.played){
   lesson.played=true;f.demonstrate=true
  }
  if(lesson)lesson.started=true
  if(over(f.after))passives.hidden=true
  ui.fx=f;ui.next=null;ui.run.s=f.after;ui.seq++;ui.key=null;ui.ult=null;ui.info=null;track=age=0
  last=performance.now()
  // Save the resolved state once. Rendering never reapplies a card on reload.
  finishIfNeeded()
  return true
 }
 function finishIfNeeded(){
  if(!temporary&&over(ui.run.s)){
   const r=finish({...ui.run})
   keep(r)
  }else keep()
 }
 function terminal(){
  if(lesson)return
  const result=outcome(ui.run.s)
  // Keep the battlefield visible and reuse its empty hand strip.
  controls.hidden=true;panel.classList.add('outcome');box.className=''
  box.replaceChildren()
  const heading=el('div',box)
  el('h2',heading,result==='draw'?'Remíza':result==='win'?'Víťazstvo':'Porážka')
  if(result==='draw')el('p',heading,'Obe strany padli. Zostava aj karty ostávajú.')
  panel.hidden=false
  if(result!=='win')btn(box,'Zopakovať súboj',()=>launch(retry()))
  btn(box,'Hlavné menu',hide)
 }
 function pause(){
  show('Pauza',storeOK?'':'Postup ostane v pamäti len do odchodu.')
  btn(box,'Pokračovať',close)
  btn(box,'Postup',progress)
  btn(box,'Nastavenia',settings)
  btn(box,'Hlavné menu',hide)
 }
 function press(x,y,slot){

  if(!ui.run.reward&&y<85&&x>=1452){
   if(x<1521)full()
   else if(x<1590)settings()
   else pause()
   return
  }
  if(auto)return
  if(ui.run.reward)return
  const {s}=ui.run,{a}=ui.ctx
  if(over(s))return
  if(ui.ult===null&&slot!==undefined)return handTap(ui,slot,x,y,cast)
  if(ui.fx&&ui.key)return handTap(ui,slot,x,y,cast)
  if(ui.fx){
   if(y>=697&&x>1379){queueEnd(ui);return}
   return
  }
  ui.info=null
  if(ui.ult!==null||y>=555&&y<703&&x<295)return ultiTap(ui,x,y,cast)
  if(y>=697){
   if(x>1379){cast('end');return}
   if(x<284){
    const pile=y<841?s.pile:s.discard
    ui.info=[y<841?'Balík':'Odklad',pile.map(k=>byKey.get(a.active(k)).name).sort().join(' · ')||'Prázdny']
    return
   }
   return
  }
  if(ui.key)return handTap(ui,slot,x,y,cast)
  const i=a.slots[memberAt(ui.ctx,x,y)]
  if(x>1150&&y<84){ui.info=['Nasledujúci ťah',a.intent(s).fortify?'Štít zastaví útok, ak ho neprerušíš.':'Po skončení ťahu boss zaútočí na označený cieľ.'];return}
  if(i!=null)ui.info=[names[i]+'  ·  '+heroes[i].passive,heroes[i].trigger.join(' ')]
 }
 function readBoard(){
  if(active&&!busy&&!stopped())return {ui,t:track}
 }
 function onTap(x,y,slot){
  if(!details.hidden){
   setDetails(false)
   // An outside tap on the stage only dismisses the descriptions.
   if(y>=85&&y<555)return
  }
  const wake=resting()||ui.reduced||ui.run.reward
  try{press(x,y,slot)}catch(e){fail(e);return}
  if(active)try{paint();if(wake||ui.fx)schedule()}catch(e){recover(e)}
 }
 function resync(){
  // A background app must spend no frames and no part of a turn.
  clock.stop();pace.reset();last=displayAt=0;tickAt=stamps.length;late=false
  if(active&&!document.hidden)schedule()
 }
 document.addEventListener('visibilitychange',resync)
 portrait.addEventListener?.('change',resync)
 window.addEventListener('pagehide',()=>clock.stop())
 window.addEventListener('pageshow',()=>{resync()})
 document.addEventListener('keydown',e=>{
  if(busy||wrap.hidden||e.key!=='Escape'||document.querySelector('dialog[open]'))return
  e.stopImmediatePropagation()
  if(!details.hidden)setDetails(false)
  else if(!active)hide()
  else if(panel.hidden)pause()
  else if(!summary&&(!over(ui.run.s)||ui.fx||ui.run.reward||lesson))close()
 },true)
 return {launch,prepareBoard,resync,clear(){clock.stop();active=false;wrap.hidden=true;home.inert=false;panel.hidden=true;setDetails(false)},motion(value){choice=value;ui.reduced=reduced();if(active&&!ui.fx){ui.seq++;paint();resync()}}}
}
