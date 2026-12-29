# K1.1 · Kniha kúziel

Návrh na rozhodnutie z 29. 12. 2026. **Schválený princíp je, že na poradí zahrania kariet záleží.** Pri rovnakých kartách má hráč dôvod upraviť poradie podľa oznámenej akcie bossa. Nadväzuje na [prvú štúdiu K1](K1_MOZNOSTI.md). Požiadavka je jedna vlastná ultimátka pre každého hrdinu. Zvažujeme aj jednu pasívku od vstupu do tímu. Názvy, hodnoty, spoločné nabitie a vetvenie odmien sú návrhy. Nič sa nezavádza do hry. Počet kariet v ruke, v balíku aj v zbierke je otvorený. Súčasných 16 kariet je testovacích.

## Skúška logiky · rovnaké karty, iný zámer Hydry

Modelová situácia po záchrane Aurory. Zostávajú 3 energie, každá z troch kariet stojí 1. Prvá úloha je nestratiť HP. Druhá je zároveň zraniť Hydru. Hráč má vedieť odvodiť správne poradie z viditeľných účinkov a avíza bossa.

1. **Výdych za 8 na každého.** Rezervná kapacita na Auroru → Rozptyl svetla → Korekcia odchýlky. Aurora mala 8 ešte pred svojou kartou, preto presunie po 4 spojencom a jej pasívka pridá každému 1. Štíty 5 / 7 / 5 proti zásahom 5 / 5 / 5. Pri opačnom poradí prvých dvoch kariet stratí tím 10 HP.
2. **Úder za 13 na Auroru.** Rozptyl svetla → Rezervná kapacita → Korekcia odchýlky. Aurora si všetkých 14 štítu ponechá a čelí zásahu za 10. Poradie z prvého príkladu by ju stálo 3 HP.
3. **V oboch prípadoch** Chronos spotrebuje poslednú energiu a pridá 2 poškodenia. Ak zahrá skôr, tím sa môže ubrániť, no bez protiúderu. Úspešný blok Aurory prinesie do ďalšieho ťahu 1 energiu navyše a Pamäť kryštálu dá Aegis 2 štítu.

## Spoločný jazyk kúziel

Karty sa prepájajú cez stav cieľa, typ akcie a poradie. Hráč si nemá pamätať tajné dvojice. Základný účinok funguje samostatne. Napríklad štít možno premeniť na protiútok, budúcu energiu alebo bezpečie pre celý tím. Tú istú značku dokáže vytvoriť Chronos aj Hex.

- **Pripraviť a využiť.** Štít umožní odplatu aj získanie energie. Značka posilní sériu zásahov. Horenie môžeš nechať pôsobiť alebo ho vyhodnotiť vopred. Alternatívna príprava má rovnaké pravidlo bez ohľadu na meno hrdinu.
- **Čo je úplný blok.** Najprv urči cieľ, potom oslab útok, až potom použi štít. Úplný blok vyžaduje kladný zásah po oslabení a nulovú stratu HP. Útok znížený na nulu ani tvorba štítu odplatu nespustia. Na jeden cieľ počítaj najviac jeden blok za akciu.
- **Čo vydrží do ďalšieho ťahu.** Štíty hrdinov po akcii bossa zaniknú, ak text výslovne neurčí prenos. Oslabenie najbližšieho útoku čaká aj cez obrannú akciu, jednorazová pečať vyhodnotí iba oznámenú akciu. Z oslabení platí najsilnejšie. Rovnaké značky sa nesčítavajú.
- **Oheň a zásahy.** Horenie ide priamo do HP pred akciou bossa. Dávky sa radia za seba, najviac štyri. Bežne sa spustí jedna za ťah. Ak boss padne, už nekoná. Číslo poškodenia v príkladoch je sila celej kombinácie pred obmedzením zvyšnými HP. Priame zásahy a odplaty najprv míňajú jeho štít. Značku spotrebuje iba priame útočné kúzlo, nikdy pasívka ani horenie.
- **Bez nekonečných kôl.** Ďalší prenos nevzniká z preneseného účinku. Prenosy môžu raz splniť podmienku pasívky, samy sa ďalej nekopírujú. Pasívky neaktivujú ďalšie pasívky. Odplata nespustí novú odplatu. Pri zhode rozhodne poradie v zostave.
- **Čo vidí hráč.** Pred potvrdením ukáž konečný zásah, skutočný zisk HP, cieľ, zostávajúci štít aj bonus za splnenú podmienku. Pri podržaní ukáž obsadené miesto v ďalšej ruke. Efekty nevyžadujú klikanie počas animácie.

