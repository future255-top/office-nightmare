import roster from "../src/art/menu/roster-r3.png"
import {askGame,storyFrame} from '../src/story-menu.js'
import {action,cards,dealt,finish,context,advance,prize,over,usable,goal,names,heroes,byKey} from './combat.mjs'
import {display,W,H} from './display.mjs'
import {layout} from '../../docs/simulations/k25-hand.mjs'
import {at,swap} from '../../docs/simulations/k27-panel.mjs'
import {gauge} from '../../docs/simulations/k26-ulti.mjs'
import {route,start} from '../../docs/simulations/k29-map.mjs'
import {make} from './platform.mjs'
const $=q=>document.querySelector(q),storage='office-nightmares:14:campaign'
const el=(tag,parent,label,cls='')=>{
 const n=document.createElement(tag);if(cls)n.className=cls
 if(label)n.textContent=label;parent.append(n);return n
}
const btn=(parent,label,fn,cls='')=>{
 const b=el('button',parent,label,cls);b.type='button';b.onclick=fn;return b
}
const testSteps=['a','p','r','h','v','end','u','w','end','p','d','!1','keeper','a','u']
const read=()=>{try{const r=JSON.parse(localStorage.getItem(storage));if(r?.s&&r.seed&&r.s.hand&&r.s.life.length===3)return r}catch{}return null}
async function art(){
 const images={}
 await Promise.all(['arena','office','victory','cards','ulti'].map(async key=>{
  const img=new Image()
  img.src='./combat14/'+key+'.webp'
  await img.decode();images[key]=img
 }))
 return display(make,Path2D,images)
}
export function install({audio,full,story,restore}){
 if(new URLSearchParams(location.search).has('classic'))return
 cards()
 const menu=$('#front-menu'),home=$('.menu-home'),cont=$('[data-menu=continue]')
 const wrap=el('section',menu,null,'live14');wrap.hidden=true
 const canvas=el('canvas',wrap);canvas.setAttribute('aria-label','Bojisko • zvoľ kartu a jej cieľ')
 const surface=canvas.transferControlToOffscreen?.()??canvas;const g=surface.getContext('2d',{alpha:true,willReadFrequently:true})
 let fps='v14'
 const panel=el('div',wrap,null,'panel14');panel.hidden=true
 const box=el('section',panel)
 const q=new URLSearchParams(location.search)
 let draw,loading,active=false,busy=false,storeOK=true,auto=null,request=0,temporary=false
 let totalTime=0,track=0,last=0,stamps=[],displayAt=0,tickAt=0,summary='',worst=new Map()
 let ui={seq:0,key:null,ult:null,info:null,fx:null,reduced:false}
 const stopped=()=>!panel.hidden||document.hidden||matchMedia('(orientation:portrait)').matches||!!document.querySelector('dialog[open]')
 const buttonLabel='Súboj  ·  v14'
 btn(home,buttonLabel,()=>resume(true),'menu-music quick14')
 btn(home,'Test FPS',benchmark,'menu-music stress14')
 function refresh(){
  const r=read()
  cont.disabled=!r
  cont.setAttribute('aria-label','Pokračovať v hre v14')
  $('.menu-progress').textContent=(r?r.s.b+Number(!r.s.boss):0)+' / 2 bossov'
  $('.menu-status').textContent=!storeOK?'Úložisko nie je dostupné':r?.reward?'Čaká ťa odmena':r?'Rozhraná hra • v14':''
 }
 function keep(){
  if(!temporary)try{localStorage.setItem(storage,JSON.stringify(ui.run));storeOK=true}catch{storeOK=false}
 }
 function show(title,message){
  panel.hidden=false;box.replaceChildren();el('h2',box,title)
  if(message)el('p',box,message)
 }
 function close(){panel.hidden=true;last=0;displayAt=0;paint()}
 function hide(){
  active=false;auto=null;wrap.hidden=true;home.inert=false;canvas.hidden=false
  cancelAnimationFrame(request);request=0;panel.hidden=true
  audio.setScene('menu');refresh()
 }
 function fail(e){
  console.error(e);auto=null;busy=false
  show('Súboj sa zastavil','Obnov stránku a skús to znova. '+String(e.message).slice(0,115))
  btn(box,'Hlavné menu',hide);btn(box,'Obnoviť',()=>location.reload())
 }
 function paint(){
  if(!active||!draw)return
  g.save()
  try{g.scale(surface.width/W,surface.height/H);draw(g,ui,totalTime,track)
   if(!ui.run.reward){
    g.fillStyle='#061730e8';g.fillRect(25,92,245,40)
    g.lineWidth=1.6;g.strokeStyle='#c38d44';g.strokeRect(25,92,245,40)
    g.fillStyle='#daeeff';g.font='600 22px system-ui';g.textAlign='center';g.textBaseline='middle'
    g.fillText(fps,148,112,226)
   }
  }
  finally{g.restore()}
 }
 function size(){
  const size=Math.round(Math.max(960,Math.min(1120,canvas.clientWidth*Math.min(devicePixelRatio,1.4))))
  if(size!==surface.width){surface.width=size;surface.height=Math.round(size*H/W)}
  last=0
 }
 const observer=new ResizeObserver(()=>{if(active){size();paint()}})
 observer.observe(canvas)
 function resetStats(){
  last=0;displayAt=0;stamps=[];worst=new Map();summary='';tickAt=0;fps='v14  ·  FPS'
 }
 function stats(dt,now){
  if(dt>0){
   stamps.push(dt)
   const id=ui.fx?.id||'idle'
   worst.set(id,Math.max(dt,worst.get(id)||0))
  }
  if(now-displayAt<730||stamps.length<3)return
  const part=stamps.slice(tickAt)
  if(!part.length)return
  tickAt=stamps.length;displayAt=now
  fps='v14   '+Math.round(1000*part.length/part.reduce((a,b)=>a+b,0))+' FPS  ·  '+Math.round(Math.max(...part))+' ms'
  if(!auto&&stamps.length>3600){stamps=stamps.slice(-1800);tickAt=stamps.length}
 }
 function report(){
  if(!stamps.length)return 'Zbieram snímky…'
  const sorted=[...stamps].sort((a,b)=>a-b),avg=1000*sorted.length/sorted.reduce((n,x)=>n+x,0)
  return Math.round(avg)+' FPS v priemere   ·   95 % snímok do '+Math.round(sorted[Math.ceil(.95*sorted.length)-1])+' ms   ·   '+sorted.filter(n=>n>50.01).length+' nad 50 ms z '+sorted.length
 }
 function finishTest(){
  auto=null;summary=report();show('Test výkonu  ·  v14',summary)
  const names={a:'Absolútna hodnota',r:'Požičaný čas',u:'Súčet hodnôt',B:'Časová ozvena','!1':'Veľká uzávierka'}
  el('p',box,'Najdlhší interval medzi snímkami')
  for(const [id,title] of Object.entries(names))el('div',box,title+'   ·   '+Math.round(worst.get(id)||0)+' ms')
  el('p',box,'Rozlíšenie '+surface.width+' × '+surface.height+'  ·  bez zápisu do kampane')
  btn(box,'Opakovať',benchmark);btn(box,'Hrať',()=>resume(true));btn(box,'Menu',hide)
 }
 function reset(run){
  ui={run,ctx:context(run),key:null,info:null,fx:null,seq:ui.seq+1,ult:null,reduced:false}
  track=0
 }
 function benchmark(){launch(dealt(),true,true)}
 function resume(quick=false){
  const saved=read()
  if(!saved||quick&&over(saved.s)&&!saved.reward)return launch(dealt(),!!saved,false)
  launch(saved,false,false)
 }
 async function launch(run,temp=false,test=false){
  if(busy)return
  busy=true;active=false;canvas.hidden=false;cancelAnimationFrame(request)
  wrap.hidden=false;home.inert=true
  temporary=temp;auto=test?[...testSteps]:null
  totalTime=0;audio.unlock();audio.setScene('battle')
  try{
   if(!draw){show('Office Nightmares','Pripravujem bojisko…');draw=await (loading??=art())}
   size();reset(run);active=true;resetStats();keep();close()
   request=requestAnimationFrame(loop)
   if(over(run.s)&&!run.reward)terminal()
  }catch(e){loading=null;fail(e)}finally{busy=false}
 }
 function loop(now){
  if(!active)return
  try{
   if(stopped()){last=0}
   else{
    const dt=last?Math.max(0,now-last):0;last=now
    const elapsed=Math.min(dt,135)/1000
    totalTime+=elapsed
    if(!ui.run.reward&&!over(ui.run.s)||ui.fx){
     stats(dt,now);track+=elapsed
     if(ui.fx&&track>=ui.fx.duration){
      ui.fx=null;track=0;ui.seq++;finish(ui.run);keep()
      if(over(ui.run.s)&&!ui.run.reward)terminal()
     }
     if(auto&&!ui.fx&&track>(auto.length===testSteps.length?.72:.15)){
      const step=auto.shift()
      if(!step)finishTest()
      else if(step==='keeper'){
       const r=dealt(3);r.prize='*u';r.s=context(r).begin(3);reset(r)
      }else if(!cast(step))throw Error('Neplatný krok testu '+step)
     }
     paint()
    }
   }
   request=requestAnimationFrame(loop)
  }catch(e){fail(e)}
 }
 function cast(k,aim=0){
  if(ui.fx)return false
  const f=action(ui.ctx,ui.run.s,k,aim)
  if(!f)return false
  ui.fx=f;ui.run.s=f.after;ui.seq++;ui.key=null;ui.ult=null;ui.info=null;track=0
  if(!auto&&matchMedia('(prefers-reduced-motion: reduce)').matches){ui.reduced=true;f.duration=.14}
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
  const win=!ui.run.s.boss
  show(win?'Víťazstvo':'Porážka',win?'Obaja bossovia sú porazení.':'Zostava padla. Skús inú taktiku.')
  if(!win)btn(box,'Zopakovať súboj',()=>{
   const r=ui.run
   launch(r.entry?{...r,s:structuredClone(r.entry)}:dealt(r.seed,r.rescue),temporary)
  })
  btn(box,'Hlavné menu',hide)
 }
 function pause(){
  show('Pauza  ·  v14',storeOK?report():'Uloženie nie je dostupné. Postup ostane v pamäti len do odchodu.')
  btn(box,'Pokračovať',close)
  btn(box,'Hlavné menu',hide)
  btn(box,'Znova merať',benchmark)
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
   if(x<437&&y>829)doIt('filter',[0,1,2,null][r.filter==null?0:r.filter+1])
   if(x>435&&x<526)doIt('page',-1)
   if(x>1199&&x<1299)doIt('page',1)
   const j=at.findIndex(z=>Math.abs(x-z)<79)
   if(j>=0)doIt('select',prize.pages(r)[r.page][j])
   if(x>1299&&y>777&&r.selected)doIt(byKey.get(r.selected).starter?'confirm':'replace')
  }
  ui.run.reward=next;keep()
 }
 function press(x,y){
  if(y>80&&y<150&&x<285&&!ui.run.reward){pause();return}
  if(!ui.run.reward&&y<85&&x>=1452){
   if(x<1521)full()
   else if(x<1590)$('#audio-button').click()
   else pause()
   return
  }
  if(ui.fx||auto)return
  if(ui.run.reward)return reward(x,y)
  const {s}=ui.run,{a}=ui.ctx
  if(over(s))return
  const m=gauge(a,s)
  ui.info=null
  if(y>=555&&y<703&&x<295){
   if(m.mode==='ready')ui.ult=ui.ult===null?-1:null
   else ui.info=['Ulti  ·  '+m.points+' / 6',s.fired?'Už bola použitá.':'Za minutú energiu získaš bod. Na zoslanie potrebuješ ešte 2 energie.']
   ui.key=null;return
  }
  if(ui.ult!==null){
   if(x<240||y<693){ui.ult=null;return}
   if(x>1410&&y>800&&ui.ult>=0){cast('!'+ui.ult);return}
   const i=x<624?0:x<1032?1:x<1410?2:-1
   if(m.choices.includes(i))ui.ult=i
   return
  }
  if(y>=697){
   if(x>1379){cast('end');return}
   if(x<284){
    const pile=y<841?s.pile:s.discard
    ui.info=[y<841?'Balík':'Odklad',pile.map(k=>byKey.get(a.active(k)).name).sort().join(' · ')||'Prázdny']
    return
   }
   const j=layout(s.hand).findIndex(p=>Math.abs(p.x-x)<77)
   const k=s.hand[j]
   ui.key=k&&ui.key!==k&&usable(ui.ctx,s,k)?k:null
   if(k&&!usable(ui.ctx,s,k))ui.info=['Chýba energia','Potrebuješ '+a.cost(k)+' energie.']
   return
  }
  const i=x<620?0:x<1037?1:2
  if(ui.key){
   const target=goal(a,ui.key)
   if(target==='boss'&&y<426&&y>75&&x>350&&x<1343)cast(ui.key)
   else if(target!=='boss'&&y>312&&x>270&&x<1420&&(target==='team'||s.life[i]))cast(ui.key,i)
   else ui.key=null
   return
  }
  if(x>1150&&y<84){ui.info=['Nasledujúci ťah',a.intent(s).fortify?'Štít zastaví útok, ak ho neprerušíš.':'Po skončení ťahu boss zaútočí na označený cieľ.'];return}
  if(y>=318&&x>282&&x<1427)ui.info=[names[i]+'  ·  '+heroes[i].passive,heroes[i].trigger.join(' ')]
 }
 canvas.onclick=e=>{
  if(stopped())return
  const r=canvas.getBoundingClientRect()
  try{press((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height);paint()}catch(e){fail(e)}
 }
 function book(type){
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
   el('p',box,'Vyber kartu a potom cieľ. Každý ťah máš päť kariet a štyri energie. Ulti stojí dve energie a môžeš ju použiť raz za súboj.')
   const list=el('div',box,null,'list14')
   for(const i of [0,1,2]){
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
  if(read()&&!await askGame('Doterajší postup vo verzii 14 sa vymaže.','Nová hra')){busy=false;return}
  const chapter=storyFrame()
  if(!await chapter.ready){chapter.frame.remove();wrap.hidden=false;fail(Error('Prológ sa nenačítal.'));return}
  let choice=null
  const leave=toFight=>{
   chapter.frame.remove();delete window.storyBridge;story(false);busy=false
   if(toFight)launch(dealt(1+Math.floor(Math.random()*1e8),choice))
   else hide()
  }
  window.storyBridge={choose:name=>{choice=name;return true},fight:()=>leave(true),home:()=>leave(false),full,restore}
  chapter.frame.hidden=false;chapter.frame.focus();chapter.frame.contentWindow.beginStory(story(true),null)
 }
 home.addEventListener('click',e=>{
  const id=e.target.closest('[data-menu]')?.dataset.menu
  if(!['continue','new','map','guide','heroes'].includes(id))return
  e.stopPropagation()
  if(id==='continue')resume()
  else if(id==='new')fresh().catch(fail)
  else book(id)
 },true)
 document.addEventListener('visibilitychange',()=>last=0)
 window.addEventListener('pageshow',()=>requestAnimationFrame(refresh))
 document.addEventListener('keydown',e=>{
  if(wrap.hidden||e.key!=='Escape'||document.querySelector('dialog[open]'))return
  e.stopImmediatePropagation()
  if(!active)hide()
  else if(panel.hidden)pause()
  else if(!summary&&!over(ui.run.s))close()
 },true)
 refresh();requestAnimationFrame(refresh)
 if(q.get('test')==='fps')benchmark()
 else if(q.has('boj'))resume(true)
}
