import test from 'node:test';
import assert from 'node:assert/strict';
import {RULES,HEROES,HERO_BY_ID,CARDS,CARD_BY_ID,BOSSES,BOSS_BY_ID,starterCards} from '../src/game/catalog.js';
import {createBattle,canPlay,playCard,endTurn,previewIntent,cardView,isValidTeam} from '../src/game/battle.js';

const TEAM=['chronos','aegis','ember'];
const ALT=['chronos','aegis','elixir'];
const start=(team=TEAM,bossId='excel-hydra',seed=42)=>createBattle({team,bossId,seed});
const hero=(s,id)=>s.heroes.find(h=>h.id===id);

// Arrange only the order of the existing deck, not the available cards.
function hand(s,...ids) {
  assert.equal(new Set(ids).size,ids.length);
  assert.ok(ids.every(id=>s.deck.includes(id)));
  s.hand=[...ids];
  s.draw=s.deck.filter(id=>!ids.includes(id));
  s.discard=[];s.exhausted=[];
}
function play(s,id,target=null) {
  const before=structuredClone(s);
  const r=playCard(s,id,target);
  assert.equal(r.ok,true,r.error);
  assert.deepEqual(s,before,'source state must not mutate');
  conserve(r.state);
  return r;
}
function end(s) {
  const before=structuredClone(s);
  const r=endTurn(s);
  assert.equal(r.ok,true,r.error);
  assert.deepEqual(s,before);
  conserve(r.state);
  return r;
}
function conserve(s) {
  const piles=[...s.hand,...s.draw,...s.discard,...s.exhausted];
  assert.deepEqual(piles.sort(),[...s.deck].sort());
  assert.equal(new Set(piles).size,piles.length);
  assert.ok(s.energy>=0 && s.energy<=RULES.energyPerTurn);
  assert.ok(s.hand.length<=RULES.maxHand);
  for(const h of [...s.heroes,s.boss]) {
    assert.ok(h.hp>=0 && h.hp<=h.maxHp);
    assert.ok(h.shield>=0);
  }
  assert.ok(s.hand.concat(s.draw,s.discard).every(id=>hero(s,CARD_BY_ID[id].heroId).hp>0));
}

test('catalog has exactly four heroes, distinct roles/colors, twelve starter and four unlockable cards, two bosses, unique art IDs',()=>{
  assert.equal(HEROES.length,4);assert.equal(CARDS.length,16);assert.equal(CARDS.filter(c=>c.starter).length,12);assert.equal(BOSSES.length,2);
  assert.deepEqual(new Set(HEROES.map(h=>h.role)),new Set(['tank','fighter','support']));
  assert.equal(new Set(HEROES.map(h=>h.color)).size,4);
  assert.equal(HERO_BY_ID.chronos.colorName,'červená');
  assert.equal(new Set(CARDS.map(c=>c.id)).size,16);
  assert.equal(new Set(CARDS.map(c=>c.artId)).size,16);
  assert.equal(new Set(CARDS.map(c=>c.artConcept)).size,16);
  HEROES.forEach(h=>assert.equal(starterCards(h.id).length,3));
  assert.equal(HERO_BY_ID.aegis.maxHp,48);
  assert.equal(HERO_BY_ID.ember.atk,9);
  assert.deepEqual(BOSSES.map(b=>b.level),[1,2]);
  assert.throws(()=>{CARD_BY_ID['chrono-rez'].effects[0].bonus=99},TypeError);
});

