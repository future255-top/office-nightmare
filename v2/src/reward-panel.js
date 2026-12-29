import {HERO_BY_ID} from './game/catalog.js';
import {rewardCard,rewardPage,rewardKey} from './game/reward-view.js';
import {effectText,makeCard} from './battle-card-ui.js';
import './reward-panel.css';

const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(text,action,disabled=false,cls='')=>{const b=el('button',cls,text);b.type='button';b.disabled=disabled;b.onclick=action;return b;};
export function createRewardPanel(){
 let key='',page=0,filter='all',selected='';
 return {
  reset(){key='';},
  render(box,s,{claim,menu,reset,reload,error}){
   const nextKey=s.profile.campaignId+':'+s.rewardLevel;
   if(key!==nextKey){key=nextKey;page=0;filter='all';selected='';}
   const paint=()=>{
    box.replaceChildren();
    const view=rewardPage(s.rewards,filter,page);page=view.index;
    const r=s.rewards.find(x=>rewardKey(x)===selected);
    const header=el('div','reward-header');
    header.append(el('h2','reward-heading','Vyber jednu odmenu'));
    const controls=el('div','reward-nav');
    const select=el('select','reward-filter');select.setAttribute('aria-label','Filtrovať odmeny podľa hrdinu');
    for(const id of ['all',...new Set(s.rewards.map(r=>r.heroId))]){const opt=el('option','',id==='all'?'Všetci hrdinovia':HERO_BY_ID[id].name);opt.value=id;select.append(opt);}
    select.value=filter;select.onchange=()=>{filter=select.value;page=0;selected='';paint();box.querySelector('select')?.focus();};
    controls.append(select,el('span','reward-counter',view.total?((page*4+1)+'–'+(page*4+view.items.length)+' / '+view.total):'0 / 0'));
    header.append(controls);box.append(header);
    const grid=el('div','reward-grid');
    const prev=btn('‹',()=>{page--;paint();box.querySelector('.reward-prev:not(:disabled)')?.focus();},page===0,'reward-arrow reward-prev');
    prev.setAttribute('aria-label','Predchádzajúce odmeny');grid.append(prev);
    const cards=el('div','reward-cards');
    for(const opt of view.items){
     const card=rewardCard(opt);
     const b=makeCard(card,{selectedCardId:rewardKey(opt)===selected?card.id:null},()=>{selected=rewardKey(opt);paint();box.querySelector('.reward-card[aria-pressed=true]')?.focus();});
     b.classList.add('reward-card');b.dataset.rewardKind=opt.kind;
     b.setAttribute('aria-label',(opt.kind==='unlock'?'Nová karta: ':'Vylepšenie: ')+b.getAttribute('aria-label'));
     const label=el('span','reward-ribbon',opt.kind==='unlock'?'NOVÁ KARTA':'VYLEPŠENÁ II');
     b.insertBefore(label,b.querySelector('.card-art'));
     cards.append(b);
    }
    grid.append(cards);
    const next=btn('›',()=>{page++;paint();box.querySelector('.reward-next:not(:disabled)')?.focus();},page>=view.count-1,'reward-arrow reward-next');
    next.setAttribute('aria-label','Ďalšie odmeny');grid.append(next);box.append(grid);
    const aside=el('aside','reward-details');
    const description=el('div','reward-description');
    if(r){
     const after=rewardCard(r),before=r.kind==='upgrade'?rewardCard(r,1):null;
     description.style.setProperty('--reward-family',after.color);
     description.append(el('strong','reward-name',r.name+(r.rank===2?' II':'')),el('span','reward-owner',HERO_BY_ID[r.heroId].name+' · '+after.cost+' energia'));
     for(let i=0;i<after.effects.length;i++){
      const effect=effectText(after.effects[i]),old=before?effectText(before.effects[i]):'';
      description.append(el('span','reward-comparison',old&&old!==effect?old+' → '+effect:effect));
     }
    }else description.append(el('strong','reward-name','Vyber kartu'),el('span','reward-owner','Nová schopnosť alebo vylepšenie.'));
    aside.append(description,btn('POTVRDIŤ ODMENU',()=>{if(r)claim(r);},!r,'reward-confirm'));
    if(menu)aside.append(btn('Hlavné menu',menu,false,'reward-menu'));
    else if(reset)aside.append(btn('Nová hra',reset,false,'reward-menu'));
    if(error){aside.append(el('small','reward-error',error));if(reload)aside.append(btn('Načítať profil',reload,false,'reward-menu'));}
    box.append(aside);
   };
   paint();
  }
 };
}
