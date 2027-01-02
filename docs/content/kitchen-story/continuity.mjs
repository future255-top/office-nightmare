import {cast} from './room.mjs'
import {roster} from './rescues.mjs'
import {scene,required} from './campaign.mjs'

// A private exchange at a safe stop after victory. One voice per stop.
// First rescue, active party, prior reading, confirmed power, collected page, reserve.
const rows=[
'Stále mám v dlani šesť rôznych rytmov.|Nabudúce si pred zatvorením dverí niekoho postavím ku sklu.|Nechal som si minútu. Chcem vedieť, čo ste videli vy.|Hex si všimla dátum. Ja som vtedy sledoval len hodiny.|To písmo v zápisnici poznám aj bez pečiatky.|Rátal som vám čas. Potom som na chvíľu prestal.',
'Keď sme otvorili prvé väzenie, skoro som sa bála pustiť kľúč.|Dnes som sa konečne stihla obzrieť aj za štít.|Vieš čo? Podrž mi druhý koniec.|Aurora odkryla mená. Jedno som našla aj na svojom zozname.|Kľúč od štvorky by som si dala na poriadnu šnúrku.|Kým ste boli dnu, nechala som vám otvorenú cestu.',
'Keď sa ozval prvý hlas, mala som chuť vykričať to na celú chodbu.|Teraz by som celkom rada dostala správu, na ktorú netreba odpovedať.|Napísala som mu svoje. Zatiaľ to mám uložené v konceptoch.|Nox zastavila kópiu. Konečne som sa počula smiať len raz.|Dva rovnaké súčty. A ja som tú druhú stranu skoro zahodila.|Strážila som vypínač. Ešte je celý.',
'V prvej cele bolo najhoršie ticho. Potom som začula tvoj hlas.|Keď sme vyšli, skontrolovala som vám ruky. Teraz si skontrolujem svoje.|Čaj je už studený. Idem si urobiť druhý.|Po tom zásahu Nexus sa mi prestali triasť ruky.|Sedem hodín pri jednom stole. Niekto tam mal priniesť vodu.|Odložila som vám čisté poháre. Aj sebe.',
'Videla som nás pri prvom zámku v inom poradí. Toto je lepšie.|Nevedela som, či prejdeme. Vlastne mi to dnes pomohlo.|Na zajtra si do kalendára nič nedopíšem.|Keď Hex prečiarkla tú položku, pribudlo nám zopár možných rán.|Žiadosť zamietli. Vtedy ešte stačilo, aby si ju niekto prečítal.|Tentoraz som na vás čakala bez hodiniek.',
'V mojich podmienkach prepustenia chýbalo slovo prvá. Doplním ho.|Obvinenie si nechám. Na rub sa mi zmestí odpoveď.|Písala som väčšími písmenami. Už mi nevyšiel priestor na výnimky.|Na ten štít nestačilo drobné písmo. Našťastie tu bola Aurora.|Náhradná kolónka. Ani vo sne by mi nenapadlo, že raz budem proti výnimke.|Kým ste sa vrátili, stihla som nám vybaviť predĺženie prestávky.',
'To prvé svetlo cez prasklinu som si najprv pomýlila s ránom.|Keď odídu poslední, na skle ostanú odtlačky. Toľko nás bolo.|Na spodok výpisu som dopísala vlastnú poznámku. Nech ju vidno.|Nox mi ukázala prázdny okamih medzi dvoma pohybmi. Už ho vidím.|Prvý neúspech má vlastnú správu. Úspechom stačí zelená bodka.|V okne som vám nechala svetlo.',
'Vážne som bola prvá? Chcela som vám zvnútra zazvoniť.|Na chvíľu tam všetko stíchlo. A viete čo? Nebolo to zlé.|Telefón zavibroval. Vydržala som až do konca tvojej vety.|Keď Nexus otvorila prístup, skoro som jej skočila do reči.|Vrátené bez podpisu. Aj anonym sa musí podpísať?|Dala som sa na čakanie. Doteraz môj najdlhší výkon.',
'Na začiatku sme boli štyria. Už vtedy som hľadala väčší stôl.|Cestou sem som sa oprela o vás oboch. Všimli ste si to?|Už mám pozvánku. Každý môže dopísať, koho som vynechala.|Hex našla medzeru medzi odsekmi. Zmestili sme sa tam všetci.|Tento dátum by som si mala dať do kalendára. Ako včerajšok.|Spočítala som stoličky aj ľudí. Konečne to sedí.',
'Prvá vonku. A posledná, čo o tom hovorí.|Počula som vás oboch. Stačilo to.|Ten nákres je môj. Pokojne to povedz ďalej.|Aurora posunula lampu. V tieni boli ďalší.|Výskum bez chýb. Kto tam zostal?|Pozerala som sa z druhej strany skla.'
]
const kinds=['first','party','chapter','power','doc','reserve']
const powers=[9,10,12,13,9,10,12,13,9,10]
export const variants=rows.flatMap((row,i)=>row.split('|').map((text,j)=>{
  const hero=cast[i],kind=kinds[j]
  const earliest=[i===0?1:7,[2,4,3,7,8,9,10,11,13,12][i],7,powers[i],Math.max(i<3?4:7,4+3*Math.floor(i/3)),7][j]
  const value=[i<3?cast[i+3]:hero,hero,'P-'+hero+'-'+[2,4,4,3,3,4,3,4,3,4][i],powers[i],'DOC-'+String(i+1).padStart(2,'0'),hero][j]
  const at=kind==='chapter'?Math.max(earliest,3*Number(value.at(-1))+1):earliest
  return scene('R-'+hero+'-'+kind,{event:'safeStop',kind,at,value,hero},
    'Osobný rozhovor cez úlomok po potvrdení výhry, mimo bojiska.',[{speaker:hero,text}])
}))
export function checkTeam(first,stage,team){
  const before=roster(first,stage-1)
  if(stage>15||!Array.isArray(team)||team.length!==3||new Set(team).size!==3||
    ![...team].every(h=>before.includes(h))||(required[stage]&&!team.includes(required[stage])))throw Error('Unavailable party')
}
export function eligible({first,stage,team,rescued,read=[],powersUsed=[],documents=[],seen=[]}){
  checkTeam(first,stage,team)
  const expected=roster(first,stage).slice(3)
  if(!Array.isArray(rescued)||expected.length!==rescued.length||expected.some((h,i)=>h!==rescued[i]))throw Error('Unconfirmed rescue')
  return variants.filter(({id,when:{at,hero,kind,value}})=>{
    if(stage<at||seen.includes(id)||!(cast.slice(0,3).includes(hero)||rescued.includes(hero)))return false
    switch(kind){
      case 'first':return first===value&&(hero!=='chronos'||stage===1)
      case 'party':return team.includes(value)&&stage===at
      case 'reserve':return !team.includes(value)
      case 'chapter':return read.includes(value)
      case 'power':return powersUsed.includes(value)
      case 'doc':return documents.includes(value)
    }
  })
}
export function reaction(context,requested){
  const pool=eligible(context)
  if(requested!==undefined){
    const pick=pool.find(v=>v.id===requested)
    if(!pick)throw Error('Unavailable reaction')
    return pick
  }
  for(const kind of ['party','power','chapter','doc','first','reserve']){
    const hits=pool.filter(x=>x.when.kind===kind)
    if(hits.length)return hits[context.stage%hits.length]
  }
  return null
}
