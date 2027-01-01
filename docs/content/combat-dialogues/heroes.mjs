import {line,rows} from './lines.mjs'
export const heroLines=[]
function hero(id,protection,healing,source){
 const events=['hit',protection,healing,'combo','threat','danger','criticalHero','victory','retry']
 rows(source,9,3).forEach((group,i)=>group.forEach((text,j)=>{
  const event=events[i]
  heroLines.push(line('h.'+id+'.'+event+'.'+(j+1),'hero',null,event,event==='retry'?1:0,[id],[text]))
 }))
}
hero('chronos','protected','healed',`
Výpočet sedí. To ma trochu prekvapuje.|Odpočítané aj s úrokmi.|Takto vyzerá presne mierené mínus.
Vďaka za krytie. Dlžím ti minútu.|S touto rezervou som nerátal.|Štít v správnej sekunde. Nádhera.
Zase mi vychádzajú kladné čísla.|Ten dúšok mi vrátil pár minút.|Ďakujem. Už rozlíšim plus od mínusu.
Naše časy sa konečne stretli.|Súčet vyšiel lepšie než odhad.|Dvaja sme tú odchýlku trafili presne.
Podľa tvojho odhadu sme už doma.|Máš na to aj druhý výpočet?|Tú istotu by som rád videl v číslach.
Pozor, mieri na teba!|Máš málo času. Ustúp ku mne.|Vynechaj hrdinstvo, potrebujeme ťa.
Rezerva je teraz čisto teoretická.|Ešte dýcham. Počítam to dvakrát.|Taký malý zostatok som neplánoval.
Tentoraz nám to vyšlo aj bez zaokrúhľovania.|Môžem konečne zastaviť stopky?|Do výkazu napíšem tímovú prácu.
Minule som zle odhadol poradie.|Prepočítal som si vlastný postup.|Druhý pokus má krajšiu štatistiku.
`)
hero('aegis','protect','healed',`
Aj hranou štítu sa dá odpovedať.|Cítim ten úder až v ramene.|Tak. Teraz máme priestor.
Kryjem ťa. Dokonči to.|O môj štít sa môžeš oprieť.|Tu si v bezpečí.
Ďakujem, rameno už poslúcha.|To mi pomohlo udržať štít.|Dobre padne, keď niekto podrží aj mňa.
Držali sme spolu. Presne tak.|Na tvoj signál sa dá spoľahnúť.|Pekne sme sa vystriedali.
Hovor si. Ja tu zostávam.|Cez nás to budeš mať ťažké.|Chceš ich vystrašiť? Skús najprv mňa.
Sem, za moje rameno!|Zostaň pri mne. Vidím ťa.|Ustúp o krok, preberiem to.
Potrebujem na chvíľu vystriedať.|Štít držím, ale ruka slabne.|Teraz mi kryte bok.
Už môžeme spustiť štíty.|Skontrolujme, kto potrebuje pomoc.|Dobre ste mi kryli chrbát.
Viem, kde sme nechali medzeru.|Skúsime si lepšie rozdeliť krytie.|Pôjdem prvá. Držte sa blízko.
`)
hero('ember','protect','healed',`
A vraj sa tu nekúri.|Jejda. Pripieklo sa to.|Toto bola len malá iskra.
Kryjem ťa, pozor na obočie.|Za plameňom je dnes voľné miesto.|Tadiaľto ti už nikto nevbehne.
Uf, už mi nevrie krv.|Vďaka. Chvíľu sa zo mňa parilo.|Konečne niečo studené v tejto firme.
Takto sa rozdúchava oheň!|Ty pripravíš, ja pripečiem.|Toto nám v kuchynke nedovolia.
Skončil si? Chladne mi káva.|To malo znieť hrozivo?|Túto prednášku už poznám naspamäť.
Hej, od teba ruky preč!|Uhni, ide to rovno na teba!|Kroť sa, ešte ťa potrebujem!
Dobre, teraz by sa zišla voda.|Už idem na poslednú zápalku.|Fajn, tentoraz prijímam pomoc.
Tak a máme po porade.|Niekto cíti spálenú uzávierku?|Toto mi z platu nestrhnú.
Dnes mám kratšiu zápalnú šnúru.|Tak ešte raz, pekne za horúca.|Minule to chcelo viac korenia.
`)
hero('elixir','protected','heal',`
Malá dávka, výrazný účinok.|Takto chutí vlastná medicína.|To sérum má aj vedľajšie účinky.
Ďakujem, obe ruky mám plné.|Pod tým štítom sa dobre dýcha.|Aspoň som nič nevyliala.
Pomaly. Farba sa ti vracia.|Už je lepšie? Vidno to.|Trochu úľavy aj bez dovolenky.
Výborný pomer prísad.|Na toto si zapíšem recept.|Spolu nám to sadlo na kvapku.
Na taký tlak odporúčam voľno.|Skús si k tomu sadnúť.|Toľko zlosti nalačno?
Opatrne, už sa ledva držíš.|Vidím ťa. Zostaň na dosah.|Dýchaj so mnou, prosím.
Chvíľku, aj ja potrebujem vydýchnuť.|Tentoraz si nechám dúšok pre seba.|Môže mi niekto podržať fľaštičku?
Najprv vydýchnuť. Potom oslavovať.|Všetkým nalejem. Tentoraz do hrnčekov.|Dáme si spoločnú prestávku?
Dnes si lepšie rozdelíme dávky.|Minule som zabudla na vlastný pohár.|Skúsme to tentoraz bez naháňania.
`)
hero('oracle','protect','healed',`
Túto stopu som už kdesi videla.|Jedna z možností práve dopadla.|Zlé znamenie našlo adresáta.
V tejto chvíli ti patrí ochrana.|Hviezdy sa nad tebou spojili.|Tvoj tieň je na chvíľu pokojný.
Už vidím ďalej ako po dnešok.|Hmla pred očami ustupuje.|Túto chvíľu si rada zapamätám.
Naše cesty sa práve preťali.|Tak preto som videla dve stopy.|Obe znamenia do seba zapadli.
Aj istota má svoj tieň.|V tom príbehu chýba posledná strana.|Počujem v tom veľa strachu.
Nad tebou sa sťahujú mraky.|Pozri hore. Práve teraz.|Urob krok ku mne, kým môžeš.
Výhľad sa mi zužuje.|Teraz potrebujem vidieť len ďalší krok.|Ešte tu zostanem. Ak môžem.
Tak predsa viedla cesta tadiaľto.|Dnes ma prekvapenie potešilo.|Na chvíľu nechám zajtrajšok na pokoji.
Rovnaké dvere, iná možnosť.|Ten sen môžeme dokončiť inak.|Poznám začiatok. Ďalej uvidíme.
`)
hero('hex','protected','healed',`
Podčiarkla som podstatnú časť.|Dodatok vstúpil do platnosti.|Tá poznámka pod čiarou štípe, však?
Tvoj štít má lepšie krytie než zmluva.|Ďakujem, pečať by to odniesla.|Ochranná doložka v praxi.
Práve mi predĺžili platnosť.|Toto si píšem medzi výhody.|Už prečítam aj drobné písmo.
Spoločný podpis. Dvojnásobný problém.|Túto súhru si založím ako precedens.|Vo dvojici sme našli peknú medzeru.
Ktorý odsek ti dovoľuje vyhrážať sa?|Dáš mi tú hrozbu aj písomne?|Zapíšem si to ako dobrovoľné priznanie.
Pozor, chystá ti nepríjemný dodatok.|Ustúp. Táto výnimka bolí.|Drž sa, ešte potrebujem svedka.
Závet mám zatiaľ len v koncepte.|Môj prípad začína byť súrny.|Ešte ma nezatvárajte do knihy.
Prípad uzavretý bez odvolania.|Niekto tu dlhuje ospravedlnenie aj s prílohou.|Túto kapitolu som si vychutnala.
Našla som miesto na odvolanie.|Znova otvoríme nepríjemnú kapitolu.|Dnes čítam aj rub.
`)
hero('aurora','protect','heal',`
Vidíte tú medzierku? Trafila som ju!|Aj malý lúč sa dostal dnu.|Konečne sa nám rozjasnilo!
Kúsok svetla aj nad tebou.|Tu máš krídlo navyše.|Podržím ti svetlo nad hlavou.
Líca máš hneď jasnejšie.|Už sa ti vracia sila!|Takto sa mi páči tvoj úsmev.
Spolu sme rozsvietili celé poschodie!|Pozrite, čo sa nám podarilo!|Tvoja polovica tomu dodala lesk.
Aj v tom strašení počujem neistotu.|Tie mraky sa raz minú.|Stále máme jeden druhého.
Ešte kúsok, som pri tebe!|Vidím ťa aj cez tú tmu.|Poď bližšie, podelíme sa o miesto.
Zostaňte pri mne, prosím.|Aj malá iskrička mi teraz pomôže.|Ešte mi svitá nádej.
Toto si pripomenieme pri ťažšom dni.|Všimli ste si, ako sme zabrali?|Aké krásne ticho po búrke!
Máme ďalšie ráno na pokus.|Už vieme, čo nám išlo.|Začnime tým, čo sa podarilo.
`)
hero('volt','protect','healed',`
Preskočilo to! Videli ste?|Kontakt máme, poistky uvidíme.|Taký výboj ma vždy preberie!
Hromozvod drží, môžeš ísť!|Výboj som odviedla bokom.|Máš krytie, poď, poď!
Batérie sa mi prebrali.|To zabralo rýchlejšie než káva!|Už mi zase brnia prsty.
Spojené! Čo dáme ďalej?|To medzi nami pekne preskočilo.|Toto zapojenie si musím odfotiť!
Kým dohovoríš, vybijem sa.|Môžeš preskočiť na koniec?|Áno, áno, napätie rastie.
Pozor, letí to k tebe!|Rýchlo preč z dosahu!|Hej, ešte sa mi neodpájaj!
Blikám už len na červeno.|Potrebujem sekundu. Možno dve.|Teraz by som brala nabíjačku.
Vypli sme to! Už môžem skákať?|Kto ide so mnou po kávu?|Dobre, chvíľočku vydržím v pokoji.
Už môžeme? Teraz?|Mám nápad, tentoraz počkám na signál.|Ďalší pokus, plné napätie!
`)
hero('nexus','protect','heal',`
Pulz dorazil na správne miesto.|Aj podpora vie udrieť.|Správa prešla všetkými uzlami.
Si pod našou ochranou.|Sieť ťa zachytila. Pokračuj.|Tvoj úsek som pokryla.
Spojenie drží, sila sa ti vracia.|Trochu sme ti uľavili.|Tento uzol ti pomohol nadýchnuť sa.
Ďakujem za presné odovzdanie.|Konečne spolupracujú aj naše oddelenia.|Takú dohodu beriem aj bez zápisu.
Za nás všetkých hovoriť nemôžeš.|Najprv si vypočuj aj druhú stranu.|Tento návrh nemá našu podporu.
Ozvi sa, sme na príjme.|Preskupme sa bližšie k tebe.|Držíme ti miesto medzi nami.
Potrebujem, aby niekto prevzal môj úsek.|Strácam spojenie. Počujete ma?|Zostaneme spolu, dobre?
Každý tu mal svoj podiel.|Na obed rezervujem spoločný stôl.|Toto poďakovanie patrí celému tímu.
Dohodnime si tentoraz jasný signál.|Skúsime si rozdeliť prácu inak.|Vezmime to z druhého konca.
`)
hero('nox','protect','healed',`
Ostrie si našlo cestu.|Tichý rez. Čistý.|Tieň má hrany.
Schovaj sa sem.|Tieň ťa kryje.|Tu ťa prehliadne.
Vďaka. Zostávam tu.|Rana už mlčí.|Lepšie. Dlh ti vrátim.
Ticho nám pristane.|Jeden pohyb, dve stopy.|Dobré načasovanie. Očividne.
Skús to potichu.|Veľa slov. Málo ostria.|Ticho by znelo horšie.
K zemi. Hneď.|Vidí ťa. Ustúp.|Za mnou je miesto.
Už bledne aj tieň.|Ešte mám pulz.|Teraz kryte mňa.
Konečne je ticho.|Zhasnem po nás.|Čistá práca. Takmer.
Poznám túto tmu.|Dnes pôjdem bokom.|Znova. Bez príhovoru.
`)
