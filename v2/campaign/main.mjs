import {install} from '../live/campaign-controller.mjs'
import {passiveLabel,passivesLabel} from '../live/guide.mjs'
import {heroes,prize,nextTeam,context,retryRun} from '../live/combat.mjs'
import {tradable} from '../../docs/simulations/k15-rules.mjs'
import {info,card,order,rescuable} from './catalog.mjs'
import * as Path from './path.mjs'
import book from './book.json'
import packed from './packed.json'
import {prepare,offlineState} from './offline.mjs'
const $=q=>document.querySelector(q), screen=$('#screen'),modal=$('#modal'),slate=$('#titleSlate')
const preview=location.pathname.endsWith('/Oslobodenia.html')
const mem=new Map()
let storage,volatile=false
try{storage=localStorage}catch{volatile=true;storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)}}
const get=(k,fallback)=>{try{return JSON.parse(storage.getItem(k))??fallback}catch{return fallback}}
let state=preview?null:Path.readSave(storage),unsaved=false,page='',goBack=null,cleanup=()=>{},generation=0,prizePick=null,battle=null
const soundKey='office-nightmares:v2:audio',motionKey='office-nightmares:14:motion'
const config={master:.8,music:.38,film:.84,...get(soundKey,{})}
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
try{reduced=(storage.getItem(motionKey)??(reduced?'reduce':'full'))==='reduce'}catch{}
const track=new Audio()
track.loop=true;track.preload='none'
let tune='',userReady=false,muted=false
const level=k=>Math.min(1,Math.max(0,Number(config.master*config[k])||0))
const music=scene=>{
 if(tune!==scene){tune=scene;track.pause();if(scene)track.src='./audio/office_'+(scene==='menu'?'menu_heroic':'battle_loop')+'.ogg'}
 track.volume=level('music')
 if(!tune||!userReady||document.hidden||track.volume===0||muted)track.pause()
 else if(track.paused)track.play().catch(()=>{})
 soundIcon()
}
function soundIcon(){let b=$('[data-act="sound"]')
 if(b){let on=!track.paused&&track.volume>0;b.setAttribute('aria-label',on?'Stíšiť hudbu':'Zapnúť hudbu');b.innerHTML=icon(on?'sound':'quiet')}
}
track.onplay=track.onpause=soundIcon
document.addEventListener('pointerdown',e=>{userReady=true;if(!e.target.closest('[data-act="sound"]'))music(tune)},true)
document.addEventListener('visibilitychange',()=>music(tune))
let missingCopy=false
function save(s=state,{claim=false}={}){
 if(preview)return true
 let degraded=false
 const stored=Path.writeSave(storage,s,()=>{degraded=true})
 if(claim&&!stored){
  notice('Odmenu sa nepodarilo uložiť. Výber ostal zachovaný. Skús ho potvrdiť znova.')
  return false
 }
 state=s
 if(claim&&stored&&!volatile&&!degraded){
  clearTimeout(noteTimer)
  $('#note').hidden=true
 }
 if((!stored||volatile)&&!unsaved)notice('Úložisko nie je dostupné. Postup ostane v pamäti len do odchodu.')
 else if(degraded&&!missingCopy)notice('Postup sa uložil. Záložnú kópiu sa nepodarilo obnoviť.')
 unsaved=!stored||volatile
 missingCopy=degraded
 return stored
}
let noteTimer
function notice(s){const node=$('#note');node.hidden=false;node.textContent=s;clearTimeout(noteTimer);noteTimer=setTimeout(()=>node.hidden=true,4700)}
async function full(){
 try{if(document.fullscreenElement){await document.exitFullscreen();return}
 if(!document.documentElement.requestFullscreen)return notice('Celú obrazovku môžeš zapnúť otvorením hry z plochy.')
 await document.documentElement.requestFullscreen();try{await window.screen.orientation.lock('landscape')}catch{}
 }catch{notice('Prehliadač nepovolil celú obrazovku.')}
}
const icons={
 gear:'<path d="M10 2h4l.6 2.5 2 .9 2.2-1.2 2.7 3-1.2 2 1 2.5L23 12v2l-2.5.8-.9 1.9 1.1 2.1-2.9 2.5-2-1.1-2.2.9L13 23h-3l-.8-2.5-2-.9-2 1-2.6-2.8 1.2-2-.9-2L1 13v-3l2.4-.7 1-2-1.1-2 2.9-2.4 2.1 1L10 3Z"/><circle cx="12" cy="12" r="3.6"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',
 back:'<path d="M21 12H3m8-8-8 8 8 8"/>',close:'<path d="M5 5l14 14m0-14L5 19"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
 quiet:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 play:'<path fill="currentColor" d="M7 4v16l13-8Z"/>',pause:'<path stroke-width="4" d="M8 4v16M16 4v16"/>',
 check:'<path d="m3 12 6 6L21 5"/>',next:'<path d="m8 5 7 7-7 7"/>'
}
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`
const btn=(a,t,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${t}</button>`
const ico=(a,n,t)=>btn(a,icon(n),'round',`aria-label="${t}" title="${t}"`)
const frame=(a,t,on=false,disabled=false)=>btn(a,t,'frame'+(on?' hot':''),disabled?'disabled':'')
const header=(title,tag='',act='back')=>`<header>${ico(act,'back','Späť')}<h1>${title}</h1><span class="rule"></span><small>${tag}</small></header>`
const art=name=>'./art/'+name+'.webp'
const heroPic=(n,c='')=>`<img draggable="false" class="heroPic ${c} face-${n}" src="${art(n)}" alt="${n}">`
const unlocked=n=>order.slice(0,3).includes(n)||state?.rescued.includes(n)||preview
const current=()=>Path.index(state?.phase)
const done=()=>state?.rescued.length||0
const phaseText=()=>!state?'Príbeh sa začína':state.phase==='done'?'Druhá kapitola zavŕšená':current()<2?'Prológ':state.phase.includes('prize')?'Vyber odmenu':current()<9?'Excel Hydra':'Deadline Keeper'
function layer(p,html,back=null){
 ++generation;cleanup();cleanup=()=>{};goBack=back;page=p
 if(modal.open)modal.close()
 slate.hidden=true;screen.hidden=p==='fight';screen.className=p;screen.innerHTML=html
 return generation
}
function modalOpen(html,cls=''){
 modal.className=cls;modal.innerHTML=html
 if(!modal.open)modal.showModal()
}
modal.addEventListener('close',()=>battle?.resync())
function settings(){
 modalOpen(`<div class="popup">${header('Nastavenia','','close')}
 <div class="settings-grid"><div>${[['master','Celková hlasitosť'],['music','Hudba v hre'],['film','Filmové scény']].map(([k,t])=>`<label>${t} <output id="out-${k}">${Math.round(config[k]*100)} %</output><input type="range" min="0" max="100" value="${Math.round(config[k]*100)}" data-audio="${k}"></label>`).join('')}</div>
 <div>${btn('motion','Obmedziť pohyb v boji '+icon('check'),'option '+(reduced?'on':''),'aria-pressed="'+reduced+'"')}${btn('full','Celá obrazovka '+icon('full'),'option')}${btn('credits','Hudba a autori '+icon('next'),'option')}<small id="offlinetag">${offlineState()}</small>${page!=='fight'&&/^(Online|Súboje)/.test(offlineState())&&'serviceWorker' in navigator?btn('download','Uložiť hru offline','pill'):''}</div></div></div>`)
}
modal.oninput=e=>{
 const k=e.target.dataset.audio;if(!['master','film','music'].includes(k))return
 config[k]=Number(e.target.value)/100;$('#out-'+k).value=e.target.value+' %'
 try{storage.setItem(soundKey,JSON.stringify(config))}catch{}
 muted=false;music(tune)
}
function credits(){modalOpen(`<div class="popup credits">${header('Hudba a autori','OFFICE NIGHTMARES','settings')}
 <h2>Scott Buckley</h2><p>Amberlight · Incantation · Eyes In The Void · The Fall (Monomyth) · The Summoning · Uprising · Phoenix (for Strings) · Simulacra · Starfire · In This Moment · The Long Dark · Light in Dark Places (2019 Remaster)</p>
 <p>Dodané nahrávky sú skrátené, prelínané a hlasitosťou upravené podľa obrazu.</p>
 <p><a href="https://www.scottbuckley.com.au/library/" target="_blank" rel="noreferrer">Scott Buckley Music Library</a>　·　<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></p>${frame('close','Zavrieť')}</div>`)}
