// id / earliest stage or confirmed win / prerequisites / term / short / detail / first public observation
export const sections=['Základy hry','Priebeh súboja','Energia','Karty a výber cieľa','Hrdinovia','Pasívne schopnosti','Ulti','Kombinácie','Odmeny','Špecializácie','Bossovia','Kuchynka','Zranenia a obnova','Obťažnosť','Ukladanie a návrat','Úspechy','Tajomstvá','Opakovaná hrateľnosť','Slovník pojmov','Časté otázky']
const groups=[
`
goal 1 -|Cieľ boja|Zníž zdravie bossa na nulu a udrž niekoho na nohách.|Ak padnú obe strany naraz, skontroluj výsledok. Remíza neposunie kampaň.|prvý vstup do boja
hand 1 -|Ruka|Karty patria hrdinom. Ich cenu platíš zo spoločnej energie.|Každá patrí konkrétnej postave. Názov, cena a opis ti povedia, čo môžeš spraviť teraz.|prvé rozdanie
detail 1 hand|Detail karty|Pred rozhodnutím si môžeš prečítať celý účinok.|Otvorenie detailu nič nespotrebuje. Rozlíš okamžitý účinok a vetu začínajúcu slovom „ak“.|otvorenie detailu
book 1 -|Kancelárska príručka|Objasnené pravidlá si môžeš prečítať aj neskôr.|V príručke sa objavujú aj témy, ktoré preskočíš. Poznatky o protivníkoch pribúdajú podľa toho, čo si zažil.|prvý prístup k príručke
silence 1 book|Tichý režim|Automatické vysvetlenia môžeš vypnúť.|Vlastné poznámky o objavoch zostanú. Vypnutie pomoci nezmení priebeh súboja.|nastavenie pomoci
`,`
intent 1 -|Avízo|Avízo ukazuje zámer bossa a zasiahnuté ciele.|Po zmene situácie ho skontroluj znova. Podmienená akcia môže mať iný následok než na začiatku ťahu.|prvé avízo
attack 1 hand|Priamy útok|Priamy zásah uberá najprv štít bossa.|Ak štít pohltí celý zásah, zdravie sa nemusí pohnúť. Výnimku uvádza opis konkrétnej karty.|prvý útok
defend 1 intent|Obrana|Štít pohltí zásah tomu, kto ho má.|Porovnaj avizovanú silu so štítom každého cieľa. Prebytok u jedného kolegu neprejde na druhého.|prvé ohrozenie
block 1 defend|Úplný blok|Úplný blok nastane, keď štít pokryje celý kladný zásah.|Pri zásahu za sedem a štíte za šesť jeden bod prenikne. Bez zásahu nevznikol blok.|prvý výsledok obrany
area 1 intent|Plošný zásah|Pri plošnom útoku je ohrozených viac hrdinov.|Sleduj jednotlivé ciele. Niektorým môže stačiť menší štít, iným ten istý zásah vezme posledné HP.|viac označených cieľov
end 1 hand|Koniec ťahu|Ukončením ťahu prenecháš priestor bossovi.|Kým potvrdíš koniec, skontroluj zostávajúcu energiu a avízo. Nemusíš minúť všetko.|možnosť odovzdať ťah
reset 1 end|Nový ťah|Bežná ochrana je dočasná.|Pri ďalšom rozdaní sa riaď novými hodnotami. Účinok s vlastným trvaním sa riadi opisom.|začiatok ďalšieho ťahu
`,`
energy 1 hand|Cena karty|Číslo na karte ukazuje, koľko energie zaplatíš.|Porovnaj cenu s energiou tímu. Po zaplatení zostane menej na ďalšie akcie toho istého ťahu.|prvá viditeľná cena
budget 1 energy|Rozpočet ťahu|Nevyužitá energia sa bežne neprenáša.|Nový ťah začne s vlastným prídelom. Dlhy, bonusy a pravidlá miestnosti ho môžu upraviť.|nový prídel
empty 1 energy|Posledná energia|Pri niektorých účinkoch záleží na zostatku po zaplatení.|Neskoršie doplnenie energie nemení stav v okamihu zaplatenia karty.|minutie posledného bodu
loan 1 energy|Dlh|Požičaná energia ti môže chýbať v ďalšom ťahu.|Pozri si prírastok aj záväzok. Čistý zisk teraz je prírastok po odpočítaní ceny karty.|vznik dlhu
cost 1 energy|Zmena ceny|Rozhoduje cena platná pri zahraní.|Zľava sa môže viazať na jedinú kartu alebo ťah. Prirážku od bossa skontroluj pred potvrdením.|zmena zobrazenej ceny
refund 2 pair|Bonusová energia|Po uzavretí dvojice sa môže vrátiť energia.|Rovnaká dvojica sa odmení raz za ťah. Spolu vrátia najviac dva body za ťah. Vrátenie nenabije ulti, nezruší dlh ani nezmení výsledok pri minutí poslednej energie.|potvrdené vrátenie
`,`
target 1 hand|Výber cieľa|Pri cielenej karte potvrď, komu má pomôcť alebo ublížiť.|Rozlišuj bossa, jednotlivého spojenca a celý tím. Vedľajší účinok môže mať vlastný cieľ.|otvorený výber cieľa
ally 1 target|Spojenecký cieľ|Pomoc jednému hrdinovi sa nerozdelí automaticky.|Skontroluj meno cieľa aj jeho chýbajúce zdravie. Karta pre celý tím má odlišné označenie.|výber spojenca
fire 1 hand|Horenie|Na konci ťahu zhorí jedna dávka aj cez štít bossa.|Na bossovi sleduj zostávajúce dávky. Odpálená dávka už nečaká na neskorší účinok.|prvá dávka
reflect 1 block|Odraz|Odraz vychádza z toho, čo obrana skutočne zachytila.|Štít bez útoku nevytvorí odrazené poškodenie. Strop odrazu nájdeš pri jeho zdroji.|prvé vyhodnotenie odrazu
draw 1 hand|Dobranie|Dobraním dostaneš kartu zo zásoby.|Pri plnej ruke alebo zákaze dobratia sa ďalšia karta nemusí zmestiť. Over výsledok na ruke.|dodatočné dobratie
discard 3 hand|Odhadzovanie|Odhodená karta už nie je v aktuálnej ruke.|Odlišuj ruku, zásobu a odhodené karty. Odhodenie počas boja ti nezmaže kartu z výbavy.|zobrazenie odhodených kariet
`,`
rescue w1 goal|Prvá záchrana|Oslobodil si postavu vybranú po prológu.|Výber určoval poradie. Ostatné väzenia sa otvárajú postupne a oslobodenú postavu poradie preskočí.|potvrdená záchrana
swap w1 rescue|Výmena hrdinu|Zachránený kolega môže dostať miesto v ďalšej zostave.|Pozri si zmenu dostupných kariet pred potvrdením. Samotná záchrana ešte nikoho nevyradí z tvojej trojice.|povolená zmena trojice
party 3 swap|Zloženie tímu|Do Inboxu vyber troch rôznych dostupných hrdinov.|Po dvoch záchranách je vás päť. Skontroluj zdravie, dostupnosť a výbavu. Prvá ruka sa ukáže až po potvrdení výberu.|príprava Inboxu
deck 3 party|Balíček|Zo zostavy vzniká spoločný balíček.|Každý člen prinesie tri vybavené karty. Na ruke naraz vidíš iba časť balíčka.|prehľad balíčka
bench w1 rescue|Rezerva|Kolegovia mimo zostavy čakajú v rezerve.|Ich bežné karty nemáš v ruke. Po návrate do zostavy zostávajú ich potvrdené vylepšenia zachované.|prvý hrdina mimo trojice
required 8 party|Povinná účasť|Pred ďalším stretnutím bude potrebná konkrétna kolegyňa.|Oznámenie vysvetlí jej úlohu. Zvyšné dve miesta vyberáš ty, povinná účasť platí aj pri opakovaní.|prvé upozornenie D4
`,`
passive 3 party|Pasívna schopnosť|Pasívna schopnosť sa spustí sama po splnení podmienky.|Nemusíš ju hrať ako kartu. Skontroluj, či jej majiteľ patrí do zostavy a môže sa zapojiť.|prvé vysvetlenie pasívky
trigger 3 passive|Spúšťač|Dôležité je, čo sa naozaj stalo.|Plánované liečenie a obnovené HP nemusia byť rovnaké. Over, čo spúšťa pasívnu schopnosť.|potvrdená reakcia
once 3 passive|Raz za ťah|Niektoré pasívne schopnosti reagujú iba na prvú vhodnú udalosť.|Ďalšia rovnaká akcia môže mať normálny účinok bez ďalšieho bonusu. Nový ťah obnoví limit.|vyčerpaný limit
delay 3 passive|Oneskorený účinok|Niektoré výhody sa prejavia až neskôr.|Rozlišuj okamih získania a začiatok ďalšieho ťahu. Cieľ musí stále spĺňať podmienku.|odložená reakcia
passiveHelp 3 passive|Kontrola pasívnej schopnosti|Pri zmene tímu si pozri, kedy nový člen pomáha.|Over, či spoluhráči dokážu splniť podmienku pasívnej schopnosti. Samotná prítomnosť nemusí stačiť.|detail pri zostave
`,`
charge 1 energy|Nabíjanie ulti|Skutočne zaplatená energia za karty nabíja spoločnú ulti.|Vrátenie energie samo nepridá náboj. Sleduj spoločný ukazovateľ po každej potvrdenej platbe.|prírastok náboja
ultimate 1 charge|Použitie ulti|Pri plnom nabití môžeš zvoliť ulti jedného živého hrdinu.|Skontroluj cenu a cieľ. Celý tím má v tomto boji jedno použitie, takže výber patrí tebe.|prvá legálna aktivácia
ultCost 1 charge|Plný ukazovateľ|Nabitie a energia sú dve rôzne podmienky.|Ak už nemáš dosť energie, plný ukazovateľ sám schopnosť nespustí. Pozri si aj dostupnosť cieľa.|nabitá, ale nedostupná ulti
ultAim 1 ultimate|Cieľ ulti|Pred potvrdením si over dosah vybranej schopnosti.|Útočná a tímová ulti môžu potrebovať odlišné potvrdenie. Náhľad ešte nie je aktivácia.|voľba cieľa ulti
spent 1 ultimate|Spotrebovaná ulti|Použitie uzavrelo spoločnú možnosť pre tento súboj.|Ďalší člen nemá samostatné nabitie. Pokračuj s kartami a účinkami, ktoré zostávajú dostupné.|potvrdenie ulti
`,`
pair 2 hand|Dvojica|Niektoré karty spolupracujú v určenom poradí v jednom ťahu.|Medzi nimi môžu byť aj iné karty. Dodatočný účinok môže vyžadovať tesnejšiu následnosť.|príležitosť spoznať dvojice
sequence 2 pair|Poradie|Na objav rozhoduje dokončené poradie v jednom ťahu.|Opačné poradie môže mať vlastnú hodnotu v boji, ale nepotvrdí ten istý postup.|prvá dokončená postupnosť
condition 2 sequence|Dodatočná podmienka|Objavil si postup, hoci jeho zvláštny účinok nenastal.|V zázname nájdeš podmienku. Pri účinku viazanom na zásah nestačí len vybrať správny cieľ.|postup bez účinku
chain 2 pair|Nadväzovanie|Koniec jednej dvojice môže byť začiatkom ďalšej.|Reťaz nemení spoločný limit vrátenej energie. Výsledok každej dvojice sa overuje samostatne.|dve nadväzujúce dvojice
rewardPair 2 pair fourth|Dvojica s odmenou|Aj dodatočná karta môže byť súčasťou dvojice.|Po zmene výbavy porovnaj už známe postupy. Odmenová karta nenahrádza pôvodnú kartu v recepte.|prvý objav s odmenou
`,`
reward w1 goal|Prvá odmena|Vylepši jednu kartu niekoho z víťaznej trojice.|Po Hydre vyberáš z deviatich základných kariet. Zachránený kolega sa pridá až po výhre. Vylepšenie zostáva aj v rezerve.|otvorená odmena
upgrade w1 reward|Vylepšenie|Vyššia úroveň mení konkrétny účinok karty.|Vedľa pôvodného opisu si pozri nový. Nie každá karta získa väčší zásah, môže sa zmeniť aj trvanie.|možnosť zvýšiť úroveň
fourth w2 reward|Štvrtá karta|Po druhej osobnej výhre získa hrdina štvrtú kartu.|Počíta sa účasť vo víťaznej trojici. Karta pribudne aj pri zastávke v kuchynke. Zatiaľ je neaktívna.|skutočne získaná dodatočná karta
equip w2 fourth|Výbava|Hrdina má v boji tri aktívne karty.|Mimo balíčka môžeš vlastnenú kartu vylepšiť a neskôr zaradiť. Každému hrdinovi ponechaj útok. Hex potrebuje aj zdroj kliatby.|odomknutá úprava výbavy
mulligan 2 hand|Úvodná výmena|Pred prvým pokusom proti Keeperovi môžeš naslepo vymeniť jednu kartu.|Môžeš si aj nechať celú ruku. Pri výmene ide odložená karta naspodok zásoby. Voľba sa uloží. Po prehre sa výmena neopakuje.|skutočne ponúknutá výmena
fragment w1 reward|Fragment|Fragment je samostatná súčasť výbavy s vlastným pravidlom.|Prečítaj si, čo ho spustí. Získanie fragmentu ešte nemusí znamenať, že je vybavený.|prvý sprístupnený fragment
slots w1 fragment|Miesta na fragmenty|Výbava má obmedzený počet miest.|Pri plnej výbave porovnaj účinok nového fragmentu s tým, o ktorý výmenou prídeš.|výber fragmentu
`,`
branch w7 upgrade|Špecializácia|Od siedmej výhry pri prechode z II na III vyber jednu z dvoch vetiev.|Porovnaj ich podmienky s tým, ako kartu používaš. Aktívna je vždy len jedna vetva.|prvá reálna ponuka III
variant w7 branch|Vetvy A a B|Špecializácia upraví účinok existujúcej karty.|Názov karty a jej miesto v známych kombináciách zostávajú. Rozhoduje text vybratej vetvy.|porovnanie vetiev
respec w9 branch kitchen|Zmena vetvy|Po 9. a 12. výhre môžeš v kuchynke bezplatne zmeniť špecializáciu.|Platí aj pre už vylepšenú kartu v rezerve. Zmenou sa neodomkne druhá súčasne aktívna vetva.|voľná kuchynka s III
temp 9 required|Dočasné posilnenie|Zvýraznená úroveň môže platiť len na tento pokus.|Pri povinnej hrdinke skontroluj pôvod vylepšenia. Dočasný účinok nemení trvalú ponuku odmien.|dočasná úroveň potvrdená enginom
reserveUp w9 bench|Vylepšenie rezervy|Jedna základná karta mimo víťaznej trojice získala II.|Ide o automatický zápis. Pri ďalšom výbere zostavy si ho môžeš overiť pri majiteľovi karty.|automatické vylepšenie
`,
`
arena 1 intent|Pravidlo arény|Miestnosť môže zmeniť priebeh útoku.|Všímaj si verejný stav arény pri avíze. Rozhoduje práve zobrazené pravidlo, nie spomienka na predošlý pokus.|pozorované pravidlo
phase 2 intent|Nová fáza|Boss zmenil správanie. Prečítaj si nové avízo.|Doterajší rytmus nemusí pokračovať. Zisti, čo sa zmenilo pri cieli alebo pri podmienke útoku.|potvrdený prechod
power 9 required|Príbehová schopnosť|V tomto stretnutí môžeš zasiahnuť aj osobitnou schopnosťou.|Použitie potvrdzuješ ručne. Počkaj na platnú príležitosť, účinok vysvetľuje jej vlastný opis.|dostupnosť zásahu
pressure 1 intent|Rastúci tlak|Pri dlhšom boji sa môže zvýšiť hrozba.|Sleduj aktualizovanú silu útoku. Prepočítaná hodnota v avíze už zahŕňa prejavenú zmenu.|potvrdené zosilnenie
support 15 party|Podpora spoza bojiska|Pôvodná trojica zostáva na bojisku. Ostatní pomáhajú zvonka.|Dvaja kolegovia poskytnú karty a ďalší pasívnu schopnosť. Ďalší štyria pomáhajú v príbehu.|príchod podpory
protocol 15 support|Posledný protokol|Pri nabíjaní sleduj stav protokolu a jeho postup.|Po prerušení sa rytmus zmení. Porovnaj potvrdený výsledok s predošlým avízom.|prvé nabíjanie protokolu
`,`
kitchen w3 -|Prestávka|V kuchynke sa všetci dostupní hrdinovia zotavia.|Po vstupnej scéne môžeš skúmať okolie a pripraviť tím. Odchod potvrdíš pri dverách.|vstup do C2
pan w3 kitchen|Rozhliadnutie|Potiahnutím do strany sa dostaneš k ďalším častiam kuchynky.|Pri hľadaní kolegu prejdi od linky cez stôl až ku dverám. Miesta sa pri ďalšej návšteve menia.|prvý voľný pohľad
personal w3 kitchen|Osobný rozhovor|Rozhovory sú dobrovoľné. Môžeš sa k nim vrátiť.|Neskôr zachránená postava má dostupné aj staršie časti v správnom poradí. Ďalšiu nemusíš čítať hneď.|ponuka rozhovoru
ambient w3 kitchen|Reči pri káve|Kolegovia môžu začať krátky rozhovor aj sami.|Ak potrebuješ pokoj, môžeš ich stíšiť. Zmeškaná poznámka ti nevezme odmenu za súboj.|prvé spontánne slovo
leave w3 kitchen|Odchod|Pred odchodom potvrď zostavu.|Pri dverách ešte môžeš skontrolovať výbavu a oznam o ďalšom stretnutí. Rozhovory nie sú podmienkou odchodu.|príprava odchodu
`,`
hp 1 -|Zdravie|HP ukazujú, koľko poškodenia hrdina ešte znesie.|Štít a zdravie sa sledujú zvlášť. Liečenie doplní HP len po ich aktuálny strop.|prvá strata zdravia
down 1 hp|Vyradenie|Hrdina bez HP už v boji nemôže hrať svoje karty.|Kým niekto z tímu zostáva na nohách, súboj môže pokračovať. Skontroluj dostupných členov.|prvé vyradenie
wound w1 hp|Zranenie|Po páde môže klesnúť dostupné maximum zdravia.|Staršie zranenie obmedzí zdravie, stále však môžeš hrdinu vybrať. Kto padol u Keepera, do Inboxu nenastúpi.|potvrdené zranenie
heal w1 goal|Obnova po výhre|Po víťazstve sa obnoví polovica chýbajúceho zdravia preživších.|Po Keeperovi získajú aj náhradníci ďalšie 4 HP. Home Office pridá účastníkom po oboch úvodných bojoch 2 HP. Bonusy vynechajú práve vyradených a rešpektujú strop.|vyúčtovanie obnovy
revive w3 kitchen|Návrat kolegov|Kuchynka vráti aj vyradené postavy.|Obnoví plné zdravie a odstráni zranenia aj v rezerve. Vyberáš zo všetkých zachránených.|potvrdené zotavenie
aid 1 -|Pomoc po prehre|Pri opakovaní si môžeš vybrať aj pokus bez pomoci.|V úvodných bojoch môže ísť o zdravie, kartu v prvej ruke alebo energiu v prvom ťahu. Prečítaj si, čo sa tentoraz zmenilo. Zmluva ostáva rovnaká.|potvrdená pomoc na nový pokus
`,`
contract 1 -|Pracovná zmluva|Zmluva určuje obťažnosť kampane.|Home Office je miernejší, Pracovný deň je základ a Nadčasy sú náročnejšie. Príbeh ostáva spoločný.|voľba obťažnosti
scale 1 contract|Sila protivníka|Čísla v avíze už zohľadňujú tvoju zmluvu.|Pri porovnaní s iným priechodom skontroluj obťažnosť. K zobrazenému zásahu už nepripočítavaj ďalšiu úpravu.|zobrazený upravený útok
retry 1 goal|Nový pokus|Prehra automaticky nezníži obťažnosť.|Opakovanie začne ďalší pokus proti rovnakému súperovi. Prehrou sa nevytvorí odmena za víťazstvo.|prehra
difficulty w3 kitchen contract|Zmena zmluvy|Po štarte zmeníš obťažnosť bezplatne v kuchynke.|Zvoľ novú zmluvu pred odchodom. Nepreráta sa tým spätne skončený súboj.|voľná zmena zmluvy
lowest w3 difficulty|Najnižšia obťažnosť|Úspech za obťažnosť zohľadní najnižšiu použitú zmluvu.|Ak si časť kampane prešiel na ľahšej zmluve, neskoršie zvýšenie túto časť nevymaže.|potvrdenie zmeny
`,`
save 1 -|Automatické uloženie|Potvrdené rozhodnutie sa uloží s postupom.|Pri prerušení pokračuj z posledného úspešného zápisu. Nedokončený náhľad ešte nie je voľba.|potvrdený zápis
slot 1 save|Pozícia kampane|Každá pozícia uchováva vlastný priechod.|Pred pokračovaním porovnaj tím, zmluvu a miesto posledného uloženia. Spoločná zbierka nie je druhý priechod.|správa pozícií
resume 1 save|Pokračovanie|Obnova rozbehnutého súboja pokračuje v tom istom pokuse.|Uložené rozhodnutia už platia. Načítanie znova neminie energiu ani nepridá ďalšiu odmenu.|obnova pokusu
rollback w3 save kitchen|Návrat do kuchynky|Pred návratom si prečítaj, o ktorý postup prídeš.|Zrušením návratu ostaneš tu. Potvrdením sa vrátiš k poslednej uloženej prestávke, bez opakovania jej odmeny.|náhľad straty
transfer 1 save|Prenos medzi zariadeniami|Pred importom over pôvod a dátum zálohy.|Porovnaj uloženú kampaň so svojou. Kým neoveríš úspešný prenos, nechaj si bezpečnú kópiu.|dostupný export
`,`
profile 1 -|Osobný spis|Spis zhromažďuje tvoje objavy a úspechy.|Jednotlivé kampane majú vlastné zostavy. Zbierky profilu môžu rásť naprieč pozíciami.|prvý prístup k spisu
badge 1 profile|Úspech|Pečiatka potvrdzuje splnenú podmienku.|Počas boja sa nemusíš zastaviť. Detail získaného úspechu nájdeš v spise aj neskôr.|prvá pečiatka
milestone 1 badge|Míľnik|Nové úspechy približujú ďalšiu odmenu v spise.|Počíta sa každý odlišný úspech. Opakovanie už získanej pečiatky počet nezvýši.|sprístupnený míľnik
style 1 milestone|Vzhľad|Odmena za vzhľad nemení bojové hodnoty.|Vyskúšaj ju bez zmeny zostavy. Návrat k pôvodnému vzhľadu nezruší úspech.|získaná kozmetická odmena
record 1 profile|Osobný rekord|Výsledok porovnávaj v rámci rovnakých pravidiel.|Režim, zmluva a zostava môžu zmeniť náročnosť aj pri rovnakom mene bossa.|uložený výsledok
`,`
object w3 kitchen|Predmety|Preskúmaj aj veci mimo stola.|Reakcia môže závisieť od návštevy aj prítomnosti konkrétneho kolegu. Druhý pohľad niekedy prezradí viac.|preskúmaný predmet
document 1 profile|Utajený dokument|Nájdenú prílohu si môžeš otvoriť v spise.|Preskúmanie predmetu a získanie dokumentu sú dva kroky. Otvorenie už nájdenej strany nepridá kópiu.|potvrdený nález
pages 1 document|Poradie strán|Niektoré stránky čakajú na predchádzajúcu časť spisu.|Ak sa nález ešte nedá prečítať, skontroluj poradie. Neskôr sa k nemu môžeš vrátiť.|medzera v spise
secret 2 sequence|Skrytá súhra|Objavený postup nájdeš medzi zaznamenanými kombináciami.|Presné poradie sa zapíše až po objavení. V jednom boji sa uplatní len prvá tajná trojica. Energiu navyše nedáva.|potvrdený objav trojice
bonus 1 milestone|Bonusová scéna|Odomknutý príbeh môžeš prehrať samostatne.|Aj neskôr získaná odmena zostane dostupná. Prehranie scény neprepisuje výsledok kampane.|skutočne dostupná scéna
`,`
archive end -|Archív nočných môr|Po titulkoch máš prístup k ďalším spôsobom hrania.|Vyber si odomknutý režim. Uloženú kampaň tým nezačneš odznova.|prístup do archívu
free end archive|Voľný súboj|Môžeš vyskúšať inú zostavu bez príbehového obmedzenia.|V tomto režime nie je povinná príbehová hrdinka. Výsledok ti nepreskočí kapitolu kampane.|voľná aréna
challenge end archive|Výzva|Prečítaj si osobitnú podmienku úspechu.|Výhra v boji sama nemusí stačiť. Pri ďalšom pokuse si pozri, ktorá časť zadania zostala nesplnená.|otvorená výzva
rush end archive|Uzávierka|Vyber si sériu troch, piatich alebo pätnástich súperov.|Pred začiatkom skontroluj dĺžku série. Výsledok patrí do tohto režimu, nie do príbehovej trasy.|ponuka série
daily end archive|Denná výzva|V rovnaký deň a v rovnakej verzii hry platí rovnaké zadanie.|Pri porovnaní s kolegom si over dátum aj verziu. Výsledok možno zdieľať bez prenosu uloženia.|dostupné denné zadanie
again end archive|Nová kampaň|Nový priechod začne so základnými kartami.|Získané zbierky profilu ostanú. Pred štartom si skontroluj, ktorú pozíciu používaš.|ponuka nového priechodu
`,`
ward 1 attack|Štít bossa|Dočasná ochrana bossa znižuje priamy zásah.|Ak časť zásahu prešla, v zázname uvidíš zvlášť pohltenú časť a stratené HP.|štít protivníka
cap 1 hp|Strop|Strop je najvyššia prípustná hodnota.|Pri liečení nad strop spravidla časť účinku prepadne. Premenu prebytku musí uvádzať karta.|prvý prebytok
curse 2 hand|Kliatba|Kliatba je stav na cieli, ktorý využívajú niektoré karty.|Over zostávajúce trvanie. Účinok vyžadujúci už prekliaty cieľ sa posudzuje pred jeho obnovením.|potvrdená kliatba
weak 1 intent|Oslabenie|Oslabenie znižuje silu protivníkovho útoku.|Sleduj upravené avízo. Odlišuj zníženie hrozby pred zásahom od jej zachytenia štítom.|upravená sila po oslabení
direct 1 attack|Priamy zásah|Priame poškodenie pochádza zo samotného úderu.|Dávka ohňa alebo odraz sú samostatné udalosti. Pri kopírovaní rozhoduje, ktorý druh uvádza opis.|potvrdený priamy zásah
`,`
whyTarget 1 target|Prečo sa zmenil cieľ?|Zámer môže závisieť od poslednej akcie.|Pri pohyblivom cieli porovnaj označenie pred akciou a po nej. Predchádzajúca predpoveď už nemusí platiť.|potvrdená zmena cieľa
whyCard 1 energy|Prečo karta nejde zahrať?|Skontroluj cenu, dostupnosť majiteľa a povolený cieľ.|Ak máš dosť energie, môže chýbať vhodný príjemca alebo platiť obmedzenie arény.|zamietnutá akcia
whyHeal 1 hp|Prečo liečenie nepomohlo?|Skontroluj, koľko zdravia skutočne chýbalo.|Ak mal príjemca plné HP, bežné liečenie ich nezvýši. Pri automatickom cieli over meno príjemcu.|nulová obnova
whyBonus 2 refund|Prečo dvojica nevrátila energiu?|Pozri si záznam potvrdených vrátení za tento ťah.|Over, či už rovnaká dvojica dostala bonus alebo či bol dosiahnutý spoločný limit.|potvrdený limit
whyChoice w1 reward|Prečo chýba zachránená postava v odmene?|Pri ponuke pre víťaznú zostavu rozhoduje účasť v skončenom boji.|Hrdina zachránený až po súboji ešte nebol jeho účastníkom. Pozri si dostupné možnosti ďalšej zostavy.|odmena obmedzená na účastníkov
`]
export const map=groups.flatMap((rows,i)=>rows.trim().split('\n').map(row=>{
 const [key,title,short,long,when]=row.split('|')
 const [id,first,...needs]=key.split(' ')
 const won=first.startsWith('w')
 const stage=first==='end'?15:Number(won?first.slice(1):first)
 const unlock={signal:id,stage,wins:won?stage:0,credits:first==='end',feature:id==='mulligan'?'keeperSwap':null}
 return {id,title,category:i+1,first,needs:needs.filter(v=>v!=='-'),when,short,long,unlock,
   repeat:['intent','defend','end','charge','target','energy','pair'].includes(id)?'oneObservedMistake':'manual'}
}))
export const topics=new Map(map.map(t=>[t.id,t]))
export function allowed(id,state){
 const u=topics.get(id)?.unlock
 return !!u&&Number.isInteger(state.stage)&&state.stage>=u.stage&&state.stage<=15&&
   Number.isInteger(state.wins)&&state.wins>=u.wins&&state.wins<=state.stage&&
   (!u.credits||state.credits===true)&&(!u.feature||state.features?.[u.feature]===true)
}