## Príklady bežných kariet

Počet príkladov na hrdinu nepredpisuje jeho balík. Nižšie sú výsledné hodnoty bez ďalšieho pripočítania ATK.

| Hrdina | Kúzlo | Cena | Typ | Účinok |
|---|---|---|---|---|
| Chronos | Korekcia odchýlky | 1 | Oslabenie | Najbližší útok bossa spôsobí o 3 menej každému zasiahnutému. |
| Chronos | Predčasná uzávierka | 2 | Spotrebovanie | Zásah za 10. Potom naraz vyhodnoť a zruš všetky zvyšné dávky horenia. |
| Chronos | Kontrolný súčet | 1 | Označenie | Zásah za 4. Označ bossa do konca ťahu. Ďalšie útočné kúzlo pridá 2 k prvým trom priamym zásahom, aj keď je to ulti. |
| Aegis | Hromadná záloha | 2 | Plošná obrana | Každému daj 5 štítu. |
| Aegis | Rezervná kapacita | 1 | Zásoba energie | Daj spojencovi 8 štítu. Ak úplne zablokuje útok, tím začne ďalší ťah s 1 energiou navyše. Najviac raz za ťah. |
| Aegis | Zastupovanie | 1 | Presmerovanie | Aegis získa 7 štítu a prevezme najbližší útok na jediného hrdinu v tomto ťahu. Pri plošnom útoku chráni len seba. |
| Ember | Prehriatie | 2 | Horenie | Pred nasledujúcimi dvoma akciami bossa spôsob po 6 cez štít. |
| Ember | Tepelná poistka | 1 | Odplata | Zásah za 4. Po akcii bossa vráť 3 za každého hrdinu s úplným blokom, najviac 9. |
| Elixir | Prenos zostatku | 1 | Premena | Obnov až 8 HP jednému spojencovi. Zvyšok do 8 sa zmení na štít. |
| Elixir | Čistenie dát | 1 | Očista | Vylieč 4 HP a odstráň najstarší negatívny efekt cieľa. Ak žiadny nemá, pridaj mu 3 štítu. |
| Oracle | Predikčný model | 1 | Príprava ruky | Z vrchných dvoch kariet si vezmi jednu. Druhú nechaj navrchu alebo presuň naspodok. |
| Hex | Sankčná doložka | 1 | Reakcia | Na najbližšiu akciu. Pri útoku uber 3 z každého zásahu. Pri vytvorení štítu ukradni až 8 z nového štítu vybranému spojencovi na ďalší ťah. |
| Hex | Chybový kód | 1 | Označenie | Oslab nasledujúci útok o 2 a označ bossa rovnako ako Kontrolný súčet. |
| Aurora | Rozptyl svetla | 1 | Rozdelenie | Aurora získa 6 štítu. Ak mala už pred kúzlom aspoň 8 štítu, presunie z nich po 4 každému ďalšiemu živému hrdinovi. |
| Volt | Reťazový prepočet | 2 | Reťazenie | Zásah za 4. Zopakuj za každého ďalšieho hrdinu, ktorý už v tomto ťahu zahral bežnú kartu. Najviac tri zásahy spolu. |
| Nexus | Zdieľané oprávnenia | 1 | Prepojenie | Cieľ dostane 5 štítu. Polovicu najbližšieho skutočného priameho liečenia tohto cieľa v tomto ťahu dostane aj iný spojenec s najnižším percentom HP. Zaokrúhli nadol. |
| Nox | Skrytá položka | 1 | Podržanie | Zásah za 7. Ak kartu raz podržíš do nasledujúceho ťahu, udrie dvakrát. Zaberie jedno miesto v novej ruke. |

