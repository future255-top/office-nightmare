import {cast} from './room.mjs'

// Each row is one hero, each pair a separate selectable question and reply.
const menus=[
`
Prečo stojíš pri okne?|V skle vidím aj dvere za sebou. Dnes mi jeden smer nestačí.|Ako čítať nástenku?|Začni tým, čo ukazuje. Potom si všimni, čo na nej chýba.|Koľko trvá prestávka?|Podľa hodín tri minúty. Podľa účtovníctva žiadnu.
Ako je na tom Ember?|Spýtaj sa jej. Ja ti môžem povedať, že mi už vynadala. Uľavilo sa mi.|Koho vziať ďalej?|Skús si predstaviť prvý zlý ťah. Kto ti v ňom bude chýbať?|Prečo máš utierku na pleci?|V popise práce mám ochranu pred všetkým. Aj pred horúcim mliekom.
Bolí to ešte?|Keď sa na to nikto nepýta, o dosť menej. Ale vďaka.|Čo ak dostaneme zlú ruku?|Aj vtedy sa oplatí prečítať si karty. Hovorím z čerstvej skúsenosti.|Čím to tu vonia?|Spálenou kávou. Tentoraz mám svedkov.
Ako si spoznala môj hlas?|Podľa toho, že si ma prosil o pomoc skôr, než si sa predstavil.|Máme sa ponáhľať?|Najprv si pozri, kto sa vrátil do zostavy. Zdravie sa tu doplnilo všetkým.|Čo je v termoske?|Harmanček. Na etikete je napísané, že účinkuje aj na vedúcich.
Čo bolo vidieť v kryštáli?|Chrbty ľudí, ktorí ma hľadali. Nemohla som sa otočiť za nimi.|Čo si máme všímať?|Prísľub bezpečia môže byť pravdivý. Pozri sa, komu ho dávajú.|Bude pršať?|O tretej určite. Tento dáždnik som si požičala už včera.
Čo si čítala po návrate?|Vlastnú menovku. Bolo príjemné nájsť ju v prítomnom čase.|Ktorý popis mám otvoriť?|Ten, pri ktorom máš pocit, že rozumieš každému druhému slovu.|Prečo je na cukre zámok?|Vraj ide o citlivé údaje. Niekto si dáva štyri.
Čo ti tu chýbalo?|Ranný odlesk na stole. Myslela som, že ma už nikdy neoslepí.|Má význam meniť zostavu?|Skús si vedľa seba pozrieť tri rôzne úlohy. Možno si všimneš novú možnosť.|Kto kreslil slnko na okno?|Ja. Meteorológia potrebuje trochu konkurencie.
Už sa ti netrasú ruky?|Trochu. Tak nimi radšej miešam kakao.|Mám minúť všetku energiu?|Najprv si prejdi možné poradia. Jedno ťa možno pustí ďalej.|Prečo svieti hriankovač?|Teší sa, že ma vidí!
Kto ti otvoril dvere?|Nevidela som tvár. Len tri ruky, ktoré sa predbiehali o kľučku.|Čo s novými kolegami?|Pozri si ich pasívne schopnosti. Niektoré pomáhajú aj bez zahrania karty.|Kde je zoznam služieb?|Na opačnej strane zoznamu ľudí, ktorí ho hľadajú.
Chceš byť chvíľu sama?|Chcem vedieť, že môžem. Zostaň.|Čo čítaš na tej tabuli?|Medzery. Niekto si dal záležať, aby ich zakryl farbou.|Prečo stojíš potme?|Tu ma nevidí snímač pohybu. Máme dohodu.
`,
`
Čo by si zmenil ako prvé?|Pýtal by som sa skôr, než odpojím kábel. Aj keby ma to stálo sekundu.|Čo pred poradou?|Ujasni si, kto môže konať aj pri nepríjemnom poradí kariet.|Ide ti kalendár?|Áno. Zrušil mi všetky stretnutia okrem toho, na ktorom ho máme opraviť.
Môžem si prisadnúť?|Áno. Len daj pozor na vodu. Presunula som káble.|Ako udržať prehľad?|Keď sa zmení zámer súpera, pozri znova, komu hrozí zásah.|Kto podoprel stôl?|Ja. Konečne máme praktické využitie pre výročnú správu.
Už sa spolu rozprávate?|Sedíme na jednej strane stola. Na dnes slušný výkon.|Čo ak ma vyvedie z miery?|Pred potvrdením si prečítaj názov cieľa. Najmä ak chceš niekomu jednu vraziť.|Kto zvolal poradu?|Zisťujem. Zatiaľ sa všetci tvária ako obete.
Ako sa ti tu dýcha?|Lepšie pri otvorenom okne. Aj keď mi potom prší do čaju.|Čo sledovať v dlhom boji?|Koľko zdravia zostane po zásahu. Nie každý škrabanec potrebuje obväz.|Čo lieči porady?|Zrušená pozvánka. Úľava nastáva do minúty.
Prečo pozeráš na stenu?|Prasklina sa rozvetvuje presne tam, kde bývala naša spoločná fotka.|Môžeme sa pripraviť na všetko?|Priprav si druhú možnosť. Zvyšok nechaj na chvíľu, keď uvidíš karty.|Dostala si pozvánku?|Áno. Zápisnica prišla o minútu skôr.
Čo je na tom papieri?|Moja námietka. Píšem ju veľkým písmom, aby sa nestratila v zápisnici.|Ako spoznám obmedzenie?|V detaile si pozri aj trvanie. Krátka veta vie pokaziť dlhý plán.|Je účasť povinná?|Iba pre prítomných. Neprítomní majú povinné vysvetlenie.
Kde je zvyšok fotky?|Suším ho medzi dvoma obrúskami. Našli sme aj ten roh, kde sa všetci smejú.|Koho sme ešte neskúsili?|Pozri si rezervu. Od posledného boja sa možno niekomu rozšíril výber kariet.|Čo znamená ten smajlík?|Vyjadruje spokojnosť so systémom. Nakreslila som ho dolu hlavou.
Čo ťa tak vyľakalo?|Na sekundu bolo počuť len môj dych. Už som si odvykla.|Čo pred prvým ťahom?|Pozri cenu aj cieľ. Niekedy sa rozbehnem a zistím, že bežím sama.|Prečo tu leží predlžovačka?|Je na porade. Má zo všetkých najviac pripojení.
Čo si odniesla zo zasadačky?|Kúsok motúza zo žalúzií. Aspoň viem, že tam kedysi bolo okno.|Ako sa dohodneme?|Vyber si, čo má trojica zvládnuť. Potom skontroluj, či na to má aj karty.|Kto dnes píše zápisnicu?|Prázdna stolička. Ako jediná nemá pripomienky.
Čo vidíš v tej mláčke?|Dvere. V odraze vyzerajú bližšie.|Kam sa postaviť?|Pozri, koho si vybral súper. Tiene za nikoho zásah nevezmú.|Zúčastníš sa porady?|Pošlem svoj tieň. Aj tak tam zvyčajne len sedí.
`,
`
Čo znamená ten úlomok?|Pripomína mi, že keď niečo odpojím, musím vedieť, čo tým preruším.|Čo si prepočítať?|Po každej zmene cieľa si znova pozri stav oboch strán.|Je čas na prestávku?|Už áno. Konečne som ju prestal stopovať.
Prečo si čakala pri stole?|Keď si človek môže vybrať, potrebuje aj čas na odpoveď.|Kto pôjde s Aurorou?|Dve miesta sú voľné. Vyber ich podľa toho, čo jej v zostave chýba.|Čo drží tie dve stoličky pokope?|Žuvačka. Ak povolí, obe preberám ja.
Čo bolo na tých dverách smiešne?|Tváril sa, že prvýkrát vidí kľučku. Trochu som mu to uľahčila.|Oplatí sa meniť vetvu?|Ak ti tretia úroveň nesedí, vyskúšaj druhú vetvu. Tu je to zadarmo.|Čo s tým papierom?|Mám pár nápadov. Všetky by spustili požiarny poplach.
Prečo si nakoniec vstala?|Lebo ma nikto neťahal za ruku. Hlavne Aegis nie.|Môžem dať šancu rezerve?|Po tejto výhre si pozri ponuku pre rezervu, kým odídeme.|Čo máš vo vrecku?|Posledný sáčok čaju. Evidujem ho ako núdzový obklad.
Ako ti je po tom priznaní?|Ľahšie. Čakala som, že sa ma prestanú pýtať. Ty si tu.|Je dobrý čas na ulti?|Keď sa nabije, pozri sa aj na energiu. Jedno bez druhého nestačí.|Čo ukazuje kávová usadenina?|Že niekto zabudol vymeniť filter. Opäť.
Ktorý výpis si necháš?|Oba. Ak si vyberiem len jeden, urobím to za nich.|Čo máme sledovať pri KPI?|Čo sa zmení po vyhodnotení. Niektoré následky vidíš až potom.|Ako sa dá porušiť zajtrajšie pravidlo?|Dnes ho poctivo dodržiavaj.
Chceš tie výpisy niesť sama?|Jeden dám tebe. Ak sa rozdelíme, stále máme s čím porovnávať.|Čo teraz potrebuješ?|Pri KPI musím byť v trojici. Pozri si moje vybavené karty ešte tu.|Koľko farieb má úspech?|Podľa tlačiarne iba purpurovú. Iná náplň jej nezostala.
Prečo si stíchla?|Keď Oracle povedala, že nevie, prvýkrát som nemala chuť doplniť vetu za ňu.|Dá sa to hrať pomalšie?|V kuchynke si môžeš zmeniť obťažnosť. Všetci dostaneme rovnaký príbeh.|Čo to bliká v tvojej ruke?|Časovač na vajíčka. Našla som mu nové poslanie. Odpočítava porady.
Nemrzí ťa, čo si povedala?|Trochu. Elixir potrebovala chvíľu pokoja a ja som už riešila zajtrajšok.|Prečo kontroluješ karty dvakrát?|Vetvu môžeš zmeniť aj niekomu mimo trojice. Ľahko sa naňho zabudne.|Kto zodpovedá za túto prestávku?|Po prvýkrát sme sa na nej zhodli aj bez hlasovania.
Prečo si posunula stoličku?|Aby sa dalo odísť bez vysvetľovania.|Ako si vybrať tretie miesto?|Nenechaj ho obsadiť zo zvyku. Pozri aj ostatných.|Kde si našla čierne pero?|V kolonke na biely atrament. Výborný úkryt.
`,
`
Čo by si rád stihol?|Opýtať sa každého, či niečo nepotrebuje. A vypočuť odpoveď.|Čo ešte skontrolovať?|Teraz je posledná kuchynka. Nastavenia, ktoré tu zvolíš, ostanú do konca.|Koľko ukazujú hodiny?|Tri rôzne časy. Priemer vyzerá celkom dôveryhodne.
Čo počuješ spoza dverí?|Kroky. Tentoraz čakám, kým ma niekto požiada, aby som otvorila.|Môže ísť Nexus dozadu?|Jej miesto v trojici vyberieš ty. Dôležité je, aby išla s nami.|Prečo má kľučka návlek?|Statická elektrina. Raz ma kopla. Odvtedy máme hranice.
Ešte sa hneváš?|Áno. Ale už viem na koho. To mi dosť šetrí hlas.|Čo ak sa niečo zamkne?|Najprv si over, čo máš ešte k dispozícii. Potom môžeš nadávať.|Čo budeš robiť po návrate?|Vypnem si v pošte všetky upozornenia. Začnem tým o vypnutí upozornení.
Máš dosť síl?|Prvý raz dnes môžem povedať áno a nemusím sa pritom usmievať.|Koho máme ošetriť?|Už sme sa zotavili všetci. Pokojne si vyber aj niekoho, kto predtým padol.|Ako chutí núdzová dávka?|Po kartóne. Obal chutil o niečo lepšie.
Bojíš sa toho, čo príde?|Trochu. Aspoň viem, že je to môj strach, nie cudzia predpoveď.|Mám sa spoliehať na ďalšiu kartu?|Rozhodni sa podľa toho, čo vidíš. Zajtrajšia ruka ti dnes nič nesľúbi.|Kam sa stratila veža?|Do oblaku. Za viditeľnosť si vraj treba priplatiť.
Čítaš aj drobné písmo?|Áno. V poslednom riadku niekedy nájdem človeka, čo to celé podpísal.|Ešte sa dá upraviť špecializácia?|Kým sme tu, áno. Pred ďalším súbojom už túto možnosť nenájdeš.|Platí ešte domový poriadok?|Odsek o nočnom pokoji sme práve prehrali s búrkou.
Ako sa ti drží dôkaz?|Pevne. Nox ho pustila až vtedy, keď som sa jej pozrela do očí.|Čo máme ukázať Nexus?|Aké možnosti jej ostanú, keď plán zlyhá. Aj náhradný plán potrebuje miesto.|Čo osvetľuješ pod stolom?|Hľadám uzáver. Dnešné výsledky by som rada doručila bez kávových škvŕn.
Čo ak vypadne prúd?|Mám strach. Už som to povedala aj Nexus. Sadla si bližšie.|Na čo nezabudnúť v rezerve?|Pozri si poslednú ponuku vylepšenia. Možno sa ti niekto zíde až neskôr.|Čo ti šepká záložný zdroj?|Pípa na mňa v pravidelných intervaloch. Asi chce byť môj tréner.
Musíš tam ísť práve ty?|Poznám tú žiadosť o prístup. Kedysi som pomáhala ľuďom vyplniť ju.|Ako sa pripraviť na Administrátora?|Mňa potrebuješ v zostave. Ďalšie dve miesta nechávam na teba.|Aký je stav žiadosti?|Žiadosť o zistenie stavu žiadosti sa spracúva.
Čomu ešte veríš?|Tomu, že Aurora sľúbila, že na papier uvidím. A stále ho vidím.|Prečo čakáš s voľbou?|Oplatí sa prečítať obe vetvy, kým sa ešte dá vrátiť.|Prečo si si vzala dve lyžičky?|Jedna je návnada.
`
]
const topics=['personal','strategy','humor']
export const talks=menus.flatMap((rows,i)=>rows.trim().split('\n').flatMap((row,j)=>{
  const cells=row.split('|'),speaker=cast[j]
  if(cells.length!==6) throw Error('Invalid menu '+j)
  return topics.map((topic,k)=>{
    const id='Q-'+(i+1)+'-'+speaker+'-'+topic
    return {id,visit:i+1,speaker,topic,question:cells[2*k],text:cells[2*k+1],
      requires:[speaker],next:'read:'+id,repeat:'reread'}
  })
}))
