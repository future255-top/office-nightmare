import {line,rows} from './lines.mjs'
import {bosses,heroes,required} from './roster.mjs'
import {powers} from './story.mjs'
export const contextLines=[]
function add(speaker,event,values,meta={}){
 const boss=bosses.includes(speaker)?speaker:meta.boss??null
 values.forEach((text,i)=>contextLines.push(line(['c',speaker,event,meta.recipe??meta.phase??0,i+1].join('.'),
  'context',boss,event,meta.phase??0,[speaker],[text],meta)))
}
// In order: the rescued hero, last survivor, win alone at 1–3 HP,
// reversal at low team HP, a living colleague witnessing a knockout.
const voices={
 chronos:`
Ešte sekunda a bolo po mne.|Túto minútu mám od vás.
Tri stĺpce. Už počítam iba v jednom.|Dobre, zastúpim aj zvyšok zmeny.
Zaokrúhliť nadol a už tu nie som.|O vlas. Toľko k presnosti odhadu.
Prvýkrát sme v pluse. O kúsok.|Krivky sa pretli na našej strane.
V rozvrhu nám práve vznikla diera.|Preberiem ďalšiu zmenu. Oddýchni si.`,
 aegis:`
Konečne viem, aké je to za štítom.|Vďaka. Už mi klesali ruky.
Teraz musím kryť aj seba.|Na tomto mieste ešte stojím ja.
Ruku už necítim. Ale udržala som to.|Štít položím opatrne. Opriem sa oň.
Máme navrch. Držte sa pri mne.|Konečne ustupuje druhá strana.
Zostaň dole, postrážim ťa.|Na tomto boku preberám hliadku.`,
 ember:`
Fúha. Zostalo zo mňa tak za iskru.|Kto ma zachytil? Má u mňa kávu!
Celá uzávierka zostala na mne?|Dobre teda. Posledná zápalka je moja.
Tak toto už bolo aj na mňa horúce.|Vodu. Oslavovať budem posediačky.
Aha, komu teraz prihára!|Ešte tleli uhlíky. Stačilo fúknuť.
Hej! Toto už prestáva byť vtipné.|Oddýchni si. Ja tu ešte prikúrim.`,
 elixir:`
Prvý raz som sama potrebovala prvú pomoc.|Už sa mi prestali triasť ruky.
Jeden hrnček na stole. To nemám rada.|Zhlboka, pomaly. Teraz radím sebe.
Pulz mám. Na oslavu to stačí.|Tak blízko k prázdnej fľaštičke…
Pomaly sa to obracia. Dýchajme ďalej.|Konečne ten správny pomer síl.
Počuješ ma? Zostaň pekne ležať.|Odložím ti dávku na potom.`,
 oracle:`
Na okamih zmizli všetky zajtrajšky.|Za tým tichom predsa niečo bolo.
Teraz počujem iba vlastné kroky.|Všetky cesty sa zúžili na jednu.
Táto budúcnosť visela na vlásku.|Posledný krok viedol tesne popri okraji.
Na obzore sa vymenili tiene.|Tak predsa sa vietor obrátil.
Jedna stopa sa tu prerušila.|Tvoj hlas mi v tej ozvene chýba.`,
 hex:`
Výnimka z vyradenia. Beriem na vedomie.|Takmer som si podpísala vlastný koniec.
Sama sebe svedkom aj obhajobou.|Kde mám teraz zohnať druhý podpis?
Na námietku by mi už nezostal dych.|Rozsudok platí. Podpis bude trochu krivý.
Dôkazy sa začínajú obracať proti vám.|Odvolanie nám vychádza o chlp.
Toto pribudne do zoznamu škôd.|Tvoju výpoveď odložíme na neskôr.`,
 aurora:`
Na chvíľku mi zhaslo aj ráno.|Už vás zase vidím. Ďakujem!
Ešte tu zostalo jedno svetlo.|Budem vám svietiť, kým vládzem.
Už len lúčik. Aj ten stačil.|Svitá? Musím na chvíľu zavrieť oči.
Pozrite, tiene už cúvajú!|Sme kúsok vpredu. To spolu zvládneme.
Prikryjem ťa krídlom. Odpočívaj.|Aj odtiaľ ma počuješ, však?`,
 volt:`
Už som počula cvaknúť vypínač!|Vďaka! Na okamih som úplne vypla.
Celé poschodie visí na jednej poistke.|Haló? Už len ja?
Posledné percento batérie. Stihla som to!|Vyhrala som? Najprv zásuvku, prosím.
To bol obrat! Ešte mi brní jazyk.|Prúd sa otočil. Teraz!
Jeden kontakt zhasol. Počujete ma?|Počkaj tu. Vybavím to rýchlo.`,
 nexus:`
Vďaka, už som strácala váš signál.|Niekto ma udržal na linke.
Na linke som zostala sama.|Preberám všetky otvorené požiadavky.
Spojenie vydržalo presne do konca.|Ešte vládzem odoslať výsledok.
Poradie sa obrátilo v náš prospech.|Konečne máme priestor znova sa spojiť.
Jeden hlas sa nám stratil.|Preberám aj druhú linku.`,
 nox:`
Už som videla druhú stranu.|Tichý návrat. Ďakujem.
Jeden tieň stačí.|Zostávajú mi obe čepele.
Takmer nás delil jediný rez.|Ostrie držím posledným prstom.
Teraz cúva tieň oproti.|Stačil krok nabok.
Chýba mi tvoj krok.|Lež ticho. Prejdem popri tebe.`
}
for(const id of heroes)rows(voices[id],5,2).forEach((a,i)=>add(id,['saved','alone','narrow','turnaround','down'][i],a))

