import {cast} from './room.mjs'
import {scene} from './campaign.mjs'
import {checkTeam} from './continuity.mjs'

// D5 reference for the host. Only confirmed events advance the story.
export const reference={boss:'corporate',stage:15,hp:240,doors:144,support:96}
const part=(key,direction,script,actors=[])=>scene('ARCH-'+key,{stage:15,event:key},direction,script,actors)
export const testimony=part('desk',
 'V registri je odtlačok predlaktia. Architekt si podvedome potiahne rukáv nad zápästie.',
 'chronos Tento stôl je tu pre koho?|corporate Pre mňa. Kedysi sa naň zmestil výkaz za celú zmenu.|aegis Aj vy ste tu pracovali?|corporate Mal som kartu ako vy. Ráno som ju prikladal dvakrát, prvý raz nikdy nezabrala.|ember A keď ste sa pomýlili?|corporate Poznám tú cestu domov. Každú zastávku si predstavujete, ako im to ráno poviete.|chronos A povedali ste im to?|corporate Zariadil som, aby už nikto nemusel tou cestou ísť.')
const full=part('doors',
 'Samostatná medziscéna. Pri rovnakom paneli ako v zasadačke svieti PRIECHOD VOĽNÝ. Chronos sa pozrie cez sklo. Ember páli spojenie. Nexus, Volt a Elixir pomôžu Aegis. Chronos zatvorí až za Ember.',
 'corporate Uzavri priechod.|corporate Každou ďalšou sekundou ohrozuješ ostatných.|chronos Ember!|ember Ešte chvíľu!|corporate Údaje potvrdzujú, že priechod je prázdny.|chronos Vidím ju.|corporate Mala pokračovať k východu. Jej návrat je porušením predpokladaného postupu.|chronos Rovnako ako minule.|corporate Táto situácia už nastala.|corporate Návrat do nebezpečného priestoru viedol k zraneniu.|corporate Opakovaniu chyby možno zabrániť okamžitým uzatvorením priechodu.|chronos Vtedy sa vrátila, aby zachránila Aegis.|corporate Zaznamenal som to.|chronos A stále si myslíš, že sa nemala vrátiť?|corporate Správny postup sa nezmenil.|chronos Ako dlho to ešte udržíš?|aegis Sama? Možno tri sekundy.|ember Tentoraz si sa pozrel.|corporate Zmenil si svoje rozhodnutie napriek tomu, že vstupné podmienky zostali rovnaké.|chronos Pretože som sa prvýkrát rozhodol zle.|corporate Ľudská chyba.|chronos Áno.|chronos My robíme chyby, ale dokážeme sa z nich poučiť.|chronos Ty nie.', ['nexus','volt','elixir'])
full.lines[17].before='Nexus spojí obvody, Volt ich podrží a Elixir podoprie Aegis. Ember prebehne. Až teraz Chronos zavrie.'
const reduced=part('doors-record',
 'Pri vyradení niektorého účastníka sa na vzdialenom paneli prehrá záznam prvých dverí. Nikto vyradený nehovorí. Živý člen tímu overí prah pohľadom a dá pokyn na uzavretie.',
 'record PRIECHOD VOĽNÝ|corporate Rovnaký výsledok. Uzavri priechod.|record ZÁZNAM DRUHEJ KAMERY. PO POTVRDENÍ SA OSOBA VRÁTILA.|corporate Toto ste videli už vtedy.|record VYŽIADANÉ DRUHÉ OVERENIE.|corporate Prečo čakáte?|record PRAH OVERENÝ POHĽADOM. AŽ TERAZ ZATVORIŤ.|corporate Prvý postup bol predsa správny.')
export function doors(unavailable){
  if(!Array.isArray(unavailable)||![...unavailable].every(h=>cast.includes(h)))throw Error('Missing availability')
  return full.participants.some(h=>unavailable.includes(h))?reduced:full
}
const actions=[
 'Sleduje priechod na druhom konci chodby.','Označí bezpečný priestor za sklom.',
 'Uvoľní zaseknutú kľučku.','Pripraví miesto na oddych pri stene.',
 'Overí, že odraz vedie do skutočnej chodby.','Drží pôvodné znenie príkazu pri čítačke.',
 'Presvieti posledný riadok.','Stráži záložný zdroj.',
 'Skontroluje spojenie s každou miestnosťou.','Rozlíši kroky na chodbe od ozveny.'
]
export function support(team,pair,passive){
  checkTeam('elixir',15,team)
  const reserve=cast.filter(h=>!team.includes(h))
  if(!Array.isArray(pair)||pair.length!==2||new Set([...pair,passive]).size!==3||
    ![...pair,passive].every(h=>reserve.includes(h)))throw Error('Invalid support D')
  const outside=reserve.filter(h=>!pair.includes(h)&&h!==passive)
  return {...part('support',
    'V serverovni ostávajú tri mená. Zvyšní siedmi pomáhajú zvonka. Architekt sa prvý raz odmlčí.',
    'corporate Na bojisku ste traja.|record POTVRDENÉ.|corporate Tak odkiaľ prichádzajú tie ďalšie potvrdenia?|record Z OSTATNÝCH ODDELENÍ.|corporate Veď som ich oddelil.',
    reserve),team:[...team],cards:[...pair],passive,
    offstage:outside.map(hero=>({hero,action:actions[cast.indexOf(hero)]}))}
}
export const protocol={
 interrupted:part('interrupted','Iba po skutočnom prerušení, raz za pokus.',
 'record PROTOKOL PRERUŠENÝ.|corporate Znova. Všetky podmienky nechajte presne tak, ako boli.'),
 resolved:part('resolved','Po dokončení protokolu, iba ak pokus pokračuje.',
 'corporate Výpočet prebehol bez chyby.|record VÝSLEDOK NEPOTVRDENÝ.|corporate Tak ho spustite ešte raz.')
}
export const threshold=part('exit',
 'Po výhre sa priechod uvoľní. Chronos nechá prejsť deväť ľudí. Ember podrží dvere aj jemu. Prejde desiaty.',
 'ember Tentoraz počítam ja.|chronos Koľko?|ember Deväť. Čakám na jedného, ktorý stále kontroluje, či niekto nechýba.|chronos Aha. Ja.')