## Pasívka a ultimátka každého hrdinu

Každý hrdina má pri vstupe do zostavy automaticky jednu pasívku a jednu vlastnú ultimátku. Obe sú mimo balíka, bez náhodného ťahania. V prvom návrhu sa nevylepšujú. Padlý hrdina nespúšťa nové schopnosti.

### Chronos · Výpočty a poradie

- **Pasívka – Presný súčet.** Ak bežná karta Chronosa minie posledný bod energie, pridá k nej úder za 2. Raz za ťah.
- **Ulti – Veľká uzávierka.** Zásah za 16. Pridaj 5 za každého iného hrdinu, ktorý už v tomto ťahu zahral bežnú kartu. Najviac 26.
- Začni dvoma lacnými kartami spojencov. Ak potrebuješ útočiť okamžite, stačí ti aj základných 16.
- Námet na animáciu. Čísla z oboch dlaní sa zoradia do dvoch stĺpcov. Za každého spojenca sa rozsvieti ďalší riadok. Súčet sa zrúti do jediného červeného lúča.

### Aegis · Štít a presmerovanie

- **Pasívka – Pamäť kryštálu.** Po aspoň jednom úplnom bloku v tíme získa Aegis na začiatku ďalšieho ťahu 2 štítu. Aj pri troch blokoch iba raz.
- **Ulti – Nedobytný archív.** Každý dostane 12 štítu. Po najbližšom útoku bossa odraz polovicu skutočne pohlteného poškodenia, najviac 12 spolu.
- Pri výdychu za 8 na každého kryštál pohltí 24 a vráti 12. Proti posilňovaniu bossa si nabitie radšej nechaj.
- Námet na animáciu. Úlomky z dlane vytvoria tri kryštálové steny. Na mieste zásahu sa zlomia a vrátia časť energie po dráhe útoku.

### Ember · Horenie a odveta

- **Pasívka – Žeravé jadro.** Prvá dávka horenia v každom ťahu spôsobí o 2 viac. Platí aj pri predčasnom odpálení.
- **Ulti – Kolaps serverovne.** Zásah za 14 a dve dávky horenia po 6. Ak už boss horí, pridaj obe dávky za existujúce až po strop štyroch.
- Proti štítu nechaj oheň pracovať. Pre okamžité dorazenie použi po ultimátke Predčasnú uzávierku.
- Námet na animáciu. Ember stiahne iskry z okolia do oboch dlaní a vrhne žeravé jadro. Dve tepelné vlny zostanú na cieli ako odpočet.

### Elixir · Liečenie a prebytok

- **Pasívka – Druhá dávka.** Prvý hrdina, ktorému v tomto ťahu priame liečenie obnovilo aspoň 1 HP, dostane na začiatku ďalšieho ťahu ďalšie 2 HP, ak žije.
- **Ulti – Núdzová obnova.** Každému živému hrdinovi doplní 9 HP a odstráni jeden najstarší negatívny efekt. Prebytok premení na najviac 5 štítu na osobu.
- Zranených pripravíš na ďalší zásah a zdraví môžu cez štít spustiť odplatu. Padlých nevzkriesi.
- Námet na animáciu. Elixir otvorí fľaštičku. Tri zelené prúdy sledujú zranených a prebytok sa uzavrie do priesvitných plátov.

### Oracle · Predvídanie a výber

