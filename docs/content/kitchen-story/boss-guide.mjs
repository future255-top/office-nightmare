import {order} from './campaign.mjs'

// Story comes only from the completed exit. Mechanics require their own public event.
const pages = [
['Tri hlavy kontrolujú jeden hárok.','scope','Avízo odlišuje zásah jednej postavy od hodnotenia celej skupiny.','Hárok prestal chrliť chyby.','Hydra si ten istý výsledok potvrdila trikrát. Opravil ho až človek.'],
['Na stole už čaká podpísaný termín.','overtime','Pri bežnom Nadčase môže minutie energie rozšíriť zásah na tím. Pri obmene rozhoduje aktuálne avízo.','Ručička sa prestala ponáhľať.','Zadanie prišlo až po termíne. Niekto aj tak zapísal omeškanie.'],
['Schránka hlási plnú kapacitu.','duplicates','Duplicitné správy vstupujú do vyhodnotenia Odpovedať všetkým. Počet skontroluj po odhodení.','Front správ sa vyprázdnil.','Každá ďalšia pripomienka k zahlteniu zabrala v schránke miesto.'],
['Kolosa obklopujú dátové kryštály.','crystal','Kryštál je samostatný cieľ. Zásah kryštálu a strata zdravia Kolosa majú oddelené záznamy.','Graf sa konečne prestal prekresľovať.','Na skle vidno poškodenú kanceláriu aj tam, kde bol graf zelený.'],
['Podlaha sa delí podľa príkazov.','join','Pri spojení sleduj obe mená. Účinok sa môže prejaviť aj na druhom členovi väzby.','Príkaz uvoľnil priechod.','Aj presne vykonaný príkaz môže vynechať človeka, s ktorým zadanie nerátalo.'],
['Zo šanónov sa dvíhajú staré dávky.','records','Obnovený záznam sa znovu počíta. Pri súčte platí stav po obnove.','Posledná dávka dobehla.','Chybná verzia sa vracala zakaždým, keď ju niekto vyhlásil za overenú.'],
['Zápisnica leží na stole ešte pred poradou.','consent','Tichý súhlas sleduje poradie. Dve rovnaké ruky preto môžu viesť k rozdielnemu výsledku.','V zápisnici zostalo voľné miesto na námietku.','Hlasovať sa začalo až po zapísaní súhlasu.'],
['Pred dverami stojí kontrola prístupu.','protocol','Ohlásený protokol určuje, na čo strážca reaguje. Samotný zásah má vlastný výsledok.','Kontrola sa skončila.','Na protokole je skorší dátum než na pravidle, ktoré sme vraj porušili.'],
['Na každom spise je miesto na pečiatku.','finding','Kontrola si pamätá posledné dve schopnosti aj cez hranicu ťahu. Opakovanie môže zdražieť.','Spis sa otvoril na poslednej strane.','Dva výpisy uvádzajú pri tom istom ukazovateli rôzne výsledky.'],
['Na tabuli svieti pracovný cieľ.','quota','Zverejnený cieľ platí počas dvojice ťahov. Pri jeho splnení získava protivník štít.','Tabuľa už neprepisuje výsledok.','Z výpočtu vypadli práve ľudia, ktorí cieľ nesplnili.'],
['Medzi policami visia zapečatené spisy.','seal','Celá pečať na konci ťahu dá Archivárovi štít na ďalší ťah. Tieto štíty sa nesčítajú.','Vitrína je otvorená.','Dva originály majú rovnaký čas vzniku. Jeden sleduje každý náš pohyb.'],
['Na druhej strane stola niekto opakuje naše gestá.','copy','Pri analýze rozlišuj predlohu a skutočne vykonanú kópiu. Prerušený cyklus kópiu nevytvorí.','Odraz sa prestal hýbať.','Zostal jediný pôvodný záznam. Čítať ho smel len Architekt.'],
['Pred terminálom treba preukázať oprávnenie.','lock','Pri zablokovaní sa zmení dostupnosť karty. Uložené kľúče zostávajú v evidencii.','Prístup je obnovený.','Chybu mohol hlásiť len človek, ktorý žiadnu nepripúšťal.'],
['Dve zápisnice opisujú ten istý okamih.','mirror','Odraz je samostatná úloha. Údaje v skutočnej ruke a ciele avíza ostávajú spoľahlivé.','Obe zápisnice sa prestali meniť.','Dôkaz sa dá spochybniť aj bez toho, aby sa na ňom zmenilo jediné číslo.'],
['V projekcii sú tri mená.','prediction','Predpoveď opisuje očakávanie Architekta. Porovnaj ju s tým, čo tím naozaj vykonal.','Posledný protokol bol zastavený.','V celom systéme chýbalo jediné políčko. To, do ktorého mal autor zapísať vlastnú chybu.']
]
const phaseNotes={
 keeper:['Po zmene fázy skontroluj novú silu avíza.'],
 corporate:['Do rozhodovania vstúpili dvere.','Podpora prichádza spoza bojiska. Trojica zostáva na mieste.']
}
const amounts={lost:'Strata HP po obrane',blocked:'Pohltené obranou',shield:'Pridaný štít',healed:'Obnovené HP',removed:'Odobraté karty',extraCost:'Príplatok za schopnosť'}
const outcomes={
 lost:'Totoľko zdravia cieľ skutočne stratil po započítaní ochrany.',
 blocked:'Táto časť úderu skončila v štíte. Do straty zdravia ju už nepridávaj.',
 shield:'Ochrana sa zvýšila. Zdravie cieľa sa tým nedoplnilo.',
 healed:'Do zdravia sa vrátila uvedená časť. Pri ďalšom útoku počítaj s novým stavom.',
 removed:'O tieto karty sa zmenšila ruka pri vyhodnotení útoku.',
 extraCost:'O túto hodnotu sa zvýšila cena oproti pôvodnej požiadavke.'
}
function report({name,effects}){
 if(typeof name!=='string'||!name.trim()||!Array.isArray(effects)||!effects.length)throw Error('attack')
 return {name,results:effects.map(({target,type,value})=>{
  if(!Object.hasOwn(amounts,type)||!Number.isSafeInteger(value)||value<0||typeof target!=='string'||!target.trim())throw Error('effect')
  return {target,label:amounts[type],value,explanation:outcomes[type]}
 })}
}
// Fold only committed events of a single run, in order, never forecasts.
export function bossBook(events){
 const book=new Map()
 for(const e of events){
  if(e.source!=='commit')continue
  const b=order.find(x=>x.id===e.boss&&x.stage===e.stage)
  if(!b)throw Error('boss')
  const [first,kind,mechanic,win,story]=pages[b.stage-1]
  if(e.type==='met'&&!book.has(b.id))book.set(b.id,{id:b.id,name:b.name,first,phases:[1],notes:[],attacks:[]})
  const page=book.get(b.id)
  if(!page)throw Error('unseen')
  if(e.type==='phase'){
   if(!Number.isInteger(e.phase)||e.phase<2||e.phase>(b.stage===1?1:b.stage===15?3:2)||!page.phases.includes(e.phase-1))throw Error('phase')
   if(!page.phases.includes(e.phase)){
    page.phases.push(e.phase)
    page.notes.push(phaseNotes[b.id]?.[e.phase-2]??'Zmena fázy je potvrdená. Nové účinky pribudnú po vyhodnotení útoku.')
   }
  }else if(e.type==='attack'||e.type==='mechanic'){
   if(!page.phases.includes(e.phase))throw Error('hidden phase')
   if(e.type==='mechanic'){
    if(e.kind!==kind)throw Error('mechanic')
    page.mechanic=mechanic
   }else{
    const hit=report(e)
    page.attacks=page.attacks.filter(a=>a.name!==hit.name||a.phase!==e.phase)
    page.attacks.push({...hit,phase:e.phase})
   }
  }else if(e.type==='won')page.win=win
  else if(e.type==='exit'&&page.win)page.story=story
  else if(e.type!=='met')throw Error('order')
 }
 return [...book.values()]
}