test('team selection and seed reject invalid inputs; all 4 teams have 9 unique cards',()=>{
  assert.equal(isValidTeam(TEAM),true);
  for (const team of [[],['chronos','chronos','aegis'],['chronos','ember','unknown'],['chronos','aegis','__proto__'],HEROES.map(h=>h.id)]) {
    assert.equal(isValidTeam(team),false);
    assert.throws(()=>start(team),/INVALID_TEAM/);
  }
  assert.throws(()=>start(TEAM,'bad'),/INVALID_BOSS/);
  assert.throws(()=>start(TEAM,'constructor'),/INVALID_BOSS/);
  assert.throws(()=>start(TEAM,'excel-hydra',-1),/INVALID_SEED/);
  assert.throws(()=>start(TEAM,'excel-hydra',NaN),/INVALID_SEED/);
  for(const omitted of HEROES) {
    const s=start(HEROES.filter(h=>h.id!==omitted.id).map(h=>h.id));
    assert.equal(s.deck.length,9);assert.equal(s.hand.length,5);assert.equal(s.energy,4);
    conserve(s);
  }
});

test('seeded draw is reproducible and serializable',()=>{
  assert.deepEqual(start(TEAM,'excel-hydra',42),start(TEAM,'excel-hydra',42));
  assert.notDeepEqual(start(TEAM,'excel-hydra',42).hand,start(TEAM,'excel-hydra',901).hand);
  const s=start();assert.deepEqual(JSON.parse(JSON.stringify(s)),s);
  assert.equal(start(TEAM,'excel-hydra',0).hand.length,5);
});

test('all six damaging cards resolve exactly once using owner ATK and boss shield',()=>{
  const values={'chrono-rez':9,'aegis-duplicity':6,'ember-odchylka':11,'chrono-prepocet':14,'ember-pretazenie':15,'elixir-korekcia':5};
  for(const [id,expected] of Object.entries(values)){
    const c=CARD_BY_ID[id],s=start(c.heroId==='elixir'?ALT:TEAM);
    hand(s,id);s.boss.shield=3;
    const r=play(s,id,c.target==='ally'?'aegis':null);
    assert.equal(s.boss.hp-r.state.boss.hp,expected-3);
    assert.equal(r.state.boss.shield,0);
    assert.equal(r.state.energy,4-c.cost);
    assert.equal(r.state.discard[0],id);
    assert.equal(cardView(s,id).effects[0].amount,expected);
    assert.equal(r.events.find(e=>e.type==='damage').target,s.boss.id);
  }
});

test('invalid card, target, energy and action after victory leave state and RNG unchanged',()=>{
  const s=start(ALT);hand(s,'aegis-validacia','chrono-rez','chrono-prepocet');
  for(const [id,target,error] of [['no-card',null,'CARD_NOT_IN_HAND'],['constructor',null,'CARD_NOT_IN_HAND'],
      ['aegis-validacia',null,'INVALID_TARGET'],['aegis-validacia','ember','INVALID_TARGET'],['chrono-rez','aegis','INVALID_TARGET']]) {
    const r=playCard(s,id,target);assert.equal(r.ok,false);assert.equal(r.state,s);assert.equal(r.error,error);assert.deepEqual(r.events,[]);
  }
  s.energy=1;assert.equal(canPlay(s,'chrono-prepocet'),'NOT_ENOUGH_ENERGY');
  s.phase='victory';assert.equal(playCard(s,'chrono-rez').error,'BATTLE_OVER');assert.equal(endTurn(s).error,'BATTLE_OVER');
});

test('single, team shields and mixed card protect intended living allies',()=>{
  let s=start(ALT);hand(s,'aegis-validacia','aegis-zaloha','elixir-korekcia');
  s=play(s,'aegis-validacia','chronos').state;
  assert.equal(hero(s,'chronos').shield,8);assert.equal(hero(s,'aegis').shield,0);
  s=play(s,'aegis-zaloha').state;
  assert.deepEqual(s.heroes.map(h=>h.shield),[13,5,5]);
  s=play(s,'elixir-korekcia','aegis').state;
  assert.equal(hero(s,'aegis').shield,8);assert.equal(s.boss.hp,BOSS_BY_ID['excel-hydra'].maxHp-5);assert.equal(s.energy,0);
  const r=end(s);
  assert.equal(hero(r.state,'chronos').hp,32);
  assert.ok(r.state.heroes.every(h=>h.shield===0));
  assert.equal(r.state.turn,2);assert.equal(r.state.energy,4);
});