function home(){
 if(preview)return gallery()
 battle?.clear();music('menu')
 const resume=!!state&&state.phase!=='done'
 layer('home',`<img class="menuArt" src="./art/menu.webp" draggable="false" alt="Office Nightmares">
 <div class="actions">${ico('sound','quiet','Hudba')}${ico('full','full','Celá obrazovka')}${ico('settings','gear','Nastavenia')}</div>
 <nav class="menuList">${resume?frame('continue',state.retry==='draw'?'Zopakovať súboj':'Pokračovať',true):''}${frame('new','Nová hra',!resume)}${frame('progress','Postup')}${frame('heroes','Hrdinovia')}${frame('guide','Ako hrať')}</nav>
 <div class="chapter">${state?`<span>${state.retry==='draw'?'Remíza · ':''}${phaseText()}</span> <b>${done()} / 7</b>`:''}</div>`)
 soundIcon()
}
function newGame(){
 if(!state)return begin()
 modalOpen(`<div class="popup confirm"><h2>Začať odznova?</h2><p>Nová hra nahradí uloženú kampaň aj jej odomknuté scény.</p><div>${frame('close','Späť')}${frame('begin','Nová hra',true)}</div></div>`)
}
function begin(){save(Path.fresh(state));prizePick=null;resume()}
function guide(){layer('guide',`${header('Ako hrať','Príručka pre súboj')}
 <div class="guide-grid">${[
 ['Ťah a energia','Vyber kartu a potom jej cieľ na bojisku. Cena v rohu karty určuje spotrebu energie. Ťah môžeš ukončiť aj so zvyškom energie.'],
 ['Zámer bossa','Hore vidíš, komu hrozí zásah. Pri útoku na celý tím ochráň každého. Nevyužitý štít na konci ťahu zaniká.'],
 ['Ultimátna schopnosť','Spoločný ukazovateľ napĺňa celý tím. Po nabití potrebuješ ešte 2 energie. Otvor Ulti, vyber hrdinu a označ cieľ.'],
 [passivesLabel,`Spúšťajú sa automaticky. V boji ťukni na „${passivesLabel}“ a pozri si, kedy sa aktivujú.`],
 ['Záchrana a odmena','Kryštál vyberáš v prológu. Po výhre môžeš vylepšiť kartu alebo jednu vymeniť. Práve zachránená postava môže nastúpiť až do ďalšieho boja.'],
 ['Postup','Hra sa ukladá po každej zahranej karte. Opakovanie filmu v časti Postup nezmení priebeh hry ani odmeny.']
 ].map(([h,t],i)=>`<article><b>0${i+1}</b><h2>${h}</h2><p>${t}</p></article>`).join('')}</div>`,home)}
