// B2.3 · Offline model. Only the tests import v2/campaign/catalog.mjs.
// key identifies a combat card even after a swap. id is independent of the title.
// target is the player's input (goal), which may differ from the affected units.
const freeze=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  Object.values(value).forEach(freeze)
  Object.freeze(value)
 }
 return value
}

// Each proposal is a working III, optionally with a different duration.
const profiles=[
 {heroId:'chronos',live:true,deck:[
  {key:'a',id:'chrono-rez',name:'Absolútna hodnota',kind:'base',
   cost:1,target:'boss',effect:'attack',duration:'instant',
   values:[8,10],describe:n=>`Udrieš za ${n}. Ak minieš poslednú energiu, Chronos pridá ďalší 1 bod.`,
   proposal:[10,'Útok 10. Pri minutí poslednej energie pridaj 4 k útoku.']},
  {key:'r',id:'chrono-posun',name:'Požičaný čas',kind:'base',
   cost:1,target:'team',effect:'loan',duration:'nextTurn',params:{debt:1},
   values:[2,3],describe:(n,p)=>`Zaplatíš 1 energiu a získaš ${n} späť. Ďalší ťah začneš s ${4-p.debt} namiesto 4.`,
   proposal:[3,'Zaplať 1 energiu a získaj 3 späť. Ďalší ťah začni bez dlhu.','instant']},
  {key:'u',id:'chrono-prepocet',name:'Súčet hodnôt',kind:'base',
   cost:2,target:'boss',effect:'detonate',duration:'instant',
   values:[10,12],describe:n=>`Udrieš za ${n} a hneď odpáliš všetky dávky ohňa. Horenie prejde aj cez štít bossa.`,
   proposal:[14,'Útok 14. Odpáľ horenie a obnov 1 energiu.']},
  {key:'B',id:'chrono-uzavierka',name:'Časová ozvena',kind:'additional',
   cost:2,target:'boss',effect:'echo',duration:'instant',params:{echoCap:5},
   values:[8,10],describe:(n,p)=>`Udrieš za ${n}. Pridáš priamy útok predošlej karty v rovnakom ťahu, najviac ${p.echoCap} bodov.`,
   proposal:[10,'Útok 10 a najviac 5 z priameho útoku predošlej karty v tomto ťahu. Pri bonuse 5 obíď 2 body štítu.']}
 ]},
 {heroId:'aegis',live:true,deck:[
  {key:'v',id:'aegis-validacia',name:'Validácia dát',kind:'base',
   cost:1,target:'ally',effect:'shield',duration:'turn',
   values:[8,10],describe:n=>`Vyber jedného hrdinu. Jeho štít pohltí až ${n} bodov poškodenia v tomto ťahu.`,
   proposal:[10,'Štít 10. Do ďalšieho ťahu prenes najviac 3 nevyužité body štítu.','nextTurn']},
  {key:'d',id:'aegis-duplicity',name:'Úder štítom',kind:'base',
   cost:1,target:'boss',effect:'bash',duration:'instant',params:{shieldBonus:3},
   values:[4,6],describe:(n,p)=>`Aegis udrie za ${n}. Ak pri útoku má štít, udrie za ${n+p.shieldBonus}. Štít si pritom ponechá.`,
   proposal:[6,'Útok 6. Ak má Aegis štít, pridaj 3 k útoku a potom jej zosilni štít o 2.']},
  {key:'g',id:'aegis-zaloha',name:'Záložná kópia',kind:'base',
   cost:2,target:'team',effect:'shieldAll',duration:'turn',
   values:[5,6],describe:n=>`Každý živý hrdina získa štít na ${n} bodov proti útoku bossa v tomto ťahu.`,
   proposal:[8,'Každému živému daj štít 8. Každý si prenesie najviac 1 nevyužitý bod do ďalšieho ťahu.','nextTurn']},
  {key:'A',id:'aegis-sklad',name:'Zastupovanie',kind:'additional',
   cost:1,target:'team',effect:'redirect',duration:'turn',
   values:[11,13],describe:n=>`Aegis získa štít ${n} a prevezme útok na jedného hrdinu. Plošný útok ostáva.`,
   proposal:[15,'Aegis získa štít 15 a prevezme útok na jediný cieľ. Pri prvom pohltenom zásahu odrazí 4 body.']}
 ]},
 {heroId:'ember',live:true,deck:[
  {key:'w',id:'ember-formula',name:'Chybná formula',kind:'base',
   cost:1,target:'boss',effect:'weaken',duration:'nextAttack',
   values:[3,4],describe:n=>`Najbližší útok bossa oslabíš o ${n} body. Pri plošnom útoku chrániš celý tím.`,
   proposal:[5,'Útok bossa −5. Pri ohni −1 navyše.']},
  {key:'h',id:'ember-pretazenie',name:'Prehriatie',kind:'base',
   cost:2,target:'boss',effect:'burn',duration:'fire',params:{doses:2},
   values:[4,5],describe:n=>`Pridáš dve dávky ohňa po ${n}. Každý ťah zhorí jedna aj cez štít bossa. Zmestia sa najviac 4.`,
   proposal:[5,'Dve dávky ohňa po 5, spolu najviac 4 dávky. Pri odpálení oboch naraz pridaj raz 2 body poškodenia.']},
  {key:'p',id:'ember-odchylka',name:'Tepelná poistka',kind:'base',
   cost:1,target:'boss',effect:'counter',duration:'turn',params:{perBlock:4},
   values:[3,5],describe:(n,p)=>`Hneď udrieš za ${n}. Za každého, komu štít v tomto ťahu pokryje celý zásah, pridáš ${p.perBlock}. Tri bloky = útok ${n+3*p.perBlock}.`,
   proposal:[5,'Útok 5 a ďalšie 4 za každý úplný blok. Pri troch úplných blokoch pridaj ešte 2.']},
  {key:'C',id:'ember-makro',name:'Krycí oheň',kind:'additional',
   cost:1,target:'ally',effect:'coverFire',duration:'fire',params:{areaShield:4,fireCap:4},
   values:[4,5],describe:(n,p)=>`Pridáš dávku ohňa za ${n}. Ak boss útočí na viacerých, vybraný hrdina získa aj štít ${p.areaShield}.`,
   proposal:[5,'Pridaj dávku ohňa za 5. Vybraný hrdina získa pri plošnom útoku štít 4 a pri útoku na jediný cieľ štít 2.']}
 ]},
 {heroId:'elixir',live:true,deck:[
  {key:'l',id:'elixir-obnova',name:'Prenos zostatku',kind:'base',
   cost:1,target:'ally',effect:'overflow',duration:'instant',
   values:[7,9],describe:n=>`Hrdinovi doplníš až ${n} HP. Čo sa do zdravia nezmestí, pridáš k jeho štítu.`,
   proposal:[9,'Obnov 9 HP, prebytok premeň na štít a odstráň jeden negatívny efekt.']},
  {key:'t',id:'elixir-hodnoty',name:'Delená dávka',kind:'base',
   cost:2,target:'ally',effect:'splitHeal',duration:'instant',params:{targetBonus:3},
   values:[2,3],describe:(n,p)=>`Všetkým živým doplníš až ${n} HP. Vybranému hrdinovi pridáš ešte ${p.targetBonus} HP, spolu až ${n+p.targetBonus}.`,
   proposal:[3,'Každému živému obnov 3 HP, vybranému o 3 viac. Pri prebytku získa daný hrdina štít 1.']},
  {key:'x',id:'elixir-korekcia',name:'Dvojité sérum',kind:'base',
   cost:2,target:'boss',effect:'serum',duration:'instant',params:{heal:2,burnBonus:10},
   values:[6,8],describe:(n,p)=>`Udrieš za ${n} a najslabší zranený získa ${p.heal} HP. Ak boss horí, udrieš za ${n+p.burnBonus} bez liečenia. Horenie ostane.`,
   proposal:[8,'Útok 8, pri horení 18. Oheň ostáva. V oboch prípadoch obnov 2 HP zranenému s najmenej HP.']},
  {key:'E',id:'elixir-autoobnova',name:'Automatická obnova',kind:'additional',
   cost:1,target:'ally',effect:'regen',duration:'nextTurn',
   values:[4,5],describe:n=>`Hrdinovi doplníš až ${n} HP hneď. Ak prežije, na začiatku ďalšieho ťahu získa opäť až ${n} HP.`,
   proposal:[6,'Obnov hrdinovi 6 HP. Ak prežije, na začiatku ďalšieho ťahu mu obnov ďalších 6 HP.']}
 ]},
 {heroId:'oracle',live:false,deck:[
  {key:'Oracle-0',id:'oracle-vestba',name:'Veštba',kind:'base',
   cost:1,target:'none',effect:'scry',duration:'instant',
   values:[2,3],describe:n=>`Pozri si vrchné ${n} karty. Jednu si vezmi, zvyšné vráť v pôvodnom poradí.`,
   proposal:[4,'Pozri si vrchné 4 karty, jednu si vezmi a pri vracaní zvyšných môžeš dve vymeniť medzi sebou.']},
  {key:'Oracle-1',id:'oracle-zle-znamenie',name:'Zlé znamenie',kind:'base',
   cost:1,target:'boss',effect:'attack',duration:'instant',
   values:[4,6],describe:n=>`Zaútoč za ${n}. Ak si už v tomto ťahu doberal, pridaj 3.`,
   proposal:[8,'Útok 8. Po dobere +4 a avízo bossa −1.']},
  {key:'Oracle-2',id:'oracle-suhvezdie',name:'Súhvezdie',kind:'base',
   cost:2,target:'team',effect:'shieldAll',duration:'turn',
   values:[4,5],describe:n=>`Každý získa štít ${n}. Dober kartu.`,
   proposal:[7,'Každému daj štít 7 a dober kartu. Dobratá karta stojí v tomto ťahu o 1 menej.']},
  {key:'Oracle-3',id:'oracle-dve-cesty',name:'Dve cesty',kind:'additional',
   cost:1,target:'none',effect:'redraw',duration:'instant',
   values:[2,3],describe:n=>`Vráť jednu kartu z ruky naspodok balíka a dober ${n}.`,
   proposal:[4,'Vráť kartu a dober 4. Jednu ponechaj navrchu.']}
 ]},
 {heroId:'hex',live:false,deck:[
  {key:'Hex-0',id:'hex-zapis-do-knihy',name:'Zápis do knihy',kind:'base',
   cost:1,target:'boss',effect:'curse',duration:'throughNextTurn',params:{turns:2},
   values:[4,6],describe:n=>`Zaútoč za ${n} a uvaľ na bossa kliatbu do konca ďalšieho ťahu.`,
   proposal:[8,'Útok 8 a kliatba. Prvá kliatba obíde 2 štítu.']},
  {key:'Hex-1',id:'hex-pecat',name:'Pečať',kind:'base',
   cost:1,target:'boss',effect:'weaken',duration:'nextAttack',
   values:[3,4],describe:n=>`Zníž silu najbližšieho útoku bossa o ${n}.`,
   proposal:[6,'Najbližší útok bossa −6. Pri kliatbe aj −1 ďalší.']},
  {key:'Hex-2',id:'hex-puta',name:'Putá',kind:'base',
   cost:2,target:'boss',effect:'conditionalPierce',duration:'instant',
   values:[10,13],describe:n=>`Útok za ${n}. Ak má boss kliatbu, ignoruje jeho štít.`,
   proposal:[15,'Útok 15. Ak má boss kliatbu, obíď jeho štít a predĺž kliatbu o jeden ťah.','extendTurn']},
  {key:'Hex-3',id:'hex-dodatok',name:'Dodatok',kind:'additional',
   cost:1,target:'boss',effect:'curse',duration:'extendTurn',
   values:[5,7],describe:n=>`Predĺž kliatbu o ťah. Ak je boss prekliaty, zasiahni ho za ${n}.`,
   proposal:[9,'Ak má boss kliatbu, predĺž ju o jeden ťah, zasiahni ho za 9 a obnov 1 energiu.']}
 ]},
 {heroId:'aurora',live:false,deck:[
  {key:'Aurora-0',id:'aurora-slnecny-kotuc',name:'Slnečný kotúč',kind:'base',
   cost:1,target:'ally',effect:'heal',duration:'instant',
   values:[5,7],describe:n=>`Obnov ${n} HP. Pri plnom zdraví namiesto toho pridaj rovnaký štít.`,
   proposal:[9,'Obnov 9 HP. Pri plnom zdraví štít 9 a odstráň 1 oheň.']},
  {key:'Aurora-1',id:'aurora-usvit',name:'Úsvit',kind:'base',
   cost:1,target:'boss',effect:'attack',duration:'instant',params:{firstBonus:2},
   values:[5,7],describe:(n,p)=>`Zaútoč za ${n}. Pri prvej karte v ťahu pridaj ${p.firstBonus}.`,
   proposal:[9,'Útok 9. Pri prvej karte +3 a svetlo.']},
  {key:'Aurora-2',id:'aurora-svetelne-kridla',name:'Svetelné krídla',kind:'base',
   cost:2,target:'team',effect:'shieldAll',duration:'turn',params:{heal:2},
   values:[4,5],describe:(n,p)=>`Pridaj každému štít ${n} a doplň ${p.heal} HP.`,
   proposal:[7,'Štít 7 pre tím a obnova 3.']},
  {key:'Aurora-3',id:'aurora-novy-den',name:'Nový deň',kind:'additional',
   cost:2,target:'team',effect:'healAll',duration:'instant',
   values:[6,8],describe:n=>`Obnov ${n} HP každému, kto má menej než polovicu zdravia.`,
   proposal:[10,'Obnov 10 HP tímu pod polovicou. Prebytok štít 2.']}
 ]},
 {heroId:'volt',live:false,deck:[
  {key:'Volt-0',id:'volt-vyboj',name:'Výboj',kind:'base',
   cost:1,target:'boss',effect:'attack',duration:'instant',
   values:[7,9],describe:n=>`Priamy zásah za ${n}.`,
   proposal:[11,'Priamy zásah 11. Pri predchádzajúcom štíte +2.']},
  {key:'Volt-1',id:'volt-retazovy-blesk',name:'Reťazový blesk',kind:'base',
   cost:2,target:'boss',effect:'chain',duration:'instant',params:{hits:3},
   values:[4,5],describe:n=>`Tri po sebe idúce zásahy, každý za ${n}.`,
   proposal:[6,'Tri zásahy po 6. Posledný prerazí 2 štítu.']},
  {key:'Volt-2',id:'volt-hromozvod',name:'Hromozvod',kind:'base',
   cost:1,target:'ally',effect:'shield',duration:'turn',params:{counter:3},
   values:[6,8],describe:(n,p)=>`Pridaj štít ${n}. Ak vydrží celý útok, vráť ${p.counter} poškodenia.`,
   proposal:[10,'Pridaj štít 10. Ak pokryje celý zásah, odraz 4 body poškodenia.']},
  {key:'Volt-3',id:'volt-kondenzator',name:'Kondenzátor',kind:'additional',
   cost:1,target:'boss',effect:'attack',duration:'instant',
   values:[4,6],describe:n=>`Útok za ${n}. Ak bola predošlá karta od Volt, vráť 1 energiu.`,
   proposal:[8,'Útok 8. Ak predošlú kartu zahrala Volt, vráť 2 energie.']}
 ]},
 {heroId:'nexus',live:false,deck:[
  {key:'Nexus-0',id:'nexus-spojenie',name:'Spojenie',kind:'base',
   cost:1,target:'ally',effect:'shieldHeal',duration:'turn',params:{heal:2},
   values:[6,8],describe:(n,p)=>`Pridaj štít ${n} a najviac zranenému obnov ${p.heal} HP.`,
   proposal:[10,'Štít 10 a najzranenejšiemu +3 HP.']},
  {key:'Nexus-1',id:'nexus-siet',name:'Sieť',kind:'base',
   cost:2,target:'team',effect:'shieldAll',duration:'turn',params:{fullBonus:1},
   values:[5,6],describe:n=>`Každému pridaj štít ${n}. Ak nikomu nechýba zdravie, pridaj ďalší bod.`,
   proposal:[8,'Štít 8 pre tím. Pri plnom zdraví +2.']},
  {key:'Nexus-2',id:'nexus-pulz',name:'Pulz',kind:'base',
   cost:1,target:'boss',effect:'attack',duration:'instant',params:{perAlly:1},
   values:[5,7],describe:(n,p)=>`Útok za ${n} plus ${p.perAlly} za každého spojenca so štítom.`,
   proposal:[9,'Útok 9 +2 za spojenca so štítom.']},
  {key:'Nexus-3',id:'nexus-dvojity-uzol',name:'Dvojitý uzol',kind:'additional',
   cost:2,target:'ally',effect:'heal',duration:'instant',
   values:[6,8],describe:n=>`Obnov ${n} HP cieľu aj najviac zranenému ďalšiemu spojencovi.`,
   proposal:[10,'Obnov 10 HP cieľu a najviac zranenému z ostatných spojencov. Obaja získajú štít 2.']}
 ]},
 {heroId:'nox',live:false,deck:[
  {key:'Nox-0',id:'nox-obsidian',name:'Obsidián',kind:'base',
   cost:1,target:'boss',effect:'pierce',duration:'instant',
   values:[5,7],describe:n=>`Zasiahni za ${n} cez štít.`,
   proposal:[9,'Zásah 9 cez štít. Prvý zásah +2.']},
  {key:'Nox-1',id:'nox-dve-dyky',name:'Dve dýky',kind:'base',
   cost:2,target:'boss',effect:'double',duration:'instant',
   values:[6,8],describe:n=>`Dva útoky za ${n}. Druhý zasiahne cez štít.`,
   proposal:[10,'Dva útoky po 10. Druhý cez štít a +1 energia.']},
  {key:'Nox-2',id:'nox-ukryt',name:'Úkryt',kind:'base',
   cost:1,target:'ally',effect:'shield',duration:'turn',params:{singleBonus:3},
   values:[5,7],describe:(n,p)=>`Pridaj štít ${n}. Ak je hrdina jediným cieľom bossa, pridaj ďalšie ${p.singleBonus}.`,
   proposal:[9,'Štít 9. Ak je cieľ jediný, ďalšie 4.']},
  {key:'Nox-3',id:'nox-zhasnutie',name:'Zhasnutie',kind:'additional',
   cost:1,target:'boss',effect:'attack',duration:'instant',
   values:[5,6],describe:n=>`Zaútoč za ${n}. So zvyškom energie 0 sa sila zdvojnásobí.`,
   proposal:[8,'Útok 8. S nulou energie dvojnásobok a ignoruj 2 štítu.']}
 ]}
]

