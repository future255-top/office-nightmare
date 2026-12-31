// B1.1 · spoločný pracovný katalóg hrdinov pre simulátor.
// Tento súbor neimportuje klienta a nemení živý balans v21.0.

const freeze=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  Object.values(value).forEach(freeze)
  Object.freeze(value)
 }
 return value
}

const entry=(id,name,maxHp,role,weakness,rescue,status,early,late,healthSource)=>({
 id,name,maxHp,role,weakness,
 availability:{rescue},
 contribution:{early,late},
 status,healthSource
})

export const heroes=freeze([
 entry('chronos','Chronos',32,'Čas a energia','Slabší tlak po minutí poslednej energie.',0,'live',
  'Plný prínos od prvého súboja cez energiu a presné poradie kariet.',
  'Stabilný plánovač ťahu, ale bez priamej ochrany tímu.','k16-match.mjs'),
 entry('aegis','Aegis',48,'Obrana','Nízky priamy tlak, ak tím nepotrebuje štít.',0,'live',
  'Najsilnejší prínos pri prvom učení štítov a prerušení útoku.',
  'Ochrana zostáva dôležitá, no súperi s prierazom znižujú jej náskok.','k16-match.mjs'),
 entry('ember','Ember',28,'Oheň a odraz','Potrebuje čas na oheň a je zraniteľná bez ochrany.',0,'live',
  'Vysoký tlak proti Hydre, ak hráč pripraví oheň pred správnym útokom.',
  'Dlhší boj zvyšuje hodnotu horenia, ale stratu Ember nemožno ľahko nahradiť.','k16-match.mjs'),
 entry('elixir','Elixir',34,'Liečenie a štíty','Nízky priamy tlak bez zraneného spojenca.',1,'live',
  'Skorá záchrana stabilizuje zranený tím a umožní bezpečnejšie opakovanie.',
  'Neskorá záchrana má menší čas na využitie, no chráni kampaň pred ďalšou stratou HP.','k16-match.mjs'),
 entry('oracle','Oracle',30,'Predvídanie','Bez prípravy má slabší okamžitý účinok.',2,'provisional',
  'Skoré odomknutie odmeňuje plánovanie ruky a znižuje náhodu pri prvom učení.',
  'Neskoro pridáva informáciu, no musí sa vyrovnať s menším počtom zostávajúcich bojov.','B1.1 pracovný návrh'),
 entry('hex','Hex',29,'Kliatby','Potrebuje udržať kliatbu na bossovi, inak stráca časť hodnoty.',3,'provisional',
  'Skorý príchod dáva priestor naučiť sa načasovanie kliatby a prerušenia.',
  'Neskorý príchod je silný proti bossovi s dlhými fázami, slabší v krátkom finále.','B1.1 pracovný návrh'),
 entry('aurora','Aurora',34,'Svetlo a obnova','Nízky tlak, keď tím nepotrebuje liečenie ani štít.',4,'provisional',
  'Skorá záchrana vytvára bezpečný priestor na obnovu po chybnom ťahu.',
  'Neskorá záchrana má hodnotu pri zraneniach, ale menej príležitostí na pasívnu obnovu.','B1.1 pracovný návrh'),
 entry('volt','Volt',30,'Reťazové útoky','Reťaz je drahá a slabne, keď nie je viac vhodných zásahov.',5,'provisional',
  'Skorý príchod odmeňuje učenie poradia viacerých útokov.',
  'Neskorý príchod môže rýchlo uzavrieť boj, no má málo času na vybudovanie súhry.','B1.1 pracovný návrh'),
 entry('nexus','Nexus',32,'Prepojenie tímu','Je závislá od živých spojencov a od správneho rozdelenia štítov.',6,'provisional',
  'Skorá záchrana zvyšuje hodnotu každého ďalšieho člena tímu.',
  'Neskorá záchrana pomáha pri posledných ťažkých súbojoch, ale nemá čas využiť všetky väzby.','B1.1 pracovný návrh'),
 entry('nox','Nox',27,'Údery z tieňa','Nízka tímová ochrana a krátke okno na využitie tieňového bonusu.',7,'provisional',
  'Skorý príchod umožní trénovať zásahy cez štít a načasovanie druhého úderu.',
  'Neskorý príchod prináša okamžitý tlak, ale bez predchádzajúceho učenia je rizikový.','B1.1 pracovný návrh')
])

export const byId=new Map(heroes.map(hero=>[hero.id,hero]))
export const byName=new Map(heroes.map(hero=>[hero.name,hero]))

export function availableAt(rescueCount){
 if(!Number.isInteger(rescueCount)||rescueCount<0||rescueCount>7)throw Error('Neplatný počet záchran')
 return heroes.filter(hero=>hero.availability.rescue<=rescueCount)
}

export function validate(){
 if(heroes.length!==10||byId.size!==10||byName.size!==10)throw Error('Katalóg nemá desať jedinečných hrdinov')
 for(const hero of heroes){
  if(!/^[a-z]+$/.test(hero.id)||!hero.name||!Number.isInteger(hero.maxHp)||hero.maxHp<20)throw Error('Neplatný hrdina '+hero.id)
  if(!hero.role||!hero.weakness||!hero.healthSource)throw Error('Neúplný hrdina '+hero.id)
  if(!Number.isInteger(hero.availability.rescue)||hero.availability.rescue<0||hero.availability.rescue>7)throw Error('Neplatná dostupnosť '+hero.id)
  for(const key of ['early','late'])if(!hero.contribution[key])throw Error('Neúplný prínos '+hero.id)
 }
 return true
}

validate()
