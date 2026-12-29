import {askGame} from './story-menu.js';
import {availableTeam,canRecruit} from './game/campaign.js';
import './battle-ui.css';
import {createGameSession} from './game/game-session.js';
import {createCardTargeting} from './game/card-targeting.js';
import {mountIllustratedRenderer} from './illustrated-renderer.js';
import {makeCard} from './battle-card-ui.js';
import {createRewardPanel} from './reward-panel.js';
const rewardPanel=createRewardPanel();
import {RULES} from './game/catalog.js';
import {createBattlePresentation,lockPresentationView} from './game/battle-presentation.js';
import {animateTray} from './battle-card-motion.js';
import {createGameAudio} from './game/game-audio.js';
import {ULTIMATE_LENGTH} from './game/audio-cues.js';
import {mountMainMenu} from './main-menu.js';
import {visualFormation} from './game/visual-formation.js';

const $=id=>document.getElementById(id);
const arena=document.querySelector('.arena');
let session,targeting,renderer,presentation,lastSettledView,errorText='',disposed=false,queued=false,projection={};
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
let motionToken=null,audio,previousStage=null,previousTerminal='',mainMenu;
const node=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;};
const button=(text,action,disabled=false)=>{
  const e=node('button',text);e.type='button';e.disabled=disabled;e.addEventListener('click',action);return e;
};
let draftKey=null,draftTeam=[];
const percent=(hp,max)=>max?Math.max(0,Math.min(100,hp/max*100))+'%':'0%';
const errors={INVALID_TARGET:'Neplatný cieľ.',NO_CARD_SELECTED:'Najprv vyber kartu.',NOT_ENOUGH_ENERGY:'Nedostatok energie.',BUSY:'Počkaj na dokončenie akcie.',STALE_SESSION:'Stav sa zmenil.',STALE_SELECTION:'Výber sa zmenil.',STORAGE_WRITE_FAILED:'Uloženie zlyhalo.',STORAGE_UNAVAILABLE:'Úložisko nie je dostupné.',CORRUPT_PROFILE:'Poškodené uloženie.',RESET_CANCELLED:'Nová hra bola zrušená.',STALE_PROFILE:'Profil sa zmenil v inom okne. Vráť sa k uloženému profilu.'};
function message(code){return errors[code]??String(code??'');}
function queueRender(){
  if(queued||disposed)return;queued=true;
  queueMicrotask(()=>{queued=false;if(session&&targeting&&!disposed)render();});
}
function finish(result){errorText=result.ok?'':message(result.error);if(!result.ok)audio?.play('ui_error','ui');render();return result;}
const cardControl=id=>[...$('hand').querySelectorAll('[data-card-id]')].find(e=>e.dataset.cardId===id);
const entityControl=id=>[...document.querySelectorAll('[data-entity]')].find(e=>e.dataset.entity===id);
const focusEnabled=(el,preventScroll=false)=>{if(el&&!el.disabled&&!el.hidden){el.focus({preventScroll});return true;}return false;};
function focusAfterAction(){
  if(session.snapshot().stage!=='battle'){focusEnabled($('qa-controls').querySelector('button:not(:disabled)'));return;}
  if(!focusEnabled($('hand').querySelector('button:not(:disabled)')))focusEnabled($('end-turn'));
}
async function chooseTarget(id,token=targeting.snapshot().token,keyboard=false){
  const result=await targeting.clickTarget(id,token);
  if(!disposed){finish(result);if(keyboard&&result.ok)focusAfterAction();}
}
function chooseCard(id,token,keyboard=false){
  const result=finish(targeting.selectCard(id,token));
  if(result.ok)audio?.play('cards_select','ui');
  if(keyboard&&result.ok){
    const sel=targeting.snapshot();
    if(sel.selectedCardId===id&&sel.eligibleTargetIds.length)focusEnabled(entityControl(sel.eligibleTargetIds[0]),true);
    else focusEnabled(cardControl(id));
  }
}
function confirmAction(message,action){
  const revision=session.snapshot().revision;
  return askGame(message).then(ok=>{if(ok)run(()=>action(revision))});
}
function startFresh(){
  if(mainMenu)return mainMenu.newGame();
  return confirmAction('Vymazať postup v kampani?',rev=>session.newGame({confirmed:true},rev));
}
function run(action){const result=action(session.snapshot().revision);if(result.ok)audio?.play('ui_confirm','ui',.7);finish(result);}
function project(positions){
  projection=positions;
  for(const el of document.querySelectorAll('[data-entity]')){
    const p=positions[el.dataset.entity];
    if(p){el.dataset.hitX=String(p.x);el.dataset.hitY=String(p.y);}
    else{delete el.dataset.hitX;delete el.dataset.hitY;}
  }
}
function targetButton(el,id,selection,color){
  el.dataset.entity=id??'';
  const valid=!!id&&selection.eligibleTargetIds.includes(id);
  el.disabled=!valid;el.classList.toggle('targetable',valid);
  el.style.setProperty('--target-color',color);
  el.setAttribute('aria-disabled',String(!valid));
}
function rosterControls(s){
  const key=s.profile.campaignId+':'+s.revision;
  if(draftKey!==key){draftKey=key;draftTeam=[...availableTeam(s.profile)];}
  const group=node('fieldset',undefined,'qa-roster');
  group.append(node('legend','Vybraní hrdinovia '+draftTeam.length+'/'+RULES.teamSize));
  const roles={tank:'tank',fighter:'bojovník',support:'podpora'};
  for(const hero of s.roster){
    if(!canRecruit(s.profile,hero.id))continue;
    const label=node('label'),input=node('input');input.type='checkbox';input.value=hero.id;
    input.checked=draftTeam.includes(hero.id);
    input.addEventListener('change',()=>{
      draftTeam=input.checked?[...draftTeam,hero.id]:draftTeam.filter(id=>id!==hero.id);
      errorText='';render();
      // Retain keyboard focus after replacing the technical form.
      document.querySelector('.qa-roster input[value="'+hero.id+'"]')?.focus();
    });
    label.append(input,node('span',hero.name+' · '+roles[hero.role]));group.append(label);
  }
  return group;
}
function renderQA(s){
  const box=$('qa-controls'),show=s.stage!=='battle';box.hidden=!show;box.replaceChildren();
  box.classList.toggle('reward-panel',s.stage==='reward');
  if(s.stage==='reward'){
    rewardPanel.render(box,s,{claim:reward=>run(rev=>{const r=session.claim({kind:reward.kind,cardId:reward.cardId},rev);if(r.ok)audio?.play(reward.kind==='unlock'?'reward_card':'reward_upgrade','sfx');return r;}),menu:mainMenu?()=>mainMenu.show('menu'):null,reset:startFresh,reload:errorText===message('STALE_PROFILE')?()=>run(rev=>session.reload({},rev)):null,error:errorText});return;
  }
  rewardPanel.reset();
  if(!show){draftKey=null;return;}
  const title=node('p','Office Nightmares');
  const status=node('p'),actions=node('div',undefined,'qa-actions');
  const add=(text,fn,disabled=false)=>actions.append(button(text,()=>run(fn),disabled));
  const reset=()=>actions.append(button('Nová hra',startFresh));
  let roster=null;
  switch(s.stage){
    case 'new':
      status.textContent='Vyber svoju cestu kancelárskou nočnou morou.';
      add('Nový profil',rev=>session.newGame({},rev));break;
    case 'ready':case 'result':case 'completed':
      status.textContent=s.stage==='completed'?'Kampaň dokončená':s.lastResult?.result==='defeat'?'Prehra – zopakuj pokus':'Vyber bossa';
      roster=rosterControls(s);
      for(const b of s.bosses)add(b.name,rev=>session.startBattle({bossId:b.id,team:[...draftTeam],seed:99},rev),!b.unlocked||draftTeam.length!==RULES.teamSize);
      if(s.lastResult?.result==='defeat')add('Zopakovať pôvodný tím',rev=>session.retryBattle({},rev));
      reset();break;
    case 'interrupted':
      status.textContent='Prerušený súboj – zopakuj od prvého ťahu.';
      add('Zopakovať',rev=>session.retryBattle({},rev));
      actions.append(button('Opustiť',()=>confirmAction('Opustiť prerušený pokus?',rev=>session.abandon({confirmed:true},rev))));reset();break;
    case 'save-error':
      status.textContent=message(s.saveError);
      add('Zopakovať uloženie',rev=>session.retrySave(rev));
      actions.append(button('Načítať profil',()=>confirmAction('Opustiť neuložený výsledok?',rev=>session.reload({confirmed:true},rev))));break;
    case 'storage-error':
      status.textContent=message(s.loadError);
      add('Načítať profil',rev=>session.reload({},rev));
      if(s.loadError==='CORRUPT_PROFILE')actions.append(button('Nový profil',()=>confirmAction('Nahradiť poškodený profil 2.0?',rev=>session.newGame({confirmed:true},rev))));break;
    default:status.textContent=s.stage;
  }
  if(errorText)status.textContent+=' · '+errorText;
  if(errorText===message('STALE_PROFILE')&&s.stage!=='save-error')add('Načítať profil',rev=>session.reload({},rev));
  box.append(title,status);if(document.documentElement.dataset.previewStorage==='temporary')box.append(node('p','Dočasný režim – postup sa po zatvorení neuloží.'));if(roster)box.append(roster);if(mainMenu)actions.append(button('Hlavné menu',()=>mainMenu.show('menu')));box.append(actions);
}
// Keep all 0–7 cards the same size, with a touch/keyboard/arrow scroll rail.
function updateHandNav(){
  const hand=$('hand'),nav=$('hand-nav'),remaining=hand.scrollWidth-hand.clientWidth;
  nav.hidden=remaining<=2;
  $('hand-prev').disabled=hand.scrollLeft<=2;
  $('hand-next').disabled=hand.scrollLeft>=remaining-2;
}
function scrollHand(direction){
  const hand=$('hand'),card=hand.querySelector('.card-btn');
  if(!card)return;
  hand.scrollBy({left:direction*(card.getBoundingClientRect().width+parseFloat(getComputedStyle(hand).columnGap||0)),behavior:reducedMotion.matches?'instant':'smooth'});
}
function render(){
  if(disposed||!session||!targeting)return;
  const focusedCard=document.activeElement?.dataset.cardId,focusedEntity=document.activeElement?.dataset.entity;
  const oldScroll=$('hand').scrollLeft;
  const s=session.snapshot(),sel=targeting.snapshot();
  if(!s.busy){presentation?.reset();lastSettledView=s.battle?.view;}
  const view=s.busy?(presentation?.view()??lockPresentationView(lastSettledView??s.battle?.view)):s.battle?.view;
  arena.dataset.busy=String(s.busy);
  const terminal=view?.phase==='victory'||view?.phase==='defeat'?view.phase:'';
  if(s.stage==='battle' && previousStage!=='battle' && !terminal){audio?.setScene('battle');audio?.play('battle_start','sfx',.8);audio?.play('cards_shuffle','ui',.65);audio?.play('cards_draw','ui',.65);}
  if(terminal && terminal!==previousTerminal)audio?.result(terminal);
  else if(previousStage==='battle'&&s.stage!=='battle'&&!terminal&&!previousTerminal)audio?.setScene('menu');
  previousStage=s.stage;previousTerminal=terminal;
  arena.dataset.result=terminal;
  const banner=$('battle-result'),resultText=terminal==='victory'?'VÍŤAZSTVO':terminal==='defeat'?'PORÁŽKA':'';
  if(banner.textContent!==resultText)banner.textContent=resultText;
  banner.hidden=!terminal;
  document.querySelector('.battle-shell').dataset.boss=view?.boss.id??'';
  document.querySelector('.battle-shell').dataset.stage=s.stage;
  $('skip-motion').hidden=!s.busy;$('skip-motion').onclick=()=>session.skipPresentation();
  const selected=view?.hand.find(c=>c.id===sel.selectedCardId);
  const targetColor=selected?.color??'#62d9ff';
  // A2 uses blue for an ally target; attack and utility follow the card color.
  const color=selected?.target==='ally'||selected?.target==='team'?'#62d9ff':targetColor;
  $('level').textContent='LEVEL '+(s.bosses.find(b=>b.id===view?.boss.id)?.level??'—');
  $('turn').textContent='ŤAH '+(view?.turn??'—');
  $('boss-name').textContent=view?.boss.name??'Office Nightmares 2.0';
  $('boss-fill').style.width=percent(view?.boss.hp,view?.boss.maxHp);
  $('boss-health').textContent=view?view.boss.hp+' / '+view.boss.maxHp+(view.boss.shield?' · štít '+view.boss.shield:''):'—';
  const boss=$('boss-target');targetButton(boss,view?.boss.id,sel,color);
  boss.onclick=e=>chooseTarget(view.boss.id,sel.token,e.detail===0);
  const intent=view?.intent;
  $('intent-name').textContent=terminal?'Súboj skončil':intent?.name??'Úmysel bossa';
  $('intent').dataset.result=terminal;
  const intentTargets=intent?.targets.map(id=>view.heroes.find(h=>h.id===id)?.name??id)??[];
  const intentDetails=intent?intent.amount+(intentTargets.length?' → '+intentTargets.join(', '):''):'';
  $('intent-detail').textContent=intent&&intentTargets.length>1?intent.amount+' → všetci':intentDetails;
  $('intent').title=intent?intent.name+' · '+intentDetails:'Úmysel bossa';
  $('intent').setAttribute('aria-label',$('intent').title);
  const heroes=$('heroes');heroes.replaceChildren();
  for(const h of visualFormation(view?.heroes)){
    const el=button(undefined,e=>chooseTarget(h.id,sel.token,e.detail===0));
    el.className='hero-target';el.dataset.fallen=String(h.hp===0);el.style.setProperty('--hero',h.color);
    const meter=node('span',undefined,'meter'),fill=node('span'),txt=node('span',h.hp+' / '+h.maxHp+(h.shield?' · štít '+h.shield:''));
    fill.style.width=percent(h.hp,h.maxHp);meter.append(fill,txt);el.append(node('strong',h.name),meter);targetButton(el,h.id,sel,color);heroes.append(el);
  }
  $('energy').textContent=(view?.energy??'—')+'/4';$('draw').textContent='Balík '+(view?.drawCount??'—');$('discard').textContent='Odklad '+(view?.discardCount??'—');
  const hand=$('hand');hand.replaceChildren();
  for(const card of view?.hand??[])hand.append(makeCard(card,sel,chooseCard));
  hand.scrollLeft=oldScroll; updateHandNav();
  const end=$('end-turn');end.disabled=!view?.endTurnEnabled||s.busy||s.stage!=='battle';
  end.onclick=async e=>{const result=await session.dispatch({type:'endTurn'},s.revision);if(!disposed){finish(result);if(e.detail===0&&result.ok)focusAfterAction();}};
  $('hint').textContent=errorText||(s.busy?'Prebieha akcia…':selected?selected.target==='boss'?'Vyber bossa':'Vyber hrdinu':'');
  $('pause-button').disabled=s.stage!=='battle'; 
  renderQA(s);mainMenu?.refresh(s);renderer?.sync(view,sel,color,s.stage==='battle'||s.busy);project(projection);
  if(focusedCard)focusEnabled(cardControl(focusedCard),true);else if(focusedEntity)focusEnabled(entityControl(focusedEntity),true);
}

