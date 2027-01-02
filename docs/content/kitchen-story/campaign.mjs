import {firstAct,illusion} from './approved.mjs'

export const order = [{"id":"hydra","stage":1,"key":1,"name":"Excel Hydra"},
{"id":"keeper","stage":2,"key":2,"name":"Deadline Keeper"},
{"id":"inbox","stage":3,"key":3,"name":"Inbox Overlord"},
{"id":"dashboard","stage":4,"key":4,"name":"Dashboard Colossus"},
{"id":"query","stage":5,"key":5,"name":"Query Architect"},
{"id":"sas","stage":6,"key":6,"name":"SAS Necromancer"},
{"id":"meeting","stage":7,"key":7,"name":"Meeting Puppeteer"},
{"id":"Firewall","stage":8,"key":"Firewall","name":"Firewall Guardian"},
{"id":"auditor","stage":9,"key":8,"name":"Grand Auditor"},
{"id":"KPI","stage":10,"key":"KPI","name":"KPI Devourer"},
{"id":"Archivist","stage":11,"key":"Archivist","name":"Archivár"},
{"id":"Replicator","stage":12,"key":"Replicator","name":"Replikátor"},
{"id":"Admin","stage":13,"key":"Admin","name":"Administrátor"},
{"id":"hallucination","stage":14,"key":9,"name":"Hallucination Engine"},
{"id":"corporate","stage":15,"key":10,"name":"Architekt"}]
export const required={9:'hex',10:'aurora',12:'nox',13:'nexus'}
export const logText='Chyba používateľa.'
export function scene(id,when,direction,script,others=[]){
  const lines=typeof script==='string'?script.trim().split('|').map(row=>{
    const i=row.indexOf(' ')
    if(i<1)throw Error(id)
    return {speaker:row.slice(0,i),text:row.slice(i+1)}
  }):script.map(line=>({...line}))
  return {id,when,direction,participants:[...new Set([...others,...lines.map(x=>x.speaker)])],lines}
}