function buildCard({heroId,live},row){
 const {key,id,name,kind,cost,target,effect,duration,values,describe,params={},proposal}=row
 const status=live?'live-baseline':'provisional'
 const source='v2/campaign/catalog.mjs'
 const level=value=>({value,text:describe(value,params),duration,params,source,status})
 const additional=kind==='additional'
 return {
  key,id,heroId,name,kind,cost,target,effect,duration,source,status,
  tiers:{
   I:level(values[0]),II:level(values[1]),
   III:{value:proposal[0],text:proposal[1],duration:proposal[2]??duration,source:'B2.3 · návrh III',status:'provisional'}
  },
  replacement:{
   allowed:additional,preservesDeckSize:true,
   rule:additional?'Po odmene nahradí jednu vymeniteľnú kartu toho istého hrdinu.':'Základnú kartu možno vylepšiť.'
  }
 }
}

export const cards=freeze(profiles.flatMap(profile=>profile.deck.map(row=>buildCard(profile,row))))
export const byId=new Map(cards.map(c=>[c.id,c]))
export const BASE_CARD_COUNT=30
export const ADDITIONAL_CARD_COUNT=10
export const targets=Object.freeze(['boss','team','ally','none'])

export function cardsForHero(heroId){return cards.filter(c=>c.heroId===heroId)}