- **Pasívka – Výhľad.** Okrem aktuálneho zámeru vidíš aj druh nasledujúcej plánovanej akcie bossa. Pri zmene fázy sa predpoveď prepočíta.
- **Ulti – Alternatívny scenár.** Najbližší útok oslabí o 6 na cieľ. Z vrchných štyroch kariet vyber až dve do ruky. Prvá z nich zahraná teraz stojí o 1 menej.
- Dohľadaj štít proti silnému úderu alebo dve časti komba. Na zľavnenú kartu sa započíta len zaplatená energia.
- Námet na animáciu. Kryštál rozdelí svetlo na štyri možné budúcnosti. Po voľbe sa dve zhmotnia v ruke a ostatné pohasnú.

### Hex · Kliatby a krádež

- **Pasívka – Malé písmo.** Prvýkrát za ťah, keď tím oslabí útok alebo ukradne štít, boss stratí priamo 2 HP.
- **Ulti – Výpovedná doložka.** Zasiahne za 12 a na jednu akciu zapečatí bossa. Pri útoku uberie 7 z každého zásahu. Pri tvorbe štítu prenesie až 12 z nového štítu vybranému spojencovi na ďalší ťah.
- Pri avizovanom štíte skombinuj pečať s podržanou dýkou Nox. Pri výdychu oceníš zníženie všetkých troch zásahov.
- Námet na animáciu. Zo zamknutej knihy vystúpia ružové runy. Na bossovi sa zatvorí pečať, ktorá pri jeho akcii praskne.

### Aurora · Svetlo a rozdelenie ochrany

- **Pasívka – Lom svetla.** Keď jedno kúzlo poskytne štít naraz aspoň dvom hrdinom, každý jeho príjemca dostane o 1 viac. Raz za ťah.
- **Ulti – Polárna žiara.** Okamžite a na začiatku ďalšieho ťahu dá každému 6 štítu. Pri každej vlne vylieči hrdinu s najnižším percentom HP o 4.
- Dve menšie vlny sú výhodné proti sérii útokov. Na jediný veľký zásah je lepší archív Aegis.
- Námet na animáciu. Slnečný kruh sa otvorí nad tímom. Po prvej vlne ostane tenký prstenec, ktorý sa v ďalšom ťahu znovu rozžiari.

### Volt · Elektrina a súhra

- **Pasívka – Uzavretý okruh.** Keď všetci traja rôzni hrdinovia zahrajú v jednom ťahu aspoň jednu bežnú kartu, vyšle samostatný výboj za 3. Raz za ťah.
- **Ulti – Kaskádový výpadok.** Štyri samostatné zásahy po 5. Ak už v tomto ťahu hrali obaja ďalší hrdinovia bežné karty, pridá piaty.
- Označ cieľ pred búrkou. Bonus značky dostanú najviac prvé tri výboje.
- Námet na animáciu. Záblesky preskočia medzi spojencami. Na jedinom cieli sa vetvia a dopadnú naň v rýchlom slede.

### Nexus · Prepojenie a podpora

- **Pasívka – Synchronizácia.** Keď sa v tom istom ťahu obnoví HP dvom rôznym hrdinom, prví dvaja dostanú po 2 štítu. Raz za ťah.
- **Ulti – Zrkadlová sieť.** Každý dostane 4 štítu. Najbližšie priame liečenie alebo štít na jediný cieľ v tomto ťahu poskytne rovnaký základ aj ostatným, najviac 8 každému.
- Spoj s Rezervnou kapacitou pre skupinové krytie. Podmienka energie zostane iba pôvodnému cieľu.
- Námet na animáciu. Hrot palice spojí troch hrdinov svetelnými vláknami. Najbližšia vlna pomoci sa rozdelí do oboch vetiev.

### Nox · Dýky a načasovanie