let storage;try{storage=window.localStorage;}catch{}
if(document.documentElement.dataset.standalone==='true'){
  try{const probe='office-nightmares:v2:preview-storage-test';storage.setItem(probe,'1');storage.removeItem(probe);}
  catch{const memory=new Map();storage={getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,String(v))};document.documentElement.dataset.previewStorage='temporary';}
}
const musicButton=document.getElementById('menu-music');
function syncMusicButton(status){
  if(!musicButton)return;
  musicButton.dataset.musicState=status;
  musicButton.textContent={playing:'♫ Hudba hrá',loading:'♫ Načítavam…',muted:'♫ Hudba vypnutá',unavailable:'♫ Hudba nedostupná',locked:'♫ Zapnúť hudbu',blocked:'♫ Zapnúť hudbu',paused:'♫ Zapnúť hudbu'}[status]??'♫ Zapnúť hudbu';
  musicButton.setAttribute('aria-pressed',String(status==='playing'));
}
audio=createGameAudio({storage,onMusicState:syncMusicButton});
syncMusicButton(audio.musicState());
// Touch browsers grant user activation on a completed tap, not necessarily
// pointerdown. A click works for touch, mouse and keyboard activation.
const unlockAudio=e=>{if(e.target!==musicButton)audio.unlock();};
document.addEventListener('click',unlockAudio,{capture:true});
document.addEventListener('keydown',unlockAudio,{capture:true});
let lastMusicVolume=audio.settings().music||.38;
musicButton?.addEventListener('click',()=>{
  const status=audio.musicState();
  if(status==='playing'){lastMusicVolume=audio.settings().music||.38;audio.set('music',0);}
  else {if(!audio.settings().master)audio.set('master',.8);if(!audio.settings().music)audio.set('music',lastMusicVolume);audio.unlock();}
  syncMusicButton(audio.musicState());
});
const audioDialog=$('audio-dialog');
$('audio-button').onclick=()=>{for(const el of audioDialog.querySelectorAll('input[type=range]')){el.value=String(Math.round(audio.settings()[el.dataset.audio]*100));el.nextElementSibling.textContent=el.value+'%';}audioDialog.showModal();audio.play('ui_click','ui');};
$('audio-close').onclick=()=>audioDialog.close();
for(const el of audioDialog.querySelectorAll('input[type=range]')){
 el.value=String(Math.round(audio.settings()[el.dataset.audio]*100));
 el.addEventListener('input',()=>{audio.set(el.dataset.audio,Number(el.value)/100);el.nextElementSibling.textContent=el.value+'%';});
 el.nextElementSibling.textContent=el.value+'%';
}
presentation=createBattlePresentation({
  onEvent:(event,ctx,spec)=>{audio.event(event,ctx);if(spec.pose==='ultimate')audio.duck(ULTIMATE_LENGTH[spec.cardId]??spec.duration,ctx.signal);},
  publish:()=>render(),
  animate:async(spec,signal)=>{
    // Let the session's initial queued busy render settle before DOM tweens.
    await Promise.resolve();
    if(signal.aborted||reducedMotion.matches)return;
    const token=Symbol('motion');motionToken=token;
    const cleanup=()=>{if(motionToken!==token)return;motionToken=null;delete arena.dataset.motion;delete arena.dataset.motionSource;delete arena.dataset.motionTargets;};
    signal.addEventListener('abort',cleanup,{once:true});
    arena.dataset.motion=spec.kind;arena.dataset.motionSource=spec.source??'';arena.dataset.motionTargets=(spec.targets??[]).join(',');
    try{
      if(spec.kind==='draw'||spec.kind==='discard')await animateTray(spec,signal,$('hand'),$(spec.kind==='draw'?'draw':'discard'),{reduced:reducedMotion.matches});
      else await renderer?.animate(ULTIMATE_LENGTH[spec.cardId]?{...spec,duration:ULTIMATE_LENGTH[spec.cardId]}:spec,signal);
    }finally{signal.removeEventListener('abort',cleanup);cleanup();}
  }
});
session=createGameSession({storage,publish:queueRender,present:presentation.present,eventTimeoutMs:8500});

