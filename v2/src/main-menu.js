import {askGame,menuFrames,storyFrame} from './story-menu.js';
import {canRecruit} from './game/campaign.js';
import './main-menu.css';
import {CARDS, HEROES, RULES, rankedEffects} from './game/catalog.js';
import {DEFAULT_TEAM} from './game/campaign.js';
import {menuCanEdit as canEdit,menuContinueDestination,menuDraft,menuToggleTeam,menuBossVisible,menuCanStart} from './game/menu-state.js';
import {cardArt, bossArt} from './illustrated-art.js';
import {effectText,applyCardFrame} from './battle-card-ui.js';
import menuArt from './art/menu/menu-r6.png';
import rosterArt from './art/menu/roster-r3.png';

/** The approved R6 image remains unmodified; all six buttons occupy the exact artwork
 * positions. Panels read the authoritative session and never invent progress. */
export function mountMainMenu({session, shell, onBattle, onMenu, onSettings, onFullscreen, onStory, restore, onError, sound}) {
  const root=document.getElementById('front-menu');
  if(!root)return null;
  menuFrames();
  let story=null,opening=false;
  const artwork=root.querySelector('.menu-art'),home=root.querySelector('.menu-home'),panel=root.querySelector('.menu-panel');
  const progress=root.querySelector('.menu-progress'),cont=root.querySelector('[data-menu=continue]');
  let screen='menu', tab='chronos',guideReturn='menu',draft=[...DEFAULT_TEAM],draftKey='',lastState='',localError='';
  const el=(tag,text,className)=>{const a=document.createElement(tag);if(text!=null)a.textContent=text;if(className)a.className=className;return a;};
  const action=(text,fn,disabled=false,cls='menu-action')=>{const b=el('button',text,cls);b.type='button';b.disabled=disabled;b.addEventListener('click',()=>{sound();fn();});return b;};
  const image=(src,alt,cls)=>{const i=el('img',null,cls);i.src=src;i.alt=alt;i.draggable=false;return i;};
  const roles={tank:'Ochranca',fighter:'Útočník',support:'Podpora'};
  function syncDraft(s){
    const {key,team}=menuDraft(s);
    if(key!==draftKey){draftKey=key;draft=team;}
  }
  function show(next,focus=true){
    screen=next;localError=''; shell.dataset.screen=next;
    const battle=next==='battle';root.hidden=battle;
    for(const child of shell.children)if(child!==root)child.toggleAttribute('inert',!battle);
    if(battle){onBattle();return;}
    onMenu(); refresh(session.snapshot(),true);
    if(focus){if(next==='menu')(cont.disabled?root.querySelector('[data-menu=new]'):cont).focus({preventScroll:true});
    else panel.querySelector('button')?.focus({preventScroll:true});}
  }
  function report(result){
    if(result.ok){localError='';return true;}
    localError=onError(result.error);refresh(session.snapshot(),true);return false;
  }
  function continueGame(){
    const s=session.snapshot();
    if(s.stage==='new'){newGame();return;}
    if(s.stage==='ready'&&s.profile.nextBattleId===1&&!s.profile.rescue){openStory(s,false);return;}
    show(menuContinueDestination(s));
  }
  async function newGame(){
    const s=session.snapshot();
    if(opening)return;
    if((s.profile||s.loadError==='CORRUPT_PROFILE')&&!await askGame('Doterajší postup v kampani sa vymaže.','Nová hra'))return;
    await openStory(s,true);
  }
  async function openStory(s,reset){
    if(opening)return;
    opening=true;
    story??=storyFrame();
    if(!await story.ready){
      opening=false;story.frame.remove();story=null;
      localError='Prológ sa nenačítal. Skús znova.';refresh(session.snapshot(),true);return;
    }
    if(reset&&!report(session.newGame({confirmed:!!s.profile||s.loadError==='CORRUPT_PROFILE'},s.revision))){opening=false;return;}
    const current=session.snapshot(),campaign=current.profile.campaignId;
    const frame=story.frame;
    function leave(fight){
      if(fight){
        const now=session.snapshot();
        if(now.profile?.campaignId!==campaign||!now.profile.rescue||!report(session.startBattle({bossId:'excel-hydra',team:[...DEFAULT_TEAM],seed:99},now.revision))){
          frame.contentDocument.getElementById('warning').textContent='Súboj sa nepodarilo spustiť. Vráť sa do menu.';return;
        }
      }
      frame.remove();delete window.storyBridge;story=null;opening=false;shell.inert=false;
      show(fight?'battle':'menu');onStory(false);
    }
    window.storyBridge={
      choose:name=>{const state=session.snapshot();return state.profile?.campaignId===campaign&&session.chooseRescue(name,state.revision).ok},
      fight:()=>leave(true),home:()=>leave(false),full:onFullscreen,restore
    };
    shell.inert=true;frame.hidden=false;frame.focus();
    frame.contentWindow.beginStory(onStory(true),current.profile.rescue);
  }
  function startBoss(bossId){
    let s=session.snapshot();
    const team=[...draft];
    const boss=s.bosses.find(b=>b.id===bossId);
    if(!boss||!menuCanStart(s,boss,team))return;
    if(!s.profile){newGame();return;}
    if(!s.profile.rescue&&s.profile.nextBattleId===1){openStory(s,false);return;}
    if(report(session.startBattle({bossId,team,seed:99},s.revision)))show('battle');
  }
  function header(title){
    const h=el('header',null,'menu-panel-head');
    h.append(action('Späť',()=>show(screen==='guide'?guideReturn:'menu')),el('h2',title));
    panel.append(h);
  }
  function notice(s){
    if(localError)panel.append(el('p',localError,'menu-notice'));
    if(!canEdit(s)){
      const message={battle:'Prebieha súboj. Zostavu môžeš meniť po jeho skončení.',interrupted:'Najprv vyrieš prerušený súboj.',reward:'Najprv si vyzdvihni odmenu.', 'save-error':'Najprv dokonči uloženie.', 'storage-error':'Najprv oprav uložený profil.'}[s.stage];
      const row=el('div',null,'menu-notice menu-notice-row');
      row.append(el('span',message),action('Pokračovať',continueGame));panel.append(row);
    }
  }
  function heroes(s){
    // Use the entire approved R3 illustration, not rear-facing battle art.
    // The old baked checks, count, role and numbers are fully covered by live data.
    const board=el('section',null,'roster-r3');board.setAttribute('aria-label','Výber hrdinov');
    board.dataset.art='loading';
    const portrait=el('img',null,'roster-art');portrait.alt='';portrait.draggable=false;
    portrait.addEventListener('load',()=>board.dataset.art='ready',{once:true});
    portrait.addEventListener('error',()=>board.dataset.art='fallback',{once:true});
    portrait.src=rosterArt;board.append(portrait);
    if(portrait.complete&&portrait.naturalWidth)board.dataset.art='ready';
    board.append(action('Späť',()=>show('menu'),false,'roster-hit roster-back'));
    const count=el('strong','VYBRANÍ '+draft.length+' / '+RULES.teamSize,'team-count roster-count');
    count.setAttribute('aria-live','polite');board.append(count);
    const editable=canEdit(s);
    for(const h of HEROES){
      const locked=!canRecruit(s.profile,h.id);
      const selected=draft.includes(h.id),tile=el('div',null,'roster-tile');
      tile.classList.toggle('locked',locked);tile.dataset.heroPanel=h.id;tile.style.setProperty('--hero',h.color);
      const b=action(h.name,()=>{
        draft=menuToggleTeam(draft,h.id);
        refresh(session.snapshot(),true);
        panel.querySelector('[data-hero="'+h.id+'"]')?.focus({preventScroll:true});
      },locked||!editable||(!selected&&draft.length>=RULES.teamSize),'roster-hit roster-select');
      b.dataset.hero=h.id;b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',h.name+' · '+roles[h.role]+' · '+h.maxHp+' HP · '+h.atk+' ATK');
      tile.append(b);
      const check=el('span',selected?'✓':'','roster-check');check.setAttribute('aria-hidden','true');check.dataset.selected=String(selected);tile.append(check);
      tile.append(el('span',roles[h.role].toUpperCase(),'roster-role'),el('span','HP '+h.maxHp+'　 ATK '+h.atk,'roster-stats'));
      const detail=action('Detail '+h.name,()=>{tab=h.id;guideReturn='heroes';show('guide');},false,'roster-hit roster-detail');if(locked){detail.disabled=true;b.setAttribute('aria-label',h.name+' · Uzamknutá');}tile.append(detail);board.append(tile);
    }
    board.append(action('Potvrdiť zostavu',()=>show('map'),!editable||draft.length!==RULES.teamSize,'roster-hit roster-confirm'));
    if(!editable||localError){
      const noticeBox=el('div',null,'roster-notice');
      noticeBox.append(el('span',localError||'Najprv dokonči rozpracovaný súboj alebo odmenu.'));
      if(!editable)noticeBox.append(action('Pokračovať',continueGame));
      board.append(noticeBox);
    }
    panel.append(board);
  }
  function map(s){
    header('Mapa kampane');
    const info=el('div',null,'menu-info');
    info.append(el('span','Porazení bossovia: '+(s.profile?.completed.length??0)+' / '+s.bosses.length),action('Zmeniť zostavu ('+draft.length+'/3)',()=>show('heroes')));
    panel.append(info);notice(s);
    if(draft.length!==RULES.teamSize)panel.append(el('p','Pred bojom vyber presne troch hrdinov.','menu-notice'));
    const grid=el('div',null,'menu-boss-grid');
    for(const b of s.bosses){
      const unlocked=menuBossVisible(s,b);
      const tile=el('article',null,'menu-boss'+(unlocked?'':' locked'));
      if(unlocked&&bossArt[b.id]?.idle)tile.append(image(bossArt[b.id].idle,'','menu-boss-art'));
      else tile.append(el('div',unlocked?'⚔':'?','menu-boss-symbol'));
      tile.append(el('small','LEVEL '+b.level),el('h3',unlocked?b.name:'Neznámy boss'),el('p',b.completed?'Porazený':unlocked?b.maxHp+' HP':'Najprv poraz predchádzajúceho bossa.'));
      tile.append(action(unlocked?(b.completed?'Zopakovať':'Začať súboj'):'Zamknuté',()=>startBoss(b.id),!menuCanStart(s,b,draft),'menu-action'+(unlocked?' primary':'')));
      grid.append(tile);
    }
    panel.append(grid);
  }
  function guide(s){
    header('Karty a pravidlá');
    const rules=el('p','Tri postavy, 4 energie na ťah. Vyber kartu a klikni na bossa (útok) alebo hrdinu (podpora). Sleduj úmysel bossa hore a ukonči ťah, keď máš hotovo. Za prvú výhru si vyber novú kartu alebo vylepšenie.','menu-rules');
    panel.append(rules);
    const tabs=el('div',null,'menu-tabs');
    for(const h of HEROES){const b=action(h.name,()=>{tab=h.id;refresh(session.snapshot(),true);panel.querySelector('[data-tab="'+tab+'"]')?.focus({preventScroll:true});});b.dataset.tab=h.id;b.style.setProperty('--hero',h.color);b.setAttribute('aria-pressed',String(h.id===tab));tabs.append(b);}
    panel.append(tabs);
    const grid=el('div',null,'menu-card-grid'),hero=HEROES.find(h=>h.id===tab);
    for(const c of CARDS.filter(c=>c.heroId===tab)){
      const rank=s.ranks?.[c.id]??(c.starter?1:0);
      const tile=applyCardFrame(el('article',null,'menu-catalog-card'),hero.id,rank);tile.style.setProperty('--hero',hero.color);
      const name=el('div',null,'catalog-card-head');name.append(el('span',c.cost,'catalog-cost'),el('strong',c.name+(rank===2?' II':'')));tile.append(name,image(cardArt[c.id],''));
      const effects=rankedEffects(c.id,rank||1).map(e=>effectText(e.type==='damage'?{...e,amount:Math.max(0,hero.atk+e.bonus)}:e));
      tile.append(el('div',effects.join(' + '),'catalog-effects'),el('small',rank?'Rank '+(rank===2?'II':'I'):'Zamknutá špeciálna karta','catalog-rank'));grid.append(tile);
    }
    panel.append(grid);
  }
  function refresh(s,force=false){
    syncDraft(s);
    const state=[s.stage,s.revision,s.busy,s.profile?.completed.length,screen].join(':');
    progress.textContent=(s.profile?.completed.length??0)+' / '+s.bosses.length+' bossov';
    cont.disabled=s.stage==='new';
    cont.setAttribute('aria-label',s.stage==='battle'?'Pokračovať v súboji':s.stage==='interrupted'?'Pokračovať v prerušenej kampani':'Pokračovať');
    home.hidden=screen!=='menu';panel.hidden=screen==='menu'||screen==='battle';
    const status=root.querySelector('.menu-status');
    status.textContent=localError||(s.stage==='interrupted'?'Prerušený súboj':s.stage==='reward'?'Čaká ťa odmena':s.stage==='storage-error'?'Problém s uložením':'');
    if(screen==='menu'||screen==='battle'||!force&&state===lastState)return;
    lastState=state;panel.dataset.screen=screen;panel.replaceChildren();
    ({heroes,map,guide})[screen]?.(s);
  }
  artwork.addEventListener('load',()=>home.dataset.art='ready');
  artwork.addEventListener('error',()=>home.dataset.art='fallback');
  root.style.setProperty('--menu-art','url("'+menuArt+'")');
  artwork.src=menuArt;
  if(artwork.complete&&artwork.naturalWidth)home.dataset.art='ready';
  const actions={continue:continueGame,new:newGame,heroes:()=>show('heroes'),map:()=>show('map'),settings:onSettings,guide:()=>{guideReturn='menu';show('guide')},fullscreen:async()=>{const result=await onFullscreen();if(result){localError=result;refresh(session.snapshot(),true);}}};
  for(const b of root.querySelectorAll('[data-menu]'))b.addEventListener('click',()=>{sound();actions[b.dataset.menu]?.();});
  show('menu',false);
  return {refresh,show,newGame,isOpen:()=>screen!=='battle'};
}