test('healing caps at max HP, and team heal affects living heroes only',()=>{
  let s=start(ALT);hand(s,'elixir-obnova','elixir-hodnoty');
  hero(s,'chronos').hp=30;hero(s,'aegis').hp=40;hero(s,'elixir').hp=26;
  s=play(s,'elixir-obnova','chronos').state;assert.equal(hero(s,'chronos').hp,32);
  s=play(s,'elixir-hodnoty').state;assert.deepEqual(s.heroes.map(h=>h.hp),[32,45,31]);
});

test('support cannot revive a fallen hero by targeted or team healing',()=>{
  let s=start(ALT);hero(s,'chronos').hp=1;s=end(s).state;
  assert.equal(hero(s,'chronos').hp,0);
  // Move available Elixir cards from any live pile to the hand, preserving deck.
  for(const id of ['elixir-obnova','elixir-hodnoty']) {
    for(const key of ['hand','draw','discard']) s[key]=s[key].filter(x=>x!==id);
    s.hand.push(id);
  }
  assert.equal(playCard(s,'elixir-obnova','chronos').error,'INVALID_TARGET');
  const r=play(s,'elixir-hodnoty');
  assert.equal(hero(r.state,'chronos').hp,0);
  assert.ok(!r.events.some(e=>e.type==='heal'&&e.target==='chronos'));
});

test('draw recycles discard only when necessary and cannot immediately redraw the current card',()=>{
  const s=start();s.hand=['chrono-posun'];
  s.draw=[];s.discard=s.deck.filter(id=>id!=='chrono-posun');
  const r=play(s,'chrono-posun');
  assert.equal(r.state.hand.length,2);
  assert.ok(!r.state.hand.includes('chrono-posun'));
  assert.ok(r.events.some(e=>e.type==='reshuffle'));
  assert.deepEqual(r.state.discard,['chrono-posun']);
  assert.ok(r.events.find(e=>e.type==='draw').cardIds.every(id=>id!=='chrono-posun'));
});

test('burn resolves once before boss turn, bypasses shields, and lethal burn prevents retaliation',()=>{
  let s=start();hand(s,'ember-pretazenie');
  s.boss.hp=17;
  s=play(s,'ember-pretazenie').state;
  assert.equal(s.boss.hp,2);assert.equal(s.boss.burn,2);
  s.boss.shield=7;
  const r=end(s);
  assert.equal(r.state.phase,'victory');assert.equal(r.state.boss.hp,0);
  assert.equal(r.state.boss.shield,7);
  assert.equal(r.events.some(e=>e.type==='bossAction'),false);
  assert.equal(r.state.boss.burn,0);
});

test('weaken adjusts the displayed and resolved attack and waits through a shield action',()=>{
  let s=start();hand(s,'ember-formula');
  const original=previewIntent(s);
  s=play(s,'ember-formula').state;
  assert.equal(previewIntent(s).amount,original.amount-3);
  assert.equal(s.intent.amount,original.amount);
  const r=end(s);assert.equal(hero(r.state,original.targets[0]).hp,32-(original.amount-3));
  assert.equal(r.state.boss.weaken,0);
  s=start();s=end(s).state;s=end(s).state;
  assert.equal(s.intent.kind,'fortify');
  hand(s,'ember-formula');
  s=play(s,'ember-formula').state;
  s=end(s).state;
  assert.equal(s.boss.shield,11);assert.equal(s.boss.weaken,3);
  assert.equal(previewIntent(s).amount,s.intent.amount-3);
});

