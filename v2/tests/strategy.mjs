import assert from 'node:assert/strict';
import {CARD_BY_ID} from '../src/game/catalog.js';
import {playCard,endTurn,canPlay,previewIntent,cardView} from '../src/game/battle.js';

export function pick(state) {
  const intent=previewIntent(state);
  const living=state.heroes.filter(h=>h.hp>0);
  const threat=h=>intent?.targets.includes(h.id)?Math.max(0,intent.amount-h.shield):0;
  let best=null;
  for(const id of state.hand){
    const c=CARD_BY_ID[id];
    const candidates=c.target==='ally'?living.map(h=>h.id):[null];
    for(const targetId of candidates){
      if(canPlay(state,id,targetId)) continue;
      const target=living.find(h=>h.id===targetId);
      let value=0,damage=0;
      for(const effect of cardView(state,id).effects){
        const protection=(h,n)=>{
          const prevented=Math.min(n,threat(h));
          return prevented*0.95+(threat(h)>=h.hp && prevented>threat(h)-h.hp?35:0);
        };
        const healing=(h,n)=>{
          const recover=Math.min(n,h.maxHp-h.hp);
          return recover*(h.hp/h.maxHp<0.5?1.6:0.8)+(threat(h)>=h.hp&&h.hp+recover>threat(h)?35:0);
        };
        switch(effect.type){
          case 'damage': damage+=effect.amount;
            value+=Math.min(state.boss.hp,Math.max(0,effect.amount-state.boss.shield))+Math.min(effect.amount,state.boss.shield)*0.45;
            break;
          case 'burn': value+=effect.amount*0.9; break;
          case 'weaken': value+=living.reduce((n,h)=>n+protection(h,effect.amount),0);break;
          case 'shield': value+=protection(target,effect.amount);break;
          case 'shieldSelf': value+=protection(living.find(h=>h.id===c.heroId),effect.amount);break;
          case 'burnOverTime': value+=effect.amount*effect.turns*0.9;break;
          case 'regen': value+=Math.min(effect.amount*effect.turns,target.maxHp-target.hp+threat(target))*0.65;break;
          case 'redirect': {
            const owner=living.find(h=>h.id===c.heroId), victim=living.find(h=>intent?.targets.includes(h.id));
            if(intent?.kind==='single'&&victim&&victim.id!==owner.id&&owner.hp+owner.shield>intent.amount){value+=threat(victim)>=victim.hp?35:Math.min(5,threat(victim)*0.4);}
            break;
          }
          case 'shieldAll': value+=living.reduce((n,h)=>n+protection(h,effect.amount),0);break;
          case 'heal':value+=healing(target,effect.amount);break;
          case 'healAll':value+=living.reduce((n,h)=>n+healing(h,effect.amount),0);break;
          case 'draw': value+=state.hand.length<=2&&state.energy>=2?8:2;break;
        }
      }
      if(damage-state.boss.shield>=state.boss.hp) value+=1000;
      value/=c.cost;
      if(value>0 && (!best||value>best.value)) best={id,targetId,value};
    }
  }
  return best;
}
export function invariant(s) {
  const cards=[...s.hand,...s.draw,...s.discard,...s.exhausted];
  assert.deepEqual(cards.sort(),[...s.deck].sort());
  assert.ok(s.energy>=0&&s.energy<=4&&s.hand.length<=7);
  for(const h of [...s.heroes,s.boss]) assert.ok(h.hp>=0&&h.hp<=h.maxHp&&h.shield>=0);
}

export function simulateBattle(initial){
  let s=initial;
  for(let i=0;i<40&&s.phase==='player';i++){
    for(let j=0;j<4&&s.energy>0&&s.phase==='player';j++){
      const c=pick(s);if(!c)break;
      const r=playCard(s,c.id,c.targetId);if(!r.ok)throw Error(r.error);s=r.state;invariant(s);
    }
    if(s.phase==='player'){
      const r=endTurn(s);if(!r.ok)throw Error(r.error);s=r.state;invariant(s);
    }
  }
  return s;
}
