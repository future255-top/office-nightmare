import roster from "../src/art/menu/roster-r3.png"
import {askGame,storyFrame} from '../src/story-menu.js'
import {action,cards,dealt,finish,context,advance,chooseTeam,lineups,prize,over,names,heroes,byKey} from './combat.mjs'
import {trial,practices} from './practice.mjs'
import {display,W,H} from './display.mjs'
import {memberAt,bindBoard,handTap,takePending,ultiTap} from './input.mjs'
import {battleLayers} from './layers.mjs'
import {bufferedScreen} from './screen.mjs'
import {at,swap} from '../../docs/simulations/k27-panel.mjs'
import {route,start} from '../../docs/simulations/k29-map.mjs'
import {make} from './platform.mjs'
import {imageBoard} from './images.mjs'
import {playbackClock} from './frames.mjs'
import {timeline} from './encounter.mjs'
import {hydraSteps,keeperSteps,testHydra,testKeeper,rewardForTest,phaseTrial,finalHit,sampleId} from './replay.mjs'
import {fullBoard,checkFrame,exitStory,within,initialMode,nextMode,presentWithFallback} from './boot.mjs'
const $=q=>document.querySelector(q),storage='office-nightmares:14:campaign'
const el=(tag,parent,label,cls='')=>{
 const n=document.createElement(tag);if(cls)n.className=cls
 if(label)n.textContent=label;parent.append(n);return n
}
const btn=(parent,label,fn,cls='')=>{
 const b=el('button',parent,label,cls);b.type='button';b.onclick=fn;return b
}
const testSteps=[...hydraSteps,...keeperSteps]
const read=()=>{try{const r=JSON.parse(localStorage.getItem(storage));if(r?.s&&r.seed&&r.s.hand&&r.s.life.length===3)return r}catch{}return null}
function sound(fn){
 try{return fn()}catch(e){console.warn('Zvuk nie je dostupný',e)}
}
export function install({packed,book,audio,full,story,restore}){
 if(new URLSearchParams(location.search).has('classic'))return
 cards()
 const menu=$('#front-menu'),home=$('.menu-home'),cont=$('[data-menu=continue]')
 const wrap=el('section',menu,null,'live14');wrap.hidden=true
 let canvas,surface,g,images,buffer,layers,primed=false
 function lost(event){
  if((event.target!==surface&&event.target!==canvas&&!layers?.group.contains(event.target))||!active||busy)return
  recover(new Error('Prehliadač prerušil vykresľovanie.'))
 }
 function newCanvas(){
  layers?.group.remove();layers=null
  canvas?.remove()
  images=buffer=draw=null;canvas=el('canvas',wrap);surface=canvas;g=null
  canvas.setAttribute('aria-label','Bojisko • zvoľ kartu a jej cieľ')
  bindBoard(canvas,readBoard,onTap)
  canvas.addEventListener('contextlost',lost)
 }
 let fps='v16.0'
 const panel=el('div',wrap,null,'panel14');panel.hidden=true
 const box=el('section',panel)
 let lesson=null
 const controls=el('div',wrap,null,'tools15')
 controls.hidden=true
 btn(controls,'Kúzla',()=>chooseSpell(lesson.hero,lesson.hot,lesson.team))
 btn(controls,'Znova',repeat)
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
 let totalTime=0,track=0,last=0,stamps=[],displayAt=0,tickAt=0,summary='',worst=new Map()
 let ui={seq:0,key:null,ult:null,info:null,fx:null,reduced:false}
 const portrait=matchMedia('(orientation:portrait)')
 const stopped=()=>!panel.hidden||document.hidden||portrait.matches||!!document.querySelector('dialog[open]')
 const clock=playbackClock(loop)
 const resting=()=>still&&!auto&&!ui.fx
 const schedule=()=>{
  if(document.hidden||resting()){clock.stop();return}
  const watch=!stopped()
  clock.schedule(images&&watch?book.fps:0,track,watch&&!images,last)
 }
 const buttonLabel='Súboj  ·  v16.0'
 btn(home,buttonLabel,()=>resume(true),'menu-music quick14')
 btn(home,'Kúzla',()=>chooseSpell(),'menu-music train15')
 btn(home,'Test FPS',benchmark,'menu-music stress14')
 function refresh(){
  const r=read()
  cont.disabled=!r
  cont.setAttribute('aria-label','Pokračovať v hre v16.0')
  $('.menu-progress').textContent=(r?r.s.b+Number(!r.s.boss):0)+' / 2 bossov'
  $('.menu-status').textContent=!storeOK?'Úložisko nie je dostupné':r?.reward?'Čaká ťa odmena':r?'Rozhraná hra • v16.0':''
 }
 function keep(){
  if(!temporary)try{localStorage.setItem(storage,JSON.stringify(ui.run));storeOK=true}catch{storeOK=false}
 }
 function show(title,message){
  controls.hidden=true;box.className='';panel.hidden=false;box.replaceChildren();el('h2',box,title)
  if(message)el('p',box,message)
 }
 function close(){panel.hidden=true;controls.hidden=!lesson;last=0;displayAt=0;paint();if(active)schedule()}
 function hide(){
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
  if(images){images(ui,track);return}
  if(!draw||!g)return
  g.save()
  let complete
  try{g.scale(surface.width/W,surface.height/H);complete=draw(g,ui,totalTime,track)
   const label=ui.reduced?'Bez pohybu  Ⅱ':still&&!auto?'v16.0  ·  Pokoj  Ⅱ':fps
   if(layers)layers.label(ui.run.reward?'':label)
   else if(!ui.run.reward){
    g.fillStyle='#061730e8';g.fillRect(25,92,245,40)
    g.lineWidth=1.6;g.strokeStyle='#c38d44';g.strokeRect(25,92,245,40)
    g.fillStyle='#daeeff';g.font='600 22px system-ui';g.textAlign='center';g.textBaseline='middle'
    g.fillText(label,148,112,226)
   }
  }
  finally{g.restore()}
  buffer?.submit(complete)
 }
 newCanvas()
 mode=initialMode(q)
 async function present(candidate){
  // CSS fits the viewport without reallocating or clearing either bitmap
  // when mobile browser controls change the visible height.
  if(!g){
   const w=Math.round(Math.max(960,Math.min(1120,canvas.clientWidth*Math.min(devicePixelRatio,1.4))))
   canvas.width=w;canvas.height=Math.round(w*H/W)
   if(candidate==='buffer'){
    buffer=bufferedScreen(canvas,()=>document.createElement('canvas'))
    g=buffer.draw;surface=g.canvas
    surface.addEventListener('contextlost',lost)
   }else{
    if(candidate==='transfer'){
     surface=canvas.transferControlToOffscreen()
     surface.addEventListener('contextlost',lost)
    }
    g=surface.getContext('2d',{alpha:false,willReadFrequently:true})
   }
  }
  if(!g)throw Error('Chýba podpora grafiky Canvas 2D.')
  paint()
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
    art??=fullBoard()
    const ready=await art
    if(candidate==='buffer')layers=battleLayers(wrap,canvas,make,lost,devicePixelRatio)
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
   last=0;active=true;schedule()
  }catch(e){fail(e)}
  finally{busy=false}
 }
 function resetStats(){
  assisted=late=false;last=0;displayAt=0;stamps=[];worst=new Map();summary='';tickAt=0;fps='v16.0  ·  FPS'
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
  fps='v16.0   '+Math.round(1000*part.length/part.reduce((a,b)=>a+b,0))+(late?' krokov/s  ·  ':' FPS  ·  ')+Math.round(Math.max(...part))+' ms'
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
  auto=null;summary=report();show('Test výkonu  ·  v16.0',summary)
  const names={cast:'Karty',ult:'Ulti',hydra:'Hydra',collapse:'Pád Hydry',pressure:'Tlak termínu',
   overtime:'Nadčas',signature:'Podpis',phase:'Premena',defeat:'Pád Keepera'}
  const results=el('section',box,null,'results16')
  el('p',box,images||assisted?'Najdlhší interval medzi krokmi animácie':'Najdlhší interval medzi snímkami')
  for(const [id,title] of Object.entries(names))el('div',results,title+'  ·  '+(worst.has(id)?Math.round(worst.get(id))+' ms':'—'))
  el('p',box,(images?'Animované snímky · 24 snímok/s':'Rozlíšenie '+surface.width+' × '+surface.height)+'  ·  bez zápisu do kampane')
  btn(box,'Opakovať',benchmark);btn(box,'Skúšobné súboje',testHub);btn(box,'Menu',hide)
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
  btn(powers,'Pasívna  ·  '+h.passive,fire('passive'))
  btn(powers,'Ulti  ·  '+h.title,fire('ult'),'ultimate15')
  const foot=el('footer',box)
  if(q.has('test'))btn(foot,'Späť na testy',testHub)
  else btn(foot,'Hlavné menu',hide)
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
 function chooseLineup(){
  const r=ui.run.reward
  show('Elixir je zachránená','Vyber trojicu do ďalšieho súboja. Podľa nej dostaneš na výber karty.')
  box.className='lineup15'
  for(const team of lineups(r)){
   const next=chooseTeam(r,team)
   const label=[...prize.active(next)].sort().map(id=>names[id]).join('  ·  ')
   btn(box,label,()=>{ui.run.reward=next;ui.seq++;keep();close()})
  }
 }
 function reset(run){
  ui={run,ctx:context(run),key:null,info:null,fx:null,seq:ui.seq+1,ult:null,reduced:reduced()}
  if(run===lesson?.run&&!lesson.started){ui.key=lesson.key;ui.ult=lesson.ult}
  track=0
 }
 function benchmark(){launch(testHydra(),true,true)}
 function testHub(){
  if(busy)return
  clock.stop();active=false;auto=lesson=null;summary=''
  wrap.hidden=false;home.inert=true;canvas.hidden=true
  show('Skúšobné súboje  ·  v16.0','Hraj bez zmeny uloženej kampane. Zostavu proti Keeperovi zmeníš v pauze.')
  box.className='test16'
  const section=el('section',box)
  for(const [name,fn] of [
   ['Excel Hydra',()=>launch(testHydra(),true)],['Deadline Keeper',()=>launch(testKeeper(),true)],['Kúzla hrdinov',()=>chooseSpell()],
   ['Pád Hydry',()=>launch(finalHit(false),true)],['Premena Keepera',()=>launch(phaseTrial(),true)],['Pád Keepera',()=>launch(finalHit(true),true)]
  ])btn(section,name,fn)
  el('p',box,'Pre premenu ukonči ťah. Pri páde zahraj Absolútnu hodnotu na bossa.')
  btn(box,'Test FPS  ·  80 s',benchmark,'measure16')
  btn(box,'Hlavné menu',hide)
 }
 function resume(quick=false){
  const saved=read()
  if(!saved||quick&&over(saved.s)&&!saved.reward)return launch(dealt(),!!saved,false)
  launch(saved,false,false)
 }
 async function launch(run,temp=false,test=false){
  if(busy)return
  busy=true;active=false;clock.stop()
  wrap.hidden=false;home.inert=true;canvas.hidden=false
  if(!run.training)lesson=null
  temporary=temp||!!run.training;auto=test?[...testSteps]:null
  totalTime=0
  show('Office Nightmares','Pripravujem bojisko…')
  sound(()=>audio.unlock())
  try{
   reset(run);resetStats()
   await mount()
   if((!primed||lesson?.ult!=null)&&draw&&!ui.reduced&&!run.reward&&!over(run.s)){
    primed=true
    try{draw.warm(run,lesson?.slot)}catch(e){console.warn('Príprava prvého kúzla',e.message)}
   }
   active=true
   panel.hidden=true;controls.hidden=!lesson;keep()
   if(run.reward?.choosing)chooseLineup()
   schedule()
   sound(()=>audio.setScene('battle'))
   if(over(run.s)&&!run.reward)terminal()
  }catch(e){
   draw=null
   fail(e,()=>{newCanvas();launch(run,temp,test)})
  }finally{busy=false}
 }
 function loop(now,delayed=false){
  if(!active)return
  try{
   if(stopped()||images?.waiting()){last=0}
   else{
    const dt=last?Math.max(0,now-last):0;last=now
    const elapsed=Math.min(dt,135)/1000
    totalTime+=elapsed
    if(!ui.run.reward&&!over(ui.run.s)||ui.fx){
     if(delayed)assisted=late=true
     stats(dt,now);track+=elapsed
     if(ui.fx&&track>=ui.fx.until){
      const response=ui.fx.demonstrate
      ui.fx=null;track=0;ui.seq++
      if(!lesson&&!auto)finish(ui.run)
      keep()
      if(auto&&over(ui.run.s)){
       if(ui.run.s.boss)throw Error('Skúšobný súboj sa skončil predčasne.')
       if(!ui.run.s.b)reset(rewardForTest(ui.run))
       else{finishTest();return}
      }
      else if(ui.run.reward?.choosing)chooseLineup()
      else if(over(ui.run.s)&&!ui.run.reward)terminal()
      else if(response&&!ui.next&&!ui.key)cast('end')
      else takePending(ui,cast)
     }
     if(auto&&!ui.fx&&track>(auto.length===testSteps.length?.72:.15)){
      const step=auto.shift()
      if(!step||!cast(step))throw Error('Neplatný krok testu '+step)
     }
     try{paint()}catch(e){recover(e);return}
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
  ui.fx=f;ui.next=null;ui.run.s=f.after;ui.seq++;ui.key=null;ui.ult=null;ui.info=null;track=0
  if(images||still&&!auto)last=0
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
  if(lesson)return chooseSpell(lesson.hero,lesson.hot,lesson.team)
  const win=!ui.run.s.boss
  show(win?'Víťazstvo':'Porážka',win?'Obaja bossovia sú porazení.':'Zostava padla. Skús inú taktiku.')
  if(!win)btn(box,'Zopakovať súboj',()=>{
   const r=ui.run
   launch(r.entry?{...r,s:structuredClone(r.entry)}:dealt(r.seed,r.rescue),temporary)
  })
  if(temporary)btn(box,'Späť na testy',testHub)
  btn(box,'Hlavné menu',hide)
 }
 function pause(){
  show('Pauza  ·  v16.0',storeOK?report():'Uloženie nie je dostupné. Postup ostane v pamäti len do odchodu.')
  btn(box,'Pokračovať',close)
  if(temporary)btn(box,'Späť na testy',testHub)
  btn(box,'Hlavné menu',hide)
  if(lesson)btn(box,'Znova',repeat)
  else btn(box,'Znova merať',benchmark)
  if(temporary&&!lesson&&!auto&&ui.run.s.b&&!ui.fx){
   btn(box,'Zmeniť zostavu',()=>{
    show('Skúšobný súboj','Zostava začne nový boj proti Keeperovi. Kampaň ostane bez zmien.')
    for(let i=0;i<4;i++){
     const run=testKeeper(i)
     btn(box,context(run).a.slots.map(id=>names[id]).join(' · '),()=>launch(run,true))
    }
    btn(box,'Späť',close)
   })
  }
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
   if(x>1320){reset(advance(ui.run));resetStats();keep()}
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
    const filters=[...prize.active(r),null]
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
  if(y>80&&y<150&&x<285&&!ui.run.reward){pause();return}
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
  const wake=resting()
  try{press(x,y,slot)}catch(e){fail(e);return}
  if(active)try{paint();if(wake&&ui.fx)schedule()}catch(e){recover(e)}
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
  show('Prvá záchrana','Načítavam prológ…')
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
   chapter.frame.hidden=false;chapter.frame.focus()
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
 document.addEventListener('visibilitychange',()=>{
  // A background app must spend no frames and no part of a turn.
  clock.stop();last=displayAt=0;tickAt=stamps.length;late=false
  if(active&&!document.hidden)schedule()
 })
 window.addEventListener('pageshow',()=>requestAnimationFrame(refresh))
 document.addEventListener('keydown',e=>{
  if(busy||wrap.hidden||e.key!=='Escape'||document.querySelector('dialog[open]'))return
  e.stopImmediatePropagation()
  if(!active)hide()
  else if(panel.hidden)pause()
  else if(!summary&&!over(ui.run.s)&&!ui.run.reward?.choosing)close()
 },true)
 refresh();requestAnimationFrame(refresh)
 if(q.get('test')==='arena')testHub()
 else if(q.get('test')==='fps')benchmark()
 else if(q.get('test')==='keeper')launch(testKeeper(),true)
 else if(q.get('test')==='faza')launch(phaseTrial(),true)
 else if(q.get('test')==='hydra')launch(testHydra(),true)
 else if(q.get('test')==='kuzla')chooseSpell()
 else if(q.get('test')==='chronos')explore(1,'ult')
 else if(q.has('boj')||/\/boj(?:-14[2345]|-15|-16)?\.html$/.test(location.pathname))resume(true)
}