targeting=createCardTargeting(session);
renderer=mountIllustratedRenderer({canvas:$('battle-scene'),viewport:arena,fallback:$('fallback'),onTarget:chooseTarget,getTargetToken:()=>targeting.snapshot().token,onProjection:project});
const handObserver=new ResizeObserver(updateHandNav);
handObserver.observe($('hand'));
$('hand').addEventListener('scroll',updateHandNav,{passive:true});
$('hand-prev').onclick=()=>scrollHand(-1);
$('hand-next').onclick=()=>scrollHand(1);
let inStory=false,wantsFull=false,requesting=false;
function restoreFull(){
  if(!wantsFull||fullscreenElement()||requesting||document.hidden)return;
  requesting=true;
  enterLandscapeFullscreen().catch(()=>{}).finally(()=>{requesting=false;syncFullscreen()});
}
document.addEventListener('pointerup',e=>{if(!e.target.closest('[data-menu=fullscreen],#fullscreen-button,#orientation-fullscreen'))restoreFull()},true);
const fullscreenButton=$('fullscreen-button');
const fullscreenElement=()=>document.fullscreenElement??document.webkitFullscreenElement;
function syncFullscreen(){
  const active=!!fullscreenElement();
  fullscreenButton.setAttribute('aria-pressed',String(active));
  fullscreenButton.setAttribute('aria-label',active?'Opustiť celú obrazovku':'Celá obrazovka');
  const menuFull=document.querySelector('[data-menu=fullscreen]');
  if(menuFull)menuFull.textContent=active?'Zmenšiť obrazovku':'Celá obrazovka';
  fullscreenButton.title=fullscreenButton.getAttribute('aria-label');
}
const portrait=window.matchMedia('(orientation: portrait)');
const orientationNote=$('orientation-note');
async function enterLandscapeFullscreen(){
  if(!fullscreenElement()){
    const root=document.documentElement,request=root.requestFullscreen??root.webkitRequestFullscreen;
    if(!request)throw new Error('Unsupported fullscreen');
    await request.call(root);wantsFull=true;
  }
  // Browser-dependent; the portrait gate still works when this is unavailable.
  try{await screen.orientation?.lock?.('landscape');}catch{}
}
fullscreenButton.onclick=async()=>{
  try{
    if(fullscreenElement()){
      wantsFull=false;
      try{screen.orientation?.unlock?.();}catch{}
      const exit=document.exitFullscreen??document.webkitExitFullscreen;if(!exit)throw new Error('Unsupported');
      await exit.call(document);
    }else await enterLandscapeFullscreen();
    errorText='';render();
  }catch{errorText='Celá obrazovka nie je dostupná.';render();}
  syncFullscreen();return errorText;
};
$('orientation-fullscreen').onclick=async()=>{
  orientationNote.textContent='';
  try{await enterLandscapeFullscreen();}
  catch{}
  if(portrait.matches)orientationNote.textContent='Ak sa obrazovka neotočí automaticky, otoč telefón ručne.';
  syncFullscreen();
};
document.addEventListener('fullscreenchange',syncFullscreen);
document.addEventListener('webkitfullscreenchange',syncFullscreen);
syncFullscreen();
const pauseDialog=$('pause-dialog');
function onOrientationChange(){
  if(portrait.matches){
    // Leave the authoritative battle untouched. Settle in-flight visual events
    // and dismiss overlay so that only the gate is accessible.
    if(pauseDialog.open)pauseDialog.close();if(audioDialog.open)audioDialog.close();
    if(session.snapshot().busy)session.skipPresentation();
  }else{orientationNote.textContent='';queueRender();}
}
portrait.addEventListener('change',onOrientationChange);
onOrientationChange();
$('pause-button').onclick=()=>{if(session.snapshot().stage==='battle'&&!pauseDialog.open)pauseDialog.showModal();};
$('resume-button').onclick=()=>pauseDialog.close();
function onKeydown(e){if(inStory||document.querySelector('.game-confirm[open]')||portrait.matches||pauseDialog.open||audioDialog.open)return;if(mainMenu?.isOpen()){if(e.key==='Escape')mainMenu.show('menu');return;}if(e.key!=='Escape')return;if(session.snapshot().busy){e.preventDefault();session.skipPresentation();}else if(targeting.snapshot().canCancel){e.preventDefault();const sel=targeting.snapshot();finish(targeting.cancel(sel.token));focusEnabled(cardControl(sel.selectedCardId));}}
function onPreferenceChange(event){if(event.matches&&session.snapshot().busy)session.skipPresentation();}
function onVisibilityChange(){audio.visibility(inStory||document.hidden);if(document.hidden&&session.snapshot().busy)session.skipPresentation();}
function onPageHide(event){if(event.persisted){audio.visibility(true);session.skipPresentation();}else dispose();}
function onPageShow(event){if(event.persisted){audio.visibility(inStory||document.hidden);queueRender();}}
document.addEventListener('keydown',onKeydown);document.addEventListener('visibilitychange',onVisibilityChange);
window.addEventListener('pagehide',onPageHide);
window.addEventListener('pageshow',onPageShow);
reducedMotion.addEventListener('change',onPreferenceChange);
function dispose(){
  if(disposed)return;disposed=true;audio.dispose();document.removeEventListener('click',unlockAudio,true);document.removeEventListener('keydown',unlockAudio,true);session.dispose();renderer.dispose();presentation.reset();
  handObserver.disconnect();$('hand').removeEventListener('scroll',updateHandNav);
  document.removeEventListener('fullscreenchange',syncFullscreen);document.removeEventListener('webkitfullscreenchange',syncFullscreen);
  document.removeEventListener('keydown',onKeydown);document.removeEventListener('visibilitychange',onVisibilityChange);
  window.removeEventListener('pagehide',onPageHide);window.removeEventListener('pageshow',onPageShow);
  reducedMotion.removeEventListener('change',onPreferenceChange);portrait.removeEventListener('change',onOrientationChange);
}
if(import.meta.hot)import.meta.hot.dispose(dispose);
mainMenu=mountMainMenu({
  session,shell:document.querySelector('.battle-shell'),
  onBattle:()=>{if(session.snapshot().stage==='battle')audio.setScene('battle');render();},
  onMenu:()=>audio.setScene('menu'),
  onSettings:()=>$('audio-button').click(),
  onFullscreen:()=>fullscreenButton.onclick(),restore:restoreFull,
  onStory:active=>{inStory=active;audio.visibility(active||document.hidden);return audio.settings().master*audio.settings().music;},
  onError:code=>message(code),
  sound:()=>audio.play('ui_click','ui')
});
if($('pause-menu'))$('pause-menu').onclick=()=>{pauseDialog.close();if(session.snapshot().busy)session.skipPresentation();mainMenu?.show('menu');};
render();

window.officeNightmaresStartup?.ready();