- **Pasívka – Slepý uhol.** Prvý zásah Nox za ťah, pred ktorým boss nemá štít, spôsobí o 2 viac.
- **Ulti – Vymazanie stopy.** Prvá dýka odstráni až 10 štítu. Druhá udrie za 18 a pridá 6, ak bol boss už pred prvou dýkou bez štítu.
- Štít môžeš nechať preraziť prvou dýkou alebo ho vopred odstrániť inou kartou a získať plný bonus.
- Námet na animáciu. Dýky zanechajú dva fialové rezy. Prvý odlúpne štít a druhý pretne odkrytý cieľ v opačnom smere.

Každá prijatá karta potrebuje vlastnú rozpoznateľnú animáciu. Pre ulti navrhujeme tri siluety od nabíjania cez zoslanie po dopad. K1.1 nič nevyrába ani neschvaľuje. A0 až A2, R2.1 a R2.2 zostávajú v platnosti. Bez zmien zvuku.

## Cena a dostupnosť ulti

| Možnosť | Cena | Dôsledok |
|---|---|---|
| Drahá karta | 4 energie a miesto v ruke | Silný ťah, ale schopnosť môže prísť neskoro alebo zabrať miesto potrebnej obrane. Pri štandardných štyroch energiách nezostane nič na prípravu. |
| Osobné nabíjanie | Vlastný ukazovateľ každého hrdinu | Podporí špecializovanú zostavu. Pri náhodnom ťahaní môže mať obranca prázdny ukazovateľ práve vtedy, keď ho najviac potrebuješ. Hráč sleduje tri zdroje. |
| Spoločné nabíjanie | 6 bodov tímu a 2 energie | Každý živý hrdina má vlastnú ultimátku mimo balíka. Keď je ukazovateľ plný, vyberieš jednu z nich. Šetríš rozhodnutie na vhodné avízo. Stratíš možnosť použiť druhú okamžite. |

Odporúčam vyskúšať spoločné nabíjanie. Štandard v príkladoch sú štyri energie za ťah.

- Každý boj začína na 0 zo 6. Za bod energie skutočne zaplatenej za bežnú kartu získa tím 1 bod. Obrana a liečenie majú rovnakú váhu ako útok.
- Nabitie sa prenáša medzi ťahmi, pri šiestich sa zastaví. Body navyše prepadnú. Smrť hrdinu nezruší tímové nabitie, ale jeho ulti už nie je dostupná.
- Pri 6 zo 6 a aspoň 2 energiách môžeš zvoliť jednu ulti žijúceho hrdinu. Platíš 2 energie aj celé nabitie. Najviac jedna ulti za ťah. Jej cena, pasívky, kópie, bezplatné karty ani jednotlivé zásahy nič nenabíjajú.
- V prvom ťahu minieš 4 energie na karty. V druhom stačia dve ďalšie, potom ti ešte 2 zostanú na ulti. Ak si minul len 3 a 3, ukazovateľ je plný, ale zostáva iba 1 energia. Počkáš na tretí ťah.
- Na bojisku stačí jeden ukazovateľ. Pri plnom nabití sa rozsvietia znaky pri menách živých hrdinov. Ťuknutie ukáže účinok a cenu, až potvrdenie ich spotrebuje. Bez zakrytia kariet alebo zmeny mierky arény.

## Šesť taktických rozhodnutí

Ukážky zámerne obsahujú pasívky. Skoršie ilustračné prepočty K1 bez pasívok tak majú iné hodnoty. Predpokladáme živú trojicu, ďalšie statusy ani bonusy nie sú aktívne. Poškodenie uvádzame pred obmedzením zostatkom HP.

### 1. Stihne Hydra vydýchnuť?

Hydre ostáva 20 HP. Vydýchne za 8 na každého. Máš 4 energie, žiadny štít a pasívky štartovnej trojice.