test('single attack, sweep and fortify each match the announced Hydra intent',()=>{
  let s=start();
  let r=end(s);assert.deepEqual(r.events.find(e=>e.type==='bossAction').targets,['chronos']);
  s=r.state;assert.equal(s.intent.kind,'all');
  r=end(s);assert.deepEqual(r.events.filter(e=>e.type==='damage').map(e=>e.amount),[8,8,8]);
  s=r.state;assert.equal(s.intent.kind,'fortify');
  s=end(s).state;assert.equal(s.boss.shield,11);
});

test('Deadline Keeper pressure rises each turn, phase changes only for the next announced intent',()=>{
  let s=start(TEAM,'deadline-keeper');hand(s,'chrono-prepocet');
  s.boss.hp=60;
  const initial=s.intent.amount;
  s=play(s,'chrono-prepocet').state;
  assert.equal(s.boss.hp,46);assert.equal(s.boss.phase,1);assert.equal(previewIntent(s).amount,initial);
  const r=end(s);s=r.state;
  assert.equal(s.boss.phase,2);assert.equal(s.intent.kind,'all');
  assert.equal(s.intent.amount,9+1+4);
  assert.ok(r.events.some(e=>e.type==='bossPhaseChanged'&&e.phase===2));
});

test('fallen heroes exhaust all their cards, no invalid draws, and defeat terminates the battle',()=>{
  let s=start();hero(s,'chronos').hp=1;
  let r=end(s);s=r.state;
  assert.equal(hero(s,'chronos').hp,0);assert.equal(s.exhausted.length,3);
  assert.ok(r.events.some(e=>e.type==='heroFallen'&&e.heroId==='chronos'));
  assert.ok(!s.hand.some(id=>CARD_BY_ID[id].heroId==='chronos'));
  hero(s,'aegis').hp=1;hero(s,'ember').hp=1;
  r=end(s);s=r.state;
  assert.equal(s.phase,'defeat');assert.equal(s.exhausted.length,9);assert.equal(s.hand.length,0);
  assert.equal(s.intent,null);assert.equal(endTurn(s).ok,false);
});

test('direct lethal damage ends battle without an enemy turn',()=>{
  let s=start();hand(s,'chrono-rez');
  s.boss.hp=1;
  const r=play(s,'chrono-rez');
  assert.equal(r.state.phase,'victory');assert.equal(r.state.intent,null);
  assert.equal(r.events.at(-1).type,'battleEnd');assert.equal(endTurn(r.state).ok,false);
});

test('same action trace, including discard reshuffling, is deterministic',()=>{
  function run(){
    let s=start(ALT,'deadline-keeper',212);
    const trace=[];
    for(let i=0;i<8 && s.phase==='player';i++){
      const id=s.hand.find(id=>CARD_BY_ID[id].target==='boss'&&!canPlay(s,id));
      if(id){const r=play(s,id);s=r.state;trace.push(r.events);}
      const r=end(s);s=r.state;trace.push(r.events);
    }
    return {s,trace};
  }
  assert.deepEqual(run(),run());
});

test('Chronos uses mathematical operations and retains stable card/art IDs and gameplay values',()=>{
  const expected=[
    ['chrono-rez','Absolútna hodnota',1,9,true],
    ['chrono-posun','Náhodná vzorka',1,2,true],
    ['chrono-prepocet','Súčet hodnôt',2,14,true],
    ['chrono-uzavierka','Maticový súčin',3,21,false]
  ];
  const s=start();
  for(const [id,name,cost,amount,starter] of expected){
    const c=CARD_BY_ID[id],v=cardView(s,id);
    assert.equal(c.name,name);assert.equal(c.cost,cost);assert.equal(c.starter,starter);
    assert.equal(v.effects[0].amount,amount);
    assert.equal(c.artId,'card-'+id);
    assert.equal(v.color,HERO_BY_ID.chronos.color);
    assert.doesNotMatch(c.artConcept,/hodiny|hodiniek|časov|kalendár/i);
  }
  assert.equal(new Set(expected.map(([id])=>CARD_BY_ID[id].artConcept)).size,4);
});