// A card removed the last point of ward. Or the named mechanic failed.
const bossesReact={
 hydra:['Kto odomkol poslednú bunku?','Aj ochranný hárok je prázdny!','Heslo sme si rozdelili. Kto má stred?','Ochranu sme nastavili na kópii!'],
 keeper:['Vyčerpali ste mi celú časovú rezervu.','Kto zrušil ochrannú lehotu?','Nadčas bez jediného dobrovoľníka?','Večernú zmenu môžem rovno vyškrtnúť.'],
 inbox:['Prílohu ste otvorili aj cez filter?','Antispam mi práve vypovedal službu.','Kto vyprázdnil priečinok nevyžiadanej pošty?','Ani jedna pripomienka neprešla?'],
 dashboard:['Rozbili ste mi prezentačné sklo!','Odlesk zmizol aj s ochrannou vrstvou.','Obnovuje sa iba tá ikonka.','Prečo premietam včerajšie čísla?'],
 query:['Ochranný filter vrátil prázdnu množinu.','Odstránili ste celú podmienku ochrany.','Bod návratu odkazuje sám na seba.','Kto vypol históriu zmien?'],
 sas:['Praskol aj obal zo starej diskety.','Na tú vrstvu už nemám inštalátor.','V archíve zostal iba návod.','Aj posledná páska je prázdna?'],
 meeting:['Kto zrušil ochranu moderátora?','Rokovací poriadok ma prestal chrániť.','Toľko rúk naraz? Zložte ich.','O tomto sa predsa nediskutuje!'],
 firewall:['Obvod je otvorený po celej šírke.','Záložná brána práve povolila.','Opravu prerušila ďalšia porucha.','Údržba nedostala čas dokončiť zásah.'],
 auditor:['Aj posledná doložka stratila platnosť.','Bez krytia? Kto podpísal výnimku?','Tento nález ostane iba v koncepte.','Námietka je žiaľ prípustná.'],
 kpi:['To bol celý ochranný rozpočet!','Rezerva je na nule. Kto ju čerpal?','Cieľ presunieme do ďalšieho obdobia.','Niekto pripočítal aj neúspešné prípady!'],
 archivist:['Ochranný obal mal vydržať sto rokov.','Vidno už aj chrbát spisu.','Vosk mám teraz po celom stole.','Kto mi vráti odtlačok pečate?'],
 replica:['Štít podľa predlohy mal vydržať viac.','Zostal mi len náčrt ochrany.','Skôr než som to stihol obkresliť!','Predloha sa mi rozmazala.'],
 admin:['Kto odobral ochranu môjmu účtu?','Posledná vrstva vyžaduje obnovu správcom.','Zámok už nevidím ani ja.','Túto zmenu som neschválil!'],
 hallucination:['Rozbili ste sklo aj s odrazom.','Ostalo po ňom iba prázdne miesto.','Ručky sa pohli priskoro?','Aj v odraze ste sledovali čas?'],
 architect:['Tá ochrana mala vydržať. Skontrolujte údaje!','Stratu krytia pripíšem vášmu zásahu.','Predpoveď sedí. Zlyhalo jej plnenie.','Tento vstup som vám nepovolil.']
}
for(const [id,a] of Object.entries(bossesReact)){
 add(id,'break',a.slice(0,2))
 add(id,'denied',a.slice(2))
}
const triples=[
 ['Tri podpisy v poslednej minúte.','Stopky potvrdzujú všetky tri kroky.'],
 ['Aj čas má výpovednú lehotu.','Odpočítané až po poslednú iskru.'],
 ['Tak preto si vedela, kam zdvihnúť štít.','Oracle, videla si aj tento úder?'],
 ['Nabité, uzemnené a ani kvapka vedľa!','Takto vodu na školení nepoužívali!'],
 ['Omyl vo vzorci potvrdili aj hviezdy.','Túto chybu zapečatím v troch vyhotoveniach.'],
 ['Dávka aj svetlo dorazili naraz.','Tri spojenia. Ešte máme šancu.'],
 ['Tmu rozrezal zapečatený blesk.','Na okamih zmizol aj môj tieň.'],
 ['Tieň s úsvitom na jednej linke.','Prepojila som oba konce noci.'],
 ['Tie dve čiary teraz spájajú hviezdy.','Dýky nám zakreslili novú cestu.'],
 ['Ranná dávka s poriadnym nábojom!','Po tomto nás preberie aj kvapka.']
]
import {secrets} from './adapter.mjs'
triples.forEach((v,i)=>add(secrets[i][2],'triple',v,{recipe:i+46}))
for(const [boss,texts] of Object.entries({
 auditor:['Námietku musím zapísať do protokolu.','Tento odsek vám dáva za pravdu.','Vráťte mi spis na opravu.'],
 kpi:['Bez tej prémie vyzerá plán horšie.','Zisk zo splneného cieľa zmizol!','Výsledok platí. Kam sa podel štít?'],
 replica:['Ani jednu čiaru navyše?','Túto stranu musím nechať čistú.','Originál mi odmieta pózovať.'],
 admin:['Karta sa vrátila bez môjho potvrdenia?','Tento zámok mal vydržať do odhlásenia.','Prístup obnovený? Kto vybavil žiadosť?']
}))add(boss,'powerUsed',texts,{hero:required[boss],power:powers[required[boss]]})
add('architect','recall',['Minule prekážal štít. Výpočet sedel.','Vašu predošlú obranu evidujem ako rušenie.','Ten blok nič nedokázal. Začnime znova.'],{phase:1})
add('hallucination','recall',['Aj minule medzi nami stálo sklo.','V odraze ešte držíte predošlý štít.','Ten úder stále počuť na druhej strane.'],{phase:1})
add('architect','secondMiss',['Druhú odchýlku odmietam zapísať!','Zopakoval som to správne. Vy zase zle.','Aj druhú vzorku ste pokazili.'],{phase:2})
add('architect','interrupted',['Ten protokol ste zastaviť nemohli.','Nič sa neprerušilo. Čítajte ďalej!','Moje pokyny platia aj počas výpadku!'],{phase:3})
