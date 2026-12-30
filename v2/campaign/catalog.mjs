import {heroes,byKey,cards} from '../live/combat.mjs'
import {offerGuide} from '../live/guide.mjs'
cards()
export const rescuable=['Elixir','Oracle','Hex','Aurora','Volt','Nexus','Nox']
export const order=['Chronos','Aegis','Ember',...rescuable]
const job=['Obrana','Čas a energia','Oheň a odraz','Liečenie a štíty']
const targets={boss:'Boss',team:'Celý tím',ally:'Spojenec',none:'Tím'}
const details=(key,tier)=>offerGuide({selected:key},false,tier)?.lines.join(' ')
// Each reserve row describes the planned deck. Once a fighter enters combat,
// the real combat/guide entry takes precedence over this design everywhere.
const reserve={
 Oracle:['Predvídanie','#d5a5ff','Predtucha','Keď doberieš prvú kartu navyše v ťahu, Oracle získa štít 2.','Druhá budúcnosť','Dobereš dve karty. Prvá z nich stojí v tomto ťahu o 1 menej.',[
 ['Veštba',1,'Tím','Pozri si vrchné # karty. Jednu si vezmi, zvyšné vráť v pôvodnom poradí.',2,3],
 ['Zlé znamenie',1,'Boss','Zaútoč za #. Ak si už v tomto ťahu doberal, pridaj 3.',4,6],
 ['Súhvezdie',2,'Celý tím','Každý získa štít #. Dober kartu.',4,5],
 ['Dve cesty',1,'Tím','Vráť jednu kartu z ruky naspodok balíka a dober #.',2,3]]],
 Hex:['Kliatby','#ff9ed6','Drobné písmo','Prvá kliatba v každom ťahu spôsobí aj 1 bod poškodenia cez štít.','Zakázaná kapitola','Zaútoč za 10. Ak má boss kliatbu, zopakuj posledný útok za polovicu jeho sily.',[
 ['Zápis do knihy',1,'Boss','Zaútoč za # a uvaľ na bossa kliatbu do konca ďalšieho ťahu.',4,6],
 ['Pečať',1,'Boss','Zníž silu najbližšieho útoku bossa o #.',3,4],
 ['Putá',2,'Boss','Útok za #. Ak má boss kliatbu, ignoruje jeho štít.',10,13],
 ['Dodatok',1,'Boss','Predĺž kliatbu o ťah. Ak je boss prekliaty, zasiahni ho za #.',5,7]]],
 Aurora:['Svetlo a obnova','#ffdf81','Prvé svetlo','Na začiatku každého tretieho ťahu obnoví 2 HP najviac zranenému spojencovi.','Polárna žiara','Tím si doplní 5 HP a začne ďalší ťah s jednou energiou navyše.',[
 ['Slnečný kotúč',1,'Spojenec','Obnov # HP. Pri plnom zdraví namiesto toho pridaj rovnaký štít.',5,7],
 ['Úsvit',1,'Boss','Zaútoč za #. Pri prvej karte v ťahu pridaj 2.',5,7],
 ['Svetelné krídla',2,'Celý tím','Pridaj každému štít # a doplň 2 HP.',4,5],
 ['Nový deň',2,'Celý tím','Obnov # HP každému, kto má menej než polovicu zdravia.',6,8]]],
 Volt:['Reťazové útoky','#ffe468','Iskrenie','Druhá karta Volt v tom istom ťahu pridá zásah za 3.','Búrkový front','Tri zásahy za 6. Ak prvý rozbije štít, posledný spôsobí dvojnásobnú škodu.',[
 ['Výboj',1,'Boss','Priamy zásah za #.',7,9],
 ['Reťazový blesk',2,'Boss','Tri po sebe idúce zásahy, každý za #.',4,5],
 ['Hromozvod',1,'Spojenec','Pridaj štít #. Ak vydrží celý útok, vráť 3 poškodenia.',6,8],
 ['Kondenzátor',1,'Boss','Útok za #. Ak bola predošlá karta od Volt, vráť 1 energiu.',4,6]]],
 Nexus:['Prepojenie tímu','#65f3ef','Väzba','Keď Nexus prvýkrát v ťahu ochráni spojenca štítom, získa aj sama štít 2.','Spoločná sieť','Každý získa štít 6. Najslabšiemu členovi tímu obnoví 6 HP.',[
 ['Spojenie',1,'Spojenec','Pridaj štít # a najviac zranenému obnov 2 HP.',6,8],
 ['Sieť',2,'Celý tím','Každému pridaj štít #. Ak nikomu nechýba zdravie, pridaj ďalší bod.',5,6],
 ['Pulz',1,'Boss','Útok za # plus 1 za každého spojenca so štítom.',5,7],
 ['Dvojitý uzol',2,'Spojenec','Obnov # HP cieľu aj najviac zranenému ďalšiemu spojencovi.',6,8]]],
 Nox:['Údery z tieňa','#c49aff','Bez stopy','Prvý zásah Nox do nechráneného bossa v každom ťahu spôsobí 2 body navyše.','Zatmenie','Útok za 15 cez štít. Ak má boss menej než polovicu zdravia, pridaj ďalších 5.',[
 ['Obsidián',1,'Boss','Zasiahni za # cez štít.',5,7],
 ['Dve dýky',2,'Boss','Dva útoky za #. Druhý zasiahne cez štít.',6,8],
 ['Úkryt',1,'Spojenec','Pridaj štít #. Ak je hrdina jediným cieľom bossa, pridaj ďalšie 3.',5,7],
 ['Zhasnutie',1,'Boss','Zaútoč za #. So zvyškom energie 0 sa sila zdvojnásobí.',5,6]]]
}
export function info(name){
 const i=heroes.findIndex(a=>a.name===name)
 if(i>=0){
  const h=heroes[i]
  return {...h,action:true,job:job[i],trigger:h.trigger.join(' '),effect:h.effect.join(' '),
   deck:[...byKey.values()].filter(c=>c.heroId===name.toLowerCase()).sort((a,b)=>a.tile-b.tile).map(c=>({
    ...c,hero:name,color:h.color,who:c.key==='t'?'Spojenec aj tím':c.key==='A'?'Aegis':c.key==='r'?'Energia tímu':targets[c.target],
    desc:details(c.key,1),improved:details(c.key,2),art:'deck',row:i>>1,col:([1,0,2,3][i]%2)*4+c.tile
   }))}
 }
 const [role,color,passive,trigger,title,effect,list]=reserve[name]
 return {name,color,job:role,passive,trigger,title,effect,action:false,deck:list.map(([label,cost,who,how,n,m],j)=>({
   hero:name,name:label,key:name+'-'+j,starter:j<3,cost,who,color,value:n,upgraded:m,face:how.replace('#',n),rankII:how.replace('#',m),
   desc:how.replace('#',n),improved:how.replace('#',m),art:'icons',row:rescuable.indexOf(name)-1,col:j
 }))}
}
export const card=k=>info(heroes.find(h=>h.name.toLowerCase()===byKey.get(k).heroId).name).deck.find(c=>c.key===k)
