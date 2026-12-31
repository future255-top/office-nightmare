import roster from "../src/art/menu/roster-r3.png"
import {askGame,storyFrame} from '../src/story-menu.js'
import {action,cards,dealt,finish,context,advance,prize,over,names,heroes,byKey} from './combat.mjs'
import {passiveLabel,passivesLabel} from './guide.mjs'
import {trial,practices} from './practice.mjs'
import {display,W,H} from './display.mjs'
import {memberAt,bindBoard,handTap,takePending,ultiTap} from './input.mjs'
import {battleLayers,projectStage} from './layers.mjs'
import {groupFor} from './space.mjs'
import {bufferedScreen} from './screen.mjs'
import {at,swap} from '../../docs/simulations/k27-panel.mjs'
import {route,start} from '../../docs/simulations/k29-map.mjs'
import {make} from './platform.mjs'
import {imageBoard} from './images.mjs'
import {pacing} from './pacing.mjs'
import {playbackClock} from './frames.mjs'
import {timeline} from './encounter.mjs'
import {hydraSteps,keeperSteps,testHydra,testKeeper,rewardForTest,rewardTrial,blockTrial,phaseTrial,finalHit,sampleId} from './replay.mjs'
import {boardReserve,fullBoard,checkFrame,exitStory,within,initialMode,nextMode,presentWithFallback} from './boot.mjs'
const $=q=>document.querySelector(q),storage='office-nightmares:14:campaign'
const el=(tag,parent,label,cls='')=>{
 const n=document.createElement(tag);if(cls)n.className=cls
 if(label)n.textContent=label;parent.append(n);return n
}
const btn=(parent,label,fn,cls='')=>{
 const b=el('button',parent,label,cls);b.type='button';b.onclick=fn;return b
}
const testSteps=[...hydraSteps,...keeperSteps]
const read=()=>{try{const r=JSON.parse(localStorage.getItem(storage));if(r?.s&&r.seed&&r.s.hand&&r.s.life.length===3)return finish(r)}catch{}return null}
function sound(fn){
 try{return fn()}catch(e){console.warn('Zvuk nie je dostupný',e)}
}
import {prepareIdle,remaining} from './idle-preparation.mjs'
export function install({packed,book,audio,full,story,restore}){
 if(new URLSearchParams(location.search).has('classic'))return
 cards()
 const menu=$('#front-menu'),home=$('.menu-home'),cont=$('[data-menu=continue]')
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
 let fps='v20.0'
 const panel=el('div',wrap,null,'panel14');panel.hidden=true
 const box=el('section',panel)
 let lesson=null
 const controls=el('div',wrap,null,'tools15')
 controls.hidden=true
 btn(controls,'Kúzla',()=>chooseSpell(lesson.hero,lesson.hot,lesson.team))
 btn(controls,'Znova',repeat)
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
 const q=new URLSearchParams(location.search)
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
 const buttonLabel='Súboj  ·  v20.0'
 btn(home,buttonLabel,()=>resume(true),'menu-music quick14')
 btn(home,'Kúzla',()=>chooseSpell(),'menu-music train15')
 btn(home,'Test FPS',benchmark,'menu-music stress14')
 function refresh(){
  const r=read()
  cont.disabled=!r
  cont.setAttribute('aria-label','Pokračovať v hre v20.0')
  $('.menu-progress').textContent=(r?r.s.b+Number(!r.s.boss):0)+' / 2 bossov'
  $('.menu-status').textContent=!storeOK?'Úložisko nie je dostupné':r?.reward?'Čaká ťa odmena':r?'Rozhraná hra • v20.0':''
 }
 function keep(){
  if(!temporary)try{localStorage.setItem(storage,JSON.stringify(ui.run));storeOK=true}catch{storeOK=false}
 }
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
  sound(()=>audio.setScene('menu'));refresh()
 }
 function fail(e,retry){
  console.error(e);auto=null;busy=false;active=false;clock.stop()
  wrap.hidden=false;home.inert=true
  show('Súboj sa zastavil',String(e.message||e).slice(0,125))
  if(retry)btn(box,'Skúsiť znova',retry)
  else if(read())btn(box,'Pokračovať',()=>resume())
  btn(box,'Hlavné menu',hide);btn(box,'Obnoviť',()=>location.reload())
 }
 function paint(){
  if(images){images(ui,track,fps);return}
  if(!draw||!g)return
  if(g.isContextLost?.()||layers?.terrain?.getContext('2d').isContextLost?.())throw Error('Strata grafického kontextu.')
  ui.eco=pace.eco
  g.save()
  let complete
  try{projectStage(g,layers?.band);complete=draw(g,ui,totalTime,track)
   const label=ui.reduced?'Bez pohybu  Ⅱ':still&&!auto?'v20.0  ·  Pokoj  Ⅱ':fps
   if(layers)layers.label(ui.run.reward?'':label)
   else if(!ui.run.reward){
    g.fillStyle='#061730e8';g.fillRect(1402,92,245,40)
    g.lineWidth=1.6;g.strokeStyle='#c38d44';g.strokeRect(1402,92,245,40)
    g.fillStyle='#daeeff';g.font='600 22px system-ui';g.textAlign='center';g.textBaseline='middle'
    g.fillText(label,1524,112,226)
   }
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
 function resetStats(){
  pace.reset(true)
  assisted=late=false;last=0;displayAt=0;stamps=[];worst=new Map();summary='';tickAt=0;fps='v20.0  ·  FPS'
 }
 function stats(dt,now){
  if(dt>0){
   stamps.push(dt)
   const id=sampleId(ui.fx,track)
   worst.set(id,Math.max(dt,worst.get(id)||0))
  }
  if(!displayAt)displayAt=now
  if(now-displayAt<730||stamps.length-tickAt<3)return
  const part=stamps.slice(tickAt)
  if(!part.length)return
  tickAt=stamps.length;displayAt=now
  fps='v20.0   '+Math.round(1000*part.length/part.reduce((a,b)=>a+b,0))+(late||images?' krokov/s  ·  ':' FPS  ·  ')+Math.round(Math.max(...part))+' ms'
  late=false
  if(!auto&&stamps.length>3600){stamps=stamps.slice(-1800);tickAt=stamps.length}
 }
 function report(){
  if(!stamps.length)return 'Zbieram snímky…'
  const sorted=[...stamps].sort((a,b)=>a-b),avg=1000*sorted.length/sorted.reduce((n,x)=>n+x,0)
  const label=images||assisted?' krokov/s   ·   95 % krokov do ':' FPS v priemere   ·   95 % snímok do '
  return Math.round(avg)+label+Math.round(sorted[Math.ceil(.95*sorted.length)-1])+' ms   ·   '+sorted.filter(n=>n>50.01).length+' nad 50 ms z '+sorted.length
 }
 function finishTest(){
  auto=null;summary=report();show('Test výkonu  ·  v20.0',summary)
  const names={cast:'Karty',ult:'Ulti',hydra:'Hydra',collapse:'Pád Hydry',pressure:'Tlak termínu',
   overtime:'Nadčas',signature:'Podpis',phase:'Premena',defeat:'Pád Keepera'}
  const results=el('section',box,null,'results16')
  el('p',box,images||assisted?'Najdlhší interval medzi krokmi animácie':'Najdlhší interval medzi snímkami')
  for(const [id,title] of Object.entries(names))el('div',results,title+'  ·  '+(worst.has(id)?Math.round(worst.get(id))+' ms':'—'))
  el('p',box,(images?'Animované snímky · 24 snímok/s':'Rozlíšenie '+surface.width+' × '+(layers?.band?.height??surface.height))+'  ·  bez zápisu do kampane')
  btn(box,'Opakovať',benchmark);btn(box,'Menu',hide)
 }
 function explore(hero,spell,rank=1,hot=false,team=hero===3?3:0){
  if(busy)return
  lesson=trial(hero,spell,rank,hot,team)
  launch(lesson.run,true)
 }
 function repeat(){
  const {hero,spell,rank,hot,team}=lesson
  explore(hero,spell,rank,hot,team)
 }
 function chooseSpell(hero=1,hot=false,team=hero===3?3:0){
  if(busy)return
  active=false;auto=null;clock.stop();wrap.hidden=false;home.inert=true;canvas.hidden=true
  show('Skúška kúziel','Kúzlo je vybrané vopred. Ťukni na bossa alebo spojenca. Postup v kampani sa nezmení.')
  box.className='lessons15'
  const tabs=el('nav',box)
  for(const [id,title] of names.entries()){
   const tab=btn(tabs,title,()=>chooseSpell(id))
   tab.style.color=heroes[id].color
   tab.setAttribute('aria-pressed',String(id===hero))
  }
  const fire=(k,rank=1)=>()=>explore(hero,k,rank,hot,team)
  const grid=el('div',box,null,'choices15')
  for(const k of practices[hero]){
   const cell=el('div',grid)
   const {name}=byKey.get(k)
   el('strong',cell,name)
   for(const [i,n] of ['I','II'].entries())
    btn(cell,n,fire(k,i+1)).setAttribute('aria-label',name+' '+n)
  }
  const h=heroes[hero],powers=el('div',box,null,'powers15')
  btn(powers,passiveLabel+'  ·  '+h.passive,fire('passive'))
  btn(powers,'Ulti  ·  '+h.title,fire('ult'),'ultimate15')
  const foot=el('footer',box)
  btn(foot,'Hlavné menu',hide)
  if(hero===3){
   btn(foot,'Nahrádza  ·  '+names[team-1],()=>chooseSpell(3,hot,team%3+1))
   btn(foot,hot?'Sérum  ·  Horenie':'Sérum  ·  Bez ohňa',()=>chooseSpell(3,!hot,team))
  }
  if(reduced())btn(foot,'Zapnúť animácie',()=>{
   choice='full'
   try{localStorage.setItem(motionKey,choice)}catch{}
   chooseSpell(hero,hot,team)
  })
 }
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
 function benchmark(){launch(testHydra(),true,true)}
 function resume(quick=false){
  const saved=read()
  if(!saved||quick&&over(saved.s)&&!saved.reward)return launch(dealt(),!!saved,false)
  launch(saved,false,false)
 }
 async function launch(run,temp=false,test=false){
  if(busy)return
  busy=true;active=false;clock.stop()
  // Preserve the menu under a cold load until the first verified frame.
  // Visibility leaves the layout measurable for the high-density HUD.
  if(wrap.hidden)wrap.style.visibility='hidden'
  wrap.hidden=false;home.inert=true;canvas.hidden=false
  if(!run.training)lesson=null
  temporary=temp||!!run.training;auto=test?[...testSteps]:null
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
   fail(e,()=>{newCanvas();launch(run,temp,test)})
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
     stats(dt,now);age+=elapsed
     track=ui.fx?ui.fx.tempo.sample(age):age
     if(ui.fx&&age>=ui.fx.tempo.seconds){
      const response=ui.fx.demonstrate
      ui.fx=null;track=age=0;ui.seq++
      if(!lesson&&!auto)finish(ui.run)
      keep()
      if(auto&&over(ui.run.s)){
       if(ui.run.s.boss)throw Error('Skúšobný súboj sa skončil predčasne.')
       if(!ui.run.s.b)reset(rewardForTest(ui.run))
       else{finishTest();return}
      }
      else if(over(ui.run.s)&&!ui.run.reward)terminal()
      else if(response&&!ui.next&&!ui.key)cast('end')
      else takePending(ui,cast)
     }
     if(auto&&!ui.fx&&track>(auto.length===testSteps.length?.72:.15)){
      const step=auto.shift()
      if(!step||!cast(step))throw Error('Neplatný krok testu '+step)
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
   try{localStorage.setItem(storage,JSON.stringify(r))}catch{storeOK=false}
  }else keep()
 }
 function terminal(){
  if(lesson)return
  const win=!ui.run.s.boss
  // Keep the battlefield visible and reuse its empty hand strip.
  controls.hidden=true;panel.classList.add('outcome');box.className=''
  box.replaceChildren();el('h2',box,win?'Víťazstvo':'Porážka')
  panel.hidden=false
  if(!win)btn(box,'Zopakovať súboj',()=>{
   const r=ui.run
   launch(r.entry?{...r,s:structuredClone(r.entry)}:dealt(r.seed,r.rescue),temporary)
  })
  btn(box,'Hlavné menu',hide)
 }
 function pause(){
  show('Pauza  ·  v20.0',storeOK?report():'Uloženie nie je dostupné. Postup ostane v pamäti len do odchodu.')
  btn(box,'Pokračovať',close)
  btn(box,'Hlavné menu',hide)
  if(lesson)btn(box,'Znova',repeat)
  else if(auto)btn(box,'Znova merať',benchmark)
  if(!auto&&!ui.fx&&!ui.run.reward){
   btn(box,ui.reduced?'Zapnúť animácie':'Obmedziť pohyb',setMotion)
   btn(box,images?'Živé efekty':'Animované snímky',()=>{
    mode=images?initialMode(new URLSearchParams()):'frames'
    newCanvas();launch(ui.run,temporary)
   })
  }
 }
 function reward(x,y){
  const r=ui.run.reward
  let next=r
  const doIt=(type,k)=>{next=prize.act(r,type,k)}
  if(y<697){if(x<290&&y<123)pause();return}
  if(r.prize){
   if(x>1320){reset(advance(ui.run));resetStats();prime(ui.run);keep()}
   return
  }
  if(r.replacing){
   if(x<370&&y>803)doIt('back')
   const j=swap.slice(0,3).findIndex(z=>Math.abs(x-z)<80)
   if(j>=0){
    const c=prize.candidates(r)[j]
    if(!c.locked)doIt('remove',c.key)
   }
   if(x>1228&&y>778&&r.out)doIt('confirm')
  }else{
   if(x<437&&y>829){
    const filters=[...prize.recipients(r),null]
    doIt('filter',filters[(filters.indexOf(r.filter)+1)%filters.length])
   }
   if(x>435&&x<526)doIt('page',-1)
   if(x>1199&&x<1299)doIt('page',1)
   const j=at.findIndex(z=>Math.abs(x-z)<79)
   if(j>=0)doIt('select',prize.pages(r)[r.page][j])
   if(x>1299&&y>777&&r.selected)doIt(byKey.get(r.selected).starter?'confirm':'replace')
  }
  ui.run.reward=next;keep()
 }
 function press(x,y,slot){
  if(y>80&&y<150&&x>1387&&!ui.run.reward){pause();return}
  if(!ui.run.reward&&y<85&&x>=1452){
   if(x<1521)full()
   else if(x<1590)$('#audio-button').click()
   else pause()
   return
  }
  if(auto)return
  if(ui.run.reward)return reward(x,y)
  const {s}=ui.run,{a}=ui.ctx
  if(over(s))return
  if(ui.ult===null&&slot!==undefined)return handTap(ui,slot,x,y,cast)
  if(ui.fx&&ui.key)return handTap(ui,slot,x,y,cast)
  if(ui.fx)return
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
 function menuPage(type){
  wrap.hidden=false;home.inert=true;canvas.hidden=true
  show(({map:'Mapa',heroes:'Hrdinovia',guide:'Karty a pravidlá'})[type])
  const saved=read()
  if(type==='heroes'){
   el('p',box,'Prvá zostava  ·  Aegis, Chronos a Ember')
   const portrait=el('div',box,null,'portraits14')
   for(const i of [1,0,2]){
    const cell=el('div',portrait)
    const pic=el('div',cell,null,'face14');pic.style.backgroundImage='url('+roster+')';pic.style.backgroundPositionX=['36%','7.5%','63%'][i]
    el('h3',cell,names[i]);el('div',cell,heroes[i].passive)
   }
   if(saved?.rescue)el('p',box,'Prvá záchrana  ·  '+saved.rescue)
   if(saved?.rescue==='Elixir'&&(saved.reward||saved.s.b))el('p',box,'Elixir  ·  '+heroes[3].passive+'  ·  '+heroes[3].title)
  }else if(type==='map'){
   const won=saved?saved.s.b+Number(!saved.s.boss):0
   el('p',box,'Postup  ·  '+won+' / 2 dostupných bossov')
   const map=el('div',box,null,'route14')
   for(const item of route({...start(),won})){
    if(item.kind==='kitchen')el('span',map,'Kuchynka')
    else el('span',map,item.level+(item.level<=won?' ✓':item.level===won+1&&item.level<=2?' ◈':''))
   }
   if(saved)btn(box,'Pokračovať',()=>resume())
  }else{
   el('p',box,'Vyber kartu a potom cieľ. Každý ťah máš päť kariet a štyri energie. Ulti stojí dve energie a môžeš ju použiť raz za súboj. Po výbere ulti ťukni na bossa pri útoku alebo na živého spojenca pri ochrane tímu.')
   const list=el('div',box,null,'list14')
   for(const i of [0,1,2,3]){
    const section=el('section',list)
    el('h3',section,names[i])
    el('p',section,heroes[i].trigger.join(' '))
    for(const c of byKey.values())if(c.heroId===prize.ids[i])el('p',section,c.name+' ('+c.cost+') · '+c.face.replace('|',' · '))
    el('p',section,heroes[i].title+' • '+heroes[i].effect.join(' '))
   }
  }
  btn(box,'Späť',hide)
 }
 async function fresh(){
  if(busy)return
  busy=true
  if(read()&&!await askGame('Doterajší postup v kampani sa vymaže.','Nová hra')){busy=false;return}
  home.inert=true;wrap.hidden=false;canvas.hidden=true
  panel.hidden=true;controls.hidden=true
  const chapter=storyFrame()
  let choice=null
  const cleanup=()=>{
   chapter.frame.remove();delete window.storyBridge
   sound(()=>story(false));busy=false
  }
  const leave=exitStory(cleanup,toFight=>{
   if(toFight)launch(dealt(1+Math.floor(Math.random()*1e8),choice))
   else hide()
  },fail)
  try{
   if(!await within(chapter.ready,18000,'Načítanie prológu trvá príliš dlho.'))throw Error('Prológ sa nenačítal.')
   window.storyBridge={choose:name=>{choice=name;return true},fight:()=>leave(true),home:()=>leave(false),full,restore}
   chapter.frame.hidden=false;chapter.frame.focus();prepareBoard()
   chapter.frame.contentWindow.beginStory(sound(()=>story(true))??0,null)
  }catch(e){cleanup();fail(e,()=>fresh().catch(fail))}
 }
 home.addEventListener('click',e=>{
  const id=e.target.closest('[data-menu]')?.dataset.menu
  if(!['continue','new','map','guide','heroes'].includes(id))return
  e.stopPropagation()
  if(id==='continue')resume()
  else if(id==='new')fresh().catch(fail)
  else menuPage(id)
 },true)
 function resync(){
  // A background app must spend no frames and no part of a turn.
  clock.stop();pace.reset();last=displayAt=0;tickAt=stamps.length;late=false
  if(active&&!document.hidden)schedule()
 }
 document.addEventListener('visibilitychange',resync)
 portrait.addEventListener?.('change',resync)
 window.addEventListener('pagehide',()=>clock.stop())
 window.addEventListener('pageshow',()=>{resync();requestAnimationFrame(refresh)})
 document.addEventListener('keydown',e=>{
  if(busy||wrap.hidden||e.key!=='Escape'||document.querySelector('dialog[open]'))return
  e.stopImmediatePropagation()
  if(!details.hidden)setDetails(false)
  else if(!active)hide()
  else if(panel.hidden)pause()
  else if(!summary&&(!over(ui.run.s)||ui.fx||ui.run.reward||lesson))close()
 },true)
 refresh();requestAnimationFrame(refresh)
 if(q.get('test')==='arena')launch(testHydra(),true)
 else if(q.get('test')==='ember')explore(2,'ult')
 else if(q.get('test')==='pad-hydry')launch(finalHit(false),true)
 else if(q.get('test')==='pad-keepera')launch(finalHit(true),true)
 else if(q.get('test')==='fps')benchmark()
 else if(q.get('test')==='odmena')launch(rewardTrial(),true)
 else if(q.get('test')==='poistka')launch(blockTrial(),true)
 else if(q.get('test')==='keeper')launch(testKeeper(),true)
 else if(q.get('test')==='faza')launch(phaseTrial(),true)
 else if(q.get('test')==='hydra')launch(testHydra(),true)
 else if(q.get('test')==='kuzla')chooseSpell()
 else if(q.get('test')==='chronos')explore(1,'ult')
 else if(q.has('boj')||/\/boj(?:-14[2345]|-15|-16|-17|-18|-19|-20)?\.html$/.test(location.pathname))resume(true)
 else if(!navigator.connection?.saveData){
  if(window.requestIdleCallback)window.requestIdleCallback(prepareBoard,{timeout:1600})
  else window.setTimeout(prepareBoard,360)
 }
}