**A · Zapáliť a odpáliť**  
Prehriatie → Predčasná uzávierka  
Prehriatie pripraví dve dávky po 6. Uzávierka zasiahne za 10. Odpáli 6 + 6 a Žeravé jadro pridá 2. Presný súčet pridá 2 za minutie poslednej energie. Hydra padne pred útokom. Tím neutrpí zásah.  
**26 poškodenia** · Hydra 0 HP · tím bez strát

**B · Najprv uzávierka**  
Predčasná uzávierka → Prehriatie  
Uzávierka zasiahne za 10. Zatiaľ nič nehorí. Prehriatie pripraví dve dávky po 6. Pred výdychom sa spustí 6 + 2. Jedna dávka ostáva, ak Hydra prežije. Hydra prežije a každý hrdina stratí 8 HP.  
**18 poškodenia** · Hydra 2 HP · tím stratí 24 HP

Pri 19 až 26 HP rozhoduje poradie o tom, či Hydra ešte zaútočí. Keď zostáva veľa HP, môže sa oplatiť druhú dávku nechať na ďalší ťah a energiu minúť na obranu.

### 2. Kedy je slabší útok lepší?

Hydra má 30 HP a vydýchne za 8 na každého. V oboch prípadoch môžeš použiť 4 energie.

**A · Oslabiť všetky zásahy**  
Hromadná záloha → Korekcia odchýlky → Tepelná poistka  
Záloha dá každému 5 štítu. Korekcia zníži každý zásah z 8 na 5. Poistka zasiahne za 4 a čaká na úplné bloky. Štíty 5 / 5 / 5 proti zásahu za 5. Počet úplných blokov je 3. Odplata spôsobí 9. Ďalší ťah začne s 4 bodmi energie. Aegis získa 2 štítu z Pamäti kryštálu.  
**Tím stratí 0 HP** · Hydra −13 HP · ostáva 17 HP

**B · Posilniť iba Ember**  
Hromadná záloha → Rezervná kapacita → Tepelná poistka  
Záloha dá každému 5 štítu. Ember dostane 8 štítu. Poistka zasiahne za 4 a čaká na úplné bloky. Štíty 5 / 5 / 13 proti zásahu za 8. Počet úplných blokov je 1. Odplata spôsobí 3. Ďalší ťah začne s 5 bodmi energie. Aegis získa 2 štítu z Pamäti kryštálu.  
**Tím −6 HP** · Hydra −7 HP · ostáva 23 HP

Pri plošnom útoku ochráni oslabenie celý tím. Osobný štít obetuje časť zdravia tímu za energiu navyše. Proti zásahu za 13 na Ember sa výhoda obráti.

### 3. Komu pomôže prebytok?

Volt má o 6 HP menej než maximum, Nexus o 10 HP menej. Elixir je zdravá. Sleduj stav po dvoch kartách pred akciou bossa.

**A · Najprv prepojenie**  
Zdieľané oprávnenia → Prenos zostatku  
Nexus chráni Volt štítom za 5 a prepája ju so sebou. Volt získa 6 HP a prebytok 2 ako štít. Nexus získa 3 HP. Synchronizácia dá obom po 2 štítu, keďže sa liečili dve postavy. Druhá dávka je pripravená pre Volt na ďalší ťah. Pomôže len pri chýbajúcich HP.  
**Tím +9 HP** · Spolu 11 štítu pred útokom

**B · Najprv liečenie**  
Prenos zostatku → Zdieľané oprávnenia  
Volt získa 6 HP a prebytok 2 ako štít. Prepojenie ešte neplatí. Nexus chráni Volt štítom za 5 a prepája ju so sebou. Druhá dávka je pripravená pre Volt na ďalší ťah. Pomôže len pri chýbajúcich HP.  
**Tím +6 HP** · Spolu 7 štítu pred útokom

Rozdeľuje sa iba skutočne obnovené zdravie. Keby Volt bola úplne zdravá, vznikol by štít za 8, ale na Nexus by sa neprenieslo žiadne HP.

### 4. Kto má hrať posledný?

