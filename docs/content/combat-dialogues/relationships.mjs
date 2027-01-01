import {pairLines} from './pairs.mjs'
// Direction follows KOMBA. The relationship is a writing cue, not new story canon.
// Tone | cooperation | humour 0..3 | warning style | additional reason to stay quiet
const notes=`
Presnosť a istota|Chronos uvoľní čas na úder štítom|2|Odpočítať ústup|short
Zápal proti výpočtu|Ember zahreje cieľ pred súčtom|3|Varovať pred popálením|hot
Dvojitá kontrola dávky|Elixir dá čas na prepočet|2|Spýtať sa na dych|short
Odhad a tušenie|Oracle naznačí okamih pôžičky|2|Ohlásiť najbližší krok|late
Dvaja puntičkári|Hex doloží chybu číslami|3|Pripomenúť lehotu|late
Optimizmus pri uzávierke|Aurora posvieti na začiatok výpočtu|2|Pripomenúť prestávku|short
Netrpezlivosť a presnosť|Volt vyšle signál na sčítanie|3|Spomaliť odpočet|hot
Kolegovia pri rozpočte|Nexus rozdelí časový dlh|2|Prevziať rozpracovanú úlohu|late
Tiché načasovanie|Chronos otvorí okamih pre čepele|1|Krátko hlásiť bok|short
Rozvaha a iskra|Aegis vytvorí priestor pre plameň|3|Privolať späť za štít|hot
Vzájomná starostlivosť|Elixir ošetrí, Aegis zakryje|2|Ponúknuť oporu|short
Dôvera v znamenie|Oracle ukáže miesto zásahu štítom|1|Ukázať bezpečný smer|late
Dohoda o ochrane|Hex označí hranicu krytia|2|Zopakovať výstrahu raz|short
Povzbudenie v prvej línii|Aurora ukáže odraz na štíte|2|Volať do svetla|hot
Odvaha s poistkou|Aegis drží krytie výboja|3|Pripomenúť uzemnenie|hot
Spoločná zodpovednosť|Krytie Aegis doplní pulz Nexus|2|Rozdeliť stráž|short
Pochopenie bez slov|Nox vyrazí spoza štítu|1|Stačí krátke upozornenie|late
Pokus a opatrnosť|Ember zohreje vzorku Elixir|3|Odložiť pokus a ustúpiť|hot
Provokácia a predtucha|Oracle rozozná následok chybnej formuly|2|Prerušiť žart varovaním|late
Suchá irónia a sarkazmus|Hex označí miesto pre plameň|3|Vyžiadať odstup|hot
Teplo dvoch druhov|Aurora roztiahne krídla pred iskrami|2|Ponúknuť krytie krídlom|short
Súťaživá dvojica|Volt pripraví skrat pre Ember|3|Okamžite zastaviť preteky|hot
Diplomacia po výbuchu|Nexus prepojí dôsledky formuly|2|Overiť spojenie|short
Hluk kryje ticho|Ember odpúta pozornosť pred rezom|2|Hlásiť smer úniku|late
Dve diagnostické metódy|Oracle naznačí dávku pre Elixir|1|Najprv preveriť dych|short
Starostlivosť podľa predpisu|Pečať Hex označí liek|2|Prerušiť čítanie a pomôcť|short
Vľúdna služba|Dávku Elixir sprevádzajú krídla Aurory|1|Pokojne naviesť k sebe|hot
Opatrnosť pri improvizácii|Volt nadviaže na tekutú dávku|3|Prerušiť prívod prúdu|hot
Kolektívna starostlivosť|Nexus roznesie dávky Elixir|2|Rozdeliť ošetrenie|short
Taktná pomoc|Nox uvoľní miesto na ošetrenie|1|Stíšiť hlas a privolať pomoc|late
Spoločné čítanie znamení|Hex zviaže označený cieľ|2|Včas ohlásiť hrozbu|late
Svetlý pohľad a pochybnosť|Aurora nasvieti víziu Oracle|2|Ukázať cestu z tieňa|short
Predtucha verzus rýchlosť|Oracle naznačí trasu výboja|3|Varovať pred ďalším výbojom|hot
Spájanie súvislostí|Nexus zoskupí znamenia|2|Skontrolovať prerušený kontakt|short
Tichí pozorovatelia|Oracle naznačí dráhu čepelí|1|Upozorniť jedným pokynom|late
Nádej medzi riadkami|Hex číta putá vo svetle Aurory|2|Odložiť slovnú hru|short
Pravidlá proti impulzu|Výboj Volt nasleduje po pečati|3|Prerušiť reťaz|hot
Vyjednávanie o záväzkoch|Nexus začne spojenie a Hex ho spevní|2|Prevziať časť záväzku|late
Spoločná stručnosť|Nox dokončí rozsudok Hex|1|Krátko určiť smer|late
Preteky v žiare|Volt zrýchli svetelnú stopu|3|Stlmiť oslnenie|hot
Povzbudenie na diaľku|Nexus šíri svetlo pulzom|2|Overiť hlas v sieti|short
Rešpekt k rozdielom|Aurora ponechá tieň pre Nox|1|Ponúknuť bezpečné miesto|late
Rýchle spojenie|Nexus nasmeruje impulz Volt|3|Ohlásiť výpadok siete|hot
Iskra a presný rez|Volt odkryje príležitosť pre Nox|2|Zastaviť výboj včas|hot
Nenápadná dohoda|Sieť Nexus ukáže úkryt Nox|1|Potichu nasmerovať k úkrytu|late`.trim().split('\n')
export const relationships=pairLines.filter(p=>p.id.endsWith('.1')).map(({first,last,combo},i)=>{
 const [bond,cooperation,h,warning,quiet]=notes[i].split('|')
 return Object.freeze({first,last,combo,bond,cooperation,humour:Number(h),warning,quiet,
  teasing:['never','rare','occasional','playful'][h]})
})
export function allowPair(ctx,events,p){
 const r=relationships.find(x=>x.combo===p.combo)
 if(!r||!r.humour||ctx.alive.length<3||ctx.tutorial)return false
 if(events.some(e=>['down','saved','danger','criticalHero','critical','powerUsed','triple','alone','turnaround'].includes(e.type)))return false
 if(r.quiet==='short'&&ctx.turn<3||r.quiet==='late'&&ctx.phase>1||r.quiet==='hot'&&events.some(e=>e.type==='strike'))return false
 return true
}
