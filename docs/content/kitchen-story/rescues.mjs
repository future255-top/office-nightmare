import {cast} from './room.mjs'
import {cards} from './kitchen.mjs'
import {stories} from './stories.mjs'
import {scene} from './campaign.mjs'

const freed=cast.slice(3)
export function route(first){
  if(!freed.includes(first))throw Error('Unknown rescue')
  return [first,...freed.filter(h=>h!==first)]
}
export function roster(first,wins){
  if(!Number.isInteger(wins)||wins<0||wins>15)throw Error('Invalid win count')
  return cast.slice(0,3).concat(route(first).slice(0,Math.min(wins,7)))
}

const scripts=[
['Z kolien opráši kryštálový prach. Najskôr kontroluje dych ostatných.',
'elixir Ukáž mi ruku.|aegis Elixir, veď sa celá trasieš.|elixir To prejde. Ak sa mi podarí zastaviť krvácanie, zvyškom vás ochránim.|aegis A čo potrebuješ ty?|elixir Horúcu vodu. Mám tu čaj.|aegis Tak ja postavím vodu.'],
['Na manžete má nakreslené dve rozdvojené čiary. Jednu zotrie.',
'oracle Toto je tá chodba, v ktorej si mi podal kabát.|chronos Nemám kabát.|oracle Dobre. Tak ešte stále máme na výber.|chronos Čo nás čaká?|oracle Dokážem nám pridať možnosti. Ktorá bude správna, to ti nepoviem.|chronos Necháme teda políčko prázdne.'],
['Zaklapne knihu. Medzi stranami zostal odtlačok mreže.',
'hex Čítali ste podmienky prepustenia?|ember Existujú nejaké?|hex Už áno. Dopísala som ich.|ember Aj mne takú knihu!|hex Opatrne. Kliatba sa zmestí aj pod čiaru.|ember Tým malým písmom?|hex To budem musieť zväčšiť.'],
['Chvíľu priviera oči. Cez úlomok presvitá svetlo na okraj zoznamu.',
'aurora Vidím ťa. A za tebou ešte niekoho.|aegis To je môj tieň.|aurora Po takom čase v tme by som pozdravila aj ten.|aegis Nechaj si trochu svetla na cestu.|aurora Práve zisťujem, komu z nás by sa zišlo najviac.|aegis Pozri aj na svoje kolená.'],
['Kľakne si pri zásuvke. Iskra preskočí z jedného prsta na druhý.',
'volt Koľko som bola mimo? Kde je rozvádzač? Prečo stojíme?|ember Môžem odpovedať aspoň na jednu?|volt Prepáč. Keď začnem, ďalší výboj príde skoro sám.|ember A keď prestaneš?|volt Na to som zatiaľ nemala čas.|ember Tak teraz. Nádych.'],
['Odlepí od skla papier s menami. Otočí ho a naznačí na ňom spoločný stôl.',
'nexus Chvíľu som počula každého z vás zvlášť.|chronos A my teba vôbec.|nexus Skús sa oprieť o túto stranu. Cítiš, ako štít drží aj na mojej?|chronos Áno. Ako si to urobila?|nexus Ty si podržal jeden koniec.|chronos Tak prečo si sa na ten zoznam nenapísala aj ty?'],
['Z prázdnej cely vyjde najskôr tieň. Nox stojí už pri stene.',
'ember Nox? Kam si zmizla?|nox Vedľa teba.|ember Skoro som ťa trafila.|nox Ja by som počkala na medzeru v obrane.|ember To je dobrý nápad. Zapíšem ho pod tvoje meno.|nox Stačí ten nápad.']
]
export const rescues=freed.map((hero,i)=>({
 ...scene('FREE-'+hero,{event:'rescueConfirmed',hero},...scripts[i]),
 hero,abilityId:hero,cardIds:cards[hero].slice(0,3),follow:stories.find(x=>x.hero===hero).chapters[0].id
}))
export function release(first,confirmed){
  if(!Array.isArray(confirmed)||!confirmed.length||confirmed.length>7||
    !route(first).slice(0,confirmed.length).every((h,i)=>confirmed[i]===h))throw Error('Wrong rescue')
  const n=confirmed.length,r=rescues.find(x=>x.hero===confirmed[n-1])
  const opening=n===1?'Zlatý kľúč od Hydry zapadol.':n===7?'Posledný rytmus sa stíši.':'Ďalší zámok praskne.'
  return {...r,when:{...r.when,stage:n},direction:opening+' '+r.direction}
}
// Read public descriptions at display time, never persist derived values.
export function describeRescue(hero,{byId,abilities,rank}){
  const r=rescues.find(x=>x.hero===hero),a=abilities[hero]
  if(!r||a?.id!==hero||!a.title||!a.passive)throw Error('Missing ability')
  const deck=r.cardIds.map(id=>{
    const c=byId.get(id)
    if(c?.id!==id||c.heroId!==hero||!c.name)throw Error('Missing card')
    const tier=rank(id),data=c.tiers[tier]
    if(!data?.text)throw Error('Missing confirmed rank')
    return {id,name:c.name,cost:c.cost,tier,text:data.text,value:data.value}
  })
  return {hero,deck,passive:a.passive,trigger:a.trigger,ultimate:a.title,effect:a.effect}
}
