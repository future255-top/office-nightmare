// B2.1 · izolovaný katalóg kariet I–III pre simulátor.
// Neimportuje klienta a žiadna hodnota z tohto súboru nemení živý balans.

const freeze=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  Object.values(value).forEach(freeze)
  Object.freeze(value)
 }
 return value
}

const card=(heroId,name,kind,cost,target,effect,duration,tiers,source,status='provisional')=>({
 id:`${heroId}-${name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}`,
 heroId,name,kind,cost,target,effect,duration,
 tiers:{I:{value:tiers[0][0],text:tiers[0][1]},II:{value:tiers[1][0],text:tiers[1][1]},III:{value:tiers[2][0],text:tiers[2][1]}},
 replacement:{allowed:kind==='additional',preservesDeckSize:true,rule:kind==='additional'?'Nahradí jednu kartu toho istého hrdinu po odmene.':'Základná karta sa nemení odmenou.'},
 source,status
})

const draft=[
 // 30 základných kariet: tri na každého hrdinu.
 ['chronos','Chronos',[['Absolútna hodnota','base',1,'boss','attack','instant',[[8,'Útok 8'],[10,'Útok 10'],[12,'Útok 12 a pri poslednej energii +2']]],['Náhodná vzorka','base',1,'none','draw','instant',[[2,'Potiahni 2 karty'],[3,'Potiahni 3 karty'],[4,'Potiahni 4 karty; jednu odlož']]],['Súčet hodnôt','base',2,'boss','detonate','instant',[[10,'Útok 10; odpáľ horenie'],[12,'Útok 12; odpáľ horenie'],[14,'Útok 14; odpáľ horenie a obnov 1 energiu']]],['Maticový súčin','additional',3,'boss','double','instant',[[8,'Dva zásahy za 8'],[9,'Dva zásahy za 9'],[10,'Dva zásahy za 10; druhý ignoruje 2 štítu']]]]],
 ['aegis','Aegis',[['Validácia dát','base',1,'ally','shield','1 turn',[[8,'Štít 8 spojencovi'],[10,'Štít 10 spojencovi'],[12,'Štít 12 spojencovi; pri plnom bloku +1 odraz']]],['Kontrola duplicít','base',1,'boss','attack','instant',[[6,'Útok 6'],[8,'Útok 8'],[10,'Útok 10 a zníž ďalší útok o 1']]],['Záložná kópia','base',2,'team','shieldAll','1 turn',[[5,'Štít 5 pre celý tím'],[6,'Štít 6 pre celý tím'],[8,'Štít 8 pre celý tím; prenes 1 do ďalšieho ťahu']]],['Zastupovanie','additional',1,'none','redirect','1 turn',[[11,'Štít 11 pre seba a prevezmi útok'],[13,'Štít 13 pre seba a prevezmi útok'],[15,'Štít 15; prvý pohltený zásah odrazí 4']]]]],
 ['ember','Ember',[['Chybná formula','base',1,'boss','weaken','1 turn',[[3,'Útok bossa −3'],[4,'Útok bossa −4'],[5,'Útok bossa −5; pri ohni −1 navyše']]],['Prehriatie','base',2,'boss','burn','2 turns',[[4,'Dve dávky horenia po 4'],[5,'Dve dávky horenia po 5'],[6,'Dve dávky horenia po 6; prvá obíde štít']]],['Tepelná poistka','base',1,'boss','counter','until hit',[[3,'Útok 3; +4 za plný blok'],[5,'Útok 5; +4 za plný blok'],[7,'Útok 7; +5 za plný blok a zruš prebytok']]],['Iskra','additional',1,'boss','ignite','2 turns',[[2,'Útok 2 a horenie 4'],[3,'Útok 3 a horenie 4'],[4,'Útok 4 a horenie 5; zapálenie neprekryje štít']]]]],
 ['elixir','Elixir',[['Prenos zostatku','base',1,'ally','overflow','instant',[[7,'Obnov 7 HP; zvyšok na štít'],[9,'Obnov 9 HP; zvyšok na štít'],[11,'Obnov 11 HP; zvyšok na štít a odstráň 1 negatívny efekt']]],['Doplnenie hodnôt','base',2,'team','healAll','instant',[[3,'Obnov 3 HP celému tímu'],[4,'Obnov 4 HP celému tímu'],[5,'Obnov 5 HP; prebytok je štít 1']]],['Katalyzátor','base',2,'boss','catalyst','instant',[[8,'Útok 8; pri horení 16'],[10,'Útok 10; pri horení 18'],[12,'Útok 12; pri horení 20 a odstráň 1 oheň']]],['Automatická obnova','additional',1,'ally','regen','2 turns',[[4,'Obnov 4 HP teraz a o ťah'],[5,'Obnov 5 HP teraz a o ťah'],[6,'Obnov 6 HP teraz a ďalší ťah; bez oživenia']]]]],
 ['oracle','Oracle',[['Veštba','base',2,'none','scry','instant',[[2,'Pozri 2 vrchné karty a jednu vezmi'],[3,'Pozri 3 vrchné karty a jednu vezmi'],[4,'Pozri 4 vrchné karty; dve môžeš zoradiť']]],['Zlé znamenie','base',1,'boss','attack','1 turn',[[4,'Útok 4; po dobere +3'],[6,'Útok 6; po dobere +3'],[8,'Útok 8; po dobere +4 a avízo bossa −1']]],['Súhvezdie','base',2,'team','shieldAll','1 turn',[[4,'Štít 4 pre tím a dober'],[5,'Štít 5 pre tím a dober'],[7,'Štít 7 pre tím a dober; prvá karta stojí −1']]],['Dve cesty','additional',1,'none','redraw','instant',[[2,'Vráť kartu a dober 2'],[3,'Vráť kartu a dober 3'],[4,'Vráť kartu a dober 4; jednu ponechaj navrchu']]]]],
 ['hex','Hex',[['Zápis do knihy','base',1,'boss','curse','2 turns',[[4,'Útok 4 a kliatba'],[6,'Útok 6 a kliatba'],[8,'Útok 8 a kliatba; prvá kliatba obíde 2 štítu']]],['Pečať','base',1,'boss','weaken','1 turn',[[3,'Najbližší útok bossa −3'],[4,'Najbližší útok bossa −4'],[6,'Najbližší útok bossa −6; pri kliatbe aj −1 ďalší']]],['Putá','base',2,'boss','bind','1 turn',[[10,'Útok 10; kliatba zruší štít'],[13,'Útok 13; kliatba zruší štít'],[15,'Útok 15; kliatba zruší štít a predĺži sa']]],['Dodatok','additional',1,'boss','curse','2 turns',[[5,'Predĺž kliatbu a zasiahni 5'],[7,'Predĺž kliatbu a zasiahni 7'],[9,'Predĺž kliatbu a zasiahni 9; obnov 1 energiu']]]]],
 ['aurora','Aurora',[['Slnečný kotúč','base',1,'ally','heal','instant',[[5,'Obnov 5 HP; pri plnom zdraví štít 5'],[7,'Obnov 7 HP; pri plnom zdraví štít 7'],[9,'Obnov 9 HP; pri plnom zdraví štít 9 a odstráň 1 oheň']]],['Úsvit','base',1,'boss','attack','instant',[[5,'Útok 5; pri prvej karte +2'],[7,'Útok 7; pri prvej karte +2'],[9,'Útok 9; pri prvej karte +3 a svetlo']]],['Svetelné krídla','base',2,'team','shieldAll','1 turn',[[4,'Štít 4 pre tím a obnova 2'],[5,'Štít 5 pre tím a obnova 2'],[7,'Štít 7 pre tím a obnova 3']]],['Nový deň','additional',2,'team','healAll','instant',[[6,'Obnov 6 HP tímu pod polovicou'],[8,'Obnov 8 HP tímu pod polovicou'],[10,'Obnov 10 HP tímu pod polovicou; prebytok štít 2']]]]],
 ['volt','Volt',[['Výboj','base',1,'boss','attack','instant',[[7,'Priamy zásah 7'],[9,'Priamy zásah 9'],[11,'Priamy zásah 11; pri predchádzajúcom štíte +2']]],['Reťazový blesk','base',2,'boss','chain','instant',[[4,'Tri zásahy po 4'],[5,'Tri zásahy po 5'],[6,'Tri zásahy po 6; posledný prerazí 2 štítu']]],['Hromozvod','base',1,'ally','shield','1 turn',[[6,'Štít 6; pri prežitom útoku odraz 3'],[8,'Štít 8; pri prežitom útoku odraz 3'],[10,'Štít 10; pri prežitom útoku odraz 4']]],['Kondenzátor','additional',1,'boss','attack','instant',[[4,'Útok 4; po Volte vráť 1 energiu'],[6,'Útok 6; po Volte vráť 1 energiu'],[8,'Útok 8; po Volte vráť 2 energie']]]]],
 ['nexus','Nexus',[['Spojenie','base',1,'ally','shieldHeal','instant',[[6,'Štít 6 a najzranenejšiemu +2 HP'],[8,'Štít 8 a najzranenejšiemu +2 HP'],[10,'Štít 10 a najzranenejšiemu +3 HP']]],['Sieť','base',2,'team','shieldAll','1 turn',[[5,'Štít 5 pre tím; pri plnom zdraví +1'],[6,'Štít 6 pre tím; pri plnom zdraví +1'],[8,'Štít 8 pre tím; pri plnom zdraví +2']]],['Pulz','base',1,'boss','attack','instant',[[5,'Útok 5 +1 za spojenca so štítom'],[7,'Útok 7 +1 za spojenca so štítom'],[9,'Útok 9 +2 za spojenca so štítom']]],['Dvojitý uzol','additional',2,'ally','heal','instant',[[6,'Obnov 6 HP cieľu a ďalšiemu'],[8,'Obnov 8 HP cieľu a ďalšiemu'],[10,'Obnov 10 HP cieľu a ďalšiemu; obaja získajú štít 2']]]]],
 ['nox','Nox',[['Obsidián','base',1,'boss','pierce','instant',[[5,'Zásah 5 cez štít'],[7,'Zásah 7 cez štít'],[9,'Zásah 9 cez štít; prvý zásah +2']]],['Dve dýky','base',2,'boss','double','instant',[[6,'Dva útoky po 6; druhý cez štít'],[8,'Dva útoky po 8; druhý cez štít'],[10,'Dva útoky po 10; druhý cez štít a +1 energia']]],['Úkryt','base',1,'ally','shield','1 turn',[[5,'Štít 5; ak je cieľ jediný, ďalšie 3'],[7,'Štít 7; ak je cieľ jediný, ďalšie 3'],[9,'Štít 9; ak je cieľ jediný, ďalšie 4']]],['Zhasnutie','additional',1,'boss','attack','instant',[[5,'Útok 5; s nulou energie dvojnásobok'],[6,'Útok 6; s nulou energie dvojnásobok'],[8,'Útok 8; s nulou energie dvojnásobok a ignoruj 2 štítu']]]]]
]

