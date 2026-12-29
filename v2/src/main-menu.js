import './main-menu.css';
import {CARDS, HEROES, RULES, rankedEffects} from './game/catalog.js';
import {DEFAULT_TEAM} from './game/campaign.js';
import {menuCanEdit as canEdit,menuContinueDestination,menuDraft,menuToggleTeam,menuBossVisible,menuCanStart} from './game/menu-state.js';
import {cardArt, heroArt, bossArt} from './illustrated-art.js';
import {effectText} from './battle-card-ui.js';
import menuArt from './art/menu/menu-r5.png';

/** The approved R5 image remains unmodified; buttons occupy the exact artwork
 * positions. Panels read the authoritative session and never invent progress. */
export function mountMainMenu({session, shell, onBattle, onMenu, onSettings, onFullscreen, onError, sound}) {
  const root=document.getElementById('front-menu');
  if(!root)return null;
  const artwork=root.querySelector('.menu-art'),home=root.querySelector('.menu-home'),panel=root.querySelector('.menu-panel');
  const progress=root.querySelector('.menu-progress'),cont=root.querySelector('[data-menu=continue]');
  let screen='menu', tab='chronos',draft=[...DEFAULT_TEAM],draftKey='',lastState='',localError='';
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
    show(menuContinueDestination(s));
  }
  function newGame(){
    const s=session.snapshot();
    if((s.profile||s.loadError==='CORRUPT_PROFILE')&&!window.confirm('Začať novú hru? Uložený postup Office Nightmares 2.0 sa vymaže.'))return;
    if(report(session.newGame({confirmed:!!s.profile||s.loadError==='CORRUPT_PROFILE'},s.revision)))show('heroes');
  }
  function startBoss(bossId){
    let s=session.snapshot();
    const team=[...draft];
    const boss=s.bosses.find(b=>b.id===bossId);
    if(!boss||!menuCanStart(s,boss,team))return;
    if(!s.profile){
      if(!report(session.newGame({},s.revision)))return;
      s=session.snapshot();
    }
    if(report(session.startBattle({bossId,team,seed:99},s.revision)))show('battle');
  }
  function header(title){
    const h=el('header',null,'menu-panel-head');
    h.append(action('Späť',()=>show('menu')),el('h2',title));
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
    header('Hrdinovia');
    const info=el('div',null,'menu-info');info.append(el('span','Vyber presne '+RULES.teamSize+' hrdinov do boja.'),el('strong',draft.length+' / '+RULES.teamSize,'team-count'));panel.append(info);
    notice(s);
    const grid=el('div',null,'menu-hero-grid');
    for(const h of HEROES){
      const selected=draft.includes(h.id);
      const b=action(null,()=>{
        draft=menuToggleTeam(draft,h.id);
        refresh(session.snapshot(),true);
        panel.querySelector('[data-hero="'+h.id+'"]')?.focus({preventScroll:true});
      },!canEdit(s)||(!selected&&draft.length>=RULES.teamSize),'menu-hero');
      b.dataset.hero=h.id;b.setAttribute('aria-pressed',String(selected));b.style.setProperty('--hero',h.color);
      b.append(image(heroArt[h.id].idle,''),el('span',selected?'V zostave':'Rezerva','hero-selected'),el('strong',h.name),el('span',roles[h.role]),el('span',h.maxHp+' HP  ·  '+h.atk+' ATK','hero-stats'));
      grid.append(b);
    }
    panel.append(grid);
    const footer=el('div',null,'menu-panel-footer');
    footer.append(action('Karty a schopnosti',()=>show('guide')),action('Prejsť na mapu',()=>show('map'),!canEdit(s)||draft.length!==RULES.teamSize,'menu-action primary'));
    panel.append(footer);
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
      const tile=el('article',null,'menu-catalog-card');tile.style.setProperty('--hero',hero.color);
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
    lastState=state;panel.replaceChildren();
    ({heroes,map,guide})[screen]?.(s);
  }
  artwork.addEventListener('load',()=>home.dataset.art='ready');
  artwork.addEventListener('error',()=>home.dataset.art='fallback');
  root.style.setProperty('--menu-art','url("'+menuArt+'")');
  artwork.src=menuArt;
  if(artwork.complete&&artwork.naturalWidth)home.dataset.art='ready';
  const actions={continue:continueGame,new:newGame,heroes:()=>show('heroes'),map:()=>show('map'),settings:onSettings,guide:()=>show('guide'),fullscreen:async()=>{const result=await onFullscreen();if(result){localError=result;refresh(session.snapshot(),true);}}};
  for(const b of root.querySelectorAll('[data-menu]'))b.addEventListener('click',()=>{sound();actions[b.dataset.menu]?.();});
  show('menu',false);
  return {refresh,show,isOpen:()=>screen!=='battle'};
}
