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

const card = (id, heroId, name, cost, target, effects, artConcept) =>
  ({id, heroId, name, cost, target, effects, artId:'card-'+id, artConcept, starter:true});

export const CARDS = deepFreeze([
  card('chrono-rez','chronos','Časový rez',1,'boss',[{type:'damage',bonus:2}],'Červená trhlina v časovej osi záznamov'),
  card('chrono-posun','chronos','Posun obdobia',1,'none',[{type:'draw',amount:2}],'Kalendár skladajúci sa do časových kruhov'),
  card('chrono-prepocet','chronos','Spätný prepočet',2,'boss',[{type:'damage',bonus:7}],'Hodiny a prepočet oživenej tabuľky'),
  card('aegis-validacia','aegis','Validácia dát',1,'ally',[{type:'shield',amount:8}],'Ochranná kupola nad validovaným dátovým blokom'),
  card('aegis-duplicity','aegis','Kontrola duplicít',1,'boss',[{type:'damage',bonus:2}],'Modrá čepeľ rozbíja dvojitý dátový klon'),
  card('aegis-zaloha','aegis','Záložná kópia',2,'team',[{type:'shieldAll',amount:5}],'Tri dátové kryštály v ochrannom poli'),
  card('ember-odchylka','ember','Kritická odchýlka',1,'boss',[{type:'damage',bonus:2}],'Explodujúci odľahlý bod grafu'),
  card('ember-pretazenie','ember','Preťaženie výpočtu',2,'boss',[{type:'damage',bonus:6},{type:'burn',amount:2}],'Prehriaty oranžový procesor s plameňmi'),
  card('ember-formula','ember','Chybná formula',1,'boss',[{type:'weaken',amount:3}],'Prasknutý vzorec viažuci bossa'),
  card('elixir-obnova','elixir','Obnova dát',1,'ally',[{type:'heal',amount:7}],'Regenerujúce fragmenty dát'),
  card('elixir-hodnoty','elixir','Doplnenie hodnôt',2,'team',[{type:'healAll',amount:5}],'Zelené svetlo vypĺňa prázdne bunky'),
  card('elixir-korekcia','elixir','Korekcia výstupu',1,'ally',[{type:'damage',bonus:2},{type:'shield',amount:3}],'Zelený lúč opravuje poškodený výstup')
]);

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