const liveSources={chronos:'k21-cards.mjs',aegis:'k22-cards.mjs',ember:'k23-cards.mjs',elixir:'k24-cards.mjs'}
const rows=draft.flatMap(([heroId,,list])=>list.map(([name,kind,cost,target,effect,duration,tiers])=>card(heroId,name,kind,cost,target,effect,duration,tiers,liveSources[heroId]||'B2.1 pracovný návrh',liveSources[heroId]?'live-baseline':'provisional')))
export const cards=freeze(rows)
export const byId=new Map(cards.map(c=>[c.id,c]))
export const BASE_CARD_COUNT=30
export const ADDITIONAL_CARD_COUNT=10
export const targets=Object.freeze(['boss','team','ally','none'])

export function cardsForHero(heroId){return cards.filter(c=>c.heroId===heroId)}

export function validate(){
 if(cards.length!==40||byId.size!==40)throw Error('Katalóg musí mať 40 jedinečných kariet')
 if(cards.filter(c=>c.kind==='base').length!==BASE_CARD_COUNT||cards.filter(c=>c.kind==='additional').length!==ADDITIONAL_CARD_COUNT)throw Error('Nesprávny pomer základných a dodatočných kariet')
 const heroes=[...new Set(cards.map(c=>c.heroId))]
 if(heroes.length!==10||heroes.some(id=>cardsForHero(id).length!==4||cardsForHero(id).filter(c=>c.kind==='base').length!==3))throw Error('Každý hrdina musí mať 3 základné a 1 dodatočnú kartu')
 for(const c of cards){
  if(!c.id||!c.name||!Number.isInteger(c.cost)||c.cost<1||c.cost>3||!targets.includes(c.target)||!c.effect||!c.duration||!c.source)throw Error('Neúplná karta '+c.id)
  if(!c.tiers.I||!c.tiers.II||!c.tiers.III||![c.tiers.I,c.tiers.II,c.tiers.III].every(t=>Number.isInteger(t.value)&&t.value>0&&t.text))throw Error('Karta nemá tri úrovne '+c.id)
  if(c.replacement.preservesDeckSize!==true||c.replacement.allowed!==(c.kind==='additional'))throw Error('Neplatné pravidlo výmeny '+c.id)
 }
 return true
}

validate()
