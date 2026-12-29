import {cardArt} from './illustrated-art.js';
import './premium-cards.css';

const node=(tag,text,className)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;};
export const effectText=e=>{
  switch(e.type){
    case 'damage':return e.amount+' útok';
    case 'shield':case 'shieldSelf':return e.amount+' štít';
    case 'shieldAll':return e.amount+' štít všetkým';
    case 'heal':return e.amount+' liečenie';
    case 'healAll':return e.amount+' HP všetkým';
    case 'draw':return '+'+e.amount+' karty';
    case 'burn':return e.amount+' spálenie';
    case 'burnOverTime':return e.amount+' spálenie × '+e.turns;
    case 'regen':return e.amount+' obnova × '+e.turns;
    case 'redirect':return 'Presmeruj útok';
    case 'weaken':return '−'+e.amount+' útok bossa';
    default:return e.type;
  }
};
/** One reusable family frame: game data (including cost/rank) stays live. */
export function applyCardFrame(el,heroId,rank){
  el.classList.add('premium-card');
  el.dataset.heroFamily=heroId;
  el.dataset.rank=String(rank??0);
  return el;
}
export function makeCard(card,selection,onSelect){
  const el=node('button');el.type='button';el.disabled=!card.enabled;el.addEventListener('click',e=>onSelect(card.id,selection.token,e.detail===0));
  el.className='card-btn';applyCardFrame(el,card.heroId,card.rank);el.style.setProperty('--hero',card.color);
  el.dataset.cardId=card.id;el.dataset.selected=String(selection.selectedCardId===card.id);
  el.setAttribute('aria-pressed',el.dataset.selected);
  el.setAttribute('aria-label',card.name+', energia '+card.cost+', '+card.effects.map(effectText).join(', '));
  const name=node('span',undefined,'card-name');
  name.append(node('span',String(card.cost),'cost'),node('span',card.name+(card.rank===2?' II':''),'card-title'));
  // Each catalog card has its own illustration; text/values remain live.
  const art=node('span',undefined,'card-art');
  if(cardArt[card.id]){const image=node('img');image.src=cardArt[card.id];image.alt='';image.draggable=false;art.append(image);}else art.append(node('span','Ilustrácia sa pripravuje'));
  const effects=node('span',undefined,'card-effect');
  for(const [i,effect] of card.effects.entries())effects.append(node('span',(i?'+ ':'')+effectText(effect),'card-effect-line'));
  el.append(name,art,effects);
  return el;
}
