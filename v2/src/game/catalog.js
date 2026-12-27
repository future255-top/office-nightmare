/**
 * MVP catalog — provisional balance, not final values.
 * No 1.x identifiers or assets are silently imported.
 */
function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

export const RULES = deepFreeze({
  schema: 1, teamSize: 3, cardsPerHero: 3, energyPerTurn: 4, openingHand: 5, maxHand: 7
});

export const HEROES = deepFreeze([
  {id:'chronos', name:'Chronos', role:'fighter', maxHp:32, atk:7, color:'#d84b4e', colorName:'červená'},
  {id:'aegis', name:'Aegis', role:'tank', maxHp:48, atk:4, color:'#438cdb', colorName:'modrá'},
  {id:'ember', name:'Ember', role:'fighter', maxHp:28, atk:9, color:'#e9953c', colorName:'oranžová'},
  {id:'elixir', name:'Elixir', role:'support', maxHp:34, atk:3, color:'#4dbb75', colorName:'zelená'}
]);

const card = (id, heroId, name, cost, target, effects, artConcept, starter=true) =>
  ({id, heroId, name, cost, target, effects, artId:'card-'+id, artConcept, starter});

export const CARDS = deepFreeze([
  card('chrono-rez','chronos','Absolútna hodnota',1,'boss',[{type:'damage',bonus:2}],'Červené zvislé matematické zátvorky premieňajú záporné čísla na sústredený lúč'),
  card('chrono-posun','chronos','Náhodná vzorka',1,'none',[{type:'draw',amount:2}],'Dva červené dátové uzly vystupujú z rozptýleného bodového grafu'),
  card('chrono-prepocet','chronos','Súčet hodnôt',2,'boss',[{type:'damage',bonus:7}],'Žiariaci červený znak sigma zlučuje prúdy čísel do jedného zásahu'),
  card('aegis-validacia','aegis','Validácia dát',1,'ally',[{type:'shield',amount:8}],'Ochranná kupola nad validovaným dátovým blokom'),
  card('aegis-duplicity','aegis','Kontrola duplicít',1,'boss',[{type:'damage',bonus:2}],'Modrá čepeľ rozbíja dvojitý dátový klon'),
  card('aegis-zaloha','aegis','Záložná kópia',2,'team',[{type:'shieldAll',amount:5}],'Tri dátové kryštály v ochrannom poli'),
  card('ember-odchylka','ember','Kritická odchýlka',1,'boss',[{type:'damage',bonus:2}],'Explodujúci odľahlý bod grafu'),
  card('ember-pretazenie','ember','Preťaženie výpočtu',2,'boss',[{type:'damage',bonus:6},{type:'burn',amount:2}],'Prehriaty oranžový procesor s plameňmi'),
  card('ember-formula','ember','Chybná formula',1,'boss',[{type:'weaken',amount:3}],'Prasknutý vzorec viažuci bossa'),
  card('elixir-obnova','elixir','Obnova dát',1,'ally',[{type:'heal',amount:7}],'Regenerujúce fragmenty dát'),
  card('elixir-hodnoty','elixir','Doplnenie hodnôt',2,'team',[{type:'healAll',amount:5}],'Zelené svetlo vypĺňa prázdne bunky'),
  card('elixir-korekcia','elixir','Korekcia výstupu',1,'ally',[{type:'damage',bonus:2},{type:'shield',amount:3}],'Zelený lúč opravuje poškodený výstup'),
  card('chrono-uzavierka','chronos','Maticový súčin',3,'boss',[{type:'damage',bonus:14}],'Dve priestorové červené matice čísel sa prepoja do geometrickej vlny',false),
  card('aegis-sklad','aegis','Ochrana dátového skladu',1,'none',[{type:'redirect'},{type:'shieldSelf',amount:5}],'Modrý trezor s dátovými blokmi a ochrannými ramenami',false),
  card('ember-makro','ember','Zlyhanie makra',2,'boss',[{type:'damage',bonus:0},{type:'burnOverTime',amount:4,turns:2}],'Reťaz horiacich makier a rozpadajúcich sa inštrukcií',false),
  card('elixir-autoobnova','elixir','Automatická obnova',2,'ally',[{type:'heal',amount:4},{type:'regen',amount:4,turns:2}],'Zelená automatická opravná slučka s obnovovanými dátami',false)
]);

// Chronos's original internal IDs intentionally remain stable, including in
// existing saves and replay records. Public names and art concepts are mathematical.

// Initial numeric values and intent rotation will be calibrated after progression.
export const BOSSES = deepFreeze([
  {
    id:'excel-hydra',name:'Excel Hydra',level:1,maxHp:80,initialShield:0,
    intents:[
      {id:'hydra-bite',name:'Chyba vzorca',kind:'single',amount:13},
      {id:'hydra-breath',name:'Trojitý výdych',kind:'all',amount:8},
      {id:'hydra-shield',name:'Kruhový odkaz',kind:'fortify',amount:11}
    ]
  },
  {
    id:'deadline-keeper',name:'Deadline Keeper',level:2,maxHp:112,initialShield:0,
    intents:[
      {id:'keeper-pressure',name:'Tlak termínu',kind:'single',amount:15},
      {id:'keeper-deadline',name:'Posledná uzávierka',kind:'all',amount:9},
      {id:'keeper-overtime',name:'Nadčas',kind:'single',amount:13}
    ],
    pressurePerTurn:1, phaseThreshold:0.5, phaseBonus:4
  }
]);

export const HERO_BY_ID = deepFreeze(Object.fromEntries(HEROES.map(h=>[h.id,h])));
export const CARD_BY_ID = deepFreeze(Object.fromEntries(CARDS.map(c=>[c.id,c])));
export const BOSS_BY_ID = deepFreeze(Object.fromEntries(BOSSES.map(b=>[b.id,b])));
export function starterCards(heroId) { return CARDS.filter(c=>c.heroId===heroId && c.starter); }

export function unlockableCards(heroId) { return CARDS.filter(c=>c.heroId===heroId && !c.starter); }
export function initialRanks() { return Object.fromEntries(CARDS.filter(c=>c.starter).map(c=>[c.id,1])); }

// Rank II is deliberately bounded. Durations, redirect and energy costs do
// not change; every numerical effect has an explicit per-type increment.
const rankBoost=deepFreeze({
  damage:2, shield:2, shieldSelf:2, shieldAll:1, heal:2, healAll:1,
  draw:1, burn:1, burnOverTime:1, weaken:1, regen:1, redirect:0
});
export function rankedEffects(cardId,rank=1) {
  if(typeof cardId!=='string' || !Object.hasOwn(CARD_BY_ID,cardId)) throw new TypeError('INVALID_CARD');
  if(rank!==1&&rank!==2) throw new RangeError('INVALID_RANK');
  return CARD_BY_ID[cardId].effects.map(effect=>{
    const boosted={...effect};
    if(rank===2){
      const amount=rankBoost[effect.type];
      if(effect.type==='damage') boosted.bonus+=amount;
      else if(Object.hasOwn(effect,'amount')) boosted.amount+=amount;
    }
    return boosted;
  });
}
export function validRanks(ranks) {
  if(!ranks||typeof ranks!=='object'||Array.isArray(ranks)) return false;
  return Object.entries(ranks).every(([id,rank])=>Object.hasOwn(CARD_BY_ID,id)&&(rank===1||rank===2)) &&
    CARDS.filter(c=>c.starter).every(c=>Object.hasOwn(ranks,c.id));
}