function faceButton(n,action,locked=false,sub=''){
 const hero=info(n)
 return btn(action,heroPic(n)+`<div class="veil"></div>${locked?`<span class="badge">${icon('lock')}</span>`:''}<strong>${n}</strong><small>${sub||hero.job}</small>`,'portrait '+(locked?'locked':''),`style="--tone:${hero.color}" aria-label="${n} · ${locked?'Zamknuté':sub||hero.job}"`)
}
function heroesPage(){
 layer('heroes',`${header('Hrdinovia',`Odomknutí　${3+done()} / 10`)}
 <div class="wall">${order.map(n=>faceButton(n,'hero:'+n,!unlocked(n),!unlocked(n)?'Zamknuté':info(n).job)).join('')}</div>`,home)
}
function gallery(){
 music('')
 layer('gallery',`<header><h1>Oslobodenia</h1><span class="rule"></span><small>Sedem samostatných scén</small></header>
 <div class="wall">${rescuable.map(n=>faceButton(n,'sample:'+n,false,'Prehrať scénu')).join('')}</div>
 <p>Po každej scéne si môžeš prezrieť karty. Tvoj postup v hre sa nezmení.</p>`)
}

function tileImage(d){
 let base=d.art==='deck',xp=100*d.col/(base?7:3),yp=100*d.row/5
 return `<span class="picture ${d.art}" style="--column:${xp}%;--row:${yp}%"></span>`
}
function tile(d,act,kind='',pick=false,disabled=false){
 let short=kind==='II'?d.value+' → '+d.upgraded:kind==='NEW'?'Výmena':d.starter?'Základ':'Výmena'
 return btn(act,`<div class="topCard"><span>${d.cost}</span><b>${d.name}</b></div>${tileImage(d)}<div class="baseCard">${short}</div>`,'skill '+(pick?'raised ':'')+(d.starter?'':'newcard'),`style="--tone:${d.color}" aria-pressed="${!!pick}" ${disabled?'disabled':''}`)
}
function detail(c){
 return `<h2>${c.name}</h2><p class="meta">${c.cost} ⚡　·　${c.who}　·　${c.starter?'Základná karta':'Získaš výmenou'}</p><p><em>I</em> ${c.desc}</p><p><em>II</em> ${c.improved}</p>`
}
let subject='',profileBack=null
function profile(name,back,focus='passive'){
 subject=name;profileBack=back
 const h=info(name),locked=!unlocked(name),i=heroes.findIndex(a=>a.name===name)
 const free=state?.rescued.includes(name)&&!locked&&state.seen.includes('free'+(state.rescued.indexOf(name)+1))
 let text=focus==='passive'?`<h2>${h.passive}</h2><p class="meta">${passiveLabel}</p><p>${h.trigger}</p>`:focus==='ult'?`<h2>${h.title}</h2><p class="meta">Ultimátna schopnosť　·　2 ⚡　·　Plne nabité Ulti</p><p>${h.effect}</p>`:detail(h.deck[+focus])
 let active=i>=0&&state&&!locked?Path.equipment(state,i):null
 let idx=active&&active.find(d=>d.key===h.deck[+focus]?.key)
 if(idx)text+=`<small>V balíku · ${idx.rank===2?'II':'I'}</small>`
 layer('profile',`${header(name,(locked?'Zamknuté　·　':!h.action?'V zálohe　·　':back===award?'Oslobodená　·　':'')+h.job)}
 <div class="bio" style="--tone:${h.color}"><aside style="--portrait:url(${art(name)})">${heroPic(name)}${back===award?frame('back','Vybrať odmenu',true):free||preview?frame('viewFree','Prehrať záchranu'):''}</aside>
 <article><div class="tabs">${btn('skill:passive',passiveLabel,'pill '+(focus==='passive'?'active':''))}${btn('skill:ult','Ulti','pill '+(focus==='ult'?'active':''))}
 <span>${!h.action?'Pripravovaná sada':locked?'Náhľad schopností':'Schopnosti'}</span></div>
 <div class="deck">${h.deck.map((d,k)=>tile(d,'skill:'+k,'',+focus===k)).join('')}</div>
 <div class="description" aria-live="polite">${text}</div>
 </article></div>`,back)
}
const storyList=[['01','Prológ','Prasklina'],['02','Prvá záchrana','Voľba kryštálu'],['03a','Excel Hydra','Jeden zo siedmich'],['03b','Zlatý kľúč','Po súboji s Hydrou'],['free1','Oslobodenie','Prvý kryštál'],['03c','Počítadlo','Štvrté svetlo'],['04a','Deadline Keeper','Koľko času stačí'],['04b','Evakuácia','Po súboji s Keeperom'],['free2','Oslobodenie','Druhý kryštál']]
function archive(pause=false){
 let area=current()>=Path.index('04a')?2:current()>=Path.index('03a')?1:0
 let gallery=storyList.map(([id,label,desc],k)=>{
  let seen=state?.seen.includes(id),hero=id.startsWith('free')&&state?.rescued[Number(id.at(-1))-1]
  const thumb=hero?art(hero):'./art/thumb/'+id+'.webp'
  return btn('replay:'+id,`${seen?`<img src="${thumb}" alt="">`:`<span class="masked">${icon('lock')}</span>`}<span><b>${seen?(hero?'Záchrana · '+hero:label):'Zamknutá scéna'}</b><small>${seen?desc:'Kapitola '+(k<2?'00':k<6?'01':'02')}</small></span>${seen?icon('play'):''}`,'archive-row',seen?'':'disabled')
 }).join('')
 let map=`${header('Postup','Záchrany　'+done()+' / 7',pause?'close':'back')}
 <div class="progressGrid"><article><div class="map"><img src="./art/route.webp" alt="Kancelária, sieň Hydry, zasadačka s hodinami">
 ${[[25,76],[70,55],[39,27]].map(([x,y],j)=>`<span style="left:${x}%;top:${y}%" class="pin ${j===area?'here':j<area?'past':'future'}">${j<area||j===2&&done()===2?icon('check'):j>area?icon('lock'):['✦','1','2'][j]}</span>`).join('')}</div>
 <div class="mapText"><strong>${phaseText()}</strong><small>${!state?'Začni novú hru':state.phase==='done'?'2 z 2 súbojov vyhraté':(done()+' z 2 súbojov vyhratých')+(state.route.length&&!done()?'　·　Cieľ　'+state.route[0]:'')}</small></div>
 </article><article class="library"><h2>Príbehové scény</h2><div class="libraryList">${gallery}</div></article></div>`
 if(pause)modalOpen(map,'pausedMap')
 else layer('progress',map,home)
}
let fromBattle=false
function replay(id){
 if(!state?.seen.includes(id))return
 fromBattle=page==='fight'
 if(fromBattle){modal.close();battle.clear()}
 const returnTo=()=>{if(fromBattle){fromBattle=false;resume()}else{music('menu');archive()}}
 if(id==='02')return choice(true,returnTo)
 let hero=id.startsWith('free')?state.rescued[Number(id.at(-1))-1]:null
 if(hero)return video(hero,()=>profile(hero,returnTo),returnTo,true)
 if(id==='03b'){
  let n=state.rescued[0]
  if(n&&state.seen.includes('free1')&&state.seen.includes('map'))return video(id,()=>video(n,()=>video('map'+rescuable.indexOf(n),state.seen.includes('03c')?()=>video('03c',returnTo,returnTo,true):returnTo,returnTo,true),returnTo,true),returnTo,true)
 }
 video(id,returnTo,returnTo,true)
}
function choice(replaying=false,back=home){
 music('')
 const g=layer('movie','<div class="loading">Prvá záchrana</div><iframe title="Prvá záchrana" allow="autoplay; fullscreen"></iframe>',back)
 const f=$('iframe'),choiceName=state.route[0]||''
 const params=new URLSearchParams({volume:level('film'),hero:choiceName,replay:replaying?'yes':'no'})
 if(!replaying&&state.branch==='pick')params.set('pick','1')
 let ready=false
 const onmessage=e=>{
  if(g!==generation||e.source!==f.contentWindow||e.data?.source!=='office02')return
  const {kind,value}=e.data
  if(kind==='full')return full()
  if(kind==='back')return back()
  if(kind==='error')return alternate()
  if(kind==='ready'){ready=true;return}
  if(!replaying){
   if(kind==='pick'&&!state.route.length)save({...state,branch:'pick'})
   if(kind==='chosen')save(Path.choose(state,value))
  }
  if(kind==='done'){
   if(replaying)return back()
   if(!state.route.length||value!==state.route[0])return alternate()
   complete()
  }
 }
 const alternate=()=>{
   if(replaying)return back()
   if(state.route.length)return complete()
   layer('gallery',header('Koho zachránime ako prvého?')+'<div class="wall">'+rescuable.map(n=>faceButton(n,'choose:'+n)).join('')+'</div>',home)
 }
 window.addEventListener('message',onmessage)
 let wait=setTimeout(()=>{if(!ready&&generation===g){f.style.visibility='hidden';$('.loading').innerHTML=`Prvá záchrana ${btn('retry','Skúsiť znova','pill')} ${btn('fallback','Prejsť k voľbe','pill')}`;$('#screen [data-act="fallback"]').onclick=alternate;$('#screen [data-act="retry"]').onclick=()=>choice(replaying,back)}},25000)
 cleanup=()=>{clearTimeout(wait);window.removeEventListener('message',onmessage);f.remove()}
 f.src='./film/02.html#'+params
}
function video(id,end,back=home,readonly=false){
 music('')
 const map=id.startsWith('map'),hero=rescuable.includes(id),isClip=hero||map
 const g=layer('movie',`<video playsinline preload="auto" disablepictureinpicture></video>
 <div class="floatbar">${ico('return','back','Späť')}${ico('pauseMovie','pause','Pozastaviť')}${ico('mute','sound','Zvuk')}${btn('skip','Preskočiť','pill')}</div><div class="veilPlay" hidden></div>`,back)
 const v=$('video'),play=$('.veilPlay'),bar=$('.floatbar')
 let timer=null,ended=false,volume=level('film'),start=readonly?0:state?.elapsed||0
 v.setAttribute('aria-label',hero?'Oslobodenie '+id:id)
 function finish(){if(!ended&&g===generation){ended=true;end()}}
 function controls(){bar.classList.remove('fade');clearTimeout(timer);if(!v.paused)timer=setTimeout(()=>bar.classList.add('fade'),3400)}
 function sound(){v.volume=volume;v.muted=volume===0;$('[data-act=mute]').innerHTML=icon(volume===0?'quiet':'sound')}
 sound()
 const remember=()=>{if(readonly||isClip||ended||g!==generation||v.error||!v.currentTime)return
  let t=Math.max(0,Math.floor(v.currentTime)-1);if(t>state.elapsed+2)save({...state,elapsed:t})}
 const halt=()=>{v.pause();controls()}
 const proceed=()=>{
  play.hidden=true
  v.play().catch(()=>{if(g===generation&&!ended&&!v.error){play.innerHTML=btn('play','Prehrať','frame hot');play.hidden=false;controls()}})
 }
 v.onplaying=()=>{play.hidden=true;controls();$('[data-act=pauseMovie]').innerHTML=icon('pause')}
 v.onpause=()=>{if(g!==generation||ended)return;$('[data-act=pauseMovie]').innerHTML=icon('play');controls()}
 v.onended=finish;v.ontimeupdate=remember
 v.onloadedmetadata=()=>{if(start&&start<v.duration-1)v.currentTime=start;start=0}
 v.onerror=()=>{
  if(ended||g!==generation)return
  play.hidden=false
  play.innerHTML=(hero?heroPic(id)+`<h2>${id}</h2>`:'<p>Scénu sa nepodarilo prehrať.</p>')+frame('again','Skúsiť znova')+frame('skip','Pokračovať',true)
 }
 const hidden=()=>{if(document.hidden||matchMedia('(orientation:portrait)').matches)halt()}
 const mq=matchMedia('(orientation:portrait)')
 document.addEventListener('visibilitychange',hidden);mq.addEventListener('change',hidden)
 const wake=()=>controls()
 screen.addEventListener('pointermove',wake);screen.addEventListener('pointerdown',wake)
 screen.onclick=e=>{
  const op=e.target.closest('button')?.dataset.act
  if(op==='skip')finish()
  else if(op==='play'||op==='pauseMovie'||e.target===v)v.paused?proceed():halt()
  else if(op==='again')video(id,end,back,readonly)
  else if(op==='mute'){volume=volume?0:level('film')||.65;sound()}
  else if(op==='return')back()
 }
 cleanup=()=>{ended=true;clearTimeout(timer);screen.onclick=null;screen.removeEventListener('pointermove',wake);screen.removeEventListener('pointerdown',wake);document.removeEventListener('visibilitychange',hidden);mq.removeEventListener('change',hidden)
  v.onplaying=v.onpause=v.onerror=v.onended=v.ontimeupdate=v.onloadedmetadata=null;v.pause();v.removeAttribute('src');v.load();v.remove()
 }
 v.src='./film/'+id+'.mp4';proceed()
}