Oracle, Volt a Chronos čelia Hydre bez štítu. Porovnaj poškodenie za 4 energie. Vytiahnutú kartu zatiaľ nepouži.

**A · Volt zakončí**  
Predikčný model → Kontrolný súčet → Reťazový prepočet  
Oracle vyberie kartu a prispieva k reťazi. Chronos udrie za 4 a označí cieľ. Reťazový prepočet spôsobí 3 × 6. Každý výboj posilnila značka. Všetci traja zahrali kartu. Uzavretý okruh pridá 3 bez ďalšieho bonusu.  
**25 poškodenia** · Tri výboje využili značku.

**B · Volt otvorí**  
Reťazový prepočet → Predikčný model → Kontrolný súčet  
Reťazový prepočet spôsobí 1 × 4. Oracle vyberie kartu a prispieva k reťazi. Chronos udrie za 4 a označí cieľ. Minul poslednú energiu, pridá 2. Všetci traja zahrali kartu. Uzavretý okruh pridá 3 bez ďalšieho bonusu.  
**13 poškodenia** · Nevyužitá značka na konci ťahu zanikne.

Aj príprava ruky je plnohodnotný príspevok k výboju. Značku vie vytvoriť aj Hex. Ak môžeš zaplatiť iba za jednu kartu, základný zásah funguje aj bez značky.

### 5. Prejsť cez štít alebo počkať?

Hydra nemá štít a teraz si vytvorí 11. V tíme sú Hex, Nox a Oracle. Porovnaj rovnaké dve karty do začiatku druhého ťahu vrátane prípadnej dýky.

**A · Dýku podržať**  
Sankčná doložka → Skrytá položka (ďalší ťah)  
Hydra vytvorí 11 štítu. Hex ukradne 8 na ďalší ťah a Malé písmo vezme Hydre 2 HP priamo. Dýka za 7 spôsobí 4 do HP. Štít pohltí 3. Dýka za 9 spôsobí 9 do HP. Už je v tom bonus +2 zo Slepého uhla.  
**Hydra −15 HP** · Štít prerazený · 1 miesto v ruke obsadené

**B · Udrieť hneď**  
Sankčná doložka → Skrytá položka  
Dýka za 9 spôsobí 9 do HP. Už je v tom bonus +2 zo Slepého uhla. Hydra vytvorí 11 štítu. Hex ukradne 8 na ďalší ťah a Malé písmo vezme Hydre 2 HP priamo.  
**Hydra −11 HP** · Hydre ostanú 3 štítu · voľná nová ruka

Podržanie stojí miesto v ďalšej ruke a 1 energiu až v ďalšom ťahu. Ak teraz stačí 9 poškodenia, dýka môže Hydru doraziť ešte pred tvorbou štítu.

### 6. Zachráni tím jeden osobný štít?

Aegis, Aurora a Chronos čelia výdychu za 8 na každého. Rezervná kapacita cieli na Auroru. Minieš 3 energie.

**A · Najprv uložiť štít**  
Rezervná kapacita → Rozptyl svetla → Korekcia odchýlky  
Aurora dostane 8 štítu. Aurora pridá 6 a presunie po 4 obom spojencom. Lom svetla pridá všetkým 1. Korekcia zníži každý zásah z 8 na 5. Štíty 5 / 7 / 5 proti zásahu za 5. Počet úplných blokov je 3. Ďalší ťah začne s 5 bodmi energie. Aegis získa 2 štítu z Pamäti kryštálu.  
**Tím stratí 0 HP** · Štíty pred útokom · 5 / 7 / 5

**B · Najprv rozptýliť**  
Rozptyl svetla → Rezervná kapacita → Korekcia odchýlky  
Aurora získa 6 iba pre seba. Pred kúzlom nemala dosť štítu na rozdelenie. Aurora dostane 8 štítu. Korekcia zníži každý zásah z 8 na 5. Štíty 0 / 14 / 0 proti zásahu za 5. Počet úplných blokov je 1. Ďalší ťah začne s 5 bodmi energie. Aegis získa 2 štítu z Pamäti kryštálu.  
**Tím −10 HP** · Štíty pred útokom · 0 / 14 / 0

