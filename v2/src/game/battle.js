import {RULES,HERO_BY_ID,CARD_BY_ID,BOSS_BY_ID,CARDS,initialRanks,validRanks,rankedEffects} from './catalog.js';

// Pure, deterministic state transitions. All state values are serializable.
// Rendering receives events; animation cannot change rules or consume RNG.
export function isValidTeam(team) {
  return Array.isArray(team) && team.length===RULES.teamSize &&
    new Set(team).size===RULES.teamSize && Array.from(team).every(id=>typeof id==='string' && Object.hasOwn(HERO_BY_ID,id));
}

function nextRandom(state) {
  // Numerical Recipes LCG; deterministic even with seed zero.
  state.rng=(Math.imul(state.rng,1664525)+1013904223)>>>0;
  return state.rng/4294967296;
}

function shuffled(values,state) {
  const result=[...values];
  for(let i=result.length-1;i>0;i--){
    const j=Math.floor(nextRandom(state)*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

const living = state => state.heroes.filter(h=>h.hp>0);
const heroOf = (state,id) => state.heroes.find(h=>h.id===id);
const cardOf = id => typeof id==='string' && Object.hasOwn(CARD_BY_ID,id) ? CARD_BY_ID[id] : null;
const add = (events,type,details={}) => events.push({type,...details});
const rejected = (state,code) => ({ok:false,state,events:[],error:code});

function drawCards(state,amount,events) {
  const drawn=[];
  while(drawn.length<amount && state.hand.length<RULES.maxHand) {
    if(!state.draw.length) {
      if(!state.discard.length) break;
      state.draw=shuffled(state.discard,state);
      state.discard=[];
      add(events,'reshuffle');
    }
    const cardId=state.draw.shift();
    state.hand.push(cardId);
    drawn.push(cardId);
  }
  if(drawn.length) add(events,'draw',{cardIds:drawn});
}

function announceIntent(state) {
  const cfg=BOSS_BY_ID[state.boss.id];
  const base=cfg.intents[(state.turn-1)%cfg.intents.length];
  const heroes=living(state);
  const phase=cfg.phaseThreshold!==undefined && state.boss.hp/state.boss.maxHp<=cfg.phaseThreshold ? 2 : 1;
  state.boss.phase=phase;
  const weakest=heroes.reduce((a,b)=>a.hp/a.maxHp<=b.hp/b.maxHp?a:b);
  const targets=base.kind==='single'?[weakest.id]:base.kind==='all'?heroes.map(h=>h.id):[];
  const pressure=(cfg.pressurePerTurn??0)*(state.turn-1);
  const amount=base.amount+(base.kind==='fortify'?0:pressure+(phase===2?(cfg.phaseBonus??0):0));
  return {...base,amount,targets};
}

export function previewIntent(state) {
  if(state.phase!=='player' || !state.intent) return null;
  const intent=state.intent;
  return {
    ...intent,targets:intent.kind==='single'&&heroOf(state,state.redirect)?.hp?[state.redirect]:[...intent.targets],
    amount:intent.kind==='fortify'?intent.amount:Math.max(0,intent.amount-state.boss.weaken)
  };
}

export function createBattle({team,bossId,seed=1,ranks=initialRanks()}={}) {
  if(!isValidTeam(team)) throw new TypeError('INVALID_TEAM');
  if(typeof bossId!=='string' || !Object.hasOwn(BOSS_BY_ID,bossId)) throw new TypeError('INVALID_BOSS');
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff) throw new RangeError('INVALID_SEED');
  if(!validRanks(ranks)) throw new TypeError('INVALID_RANKS');
  const cfg=BOSS_BY_ID[bossId];
  const heroes=team.map(id=>{
    const h=HERO_BY_ID[id];
    return {id:h.id,hp:h.maxHp,maxHp:h.maxHp,atk:h.atk,shield:0,regen:null};
  });
  const deck=team.flatMap(id=>CARDS.filter(c=>c.heroId===id&&Object.hasOwn(ranks,c.id)).map(c=>c.id));
  const state={
    schema:RULES.schema,phase:'player',turn:1,energy:RULES.energyPerTurn,rng:seed,
    heroes,boss:{id:cfg.id,hp:cfg.maxHp,maxHp:cfg.maxHp,shield:cfg.initialShield,burn:0,burnOverTime:null,weaken:0,phase:1},
    deck,ranks:Object.fromEntries(deck.map(id=>[id,ranks[id]])),redirect:null,hand:[],draw:[],discard:[],exhausted:[],intent:null
  };
  state.draw=shuffled(deck,state);
  drawCards(state,RULES.openingHand,[]);
  state.intent=announceIntent(state);
  return state;
}

function hurt(target,amount,events,source,bypassesShield=false) {
  const absorbed=bypassesShield?0:Math.min(target.shield,amount);
  const damage=Math.min(target.hp,amount-absorbed);
  target.shield-=absorbed;
  target.hp-=damage;
  add(events,'damage',{source,target:target.id,amount:damage,absorbed});
  return damage;
}
function shield(hero,amount,events,source) {
  hero.shield+=amount;
  add(events,'shield',{source,target:hero.id,amount});
}
function heal(hero,amount,events,source) {
  const healed=Math.min(amount,hero.maxHp-hero.hp);
  hero.hp+=healed;
  add(events,'heal',{source,target:hero.id,amount:healed});
}

function settle(state,events) {
  if(state.boss.hp===0) state.phase='victory';
  else if(living(state).length===0) state.phase='defeat';
  else return false;
  state.intent=null;
  add(events,'battleEnd',{result:state.phase,turn:state.turn});
  return true;
}

function removeFallenHeroCards(state,hero,events) {
  if(hero.hp>0) return;
  const removed=[];
  for(const key of ['hand','draw','discard']) {
    const kept=[];
    for(const id of state[key]){
      if(CARD_BY_ID[id].heroId===hero.id) removed.push(id);
      else kept.push(id);
    }
    state[key]=kept;
  }
  state.exhausted.push(...removed);
  hero.regen=null;
  if(state.redirect===hero.id) state.redirect=null;
  add(events,'heroFallen',{heroId:hero.id,cardIds:removed});
}

// The public UI should call this before enabling a play action.
export function canPlay(state,cardId,targetId=null) {
  if(state.phase!=='player') return 'BATTLE_OVER';
  const card=cardOf(cardId);
  if(!card || !state.hand.includes(cardId) || !Object.hasOwn(state.ranks,cardId)) return 'CARD_NOT_IN_HAND';
  if(!heroOf(state,card.heroId)?.hp) return 'HERO_FALLEN';
  if(state.energy<card.cost) return 'NOT_ENOUGH_ENERGY';
  if(card.target==='ally' && !heroOf(state,targetId)?.hp) return 'INVALID_TARGET';
  if(card.target!=='ally' && targetId!==null && targetId!==undefined &&
     !(card.target==='boss' && targetId==='boss')) return 'INVALID_TARGET';
  return null;
}

export function playCard(state,cardId,targetId=null) {
  const error=canPlay(state,cardId,targetId);
  if(error) return rejected(state,error);
  const next=structuredClone(state), card=CARD_BY_ID[cardId], events=[];
  const owner=heroOf(next,card.heroId);
  const target=heroOf(next,targetId);
  next.energy-=card.cost;
  // Do not put this card in discard until its effects have resolved: a draw
  // effect may recycle older cards, but cannot draw itself immediately.
  next.hand.splice(next.hand.indexOf(cardId),1);
  add(events,'cardPlayed',{cardId,heroId:owner.id,targetId:card.target==='boss'?next.boss.id:targetId??null,cost:card.cost,rank:next.ranks[cardId]});
  for(const effect of rankedEffects(cardId,next.ranks[cardId])) {
    switch(effect.type) {
      case 'damage': hurt(next.boss,Math.max(0,owner.atk+effect.bonus),events,owner.id); break;
      case 'shield': shield(target,effect.amount,events,owner.id); break;
      case 'shieldSelf': shield(owner,effect.amount,events,owner.id); break;
      case 'shieldAll': living(next).forEach(h=>shield(h,effect.amount,events,owner.id)); break;
      case 'heal': heal(target,effect.amount,events,owner.id); break;
      case 'healAll': living(next).forEach(h=>heal(h,effect.amount,events,owner.id)); break;
      case 'draw': drawCards(next,effect.amount,events); break;
      case 'burn':
        next.boss.burn+=effect.amount;
        add(events,'status',{source:owner.id,target:next.boss.id,status:'burn',amount:effect.amount}); break;
      case 'redirect':
        next.redirect=owner.id;
        add(events,'status',{source:owner.id,target:owner.id,status:'redirect',amount:1});
        break;
      case 'burnOverTime':
        next.boss.burnOverTime={
          amount:Math.max(next.boss.burnOverTime?.amount??0,effect.amount),
          turns:Math.max(next.boss.burnOverTime?.turns??0,effect.turns)
        };
        add(events,'status',{source:owner.id,target:next.boss.id,status:'burnOverTime',...next.boss.burnOverTime});
        break;
      case 'regen':
        target.regen={amount:Math.max(target.regen?.amount??0,effect.amount),
          turns:Math.max(target.regen?.turns??0,effect.turns),source:owner.id};
        add(events,'status',{source:owner.id,target:target.id,status:'regen',amount:target.regen.amount,turns:target.regen.turns});
        break;
      case 'weaken':
        next.boss.weaken+=effect.amount;
        add(events,'status',{source:owner.id,target:next.boss.id,status:'weaken',amount:effect.amount}); break;
      default: throw new Error('Unsupported card effect: '+effect.type);
    }
  }
  next.discard.push(cardId);
  settle(next,events);
  return {ok:true,state:next,events};
}

export function endTurn(state) {
  if(state.phase!=='player') return rejected(state,'BATTLE_OVER');
  const next=structuredClone(state),events=[];
  add(events,'turnEnded',{turn:next.turn});
  next.discard.push(...next.hand);
  next.hand=[];
  // Burn applies once, immediately before the boss action, and ignores shields.
  if(next.boss.burn>0){
    hurt(next.boss,next.boss.burn,events,'burn',true);
    next.boss.burn=0;
    if(settle(next,events)) return {ok:true,state:next,events};
  }
  if(next.boss.burnOverTime){
    hurt(next.boss,next.boss.burnOverTime.amount,events,'burnOverTime',true);
    if(--next.boss.burnOverTime.turns===0) next.boss.burnOverTime=null;
    if(settle(next,events)) return {ok:true,state:next,events};
  }
  const intent=previewIntent(next);
  const amount=intent.amount;
  add(events,'bossAction',{bossId:next.boss.id,intentId:intent.id,kind:intent.kind,amount,targets:[...intent.targets]});
  if(intent.kind==='fortify') {
    const gained=Math.max(0,amount-next.boss.shield);
    next.boss.shield+=gained;
    add(events,'shield',{source:next.boss.id,target:next.boss.id,amount:gained});
  } else {
    next.boss.weaken=0;
    if(intent.kind==='single' && next.redirect){
      add(events,'redirectConsumed',{target:next.redirect});
      next.redirect=null;
    }
    for(const id of intent.targets) {
      const hero=heroOf(next,id);
      if(!hero?.hp) continue;
      hurt(hero,amount,events,next.boss.id);
      if(!hero.hp) removeFallenHeroCards(next,hero,events);
    }
  }
  for(const hero of next.heroes) if(hero.shield>0) {
    add(events,'shieldExpired',{target:hero.id,amount:hero.shield});
    hero.shield=0;
  }
  if(settle(next,events)) return {ok:true,state:next,events};
  next.turn++;
  next.energy=RULES.energyPerTurn;
  for(const hero of living(next)) if(hero.regen){
    heal(hero,hero.regen.amount,events,hero.regen.source);
    if(--hero.regen.turns===0) hero.regen=null;
  }
  drawCards(next,RULES.openingHand,events);
  const previousPhase=next.boss.phase;
  next.intent=announceIntent(next);
  if(next.boss.phase!==previousPhase) add(events,'bossPhaseChanged',{bossId:next.boss.id,phase:next.boss.phase});
  add(events,'turnStarted',{turn:next.turn,energy:next.energy,intent:previewIntent(next)});
  return {ok:true,state:next,events};
}

export function cardView(state,cardId) {
  const c=cardOf(cardId);
  if(!c) return null;
  const atk=heroOf(state,c.heroId)?.atk??HERO_BY_ID[c.heroId].atk;
  const rank=state.ranks?.[cardId]??0;
  return {...c,rank,color:HERO_BY_ID[c.heroId].color,effects:rankedEffects(cardId,rank||1).map(e=>
    e.type==='damage'?{type:'damage',amount:Math.max(0,atk+e.bonus)}:{...e})};
}