function award(){
 music('menu')
 const one=state.phase==='prize1',name=state.rescued[one?0:1],r=state.run.reward
 const teams=Path.teams(state)
 if(!prizePick||prizePick.stage!==state.phase){
  const t=one?r.team:state.run.team||0
  prizePick={stage:state.phase,t,owner:Path.eligible(state,t).includes(1)?1:Path.eligible(state,t)[0],key:null,out:null}
 }
 let {t,owner,key,out}=prizePick
 let members=Path.partyFor(state,t),group=Path.eligible(state,t),choices=Path.offers(state,t,owner)
 let selected=choices.find(d=>d.key===key),c=selected&&card(selected.key),trade=selected?.kind==='NEW'
 const after=one?nextTeam({...r,team:t}):null
 let message=one?(after.rest.length?after.rest.map(i=>heroes[i].name).join(', ')+' potrebuje odpočinok.':t?'Zostava na súboj s Keeperom':'Zostava pokračuje bez zmeny.'):'Karty pre ďalšiu kapitolu'
 let opt=`<div class="lineup">${members.map((n,j)=>`<span>${heroPic(n)}<b>${n}${one?' <small>'+after.pool[after.party[j]].hp+' HP</small>':''}</b></span>`).join('')}</div>`
 let mini=`<button class="rescued" data-act="hero:${name}">${heroPic(name)}<div><small>OSLOBODENIE</small><h2>${name}</h2><u>Schopnosti a karty</u></div>${icon('next')}</button>`
 let cards=`<div class="rewardCards">${choices.map((d,i)=>tile(card(d.key),'offer:'+d.key,d.kind,d.key===key)).join('')}</div>`
 let text=selected?`<h2>${c.name}</h2><small>${c.cost} ⚡　·　${c.who}　·　${trade?'Nová karta':'Vylepšenie na II'}</small><p>${trade?c.desc:c.improved}</p>
 ${trade?`<strong>Vyber kartu na výmenu</strong><div class="trade">${Path.equipment(state,owner).map(o=>btn('swap:'+o.key,(!tradable(o.key)?icon('lock'):'')+card(o.key).name+(o.rank===2?' II':''),'pill '+(o.key===out?'active':''),tradable(o.key)?'':'disabled')).join('')}</div>`:`<p class="baseline">Teraz　${c.face.replace('|',' · ')}</p>`}`:
 `<h2>Vyber jednu odmenu</h2><p>Ťukni na kartu pre podrobnosti. Môžeš ju vylepšiť alebo vymeniť za novú.</p><p class="baseline">Odmenu získajú len hrdinovia, ktorí bojovali.${one?' Vybraný hrdina musí byť aj v ďalšej zostave.':''}</p>`
 layer('reward',`${header(one?'Po súboji s Hydrou':'Po súboji s Keeperom','Odmena za '+(one?'1.':'2.')+' súboj','home')}
 <div class="victory">${mini}<div class="squad"><small>${message}</small>${opt}</div>${one&&teams.length>1?btn('team','Zmeniť zostavu','pill'):''}</div>
 <div class="offerBody"><div class="offerLeft"><div class="tabs">${group.map(i=>btn('owner:'+i,heroes[i].name,'pill '+(i===owner?'active':''))).join('')}</div>${cards}</div>
 <div class="offerRight">${text}</div></div><footer><small>${unlocked(name)&&!info(name).action?name+' je v zálohe.':''}${selected?btn('details','Detail karty','pill'):''}</small>${frame('claim',one?'Potvrdiť a pokračovať':'Potvrdiť odmenu',true,!selected||trade&&!out)}</footer>`,home)
}
function changeTeam(){
 const r=state.run.reward
 modalOpen(`<div class="popup">${header('Zostava na Keepera','Vyber trojicu','close')}
 <div class="teams">${Path.teams(state).map(t=>{
 let plan=nextTeam({...r,team:t})
 return btn('team:'+t,plan.party.map(id=>`<span>${heroPic(heroes[id].name)}<b>${heroes[id].name}</b> ${plan.pool[id].hp} HP</span>`).join('')+icon(t===prizePick.t?'check':'next'),'teamrow '+(t===prizePick.t?'active':''))
 }).join('')}</div></div>`)
}
function commit(){
 if(!prizePick||prizePick.stage!==state.phase)return
 let {t,owner,key,out}=prizePick
 let choice=Path.offers(state,t,owner).find(d=>d.key===key)
 if(!choice)return
 // Another open tab may already have confirmed this offer.
 const latest=Path.readSave(storage)
 if(latest&&!unsaved&&(latest.phase!==state.phase||!Path.sameRun(latest,state))){
  state=latest;prizePick=null;home()
  notice('Postup sa medzitým zmenil. Načítali sme posledné uloženie.')
  return
 }
 const newer=Path.commitReward(state,t,{...choice,replace:out})
 if(newer===state||!save(newer,{claim:true}))return
 prizePick=null;resume()
}
function ending(){
 music('menu')
 layer('finish',`<div class="ending"><small>DRUHÁ KAPITOLA</small><h1>Deadline Keeper porazený</h1>
 <div>${state.rescued.map(n=>faceButton(n,'hero:'+n)).join('')}</div>
 <p>Otvorené kryštály　${done()} / 7　·　Postup${unsaved?' zostane len v pamäti':' uložený'}</p>
 ${frame('home','Hlavné menu',true)}${frame('progress','Postup')}</div>`,home)
}
function initBattle(){
 if(!battle)battle=install({packed,book,audio:{unlock(){},setScene:music},full,back:home,settings,progress:()=>archive(true),
  retry:()=>state.retry==='draw'?state.run:retryRun(state.run,state.pool),
  store:run=>save(Path.saveTurn(state,run))&&!volatile,onWin:run=>{save(Path.saveTurn(state,run));battle.clear();resume()}})
 return battle
}
async function fight(first){
 const g=layer('loading','<span>Pripravujem bojisko…</span>')
 const engine=initBattle()
 await engine.launch(state.run)
 if(g!==generation)return
 const tag=layer('fight','')
 if(first&&!$('.panel14:not([hidden])')){
  slate.innerHTML=`<strong>${state.phase==='hydra'?'Súboj s Hydrou':'Súboj s Keeperom'}</strong>`;slate.hidden=false
  setTimeout(()=>{if(generation===tag)slate.hidden=true},1600)
 }
}
function complete(){
 const from=state.phase
 let to=Path.next(state);if(to===state)return
 save(to);resume(['03a','04a'].includes(from))
}
async function resume(first=false){
 if(!state)return home()
 const s=state.phase
 if(s==='done')return ending()
 if(s.startsWith('prize')){
  const name=state.rescued.at(-1)
  if(!state.introduced?.includes(name)){
   save({...state,introduced:[...(state.introduced||[]),name]})
   music('menu');return profile(name,award)
  }
  // An old v21 save can open directly on an already introduced reward.
  save(state)
  return award()
 }
 if(s==='02')return choice()
 if(s==='hydra'||s==='keeper'){
  if(location.protocol!=='file:'&&!offlineState().includes('pripravená')){
   const g=layer('loading','<div>Pripravujem hru…</div><progress max="1" value="0"></progress>'+btn('home','Späť','pill'),home)
   await prepare((v,text)=>{if(generation===g){$('progress').value=v;$('.loading div').textContent=text}})
   if(generation!==g)return
  }
  return fight(first)
 }
 let id=s==='map'?'map'+rescuable.indexOf(state.rescued[0]):s.startsWith('free')?state.rescued[Number(s.at(-1))-1]:s
 return video(id,complete)
}
document.addEventListener('keydown',e=>{
 if(modal.open||page==='fight')return
 if(e.key==='Escape')goBack?.()
 if(e.code==='Space'&&page==='movie'&&document.activeElement?.tagName!=='BUTTON'){
  e.preventDefault();$('[data-act=pauseMovie]')?.click()
 }
})
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b||b.disabled||!b.isConnected)return
 const [op,n]=b.dataset.act.split(':')
 userReady=true
 switch(op){
 case 'close':modal.close();break
 case 'back':goBack?.();break
 case 'full':full();break
 case 'sound':
  muted=!track.paused&&track.volume>0
  if(!muted){config.master||=.8;config.music||=.38}
  music(tune);break
 case 'settings':settings();break
 case 'download':b.disabled=true;prepare(showOffline,true).then(()=>{if(modal.open&&$('#offlinetag'))settings()});break
 case 'motion':reduced=!reduced;try{storage.setItem(motionKey,reduced?'reduce':'full')}catch{};battle?.motion(reduced);settings();break
 case 'credits':credits();break
 case 'home':home();break
 case 'new':newGame();break
 case 'begin':begin();break
 case 'continue':
  if(!unsaved)state=Path.readSave(storage)??state
  resume();break
 case 'guide':guide();break
 case 'heroes':heroesPage();break
 case 'hero':profile(n,page==='heroes'?heroesPage:page==='finish'?ending:award);break
 case 'skill':profile(subject,profileBack,n);break
 case 'viewFree':{
  const nn=subject,back=profileBack
  const stop=()=>{if(!preview)music('menu');profile(nn,back)}
  video(nn,stop,stop,true);break
 }
 case 'sample':video(n,()=>profile(n,gallery),gallery,true);break
 case 'gallery':gallery();break
 case 'choose':save(Path.choose(state,n));complete();break
 case 'progress':archive();break
 case 'replay':replay(n);break
 case 'owner':prizePick.owner=+n;prizePick.key=prizePick.out=null;award();break
 case 'team':
  if(n==null)return changeTeam()
  prizePick.t=+n;prizePick.key=prizePick.out=null
  if(!Path.eligible(state,+n).includes(prizePick.owner))prizePick.owner=Path.eligible(state,+n)[0]
  award();break
 case 'offer':prizePick.key=n;prizePick.out=null;award();break
 case 'details':modalOpen(`<div class="popup">${header('Detail karty','','close')}<div class="description">${detail(card(prizePick.key))}</div></div>`);break
 case 'swap':prizePick.out=n;award();break
 case 'claim':commit();break
 }
})
home()
function showOffline(){if($('#offlinetag'))$('#offlinetag').textContent=offlineState()}
if(!preview)prepare(showOffline).then(()=>{showOffline();if(modal.open&&$('#offlinetag'))settings()})