Na úspech stačí jeden osobný štít a jeho správne rozdelenie. Pri jedinom veľkom zásahu na Auroru by bol silnejší sústredený štít.

## Jedna odmena za každú prvú výhru

- Pri prvom víťazstve nad bossom vyber jednu odmenu. NEW pridá nové kúzlo do zbierky hrdinu. Pred ďalším bojom ho môžeš vymeniť za jeho inú aktívnu kartu. Veľkosť balíka sa sama nezmení.
- Alternatívou je vylepšiť jednu vlastnenú kartu z I na II. Vyber silu alebo zmenu účinku. Obe vetvy sa vylučujú a stoja iba jednu odmenu spolu s postupom na II. Ukáž rozdiel pred potvrdením. Bez ďalšieho povinného stupňa III.
- Pri záchrane nového hrdinu navrhujem raz bezplatne presunúť jedno získané vylepšenie z iného hrdinu na kartu zachráneného. Pôvodná karta sa vráti na I. Nepribudne bod navyše a výmenu možno odmietnuť.
- Porážka ani výmena zostavy odmeny nezmažú. Opakovaná výhra nad tým istým bossom nič nepridá. Nová kampaň začne odznova po potvrdení. Pri desiatich bossoch je pred finále iba deväť takýchto volieb. Odmena po finále má zmysel iba pri pokračovaní kampane.

Cena v energii sa v týchto príkladoch nemení. Pri silovej vetve zostávajú vedľajšie účinky.

| Karta | II · sila | II · druhá voľba | Rozhodnutie |
|---|---|---|---|
| Rezervná kapacita | 8 → 10 štítu | Odolnosť. Štít ostane 8. Ak sa po akcii bossa neminul, prenes až 4 z jeho zvyšku do ďalšieho ťahu. | Prvá voľba pokryje úder za 10. Druhá zachová časť nevyužitej obrany, aj keď sa boss iba posilňuje. |
| Prehriatie | 6 + 6 → 7 + 7 | Prvý nápor. 6 + 6 → 9 + 3. Celkový základ ostane 12, prvá dávka príde silnejšia. | Dlhší súboj zvýhodňuje silu. Ak potrebuješ prekonať posledných 11 HP cez štít, s pasívkou Ember stačí prvá dávka druhej vetvy. |
| Hromadná záloha | 5 → 6 štítu každému | Záchranný plán. Každému nechaj 5. Hrdinovi s najnižším percentom HP poskytni ešte 4 štítu. | Pri plošnom útoku za 6 chceš prvú vetvu. Ak boss často útočí na najslabšieho za 9, chceš druhú. |
| Predčasná uzávierka | 10 → 13 priamo | Presná dávka. Priamy zásah ostane 10. Ak boss horí, vyhodnoť iba jednu dávku a ďalšie nechaj horieť. Potiahni jednu kartu, ak aspoň jedna dávka ostala. | Prvá vetva dorazí bossa skôr. Druhá zachová oheň na ďalší ťah a rozšíri výber pri dostatku energie. |

## Ďalšie rozhodnutie

Najprv vybrať typy efektov, pasívky, dostupnosť ulti a spôsob vylepšovania. Potom porovnať rovnaké ťahy proti Hydre a Deadline Keeperovi so 4, 5 a 6 kartami v ruke. Zmerať, ako často je k dispozícii obrana, kedy prichádza prvá ulti, či zostáva dôvod voliť rôznych hrdinov a či sa oplatí vziať NEW namiesto II. Overiť aj zostavy bez Aegis, bez Ember a bez liečiteľa. Žiadne nasadenie bez pokynu.