export function validate(){
 if(cards.length!==40||byId.size!==40||new Set(cards.map(c=>c.key)).size!==40)throw Error('Katalóg musí mať 40 jedinečných kariet')
 if(cards.filter(c=>c.kind==='base').length!==BASE_CARD_COUNT||cards.filter(c=>c.kind==='additional').length!==ADDITIONAL_CARD_COUNT)throw Error('Nesprávny pomer základných a dodatočných kariet')
 const heroes=[...new Set(cards.map(c=>c.heroId))]
 if(heroes.length!==10||heroes.some(id=>cardsForHero(id).length!==4||cardsForHero(id).filter(c=>c.kind==='base').length!==3))throw Error('Každý hrdina musí mať 3 základné a 1 dodatočnú kartu')
 for(const c of cards){
  if(!c.key||!c.id||!c.name||!Number.isInteger(c.cost)||c.cost<1||c.cost>3||!targets.includes(c.target)||!c.effect||!c.duration||!c.source)throw Error('Neúplná karta '+c.id)
  if(!c.tiers.I||!c.tiers.II||!c.tiers.III||![c.tiers.I,c.tiers.II,c.tiers.III].every(t=>Number.isInteger(t.value)&&t.value>0&&t.text&&t.source&&t.status))throw Error('Karta nemá tri úrovne '+c.id)
  if(c.replacement.preservesDeckSize!==true||c.replacement.allowed!==(c.kind==='additional'))throw Error('Neplatné pravidlo výmeny '+c.id)
 }
 return true
}

validate()