// Reason for entering, disposition, relation to combat, transition, consequence and onward path.
const beats=[
['Sedem ciest má jeden zelený uzol. Z troch papúľ zaznejú tri časti toho istého rozsudku.',
'Moc väčšiny. Hlavy odhlasujú aj chybný vzorec.','Jedna hlava sa opraví. Ďalšie dve ju prehlušia.',
'Dva hlasy za. Výsledok platí.',
'Z papule sa vysypú zelené úlomky. Zlatý kľúč otvorí zvolenú celu. Na monitore počet ohrozených osôb stúpne z 3 na 4.',
'V zasadačke za monitorom sa rozbehnú hodiny.'],
['Do ďalšej cely vedie cesta cez zasadačku. Strážca posunie ručičku, kým ešte čítajú zadanie.',
'Potrebuje mať vždy náskok. Pečiatka robí z času dlh.','Čas na rozhodnutie si začne účtovať ako nadčas.',
'Termín som vám predsa poslal zajtra.',
'Pohľad od panelu. Displej hlási 3/3. Chronos zavrie. Ember sa cez škáru pretiahne s poraneným zápästím. Aegis podoprie dvere štítom.',
'Na chodbe už čaká správa o úraze. Neodhaľovať druhý pohľad.'],
['Ember dostane hlásenie o vlastnom úraze. Schránka odošle ďalšiu kópiu každému, kto sa pokúsi správu zavrieť.',
'Úzkostný správca chce potvrdenie každej kópie.','Súkromný incident sa cez hromadnú odpoveď zmení na obvinenie.',
'Len overujem, či vám prišla moja pripomienka k pripomienke.',
'Druhá kamera ukáže reťaz na členku Aegis. Článok po prepálení zrástol. Ember sa preto vrátila zničiť navijak. Panel počítal prechody, nie ľudí.',
'Zranenú ruku treba umyť. Za dverami prvej kuchynky tečie káva.'],
['Na chodbe hľadajú opravenú štatistiku úrazov. V kryštáli sa odráža zelený graf aj cez popraskané sklo.',
'Márnivý správca chráni obraz úspechu.','Pri leštení poslednej metriky prezradí, koho štatistika vynechala.',
'Podľa mňa sa situácia zlepšuje.',
'Pod grafom sa odkryje trvanie izolácie. Kolónka prepustenia nemá dátum. Architekt odpovie cez monitor.',
'Podpis pod grafom je odkaz na pôvodný dopyt.'],
['Šípka k zdroju vedie do steny. Na žiadosť o obchádzku pribudne druhá šípka. Chronos žiada definíciu chyby.',
'Doslovný správca dopytov prijíma len vymenované výnimky.','Vrátenie dopytu obnoví aj zákaz návratu pri evakuácii.',
'Výnimku ste mali uviesť v zadaní.',
'Pod vrstvami výnimiek nájdu pôvodnú podmienku overenia druhým človekom.',
'Staršia verzia zadania stále beží v nočnej dávke.'],
['V spracovaní nočných dávok sa zachoval dnešný ranný výkaz. Na stole je opäť polovica croissantu.',
'Staré dávky považuje za bezpečnejšie, lebo pozná ich výsledok.','Obnovené záznamy vrátia aj dôvod zopakovať zlú voľbu.',
'Veď táto verzia kedysi fungovala.',
'Chronos nechá rannú kópiu zaniknúť. V skle sa namiesto odrazu ukáže Architekt.',
'Zostáva deväť ľudí pri jednom funkčnom kávovare. Za stenou začína porada.'],
['Na stole čaká zápisnica, hoci stoličky sú prázdne. Bez zrušenia hlasovania posledná cela nepovolí.',
'Predsedajúci vopred zapíše súhlas. Poradie rečníkov určuje, koho možno umlčať.','Aj podaná námietka sa ocitne v stĺpci súhlasov.',
'Kto nesúhlasí, nech sa prihlási včera.',
'Deväť ľudí nemalo prístup. Chronosov pokus zastaviť proces systém vyradil. Výsledok je desať ku nule.',
'Posledná cela sa otvorí. Skupina sa zíde v pôvodnej kancelárii.'],
['Východ desiatich ľudí zablokuje protokol. Hasiaci prístroj pred horiacimi dverami nedostal povolenie.',
'Podozrievavý strážca mení ochranný režim aj proti záchrane.','Systém chráni zákaz viac než dvere.',
'Zariadenie nemá povolenie na vstup.',
'Z prerazenej brány vytiahnu protokol so včerajšou pečaťou a zajtrajšou účinnosťou.',
'Hex ide do podateľne po originál.'],
['V podateľni sú dve priehradky. V oboch je napísané Vinný. Hex podá ten istý list do oboch.',
'Auditor považuje každú poznámku za ďalšie pochybenie.','V záverečnej správe začne účtovať aj námietky.',
'Vaše vysvetlenie má nesprávny formát.',
'Z priehradiek vypadnú dve správy s rovnakým číslom. Hex ich drží oddelene.',
'Porovnajú ich pri svetle kuchynského okna.'],
['Aurora prinesie oba výpisy na oddelenie cieľov. Chýbajúceho človeka v skupine nahradí odraz správcu.',
'Posadnutosť cieľom premieňa splnené ukazovatele na ochranu.','Za novou vrstvou štítu miznú ďalšie mená.',
'Sto percent. Zaokrúhlil som kolektív.',
'Za sklom zostane prázdny zoznam neúspešných. Aurora si vezme aj túto stranu.',
'Pôvodný zoznam sa vydáva iba v archíve.'],
['Kľúč od vitríny leží vnútri vitríny. Nápis sľubuje prístup iba k originálu.',
'Konzervátor si cení neporušenú pečať viac než čitateľnosť.','Ochrana sa obnoví, aj keď ochráni protichodné verzie.',
'Častým čítaním sa originál znehodnocuje.',
'V zásuvke ležia dva originály. Majú rovnaký čas vzniku.',
'Nox odnesie listy k zrkadlovej stene kopírky.'],
['Pri kopírke sa niekto zasmeje sekundu po Ember. Nox pred zrkadlom schová ruky za chrbát.',
'Závistlivá kópia si privlastňuje každý cudzí nápad.','Ďalší cyklus skúša prevziať aj rozhodnutie, ktoré ešte nepadlo.',
'To som chcel povedať aj ja.',
'Ostane jediná čitateľná verzia. Pri mene držiteľa práv svieti zámok.',
'Nexus potrebuje funkčný notebook. V kuchynke nabieha záložný zdroj.'],
['Pri únikovom východe zamkne správca dvere a zostane na rovnakej strane ako tím.',
'Autorita rozdeľuje oprávnenia. Uzamknutý prístup obmedzí aj vlastných ľudí.','Kontrola oprávnenia sa začne odvolávať sama na seba.',
'Na odchod potrebujete môj súhlas.',
'Prvýkrát sa dá prečítať, kto smie podať hlásenie na vlastníka systému.',
'Podpísané dôkazy smerujú do overovacej miestnosti.'],
['Overovacia miestnosť ponúkne každému vlastné ráno. Chronosovi Ember vždy odpustí, Aegis vždy dočiahne na ruku a Ember nikomu neublíži. V skutočnosti sedia oproti prázdnym stoličkám.',
'Zákerná ilúzia zamieňa želanie za dôkaz.','Po zlyhaní odrazu ponúkne dve protichodné zápisnice o výhre.',
'Ktorú pravdu si želáte?',
'Volt odpojí projekcie. Obe zápisnice majú pečiatku z času pred ich príchodom. Aj verdikt o chybe bol napísaný vopred.',
'Po skutočnej odpovedi Ember sa otvoria dvere serverovne.'],
['V serverovni chýba v registri jediné políčko. Človek pri stole nemá kam nahlásiť vlastný omyl.',
'Architekt považuje nepredvídateľnosť za zlyhanie. Predpoveď, ktorá sa nesplní, skúsi znovu.','Pri druhých dverách sa vráti pôvodná otázka o prázdnom priechode.',
'Údaje potvrdzujú, že priechod je prázdny.',
'Po poslednom protokole ostane na monitore otázka bez mena.',
'Výpočet pokračuje aj po skončení boja.']
]
const later=[
['Firewall Stojte. Koľko osôb sa pokúša dostať von?|aegis Desať.|Firewall V žiadosti je jedna skupina.|ember Máme vyjsť v jednom kabáte?|Firewall Kabát má vlastné evidenčné číslo.',
'hex Včera sme porušili pravidlo, ktoré ešte len začne platiť.|chronos Stačí ti kópia?|hex Na smiech áno. Pred neho chcem originál.'],
['auditor Číslo konania?|hex Ktorého? Dostala som dve.|auditor Jedno za priestupok, druhé za poškodenú pečať.|hex Pečať ste zlomili vy.|auditor Aby som mohol zaevidovať, že bola celá.',
'hex Rovnaká hlavička. V jednom sme cieľ splnili, v druhom nie.|aurora Neohni ten spodný roh. Je pod ním ešte jeden riadok.'],
['KPI Menovite ďakujem všetkým úspešným.|aurora Prečítajte aj zvyšok.|KPI Týmto sa zoznam končí.|aurora Tak prečo máte na ďalšiu stranu položený lakeť?',
'aurora Výsledok ste nechali rovnaký. Len ste vymazali ľudí, ktorým sa to nepodarilo.|aegis Koľko ich bolo?|aurora Z tejto strany sa to už nedozvieme.'],
['oracle Chcela by som vidieť včerajšok.|Archivist Úradné hodiny boli včera.|nox Vraciame toto.|Archivist Ale veď vám nič nepožičali.|nox Presne to je tu napísané. Skontrolujte si podpis.',
'hex Rovnaká minúta. Rovnaká sekunda.|nox Zadrž dych.|hex Čo je?|nox Na tom vľavo sa ešte hýbe môj rukáv.'],
['Replicator Povedz niečo vlastné.|nox Ty prvý.|Replicator Ty prvý.|nox Aj s tou chybou?',
'nox Teraz už papier zostal ležať.|nexus Máme ho. Ale kto nám povolí čítanie?|chronos Kto je vlastník?|nexus Architekt.'],
['Admin Na reklamáciu potrebujete prístup vlastníka.|nexus Vlastník je predmetom reklamácie.|Admin V tom prípade ho musíte požiadať veľmi slušne.',
'nexus Takže chyby mohol hlásiť len ten, kto tvrdí, že žiadne nerobí.|volt Poslal nás overiť dôkaz, ktorý si sám podpísal.'],
illusion,
['corporate Počítal som s každým z vás.|chronos Kde je váš stĺpec?|corporate Ja ten výkaz kontrolujem.|aegis Aj kontrolór si môže sadnúť na nesprávnu stoličku.',
'record Ktorého?|corporate To meno tu predsa musí byť.']
]
const evidence={
  1:['POČET OHROZENÝCH OSÔB · 3 → 4'],
  2:['PRIECHOD VOĽNÝ · 3/3','Dvere sa zatvárajú. Za sklom je ešte Ember.'],
  3:['Kamera 2. Reťaz ťahá Aegis späť do zasadačky.','Ember sa vráti k navijaku. Zničí ho práve vtedy, keď Chronos zatvára dvere.'],
  4:['IZOLÁCIA · počet zranení 0. Dátum prepustenia neurčený.'],
  7:['Deväť ľudí nemalo prístup. Desiaty podal námietku.','Námietka vyradená ako ľudská chyba. Hlasovanie za zásah · 10 ku 0.'],
  14:['Na oboch zápisniciach už stojí „Chyba používateľa.“','Čas zápisu je o minútu skorší než náš príchod.']
}
export const chapters=order.map(({id,stage,key,name},i)=>{
  const [arrival,role,change,quote,result,onward]=beats[i]
  const [before,after]=i<7?firstAct[i]:later[i-7]
  const make=(part,direction,script)=>scene('B'+String(stage).padStart(2,'0')+'-'+part,
    {stage,boss:id,event:part,rescued:Math.min(part==='win'?stage:stage-1,7)},direction,script)
  const win=make('win',result,after)
  if(evidence[stage])win.lines.unshift(...evidence[stage].map(text=>({speaker:'record',text})))
  if(stage!==14)win.lines.splice(stage===15?0:win.lines.length,0,{speaker:'record',text:logText})
  win.participants=[...new Set([...win.participants,'record'])]
  return {stage,id,name,key,role,onward,entry:make('entry',arrival,before),
    phase:make('phase',change,id+' '+quote),win}
})
export const reunion=scene('ALL-07',{stage:7,event:'rescued',rescued:7},
  'Aegis pozrie na dlaň. Elixir ju chytí za ruku. Sedem svetiel zhasne. Všetci sú spolu, východ je stále zavretý.',
  firstAct[6][2],['chronos','oracle','hex','aurora','volt','nexus','nox'])
