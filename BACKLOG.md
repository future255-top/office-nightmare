# Office Nightmares · Backlog

## Aktuálny plán

- [x] **8A.R4** [Prológ 01 R4 a výnimka Volt B-009](PROLOGUE_2.0.md) sú zapísané.
- [ ] 8A · Overiť kontrolu C a A36. Po schválení integrácie overiť prechod 01 → menu → Nová hra → 02 vrátane hudby a kontinuity siedmich pulzov.
- [x] 8A · Zahrnúť do réžie [voliteľné prvky anime](docs/8A_SCENAR_KAMPANE.md#prvky-anime), najmä pri akcii.

- [x] 8A · [Tempo a text pri postave](docs/8A_SCENAR_KAMPANE.md#tempo-a-dialógy) pre každú scénu a medzifázu.
- [ ] Pri ďalších revíziách preveriť najmä 04a bez dialógových titulkov, pokojné pasáže 01 a oba dopady kvapiek Z01. Overiť v mobilnej veľkosti bez pauzy aj na A36.

- [x] 8A · [Réžia po ID](docs/8A_SCENAR_KAMPANE.md#réžia-všetkých-scén) a prvý prejav desiatich schopností v scenári.
- [ ] Pri najbližšej revízii 01, 04a a Z01 porovnať použité kresby s rozpisom. Overiť bez zvuku čitateľnosť 01.6–7 a všetkých Z aj pri prvej voľbe. Schváliť nové repliky a overiť napojenie 03b → Z → mapa → 03c na telefóne.

**1. 1. 2027 · B1 až B8 sú uzavreté v simulátore.** [Sedem rozhodnutí po D5](docs/ROZHODNUTIA_2.0.md) je schválených. Ďalej preveriť prenos pravidiel do testovacieho klienta a dokončiť otvorené kontroly modelu. [Plán](ROADMAP_2.0.md) · [Audit](docs/AUDIT_21.md)

- [ ] Pripraviť test v21 od prológu po druhú odmenu vrátane obnovy po prerušení, tutoriálu a merania na A36.
- [ ] Preniesť do klienta schválené obťažnosti, tri uloženia, príručku, režimy po dohraní, osobný spis a kuchynku C2 po samostatných podblokoch.
- [ ] Spracovať finále, osobné epilógy a bonusy za 15 dokumentov a 60 úspechov. Overiť jednu výslednú vetvu a opätovné prehratie scén.


Zaškrtávať až po implementácii a kontrole príslušnej úlohy. Zápis dohody nemení stav úlohy. K podbloku pridať výsledok do oboch prehľadov postupu a do histórie zmien. Závislosť Q9 a Q10 riešiť najprv na trase so záchranou Elixir podľa roadmapy.

## Stabilita

### Q0

**[Stabilita a obnova kampane](docs/AUDIT_21.md)**

- [x] **Q0.1** P0 · Na rozdaní 47 reprodukovať remízu 0 HP na oboch stranách, pridať regresný test, zjednotiť rozhodnutie enginu, obrazovky a uloženia. Ponúknuť opakovanie bez odmeny. Opraviť aj návrat zo starého stavu `keeper` s nulovými HP. [Testy opravy](docs/AUDIT_21.md#kontrola-opravy-q01) prešli na vývojovej vetve.
- [x] **Q0.2** Uložiť samostatný posledný bezpečný stav pred súbojom a pred pridelením odmeny. Overiť prehru, odraz, horenie, výhru, zlyhanie zápisu, staré pozície, reload a presne jednu odmenu. [Kontrola Q0.2](docs/AUDIT_21.md#kontrola-q02) prešla na vývojovej vetve.
- [x] **Q0.3** Odstrániť ignorované vstupy počas animácie. Overiť rýchle karty, Ukončiť ťah, pauzu a návrat bez duplicitnej akcie. [Kontrola Q0.3](docs/AUDIT_21.md#kontrola-q03) prešla na vývojovej vetve.

## Matematický model celej kampane

### B1

**[Desať hrdinov](docs/BALANS_2.0.md#hrdinovia)**

- [x] **B1.1** Zjednotiť údaje štyroch hrateľných a šiestich rezervných postáv. Pre každú určiť zdravie, úlohu, slabinu, dostupnosť a prínos pri skorej aj neskorej záchrane. [Katalóg a kontrola](docs/BALANS_2.0.md#b11--pracovný-katalóg-hrdinov) prešli v simulátore.
- [x] **B1.2** Preveriť sedem prvých volieb a postupné odomknutie všetkých. Model oddeliť od dostupnosti v hráčskej verzii. [Kontrola trás](docs/AUDIT_21.md#kontrola-b12) prešla v simulátore.

### B2

**[Karty I–III](docs/BALANS_2.0.md#príklady-tretieho-stupňa)**

- [x] **B2.1** Popísať 30 základných a 10 dodatočných kariet vrátane nákladov, cieľov, účinkov, trvania, pravidiel výmeny a troch úrovní. III má priniesť taktickú zmenu. [Katalóg a kontrola](docs/BALANS_2.0.md#b21--katalóg-kariet) prešli v simulátore.
- [x] **B2.2** Skontrolovať nadbytočné schopnosti pred grafikou. Odvodiť popisy, záchrany, profily, náhľady, odmeny a archív z rovnakých dát ako výpočet. [Audit a read model](docs/BALANS_2.0.md#b22--audit-a-spoločný-read-model) prešli v simulátore.
- [x] **B2.3** Pred B3 overiť HP podľa identity, každú záchranu práve raz, aktuálne karty I/II a ich skutočné ciele po výmene. Doplniť profil a záchranu, oddeliť návrhy III a zahrať všetkých 16 hrateľných kariet v teste. [Kontrola B2.3](docs/AUDIT_21.md#kontrola-b23) prešla v simulátore.

### B3

**[Pasívne schopnosti, ulti a súhra](docs/BALANS_2.0.md#hrdinovia)**

- [x] **B3.1** Určiť spúšťače, poradie a limity 10 pasívnych schopností a 10 ulti. Vyskúšať samostatné použitie, pád spojenca a zmenu cieľa. [Overené v simulátore](docs/BALANS_2.0.md#b31).
- [x] **B3.2** Skontrolovať 45 dvojíc a 120 trojíc. Pri hre odlíšiť teoreticky možné a aktuálne oprávnené zostavy. [Overené v simulátore](docs/BALANS_2.0.md#b32).

### B4

**[Desať bossov](docs/BALANS_2.0.md#bossovia)**

[Odovzdanie B4.1](docs/simulations/b4/ODOVZDANIE.md) z [4e36872](https://github.com/future255-top/office-nightmare/commit/4e36872aa58b55672e8992879be9c630c03a64ab) je prevzaté vrátane [35 názvov](docs/simulations/b4/PROGRESS.md#nazvy). Čísla bossov 3 až 10 ostávajú pracovné. Pri porovnaní s pôvodnou kampaňou použiť `B4_MODELS=docs/simulations/b4/v21`.

[B4.2](docs/AUDIT_21.md#porovnanie-ťahov-s-modelmi) porovnal 7 242 priechodov vrátane [zranení](docs/AUDIT_21.md#keeper-po-vyradení-hrdinu), [náhľadov](docs/AUDIT_21.md#náhľad-zásahu) a [druhej fázy Keepera](docs/AUDIT_21.md#keeperova-druhá-fáza). Zrozumiteľnosť pre hráča ešte preveriť pri Q6 a Q7.

- [x] **B4.1** V simulátore overených desať modelov v poradí 8A vrátane avíz, cieľov, protiopatrení a cyklov.
- [x] **B4.2** Overené poradie, zostatkové zdravie, odmeny a náhľady. Hydra 80 HP a Keeper 136 HP zostávajú v zhode s kampaňou na kontrolných rozdaniach.

### B5

**[Ekonomika Medzičasu](docs/BALANS_2.0.md#medzičas)**

[Odovzdanie B5](docs/simulations/b5/ODOVZDANIE.md) z [0a6d8b6](https://github.com/future255-top/office-nightmare/commit/0a6d8b6a5dc18d58e76e0544c98098ed5e418301) prešlo [spoločnou kontrolou](docs/AUDIT_21.md#prevzatie-b5). Všetkých deväť podblokov je v simulátore. Vo v21 kontrolovať pozície členov tímu už pred platbou. [Otvorené pravidlá](docs/simulations/b5/BACKLOG.md#otvorené-otázky) ponechať na merania B8–B10. Ceny 1/2/2 sú pracovné. V kuchynke je schválené liečenie alebo vylepšenie kariet. Ďalší obsah je otvorený.

- [x] **B5.1** Porovnaná okamžitá voľba s dvoma odložiteľnými bodmi, nákupy I → II → III, výmeny kariet a oprávnenosť pri troch pravidlách šetrenia.
- [x] **B5.2** Overená regenerácia, zranenia, povinná náhrada, núdzový návrat a kuchynka po 3., 6. a 9. výhre. Platba sa pri opakovaní nezdvojuje.
- [x] **B5.3** Rovnaký pokus, Medzičas, zmena zostavy alebo posledného vylepšenia do ďalšieho víťazstva, odchod do menu a návrat z výberu výziev. Plnenie výziev patrí do B6.

### B6

**[Fragmenty a 30 výziev](docs/BALANS_2.0.md#fragmenty-a-výzvy)**

[Prevzatie B6](docs/AUDIT_21.md#b6--prevzatie-fragmentov-a-výziev) · [Odovzdanie](docs/simulations/b6/ODOVZDANIE.md). Spoločné merania účinkov patria do B8.

- [x] **B6.1** Prepočítať fragment každého bossa, počet slotov 1 → 2 alebo 3, dostupnosť po Keeperovi a význam finálnej odmeny.
- [x] **B6.2** Dopracovať šesť príkladov a navrhnúť ďalších 24 dobrovoľných výziev. Testovať prvé splnenie, návrat, súbeh a ochranu proti opakovanému získaniu.

### B7

**[Simulátor celej kampane](docs/BALANS_2.0.md#overovanie)**

Hlavný chat overil [B7.1a · prehratie Hydry](docs/AUDIT_21.md#b71a--prehratie-hydry) a [B7.1b · vstup ku Keeperovi](docs/AUDIT_21.md#b71b--vstup-ku-keeperovi) vrátane zranení, odmeny, výmen a prvej ruky. [B7.1c](docs/AUDIT_21.md#b71c--keeper-s-pôvodnou-trojicou) overil celý boj pôvodnej trojice s každou z deviatich kariet II a remízu na rozdaní 47. [B7.1d](docs/AUDIT_21.md#b71d--výmeny-proti-keeperovi) overil všetkých osem výmen pôvodnej trojice v 5 600 bojoch. [B7.1e](docs/AUDIT_21.md#b71e--elixir-proti-keeperovi) overil všetky tri zostavy s Elixir vrátane priebehu 21 365 bojov. [B7.1f](docs/AUDIT_21.md#b71f--opakovanie-keepera) uzatvára B7.1. V simulátore sa zhoduje 391 opakovaní a 567 rozhodnutí o odmene a zostave s príslušnými bojmi v21. Remíza 47 sa obnoví automaticky.

[B7.2a · Druhá odmena a vstup do tretieho boja](docs/AUDIT_21.md#b72a--vstup-do-tretieho-boja) overil 25 422 vstupov po výhre nad Keeperom. Na všetkých siedmich trasách skontroloval odpočinok, oprávnenie na kartu, poradie trojice, prvých päť kariet a avízo. Pravidlá B5 pre jednu voľbu platia v tejto skúške. Porovnanie bodového obchodu zostáva otvorené.

[B7.2b · Prvý cyklus Inbox Overlorda](docs/AUDIT_21.md#b72b--prvý-cyklus-inbox-overlorda) overil tri útoky a odhadzovanie kariet na siedmich trasách. [Prehratie](docs/simulations/b7-inbox.mjs) podporuje štyri pôvodné sady a základné karty Oracle. V 16 044 kontrolných postupoch bez hrania kariet a ulti sme overili poradie, pôvodných vlastníkov, cieľ aj kapacitu ruky. Zahrané karty, prechod fázy a účtovanie účinkov pokrývajú [cielené testy](docs/simulations/b7-inbox.test.mjs).

[B7.2c1 · Hex a Aurora](docs/AUDIT_21.md#b72c1--hex-a-aurora) overil šesť základných kariet na 144 vstupoch do boja. Pre [B8.5](#b85) zostáva otvorené, či pri Pečati a Chybnej formule zachovať silnejšie oslabenie bez sčítania. Zatiaľ tak funguje simulátor.

[B7.2c2 · Volt, Nexus a Nox](docs/AUDIT_21.md#b72c2--volt-nexus-a-nox) doplnil posledných deväť základných kariet. Prvý cyklus Inboxu podporuje 30 z 30. Pri [diskusii B8.5](#b85) preveriť [pracovné pravidlá súbehu](docs/BALANS_2.0.md#b72c2), najmä Hromozvod pri viacerých štítoch, počet spojencov pri Pulze, Úkryt pri zmene cieľa a Časovú ozvenu po viacerých zásahoch.

[B7.2d · Celý súboj s Inbox Overlordom](docs/AUDIT_21.md#b72d--celý-súboj-s-inbox-overlordom) pokračuje od štvrtej ruky až po výhru, prehru alebo remízu. Overených 2 016 behov na rozdaní 47 a 108 obnovení z rozhodnutí v dvoch cielených súbojoch. Staršie záznamy končia najneskôr po tretej odpovedi.

[B7.2e · Opakovanie Inboxu](docs/AUDIT_21.md#b72e--opakovanie-inboxu) overilo 474 opakovaní a 4 368 zmien poslednej odmeny alebo zostavy na siedmich trasách. Po remíze sa obnoví práve hraná zostava. Po prehre sa čaká na voľbu. Obe odmeny zostávajú v kampani.

[B7.2e1 · Návrat z menu a výziev](docs/AUDIT_21.md#b72e1--návrat-z-menu-a-výziev) overil 139 opakovaní po návrate a 1 041 potvrdených volieb vrátane prvej odpovede bossa. Po návrate sa obnoví rozhodnutie po prehre. Pri spracovaní výhry zachovať oba formáty záznamu pokusov.

[B7.2f · Výhra nad Inboxom](docs/AUDIT_21.md#b72f--výhra-nad-inboxom) spracuje tretiu výhru podľa poslednej bojujúcej trojice, obnoví zdravie a oslobodí ďalšieho hrdinu.

[B7.2g · Prvá kuchynka](docs/AUDIT_21.md#b72g--prvá-kuchynka) ponúkne po tretej výhre oddych celej družiny alebo vylepšenie jednej oprávnenej karty na II. Obe voľby rešpektujú poradie nasledujúcej trojice.

[B7.3a · Vstup do štvrtého boja](docs/AUDIT_21.md#b73a--vstup-do-štvrtého-boja) prenesie potvrdenú voľbu v kuchynke do štvrtého boja. Zostava, zdravie a karty určia prvú ruku a avízo Dashboard Colossa.

[B7.3b · Cielenie na kryštály a bossa](docs/AUDIT_21.md#b73b--cielenie-na-kryštály-a-bossa) pri každom priamom zásahu prepočíta zdravie cieľa, štít a avízo. Prebytok po rozbití kryštálu sa neprenesie na bossa.

[B7.3b1 · Náhľad cieľov](docs/AUDIT_21.md#b73b1--náhľad-cieľov) · Pred zahraním karty možno porovnať následky pre bossa, Filter a DAX bez minutia energie a bez odkrytia budúcich kariet.

[B7.3c · Prvý cyklus útokov](docs/AUDIT_21.md#b73c--prvý-cyklus-útokov) po troch odpovediach Dashboard Colossa zachová preživších, poradie kariet a stav kryštálov do štvrtej ruky.

[B7.3c1 · Predpoveď odpovede bossa](docs/AUDIT_21.md#b73c1--predpoveď-odpovede-bossa) · Simulátor porovná okamžitý koniec ťahu s jednou ďalšou akciou. Oddelí škodu pri zásahu, zdravie po liečení a cenu nasledujúceho ťahu.

[B7.3d · Celý súboj s Dashboard Colossom](docs/AUDIT_21.md#b73d--celý-súboj-s-dashboard-colossom) dokončí štvrtý súboj vrátane druhej fázy, odrazu a súčasného vyradenia oboch strán.

[B7.3d1 · Náhľad do konca súboja](docs/AUDIT_21.md#b73d1--náhľad-do-konca-súboja) · Porovnanie cieľov funguje v oboch fázach. Ukáže potlačený bonus, ďalšie avízo a pri ukončení boja aj rozhodujúcu udalosť.

[B7.3e · Opakovanie štvrtého boja](docs/AUDIT_21.md#b73e--opakovanie-štvrtého-boja) po remíze obnoví boj automaticky. Po prehre umožní návrat z menu aj výziev, zmenu zostavy a nový pokus.

[B7.3f · Výhra nad Dashboard Colossom](docs/AUDIT_21.md#b73f--výhra-nad-dashboard-colossom) po výhre nad štvrtým bossom obnoví zdravie tímu, oslobodí štvrtého hrdinu a otvorí jednu voľbu odmeny.

[B7.4a · Vstup do piateho boja](docs/AUDIT_21.md#b74a--vstup-do-piateho-boja) po výbere odmeny a tímu rozdá prvú ruku proti Query Architectovi. INNER JOIN označí dvoch hrdinov s najvyšším aktuálnym zdravím.

[B7.4b · Karty proti Query Architectovi](docs/AUDIT_21.md#b74b--karty-proti-query-architectovi) prehrá všetkých 40 kariet a pri každej akcii zaznamená skutočnú stratu HP bossa.

[B7.4c · Prvý cyklus Query Architecta](docs/AUDIT_21.md#b74c--prvý-cyklus-query-architecta) vyhodnotí prvé tri odpovede Query Architecta a rozdá štvrtú ruku.

[B7.4d · Celý súboj s Query Architectom](docs/AUDIT_21.md#b74d--celý-súboj-s-query-architectom) dokončí piaty súboj vrátane druhej fázy, výhry, prehry a remízy.

[B7.4d1 · Predpoveď útokov Query Architecta](docs/AUDIT_21.md#b74d1--predpoveď-útokov-query-architecta) · Pri piatom bossovi možno preveriť následok jednej akcie a okamžitého ukončenia ťahu. Predpoveď rozlíši zablokovanie DELETE, liečenie pri ROLLBACK aj zásah dvoch hrdinov pri INNER JOIN.

[B7.4d2 · Porovnanie kariet a ulti](docs/AUDIT_21.md#b74d2--porovnanie-kariet-a-ulti) · Simulátor vyhodnotí dostupné karty, voľby cieľa a ulti proti okamžitému ukončeniu ťahu. Zapojí aj cenu karty po zľave a následok prerušeného liečenia.

[B7.4e · Opakovanie piateho boja](docs/AUDIT_21.md#b74e--opakovanie-piateho-boja) po prehre umožní opakovanie, zmenu zostavy alebo návrat cez menu a výzvy. Remíza hneď obnoví rovnaký boj.

[B7.4e1 · Potvrdenie voľby v aktuálnom pokuse](docs/AUDIT_21.md#b74e1--potvrdenie-voľby-v-aktuálnom-pokuse) · Voľba v piatom boji sa viaže na pokus aj presnú postupnosť zahraných akcií. Staré potvrdenie sa odmietne aj pri zhodnom počte akcií v dvoch odlišných pokračovaniach.

[B7.4f · Výhra nad Query Architectom](docs/AUDIT_21.md#b74f--výhra-nad-query-architectom) po výhre nad Query Architectom obnoví zdravie tímu a oslobodí piateho hrdinu podľa trasy.

[B7.5a · Vstup do šiesteho boja](docs/AUDIT_21.md#b75a--vstup-do-šiesteho-boja) vyberie piatu odmenu, pripraví prvú ruku proti SAS Necromancerovi a určí cieľ Opakovaného výpočtu.

[B7.5b · Karty proti SAS Necromancerovi](docs/AUDIT_21.md#b75b--karty-proti-sas-necromancerovi) započíta prirážku označenému hrdinovi a umožní zamerať útok aj na samostatný obnovený záznam.

[B7.5c · Prvý cyklus SAS Necromancera](docs/AUDIT_21.md#b75c--prvý-cyklus-sas-necromancera) prehrá prvých päť ťahov šiesteho boja vrátane makra, prirážky, spojenia účinkov a útoku Celkový súčet.

[B7.5d · Celý súboj so SAS Necromancerom](docs/AUDIT_21.md#b75d--celý-súboj-so-sas-necromancerom) prehrá šiesty boj až po výsledok vrátane druhej fázy a opakovaných cyklov.

[B7.5e · Opakovanie šiesteho boja](docs/AUDIT_21.md#b75e--opakovanie-šiesteho-boja) po prehre v šiestom boji obnoví pôvodný pokus alebo prepočíta piatu odmenu pre zmenený tím. Remíza automaticky spustí rovnaké rozdanie.

[B7.5f · Výhra nad SAS Necromancerom](docs/AUDIT_21.md#b75f--výhra-nad-sas-necromancerom) po šiestej výhre obnoví zdravie poslednej víťaznej trojice, oslobodí šiesteho hrdinu a otvorí druhú kuchynku.

[B7.5g · Druhá kuchynka](docs/AUDIT_21.md#b75g--druhá-kuchynka) po šiestej výhre ponúkne oddych všetkých deviatich hrdinov alebo jedno oprávnené vylepšenie na II.

[B7.6a · Vstup do siedmeho boja](docs/AUDIT_21.md#b76a--vstup-do-siedmeho-boja) prenáša výber z druhej kuchynky do siedmeho boja a určí cieľ Tichého súhlasu.

[B7.5e1 · Náhľad a potvrdenie ťahu proti SAS Necromancerovi](docs/AUDIT_21.md#b75e1--náhľad-a-potvrdenie-ťahu-proti-sas-necromancerovi) · Simulátor porovná ukončenie ťahu s jednotlivými kartami a ulti, zohľadní prirážku a oddelí ciele obnovených záznamov. Potvrdenie kontroluje pokus aj predošlé akcie.

[B7.6b · Karty proti Meeting Puppeteerovi](docs/AUDIT_21.md#b76b--karty-proti-meeting-puppeteerovi) počíta jeden hlas za každého hrdinu, ktorý zahral kartu alebo ulti. Pri Povinnej účasti prepočítava poradie po každej akcii.

[B7.6c · Prvý cyklus Meeting Puppeteera](docs/AUDIT_21.md#b76c--prvý-cyklus-meeting-puppeteera) spája karty a ulti s hlasovaním, poradím útokov a úľavou za účasť.

[B7.6d · Celý súboj s Meeting Puppeteerom](docs/AUDIT_21.md#b76d--celý-súboj-s-meeting-puppeteerom) prehrá poradu až po výhru, prehru alebo remízu a ukáže dôsledok každej dostupnej akcie oproti ukončeniu ťahu.

[B7.6c1 · Sila útokov a ochrana tímu](docs/AUDIT_21.md#b76c1--sila-útokov-a-ochrana-tímu) · Na 5 776 vstupoch prešlo 11 552 prvých cyklov. Pri voľbe prvej alebo poslednej dostupnej karty sa poradie útokov obrátilo 3 008-krát.

[B7.6e · Opakovanie siedmeho boja](docs/AUDIT_21.md#b76e--opakovanie-siedmeho-boja) po prehre obnoví siedmy boj, umožní zmeniť zostavu v rámci zaplatenej voľby a po remíze rovno zopakuje rozdanie.

[B7.6d1 · Tri konce v šestnástom ťahu](docs/AUDIT_21.md#b76d1--tri-konce-v-šestnástom-ťahu) · Na 15 trasách prešlo 11 552 súbojov a 604 164 krokov. V samostatnej skúške sa tá istá uložená pozícia skončila výhrou, prehrou alebo remízou podľa ďalšieho rozhodnutia.

[B7.6f · Výhra nad Meeting Puppeteerom](docs/AUDIT_21.md#b76f--výhra-nad-meeting-puppeteerom) uzavrie siedmy boj, oslobodí posledného hrdinu a ponúkne odmenu podľa pokračujúcej zostavy.

[B7.6e1 · Návrat k pôvodnej zostave](docs/AUDIT_21.md#b76e1--návrat-k-pôvodnej-zostave) · V 30 scenároch po dvoch prehrách sa pôvodný tím vrátil s rovnakými HP a kartami. Prešlo všetkých 60 kontrol zmien zostavy aj návraty zo šiestich výziev.

[B7.7a · Vstup do ôsmeho boja](docs/AUDIT_21.md#b77a--vstup-do-ôsmeho-boja) po siedmej záchrane pripraví odmenu, zostavu a prvú ruku proti Grand Auditorovi.

[B7.7b · Karty proti Grand Auditorovi](docs/AUDIT_21.md#b77b--karty-proti-grand-auditorovi) zapisuje do auditu jednu potvrdenú schopnosť za každú kartu alebo ulti. Zohľadní aj predchádzajúce dve schopnosti.

[B7.7a1 · Komu patrí siedma odmena](docs/AUDIT_21.md#b77a1--komu-patrí-siedma-odmena) · Náhľad pred ôsmym bojom rozlíši oprávneného víťaza, plne vylepšeného hrdinu, náhradníka a práve zachráneného hrdinu.

[B7.7c · Prvý cyklus Grand Auditora](docs/AUDIT_21.md#b77c--prvý-cyklus-grand-auditora) prehrá všetky tri útoky auditu, odstránenie štítov a zosilnenie Záverečnej správy.

[B7.7b1 · Pamäť posledných dvoch schopností](docs/AUDIT_21.md#b77b1--pamäť-posledných-dvoch-schopností) · Pri každej dostupnej akcii simulátor ukáže, či zopakuje jednu z posledných dvoch schopností, či pribudne zistenie a koľko rôznych schopností ešte chýba.

[B7.7d · Celý súboj s Grand Auditorom](docs/AUDIT_21.md#b77d--celý-súboj-s-grand-auditorom) prehrá ôsmy boj až po výsledok a porovná dostupné akcie s okamžitým ukončením ťahu.

[B7.7e · Opakovanie ôsmeho boja](docs/AUDIT_21.md#b77e--opakovanie-ôsmeho-boja) po prehre umožní návrat k ôsmemu boju aj zmenu zostavy so siedmou odmenou. Remíza hneď spustí rovnaké rozdanie.

[B7.7c1 · Poradie kariet v prvom cykle](docs/AUDIT_21.md#b77c1--poradie-kariet-v-prvom-cykle) · Simulátor porovná poradia dvoch alebo troch zvolených akcií pri rovnakých cieľoch. Na rozdaní 47 rozhoduje neskorší útok Chronosa o prežití Aegis.

[B7.7f · Výhra nad Grand Auditorom](docs/AUDIT_21.md#b77f--výhra-nad-grand-auditorom) po ôsmej výhre prepočíta zdravie, zachová desať hrdinov a umožní vybrať ôsmu odmenu.

[B7.7d1 · Dôsledky poradia v celom súboji](docs/AUDIT_21.md#b77d1--dôsledky-poradia-v-celom-súboji) · V 29 z 1 683 skúmaných ťahov sa pri rovnakých zvolených akciách zmenil počet preživších podľa poradia. Náhľad rozlišuje blok, odobratý štít a odraz.

[B7.7e1 · Náhľad po obnovení pokusu](docs/AUDIT_21.md#b77e1--náhľad-po-obnovení-pokusu) · Porovnanie poradí vychádza z aktuálneho pokusu a umožní potvrdiť vždy len jednu akciu. Po opakovaní nemožno použiť potvrdenie zo starého pokusu.

[B7.8a · Vstup do deviateho boja](docs/AUDIT_21.md#b78a--vstup-do-deviateho-boja) po ôsmej výhre pripraví odmenu, zostavu a prvý Falošný odraz proti Hallucination Engine.

[B7.8b · Karty proti Hallucination Engine](docs/AUDIT_21.md#b78b--karty-proti-hallucination-engine) vyžiada potvrdenie odrazu pred kartou a pri ďalších ťahoch zohľadní odolnosť a príplatok.

[B7.8c · Prvý cyklus ilúzií](docs/AUDIT_21.md#b78c--prvý-cyklus-ilúzií) vyrieši Falošný odraz, Naučený vzorec aj Cenu ilúzie a pripraví štvrtý ťah.

[B7.8d · Celý súboj s Hallucination Engine](docs/AUDIT_21.md#b78d--celý-súboj-s-hallucination-engine) prehrá celý deviaty boj vrátane druhej fázy, porovná karty po potvrdení odrazu a rozlíši tri výsledky.

[B7.8e · Opakovanie deviateho boja](docs/AUDIT_21.md#b78e--opakovanie-deviateho-boja) po prehre obnoví pôvodnú zostavu aj hádanku alebo prepočíta zmenu ôsmej odmeny. Remíza hneď otvorí ďalší pokus.

[B7.8f · Výhra nad Hallucination Engine](docs/AUDIT_21.md#b78f--výhra-nad-hallucination-engine) po deviatej výhre obnoví zdravie účastníkov a otvorí tretiu kuchynku. Ďalší hrdina už nepribudne.

[B7.8g · Tretia kuchynka](docs/AUDIT_21.md#b78g--tretia-kuchynka) po deviatej výhre ponúkne oddych všetkých desiatich hrdinov alebo jedno oprávnené vylepšenie na II.

[B7.9a · Vstup do finále](docs/AUDIT_21.md#b79a--vstup-do-finále) prenesie potvrdenú voľbu z tretej kuchynky do boja s Corporate Nightmare.

[B7.9b · Karty proti Corporate Nightmare](docs/AUDIT_21.md#b79b--karty-proti-corporate-nightmare) pri každej potvrdenej karte a ulti zmení avízo Ľudskej chyby podľa posledného aktéra.

[B7.9a1 · Oddych alebo vylepšenie pred finále](docs/AUDIT_21.md#b79a1--oddych-alebo-vylepšenie-pred-finále) · Náhľad tretej kuchynky ukáže obnovu HP, limity, vylepšenú kartu a prvý cieľ Ľudskej chyby. Voľba zmenila prvý cieľ v 477 z 3 600 skúmaných zostáv vrátane opačného poradia.

[B7.9c · Prvý cyklus finále](docs/AUDIT_21.md#b79c--prvý-cyklus-finále) vyhodnotí Ľudskú chybu, Prepočet rizika a Ochranný protokol aj s horením a štítmi.

[B7.9b1 · Koho si boss zapamätá](docs/AUDIT_21.md#b79b1--koho-si-boss-zapamätá) · Pri Ľudskej chybe náhľad oddeľuje autora poslednej akcie, zapísaného hrdinu a skutočný cieľ útoku. Po presmerovaní môže Aegis prevziať zásah za iného hrdinu.

[B7.9d · Celý súboj s Corporate Nightmare](docs/AUDIT_21.md#b79d--celý-súboj-s-corporate-nightmare) pri prechode na 96 HP alebo menej otvorí Druhé dvere a po obrane začne nový cyklus Ľudskou chybou.

[B7.9c1 · Posledná energia a Ochranný protokol](docs/AUDIT_21.md#b79c1--posledná-energia-a-ochranný-protokol) · Simulátor ukáže, kedy sa po zahraní ďalšej akcie zmení útok na plošný. V prvom cykle preverí aj prerušenie protokolu jednou alebo dvoma viditeľnými akciami.

[B7.9e · Opakovanie finále](docs/AUDIT_21.md#b79e--opakovanie-finále) obnoví finále po remíze alebo prehre a pri výmene členov zachová druh voľby z tretej kuchynky.

[B7.9f · Výhra vo finále a uzavretie kampane](docs/AUDIT_21.md#b79f--výhra-vo-finále-a-uzavretie-kampane) uzatvára kampaň po desiatom bossovi a zachová výsledok každej zo siedmich trás.

Po dokončení [B6](#b6) overiť a prevziať tento blok podľa [rozdelenia práce](AGENTS.md). Pri preberaní B6 previazať identifikátory kampane B5 a B6 a preveriť prerušenie zápisu medzi odmenou a fragmentom. Ďalšie paralelné úlohy potom prideľuje hlavný chat.

[B7.9d1 · Poradie obrany pri Druhých dverách](docs/AUDIT_21.md#b79d1--poradie-obrany-pri-druhých-dverách) · Náhľad porovná obranu tímom a jednotlivými hrdinami, aj keď kartu či ulti zahráme pred výberom obrany alebo po ňom.

[B7.9e1 · Náhľad finále po obnovení pokusu](docs/AUDIT_21.md#b79e1--náhľad-finále-po-obnovení-pokusu) · Po obnovení pokusu vychádza náhľad z potvrdených krokov. Zohľadní aj ďalšie cykly po Druhých dverách a po zmene zostavy ponúkne akcie nového tímu.

- [x] **B7.1** Nadviazať na existujúce pravidlá. Reprodukovať samostatné ťahy a oba boje v21.0 bez grafiky a profilu hráča. Pre [spoločný ťah](docs/simulations/b4-bridge.test.mjs) používať `resolveBossTurn`. Nepúšťať na rovnakom výsledku ďalší `endTurn`. Doplniť spracovanie kariet a osobitných akcií podľa [vstupov B4](docs/simulations/b4/ODOVZDANIE.md).
- [x] **B7.2** Simulovať celých desať bossov, sedem rôznych záchran a prenášanie všetkých stavov vrátane alternatívnych rozhodnutí po prehre.

### B8

**B8.1 a B8.2 uzavreté.** [Podklady na diskusiu](docs/simulations/b8-campaign/DISKUSIA.md) · [Párované merania](docs/simulations/b8-campaign/KAMPAN.md) · [Výbava počas kampane](docs/simulations/b8-campaign/PRENOS.md)

[B8.1d · Rovnaké rozdanie pred Keeperom](docs/AUDIT_21.md#b81d--rovnaké-rozdanie-pred-keeperom) · Z jedného víťazstva nad Hydrou vzniknú iba povolené zostavy a odmeny. Každá výmena má na porovnanie vylepšenie pôvodnej karty na rovnakom mieste.

[B8.1e · Šesť stratégií proti Keeperovi](docs/AUDIT_21.md#b81e--šesť-stratégií-proti-keeperovi) · Šesť stratégií z Hydry vie hrať proti Keeperovi vrátane výmen a Elixir. Kontrola zopakuje záznam od začiatku Hydry v kóde v21.

[B8.1f · Prvý pokus proti Keeperovi](docs/AUDIT_21.md#b81f--prvý-pokus-proti-keeperovi) · V 1 800 prvých pokusoch s pôvodnou trojicou a Absolútnou hodnotou II vyhral expert 259 z 300, skúsený 236 a priemerný 67. V21 potvrdila 61 459 rozhodnutí proti Keeperovi.

[B8.1g · Experimentátor a striedanie Elixir](docs/AUDIT_21.md#b81g--experimentátor-a-striedanie-elixir) · Pri vopred určenej rotácii mala Elixir 125 výhier z 300. Pôvodný tím s rovnakou odmenou vyhral 71-krát. Obe strany ovládala priemerná stratégia.

[B8.2d · Vplyv odmeny na súboj s Keeperom](docs/AUDIT_21.md#b82d--vplyv-odmeny-na-súboj-s-keeperom) · Pri pôvodnej trojici a priemernej stratégii malo Zastupovanie namiesto Záložnej kópie 245 výhier z 300. Záložná kópia II ich mala 62. Výsledok platí pre túto zostavu a spôsob hrania.

[B8.2e · Načasovanie ulti proti Keeperovi](docs/AUDIT_21.md#b82e--načasovanie-ulti-proti-keeperovi) · V 2 100 prvých pokusoch bolo 1 831 použití ulti. Pri rovnakých rozhodnutiach by druhá ulti bola dostupná v 1 800 bojoch, z toho v 1 797 ešte pred posledným ťahom.

[B8.2f · Opakovanie Keepera a zranenia](docs/AUDIT_21.md#b82f--opakovanie-keepera-a-zranenia) · Zo 233 prehier pomohla zmena taktiky na obrancu 147-krát, Elixir namiesto Ember 149-krát a Zastupovanie namiesto Záložnej kópie 188-krát. Rovnaké kroky zopakovali prehru vo všetkých prípadoch.

[B8.1h · Sedem trás bez voliteľného zbierania](docs/AUDIT_21.md#b81h--sedem-trás-bez-voliteľného-zbierania) · Na rozdaní 47 prešlo sedem kontrolných histórií cez desať bossov s povolenými opakovaniami. Pri Elixir sa všetkých 56 vetiev od Inboxu po finále zhodlo s prehratím potvrdených krokov cez B7.

[B8.2g · Čas od odomknutia k použitiu](docs/AUDIT_21.md#b82g--čas-od-odomknutia-k-použitiu) · V siedmich priechodoch rozdaním 47 mala posledná posila k dispozícii tri kapitoly. Zasiahla vždy iba do tretieho pokusu proti Auditorovi.

[B8.2h · Dve vzorky celej kampane](docs/AUDIT_21.md#b82h--dve-vzorky-celej-kampane) · Bez prehry dokončil obranca 214 zo 700 ciest, priemerná taktika 3. S povolenými opakovaniami a zmenami prešlo 470 kontrolných ciest bez fragmentov.

[B8.2i · Kuchynky a porovnanie odmien](docs/AUDIT_21.md#b82i--kuchynky-a-porovnanie-odmien) · V 323 porovnaniach hlavného tímu v kuchynke vylepšenie II oproti oddychu získalo 16 a stratilo 77 výhier. V tímoch s posilou bolo v 332 pároch 55 získaných a 11 stratených výhier.

[B6 · Prevzatie fragmentov a výziev](docs/AUDIT_21.md#b6--prevzatie-fragmentov-a-výziev) · Druhý agent odovzdal v simulátore 10 fragmentov, 30 výziev a 176 kombinácií výbavy vrátane prázdnej. Hlavná vetva prešla spoločnou kontrolou.

[B8.2j · Ciele útokov a reakcie na avíza](docs/AUDIT_21.md#b82j--ciele-útokov-a-reakcie-na-avíza) · Na 70 vstupoch proti Dashboardu vyhral priemerný hráč pri útoku na bossa 7-krát a pri uprednostnení kryštálov 70-krát v oboch poradiach.

[B8.2k · Spoločná obnova a získavanie výziev](docs/AUDIT_21.md#b82k--spoločná-obnova-a-získavanie-výziev) · Na 700 kontrolných trasách vzniklo pri 10 401 pokusoch 6 411 prvých výhier a 8 911 splnení. Bez vybavenia fragmentov sa pri bežnom postupe splnilo 28 druhov výziev z 30.

[B8.2l · Účinky výbavy a odmien](docs/AUDIT_21.md#b82l--účinky-výbavy-a-odmien) · Na 507 príbehových vstupoch a 38 návratoch prešlo 27 315 bojov s nulou až tromi fragmentmi. K nim pribudlo 3 480 pokusov s alternatívou výzvy a cielené skúšky zriedkavých odmien.

[B8.2m · Prenos účinkov do ďalších súbojov](docs/AUDIT_21.md#b82m--prenos-účinkov-do-ďalších-súbojov) · Na 8 400 priechodoch so 69 662 bojmi dokončil obranca bez prehry 214 zo 700 ciest bez výbavy a 357 s tromi vybranými fragmentmi. Priemerná taktika dokončila 3 a 10.

[B8 · Výsledky celej kampane](docs/AUDIT_21.md#b8--výsledky-celej-kampane) · Porovnanie B8.1 a meranie B8.2 sú uzavreté v simulátore. Bez opakovania vyhral obranca 214 zo 700 ciest, s tromi vybranými fragmentmi 357. Ďalším krokom je spoločná diskusia B8.5.

**[Porovnanie stratégií](docs/BALANS_2.0.md#overovanie)**

[Prvé skúšky na Hydre](docs/AUDIT_21.md#prevzatie-b8-pre-hydru), [dávky D1 až D3](docs/AUDIT_21.md#prevzatie-dávok-b8) a [využitie kariet](docs/AUDIT_21.md#prevzatie-b82b) sú súčasťou vyhodnotenia. V21 potvrdila 40 156 rozhodnutí šiestich stratégií v 1 800 bojoch proti Hydre.

**Prevzaté T1 až T3.** [B8.2c · načasovanie ulti na Hydre](docs/AUDIT_21.md#prevzatie-b82c) rozlišuje nabitie, príležitosť a použitie. Pri [diskusii B8.5](#b85) oddeliť 1 025 príležitostí pred posledným ťahom od 330 v poslednom ťahu. Z nich 157 prišlo až tesne pred víťaznou kartou. Výsledky pre ostatných bossov sú v [súhrne](docs/simulations/b8-campaign/DISKUSIA.md). Limit ulti ostáva otvorenou otázkou.

Pre prípadné overenie v [B9](#b9) zachovať [návrhy z Hydry](docs/BALANS_2.0.md#využitie-kariet-a-ulti-na-hydre) pre Záložnú kópiu, Požičaný čas a poradie volieb začiatočníka.

- [x] **B8.1** V dávkach porovnať sedem štýlov od začiatočníka po experta a experimentátora na párovaných rozdaniach. Uchovať vstupy, varianty a výsledky.
- [x] **B8.2** Merať šance na prvý pokus, dĺžku, zranenia, počet opakovaní a prínos každej odmeny. Zahrnúť priechod bez voliteľného zbierania. Za celú kampaň pripraviť podklady k [ulti](docs/BALANS_2.0.md#počet-ulti-v-boji) a [mapu postupného odomykania](docs/BALANS_2.0.md#postupné-odomykanie-možností) pre všetkých desať bossov a sedem trás.

### B8.5

**Bod 1.** Schválený variant C spája taktické plánovanie s dynamickým tempom. Zosilniť kombinácie medzi hrdinami a vytvárať pravidelné príležitosti na silné ťahy.

V B9 porovnať pôvodné správanie a postupne rastúci tlak bossa na rovnakých rozdaniach. Sledovať dĺžku bojov, prežitie, rozdiely medzi štýlmi a potrebu opakovania. Konkrétny spúšťač a sila tlaku zostávajú otvorené. Test ešte neprebehol.

**B8.5.16 · 2027-01-01.** Schválených 240 HP pre Architekta. [Kampaň s 15 bossmi](docs/simulations/b8-campaign/KAMPAN_15.md) má 778 dokončení z 840 ciest, 62 zastavení na Inboxe. Pri 60 s na ťah je odhad mediánu 4 h 1 min (777 ciest bez limitu). B9 otvorené – preveriť +4 HP pri opakovaní Inboxu, čitateľnosť kryštálov, tempo po Auditorovi a dlhé závery. Klient bez zmeny.

**B8.5.15 · 2027-01-01.** Schválená podpora D. [Porovnanie 192, 216 a 240 HP](docs/simulations/b8-campaign/ARCHITEKT.md) odporúča na test 240 HP, druhé dvere pri 144 a posily pri 96. Medián záveru 4 ťahy, do rozsahu 4–6 spadlo 40,5 % záverov s preneseným stavom. Overiť priebeh s jedným živým hrdinom a jeden limit pred posilami. Prešlo 48 testov. Voľba HP čaká na schválenie. Klient bez zmeny.

**B8.5.14 · 2027-01-01.** Hallucination Engine C používa výhradne kartové ilúzie. Na bojisku sa falošné verzie hrdinov neobjavia. [Meranie](docs/simulations/b8-campaign/illusion.json) pri 139 vstupoch a šanciach odhalenia 0, 50, 75 a 100 % dalo 51, 88, 107 a 131 výhier hráča. Prešlo 42 testov. Pred ladením overiť čitateľnosť na telefóne. Nasleduje diskusia o Architektovi. Klient bez zmeny.

**B8.5.13 · 2027-01-01.** Administrátor C s odložiteľnými kľúčmi a dvoma fázami. [Meranie](docs/simulations/b8-campaign/admin.json) zo 139 rovnakých vstupov dalo 98 výhier bez použitia, 119 pri prvej príležitosti, 117 pri voľnom načasovaní a 117 pri čakaní na druhú fázu. Prešlo 38 testov. Hallucination má 88 výhier hráča pri správnom rozpoznaní a 51 pri ignorovaní odrazov. Ďalej prediskutovať čitateľnosť odrazov a silu plošného útoku. Bez nasadenia.

**B8.5.12 · 2027-01-01.** Replikátor C, 170 HP. [Simulácia](docs/simulations/b8-campaign/replica.json) dala 101 výhier hráča zo 140, medián 9 ťahov. Boss prehovoril trikrát v 60 bojoch a štyrikrát v 80. V 70 bojoch hrdinovia reagovali dvakrát, v 63 raz a v siedmich zostali ticho. Prešlo 28 testov. Nasleduje diskusia o Administrátorovi. Klient bez zmeny.

**B8.5.11 · 2027-01-01.** KPI Devourer C, 166 HP. [Párové porovnanie](docs/simulations/b8-campaign/kpi.json) dalo 129/140 výhier pri ignorovaní KPI a 134/140 pri ich sabotovaní. Medián 8 ťahov v oboch skupinách, bez prekročenia limitu. Prešlo 19 testov. Pri ladení preveriť náročnosť a skoršie spustenie opravy, ktorá sa vyhodnotila iba 9-krát v 280 bojoch. Nasleduje diskusia o Replikátorovi. Klient bez zmeny.

**B8.5.10 · 2027-01-01.** Archivár C s dvoma fázami a odmenou za tri pečate. [Výsledky](docs/simulations/b8-campaign/archivist.json) pri zachovaní balíčka sú 125/140 výhier hráča pri starom zamykaní, 136/140 pri pečatiach bez odmeny a 135/140 s odmenou. Medián s odmenou 8 ťahov. Prešlo 13 testov. Klient bez zmeny. Ďalší na diskusiu je KPI Devourer. Pred ladením B9 zopakovať merania piatich prototypov vrátane Firewallu a dĺžky kampane. Pri zmene ťahu sa pôvodne strácali nedobraté karty. Oprava je zapnutá iba v novej štúdii Archivára. Overiť nízku náročnosť desiateho boja.

**B8.5.9 · 2027-01-01.** Schválený Firewall Guardian C má v simulátore tri avizované protokoly a dve fázy. [Porovnanie prvých pokusov](docs/simulations/b8-campaign/firewall.json) dalo 94 výhier zo 140 oproti 88, medián ostal 8 ťahov. Osem testov prešlo. Ďalšia diskusia sa týka Archivára. Bez zmeny klienta.

**B8.5.8 · 2027-01-01.** Schválený cieľ 15 bossov a 4 až 6 hodín. [Porovnanie 10, 12 a 15 bossov](docs/simulations/b8-campaign/DLZKA.md) má 420 modelových trás a 94 spoločných dokončení bez limitu. Pri minúte na ťah vychádza medián 15-bossovej kampane na 5 hodín. Ide o odhad. Preveriť dlhé súboje KPI a Architekta a zmerať tempo na telefóne. Klient bez zmeny. Prerokovať postupne Firewall, Archivára, KPI, Replikátora a Administrátora.

**B8.5.7 · 2027-01-01.** [Dĺžka kampane](docs/simulations/b8-campaign/DISKUSIA.md) bola predmetom rozhodnutia B8.5.8. Overený počet príležitostí na skúšanie zostáv a odmien pri 10, 12 a 15 bossoch. Bez zmeny kampane. Zvolená je hlavná kampaň s 15 bossmi.

**B8.5.6 · 2027-01-01.** Schválený variant D s výberom troch aktívnych kariet pred každým bossom. [30 odmenových kombinácií](docs/simulations/b8-campaign/ODMENOVE_KOMBA.md) je návrh. Druhá šanca v simulátore platí dva ťahy. Prešlo 68 testov vrátane kontroly cien a výberu kariet. Implementácia vlastníctva, výberu a nových efektov zostáva otvorená. Klient bez zmeny.

**B8.5.5 · 2027-01-01.** Schválených [45 dvojíc a 10 trojíc](docs/simulations/b8-campaign/KOMBA_TEST.md) má experimentálne účinky v samostatnom simulátore. Auditor a Architekt, 10 400 modelových bojov, 63 testov. Klient bez zmeny. B8.5 pokračuje odmenovými kartami. Otvorené sú náhradné kombinácie, ochrana pred stratou zdroja kliatby a dĺžka Druhej šance.

**B8.5.4 · 2027-01-01.** Schválená dobrovoľná kniha, indície pre dvojice, trvalé objavy a spätná väzba až po zahraní. [Desať tajných trojkombinácií](docs/simulations/b8-campaign/TAJNE.md) sa pred objavom nezobrazuje. Návrhy schválené a preskúšané v B8.5.5. Štyri testy štruktúry a cien prešli. Bez nasadenia.

**B8.5.3a · 2027-01-01.** [Objavovanie kombinácií](docs/simulations/b8-campaign/KOMBA.md#objavovanie-kombinácií) bez automatického označenia ďalšej karty. Spätná väzba po zahraní a dobrovoľné nahliadnutie do knihy schválené v B8.5.4. Bez zmeny klienta.

**B8.5.3 · 2027-01-01.** Schválené V3 bez prenosu energie a hybridný variant C. [Návrh všetkých 45 dvojíc](docs/simulations/b8-campaign/KOMBA.md) má tri recepty na každú základnú kartu. Dva automatické testy overili pokrytie, ceny a poradie. Nové účinky čakajú na posúdenie a bojové simulácie. Bez nasadenia. Preveriť prekryv bonusov, odmenové karty a objavovanie kombinácií.

**B8.5.2 · 2027-01-01.** [Sedem variantov energie](docs/simulations/b8-campaign/ENERGIA.md) na 963 spoločných vstupoch, 6 741 súbojov a 98 samostatných skúšok dvojíc. Opakovaný výpočet sa zhoduje. V3 následne schválené v B8.5.3. Preveriť dostupnosť komb pre ďalšie zostavy, náročnosť Dashboardu a vplyv šiestich kariet oddelene. B8.5 ostáva otvorená, bez zmeny klienta.

**B8.5.1b · 2027-01-01.** [Meeting, Auditor a Architekt](docs/simulations/b8-campaign/INTELIGENCIA.md) v simulátore presmerujú menej útokov. Na rovnakých vstupoch 289 → 253 presmerovaní, prehry hráča 93 → 91 v 300 súbojoch. Vo finále ostali štyri prehry. Bez nasadenia. B8.5 pokračuje diskusiou o ruke, balíku a energii.

**B8.5.1a · 2027-01-01.** Schválené [štyri úrovne správania](docs/simulations/b8-campaign/INTELIGENCIA.md). Boss verí vlastnému výpočtu. Pamäť posledných dvoch bossov ovplyvňuje iba hlášku v rovnakej kampani. Žiadne učenie ani posilnenie za prehru. V simulátore sa líšilo 486/888 dvojíc pokusov. Pamäť nezmenila výsledok v žiadnom z 52 opakovaní. B8.5 ostáva otvorená, bez nasadenia.

[Výsledky pre spoločnú diskusiu](docs/simulations/b8-campaign/DISKUSIA.md) · [Varianty ulti a odomykania](docs/BALANS_2.0.md#b85--herný-dizajn-a-vyhodnotenie-simulácií)

[Taktiky a zranenia](docs/simulations/b8-campaign/TAKTIKY.md) pokrývajú osobitné ciele Dashboardu a SAS, vedomé dvojice pri Query, hlasovanie a stratu štítov pri Auditorovi. [Odmeny a kuchynky](docs/simulations/b8-campaign/ODMENY.md) rozlišujú vyradených hrdinov, úplnú výmenu trojice a minuté karty I. Bez zmeny pravidiel sa pri výmene celého tímu nedá oddeliť chýbajúca odmena od dôsledku striedania.

V B8.5 zostáva posúdiť, či pred potvrdením ukázať stratenú odmenu, ako vysvetliť blokované bonusy a ako pracovať s kartou Dodatok pri výmene Zápisu do knihy. Zmena podmienky kliatby je možný experiment v B9. Dve cesty po vrátení karty rušia jej zľavu. Zmena tohto pravidla tiež vyžaduje výber variantu.

- [ ] **B8.5** Po dokončení B8 zastaviť postup pred B9. Predložiť výsledky, slabé miesta, konkrétne rozdania, alternatívy a odporúčania. Spoločne rozhodnúť, ktoré mechaniky ponechať alebo porovnať, vrátane počtu ulti a toho, dokedy hráč objavuje nové možnosti. Určiť, pri ktorom bossovi už bude mať prístup ku všetkým systémom a koľko bojov ostane na ich využitie. Zaznamenať výber pre B9 a otázky pre hráčov.

### B9

- [x] **B9.1b** Pomoc D v simulátore, vrátane kontrolných volieb a odmietnutia. Automatická obnova Inboxu je v D vypnutá.
- [x] **B9.1c** Schválené [akcie a osobnosti](docs/simulations/b8-campaign/UTOKY_PRIBEH.md) v offline modeli. Scény a hlášky v klientovi ostávajú otvorené.
- [x] **B9.1d** [Porovnanie s C2](docs/simulations/b8-campaign/B9_OSOBNOSTI.md) na dvoch vzorkách. 2 184 simulácií, 38 837 súbojov, 142 testov prešlo. D dokončilo 166 zo 168 ciest v každej vzorke, medián dve opakovania, pri 75 s na ťah približne 4 h 25 min. Zostáva doladiť boje 7 a 12–14 a príležitosť na Neprípustnú odchýlku. Klient bez zmeny.
- [x] **B9.1e** [C3 – živí bossovia proti C2](docs/simulations/b8-campaign/C3_ZIVI_BOSSOVIA.md). C3 dokončilo 336/336 ciest, C2 324/336. Pri 75 s na ťah medián 282,5 oproti 304,75 min. Pri rotácii 5 využitých odmien oproti 10 pri stálej priorite. Prešlo 145 testov. Klient bez zmeny.
- [x] **B9.1f.1** Schválené odmeny D a dve vetvy III. [80 návrhov pre 40 kariet](docs/simulations/b8-campaign/SPECIALIZACIE.md). Samostatný model odmien pridelil všetkých 10 vylepšení na každej z 336 uložených ciest C3. Prvá voľba III bola vždy možná pred ôsmym bossom. Prešlo päť testov. Účinky vetiev v súbojoch a klient zostávajú otvorené.
- [x] **B9.1f.2** Výmena vetiev výhradne v kuchynke v samostatnom modeli odmien.
- [x] **B9.1f.3** [Odmeny D v simulátore proti C3 a 80 špecializácií](docs/simulations/b8-campaign/ODMENY_D.md). Klient bez zmeny.
- [x] **B9.1f.4** [D2 proti D a C3](docs/simulations/b8-campaign/D2.md) so všetkými piatimi úpravami.
- [x] **B9.1f.5** [D3 proti D2 a skúška záveru](docs/simulations/b8-campaign/D3.md).
- [x] **B9.1f.6** [D4 a D3, povinní hrdinovia, štyri stratégie a tri finále](docs/simulations/b8-campaign/D4.md).
- [x] **B9.1f.7** [D5 a D4 v simulátore](docs/simulations/b8-campaign/D5.md). Vyskúšané štíty 12 a 16, dočasná II, rada pri Auditorovi, KPI, kópie a meranie zámkov.
- [x] [Dve rady pri načítaní](docs/loading/README.md). Pripravených 100 + 100 textov, výber podľa postupu, modul ručného prechodu.
- [ ] Zapojiť dve rady do klienta a Kancelárskej príručky. Uložiť históriu na zariadení, overiť offline spustenie, rozloženie a tlačidlo Pokračovať na A36.
- [ ] **B9.1f.8** Návrh prvého hráčskeho testu od Firewallu cez Auditora a kuchynku po KPI. Príbeh, avíza a ručné ovládanie v klientovi. Preveriť aj náročný štart 6 pri Architektovi.
[Meranie D5](docs/simulations/b8-campaign/B9_AUDIT.md) · 168 kampaní, 24 874 vyhodnotení bez rozdielu síl, 213 testov prešlo. Hráčske tempo ostáva otvorené. Klient bez zmien. Záloha `backup/v2-before-b9g-68a86fff`.

- [ ] **B9.1g** Oddeliť frekvenciu akcií po jednotlivých bossoch, preveriť vplyv zásahov do štítov a poradie predpovedí, potom overiť tempo s hráčmi.

**B9.1a · 2027-01-01.** [Porovnanie kriviek náročnosti](docs/simulations/b8-campaign/B9_VARIANTY.md) na 168 spoločných štartoch pre každú zo šiestich verzií. C2 dokončilo 164 tímov, medián 5 opakovaní a 305 min pri 75 s na ťah. Architekt 240 HP. B9.1 pokračuje kontrolou Inboxu, Meetingu a záveru. Klient bez zmeny.

**[Vyváženie](docs/BALANS_2.0.md#overovanie)**

- [ ] **B9.1** Po spoločnom výbere v [B8.5](#b85) porovnať dohodnuté varianty na rovnakých rozdaniach. Nájsť dominantné zostavy, nepoužívané karty, prázdne voľby, náhle skoky a uviaznuté kampane. Ladiť po jednej zmene a premerať aj ďalšie kapitoly. [Po vyradení](docs/AUDIT_21.md#keeper-po-vyradení-hrdinu) preveriť vplyv skorej záchrany Elixir a výmeny Záložnej kópie za Zastupovanie aj na nezávislých rozdaniach s ďalšími posilami. Po [B7.1d](docs/AUDIT_21.md#b71d--výmeny-proti-keeperovi) overiť rozdiel medzi nahradením Absolútnej hodnoty a Požičaného času Časovou ozvenou aj so stratégiou plánujúcou celý ťah. Po [B7.1e](docs/AUDIT_21.md#b71e--elixir-proti-keeperovi) oddeliť vplyv zmeny zostavy, ceny návratu a stratégie. Pri dvoch pádoch uspela pôvodná trojica aspoň s jednou odmenou v 13/82 prípadoch, zostavy s Elixir v 81/82. Pri troch preživších preskúmať stratu po výmene Aegis. Zopakovať na nezávislých rozdaniach aj s vopred zvolenou odmenou.

### B10

**[Kontrola modelu](docs/BALANS_2.0.md#overovanie)**

[Kontrola B10](docs/simulations/b8-campaign/B10.md) · 335/336 bez zásahu limitu, medián 265,25 min pri 75 s na ťah. Opakovaná séria zhodná. Hráčske meranie a potvrdenie pred Q1.0 zostávajú otvorené. Záloha `backup/v2-before-b10-73500bd4`. Klient bez zmeny.

[Párovaná kontrola](docs/simulations/b8-campaign/B10_PAIRED.md) · 504 nových kampaní a 12 cielených behov, 213 testov prešlo. Bez zásahu do hry a hodnôt D5. Záloha `backup/v2-before-b101a-c06b1d21`.

- [x] **B10.1a** Preveriť dlhé obranné súboje Elixir (50003), rozdiely zostáv pri posledných troch bossoch a výkyv Keepera oproti Inboxu. Bez automatického ukončenia súboja hráča.
[Kontrola zostáv a Keepera](docs/simulations/b8-campaign/B10_POSITIONS.md) · 12 354 alternatívnych bojov, zhoda všetkých 336 kontrol. Bez zmeny klienta. Záloha `backup/v2-before-b101b-a4e38006`.

- [x] **B10.1b** Zmerať Aegis a Ember na všetkých pozíciách a citlivosť úvodnej ruky Keepera.
- [ ] **B10.1c** Dobrovoľné opakovanie preveriť s hráčmi. Skúšky podpôr a výmeny sú v B10.4.
[Päť meraní](docs/simulations/b8-campaign/B10_DIFFICULTY.md) · 840 kampaní, zhoda Pracovného dňa s B10. Nadčasy 2 na zváženie. Záloha `backup/v2-before-b102-25313da8`.

- [x] **B10.2** Porovnať tri obťažnosti.
[Kontrola účinkov](docs/simulations/b8-campaign/B10_COVERAGE.md) · 286 testov prešlo, 336 meraných kampaní, 168 párov pri štyroch voliteľných opravách. Predvolené D5 a klient bez zmien. Záloha `backup/v2-before-b103-fc1c7cc9`.

- [x] **B10.3** Cielené skúšky 85 kombinácií a 80 špecializácií, pokrytie počas kampane.
[Hraničné skúšky](docs/simulations/b8-campaign/B10_COVERAGE.md) · 300 testov prešlo. Schválené Nadčasy +3 % HP a +5 % sila. Záloha `backup/v2-before-b103a-b8038e37`.

- [x] **B10.3a** Pred zapnutím opráv skontrolovať kombinácie s vyššími stupňami oslabenia, plošným útokom, posledným protokolom a obmedzením ruky.
[Výsledky](docs/simulations/b8-campaign/B10_OPTIONS.md) · 5 712 bojov s rovnakou úrovňou a 672 skúšok výmeny bez prezradenia karty. Žiadna zmena sily hrdinov. Záloha `backup/v2-before-b104-2c06b7bc`.

- [x] **B10.4** Porovnať alternatívy Aegisa na rovnakom stupni a výmenu pri Keeperovi bez znalosti ďalšej karty.
[HP a sila útokov](docs/B11_CONTRACTS.md) · Hydra a Keeper v existujúcom engine, osem nových testov a pôvodné kontroly kampane aj ukladania prešli. Bez UI a nasadenia. Záloha `backup/v2-before-b111-4ddb12b0`.

- [x] **B11.1** Preniesť do enginu zmluvy a výpočet HP a sily útokov pre Hydru a Keepera. Bez zmeny vizuálu.
[Obmeny a ohlásenie útokov](docs/B11_CONTRACTS.md) · 6 testov vrátane 512 porovnaní na každú obmenu, 8 testov zmlúv a pôvodná kampaň s ukladaním prešli. Ďalej regenerácia a pomoc. Záloha `backup/v2-before-b112a-ff5d6e79`.

- [x] **B11.2a** Obmeny, slabšie útoky Keepera a presmerovanie v engine.
[Pomoc D a regenerácia](docs/B11_CONTRACTS.md) · 22 testov enginu, kontrola v14/v21 a 300 regresií simulátora prešli. Obe výhry na rozdaní 47 cez všetky zmluvy. Záloha `backup/v2-before-b112b-b88b0870`.

- [x] **B11.2b** Porovnať prechod Hydra → Keeper s D5, regeneráciu a pomoc pri opakovaní.
[Výmena jednej karty](docs/B11_CONTRACTS.md) · 1 944 technických prípadov. Prešlo 30 testov B11 aj staršie skúšky kampane a obnovy. Nasledujú kombinácie B11.4. Bez zmeny UI alebo vydania. Záloha `backup/v2-before-b113-39d4c59c`.

- [x] **B11.3a** Dobrovoľná výmena pred Keeperom v engine s uložením a obnovou rozhodnutia.
- [ ] **B11.3b** Po schválení práce na rozhraní pripojiť voľbu k súkromnému klientovi a preveriť na telefóne s hráčom pred sprístupnením.
[Katalóg a vyhodnotenie](docs/B11_COMBOS.md) · 85 postupov porovnaných s modelom, 4 testy a kontrola zostavenia prešli. Nasledujú účinky v prvých dvoch súbojoch. Záloha `backup/v2-before-b114a-3df1b5b3`.

- [x] **B11.4a** Rozpoznať poradie všetkých dvojíc a tajných trojíc.
[Účinky kombinácií](docs/B11_COMBOS.md) · 10 postupov pre prvé štyri postavy v riadených situáciách. Prešlo 45 testov vrátane ukladania a pôvodný test kampane. Ďalej odmeny D. Záloha `backup/v2-before-b114b-3942318c`.

- [x] **B11.4b** V3, účinky kariet prvých štyroch hrdinov, objavy a obnova v polovici ťahu.
- [ ] **B11.4c** Zvyšné účinky s rozšírením zostáv. Prepojiť objavy s profilom a knihou pri integrácii.
[Odmeny a výbava](docs/B11_REWARDS.md) · 11 testov pravidiel vrátane 80 volieb a 15 záznamov výhier. Kontrola generovania prešla. Záloha `backup/v2-before-b115a-a6715e5f`.

- [x] **B11.5a** Spoločné pravidlá odmien, výber 80 vetiev a výbava.
[Prvé výhry a výbava](docs/B11_REWARDS.md) · 270 prechodov, 57 testov klienta a 300 regresií simulátora prešlo. Oba katalógy aj staršia kampaň prešli kontrolou. Záloha `backup/v2-before-b115b-5ef60806`.

- [x] **B11.5b** Obe odmeny, uloženie úrovní, druhá záchrana a evidencia všetkých piatich dostupných hrdinov.
- [ ] **B11.5c** Overiť bojové účinky vyšších stupňov v klientovi podľa dostupnosti hrdinov a návštev kuchynky.
[Vstup do Inboxu](docs/B11_INBOX.md) · 210 prechodov po druhom víťazstve, z toho 70 porovnaní s modelom. Prešlo 62 testov kampane, 15 testov Inboxu a 300 regresií simulátora. Nasleduje B11.6b. Bez UI a nasadenia. Záloha `backup/v2-before-b116a-b18a49f7`.

- [x] **B11.6a** Potvrdiť zostavu a vybavenie po Keeperovi, rozdať prvú ruku a ohlásiť útok Inboxu.
[Útoky Inboxu](docs/B11_INBOX.md) · 210 cyklov, 30 kariet a 10 ulti na každej zmluve. Prešlo 83 testov kampane a Inboxu, tri pôvodné kontroly a 300 regresií simulátora. Nasledujú účinky V3. Záloha `backup/v2-before-b116b1-d8b87ad0`.

- [x] **B11.6b1** Prvý cyklus, reakcie na karty, spam, avízo a skutočná odpoveď vo všetkých zmluvách.
[Prehratie Inboxu](docs/B11_INBOX.md) · výhra a prehra na každej zmluve, 85 riadených kombinácií. Prešlo 88 testov kampane a Inboxu, tri pôvodné kontroly, generovanie katalógov a 300 regresií. Ďalej uloženie rozhodnutí a opakovanie. Záloha `backup/v2-before-b116b2-22dcc8db`.

- [x] **B11.6b2** Prehratie súboja, kombinácie V3 a účinky do ďalšieho ťahu.
[Rozhodnutia hráča](docs/B11_INBOX.md) · 21 prechodov do tretej záchrany, overená výhra po zmene tímu, remíza odrazom, voliteľná pomoc D a odmietnutý zápis. Prešlo 98 testov kampane a Inboxu aj tri staršie kontroly. Záloha `backup/v2-before-b116c-341e8025`.

- [x] **B11.6c** Uloženie a obnova celého súboja, opakovanie a tretia záchrana.
[Voliteľná pomoc](docs/B11_CONTRACTS.md) · Hydra a Keeper, 72 možností naprieč zmluvami, energia v oboch prvých ťahoch. Prešlo 110 testov, tri staršie kontroly a overenie oboch katalógov. Záloha `backup/v2-before-b112c-0fafc7c2`.

- [x] **B11.2c** Dobrovoľná pomoc D pre nové pokusy Hydry a Keepera. Staršie záznamy zachovajú pôvodný postup.
[Prvá návšteva](docs/B11_KITCHEN.md) · úplné liečenie šiestich postáv, výbava, zmena zmluvy a najnižšia obťažnosť pre úspechy. Prešlo 420 náhľadov zostáv, 103 testov a tri pôvodné kontroly. Bez UI a nasadenia. Záloha `backup/v2-before-b117-9359823e`.

- [x] **B11.7** Prvá kuchynka v jadre kampane, zostavy a zmena obťažnosti.
[Štvrtý boss](docs/B11_DASHBOARD.md) · 420 otvorení, 140 porovnaní rozdaní s modelom a 512 kontrol cieľa či obmeny. Prešlo 115 testov kampane a Inboxu, tri pôvodné kontroly, 300 regresií, oba katalógy aj kontrola závislostí s náhradami klienta. Ďalej B11.8b. Bez UI, mobilného testu a nasadenia. Záloha `backup/v2-before-b118a-3d793a48`.

- [x] **B11.8a** Prvá ruka, kryštály a avízo Dashboard Colossa po odchode z kuchynky.
[Ciele a kryštály](docs/B11_DASHBOARD.md) · 40 kariet, 10 ulti a obidve fázy v riadených stavoch na troch zmluvách. Prešlo 17 testov Dashboardu, 300 regresií simulátora aj kontrola závislostí. Záloha `backup/v2-before-b118b-ad073e28`.

- [x] **B11.8b** Cielenie kariet, poškodenie kryštálov a odpovede štvrtého bossa.
[Dashboard Colossus](docs/B11_DASHBOARD.md) · 160 priebehov sa zhodlo so simulátorom. Automat vyhral 29/80 s voľným výberom cieľa a 72/80 s prednosťou kryštálov. Prešlo 21 súvisiacich testov Dashboardu a Inboxu. Záloha `backup/v2-before-b118c-3908e587`.

- [x] **B11.8c** Celý súboj, kombinácie V3, dlh a porovnanie so simulátorom D5.
[Postup po súboji](docs/B11_DASHBOARD.md) · 21 priechodov s načítaním po každom rozhodnutí. Overené opakovanie s iným tímom, pomoc pri plnom zdraví, remíza a obnova pri chybe zápisu. Prešlo 20 testov postupu pri Dashboard Colossovi a Inbox Overlordovi. Záloha `backup/v2-before-b118d-c990a006`.

- [x] **B11.8d** Obnova, opakovanie s pomocou D a štvrtá záchrana.
[Štvrtá výhra a výber karty](docs/B11_DASHBOARD.md) · 30 potvrdení odmeny v samostatných kópiách, sedem trás s rôznymi víťazmi a štvrtá karta Elixir. Prešlo 150 testov, tri pôvodné kontroly, oba katalógy aj načítanie odmeny s náhradami závislostí klienta na troch zmluvách. Bez zmeny vizuálu a nasadenia. Záloha `backup/v2-before-b118e-779af672`.

- [x] **B11.8e** Výber odmeny víťaznej trojice a ochrana pred duplicitou.
[Návrat v jadre kampane](docs/B11_KITCHEN.md) · 29 kontrol postupu, záloh a odmien prešlo. Obnovenie vyžaduje aktuálny náhľad a výslovné potvrdenie. Objavy a najnižšia zmluva zostanú, jedna výhra nemôže pridať druhé vylepšenie. Záloha `backup/v2-before-b118f-7d00b32e`.

- [x] **B11.8f** Návrat do prvej kuchynky v jadre kampane po upozornení a potvrdení, zachovanie objavov a najnižšej obťažnosti.
- [x] **B11.8g.1** [KS72 a MP79 po siedmu výhru](docs/B11_SLOT_STORY.md) vrátane obnovenia rozhovoru.
- [ ] **B11.8g.2** Rozšíriť správu troch slotov o Firewall a ďalšie boje, zachovať históriu nárokov a podporu starších pozícií.
- [x] **B11.8g.3** [BD67, KS72 a MP79](docs/B11_SLOT_STORY.md) spolu v pamäťovej skúške po siedmu výhru.
- [ ] **B11.8g** Prepojiť návrat so správou troch kampaní po rozšírení podpory MP52, vrátane nárokov, času, frontu udalostí a skúšky v prehliadači.
[Prvý ťah piateho bossa](docs/B11_QUERY.md) · 105 vstupov, 35 porovnaní rozdaní s modelom a 512 predpovedí obmeny a cieľov. Prešlo 20 testov aj kontrola závislostí na troch zmluvách. Záloha `backup/v2-before-b119a-4b0aa6ce`.

- [x] **B11.9a** Výber tímu, výbavy a prvé rozdanie proti Query Architectovi po potvrdení odmeny.
[Porovnanie s D5](docs/B11_QUERY.md) · 140 zhodných súbojov, opravená prestávka po presmerovaní cez plošný útok. Pri jednom východisku 35, 22 a 13 výhier z 35 na troch zmluvách. Prešlo 21 testov piateho bossa a 300 regresií simulátora aj kontrola závislostí. Záloha `backup/v2-before-b119b-b24e9e9f`.

- [x] **B11.9b** Útoky Query Architecta, obmena DISTINCT a úplné prehratie boja s kombináciami.
[Query Architect](docs/B11_QUERY.md) · Ukladanie, opakovanie, remíza odrazom, piata záchrana a jedna voľba karty. Po návrate do kuchynky opätovne prejdené dva súboje bez dvojitej odmeny. Prešlo 183 testov kampane a Inboxu, tri pôvodné kontroly, oba katalógy a kontrola závislostí na troch zmluvách. Bez vizuálu a nasadenia. Záloha `backup/v2-before-b119c-aaeaf197`.

- [x] **B11.9c** Uloženie piateho boja, opakovanie, piata záchrana, odmena a návrat do kuchynky.
- [x] **B11.10a** Vstup do boja so SAS Necromancerom po piatej výhre, oprávnenosť členov tímu, výbava a prvé oznámenie na troch zmluvách. [Overenie](docs/B11_SAS.md)
- [x] **B11.10b** Päť útokov, makro, prirážka, záznamy, obmena 6a, zmluvy a porovnanie celých súbojov so simulátorom. [Overenie](docs/B11_SAS.md)
- [x] **B11.10c** Uloženie šiesteho súboja, opakovanie s pomocou, šiesta záchrana a príprava na druhú kuchynku. [Overenie](docs/B11_SAS.md)
- [x] **B11.11a** Druhá kuchynka po SAS, liečenie deviatich hrdinov, zmluva, výbava a voľba ďalšej zostavy. [Overenie](docs/B11_KITCHEN.md)
- [x] **B11.12a** Vstup z druhej kuchynky. [Overenie](docs/B11_MEETING.md)
- [x] **B11.12b** Hlasovanie, poradie rečníkov a dve obmeny útokov. [Overenie](docs/B11_MEETING.md)
- [x] **B11.12c** Siedma záchrana, špecializácie a návrat do druhej kuchynky. [Overenie](docs/B11_MEETING.md)
- [x] **B11.13a** Výber tímu a prenos špecializácie. [Overenie](docs/B11_FIREWALL.md)
- [x] **B11.13b** Tri protokoly a päť útokov. [Overenie](docs/B11_FIREWALL.md)
- [x] **B11.13c** Uloženie ôsmeho boja, odmena a návrat. [Overenie](docs/B11_FIREWALL.md)
- [x] **B11.14a** Povinná Hex a dočasné vylepšenie. [Overenie](docs/B11_AUDITOR.md)
- [x] **B11.14b** [Zápis vstupu do auditu](docs/B11_AUDITOR.md), prvé avízo, dočasná II a podmienky námietky Hex.
- [x] **B11.14c** [Päť útokov Grand Auditora a voliteľná námietka](docs/B11_AUDITOR.md).
- [x] **B11.14d** [Deviaty boj vrátane výsledku](docs/B11_AUDITOR.md), pomoci a návratu.
- [x] **B11.14e** [Opakované čítanie nezmenenej pozície D5](docs/B11_AUDITOR.md) vrátane kontroly poškodenia, zálohy a zlyhania čítania.
- [ ] **B11.14f** Zmerať prvé načítanie, čas zápisu aj opakované čítanie na fyzickom Samsungu A36.
- [x] **B11.15a** [Tretia kuchynka](docs/B11_KITCHEN.md), výbava, zmena špecializácií a zachovanie bonusu pre rezervu.
- [x] **B11.16a** [KPI a Aurora](docs/B11_KPI.md), štyri ciele, šesť podôb útoku, dočasná II a ručné Svetlo pravdy.
- [x] **B11.16b** [KPI Devourer](docs/B11_KPI.md) vrátane prehry, odmeny, návratu a obnovy.
- [x] **B11.17a** [Voľný výber po KPI a rozdanie pre Archivára](docs/B11_ARCHIVIST.md).
- [x] **B11.17b** [Bojové pravidlá Archivára a kontrola pečatí po štíte](docs/B11_ARCHIVIST.md).
- [x] **B11.17c** [Výsledok, uloženie, opakovanie a obnova odmien za KPI a Archivára](docs/B11_ARCHIVIST.md).
- [ ] **B11.18a** Vstup na Replikátora s povinnou Nox vrátane jej príbehového zotavenia a dočasnej II.
- [ ] **B11.17d** Pri ladení overiť na odlišných trasách a s hráčmi, či má vedomé rozbíjanie pečatí dostatočný význam. [Meranie](docs/B11_ARCHIVIST.md)

- [ ] **B10.1** Zopakovať na nezávislých rozdaniach, uzavrieť prijaté hodnoty, rozdiely oproti v21, limity a podklady na test s ľuďmi. Oddeliť simulácie od skutočnej úspešnosti. Pred Q1.0 sa zastaviť na spoločné potvrdenie mechaník a poradia odomykania.

## Kvalita prvých dvoch kapitol

### Q1

**[Výtvarné predlohy](docs/KVALITA_2.0.md#q1-výtvarné-predlohy)**

- [ ] **Q1.0** [Bojisko V8](docs/BOJISKO_V8.md) má schválený polygonálny smer 2.5D. Po B10 predložiť plán prototypov Hydry a Keepera a počkať na súhlas. Panel kariet a detail zostávajú otvorené. Pred prvým vizuálnym zásahom potvrdiť rozsah a zachované časti.

- [x] **8A · Register a zadanie R5** [Čísla scén, povolený rozsah prípravy a súhrny](docs/8A_REGISTER_SCEN.md) pre 15 bossov, 4 kuchynky a 7 predstavení. Iba dokumentácia.
- [x] **8A · B+** [Filmová réžia](docs/8A_AKCIA_B_PLUS.md), register, pokyny pre R6 a odovzdanie po zásahu. Iba dokumentácia.
- [ ] **8A · Kontrola 03a a 04a** Pri prevzatí skontrolovať dokončený kontakt, spoločný postoj, odchod kamery, vyčkávanie bossa, poškodenie miestnosti a hudbu. 04b a 05b.K2 zdieľajú tú istú udalosť.
- [ ] **8A · Integrácia B+** Po schválení príslušného podbloku preveriť zostavy, zhodu stavu s filmom a bez neho, Keeperovu zmenu fázy, preskočenie, chýbajúce video, opakovanie, návrat z pozadia a A36. Zoznam piatich medzifáz pred výrobou zosúladiť so spúšťačmi klienta.
- [ ] **8A · Preberanie scén** Podľa súhrnov evidovať ID, revíziu, testy, schválenie a integráciu oddelene. Začať 01. Pri 05 uvoľniť iba 05b.K2 po zosúladení s 04b. Pred celou 05 overiť vzhľad Inbox Overlorda a miestnosť.
- [ ] **8A · Príprava na boj** Pri prerábke aj nových scénach dodržať [obsadenie a záverečný strih](docs/8A_PLAN_SCEN.md#príprava-na-boj). Pri integrácii overiť zmenený tím aj povinné hrdinky v rôznych pozíciách.
- [ ] **Q1.1** Uzamknúť identitu desiatich hrdinov podľa schváleného smeru, 01 a pôvodných predlôh. Zdokumentovať uhly, proporcie, odev, doplnky, ruky, zranenia, svetlo a kresbu. Súkromné predlohy nevkladať na GitHub.

### Q2

**[Dizajnový systém](docs/KVALITA_2.0.md#q2-spoločný-vizuálny-katalóg)**

- [ ] **Q2.1** Vyrobiť funkčný katalóg R6. Zjednotiť písma, mobilnú mierku, farby s ikonami, rámy, stavy tlačidiel, panely, dialógy, navigáciu a systémové Späť.
- [ ] **Q2.2** Overiť diakritiku, dlhé texty, prsty, bezpečné okraje, čitateľnosť a vzhľad bojových bublín.

Schválené názvy v rozhraní sú **Pasívna schopnosť** a **Pasívne schopnosti**. V kampani ich už kontroluje [dotyková skúška](v2/campaign/test-passive-browser.cjs). Pri Q2, Q6, Q7, Q9 a Q11 preveriť názov aj v nových prvkoch, výučbe a scénach.

### Q3

**[Úvod a živé menu](docs/KVALITA_2.0.md#q3-spustenie-a-menu)**

- [ ] **Q3.1** Future Gaming R8 → 01 iba prvýkrát → menu. Dokončenie aj preskočenie uložiť mimo kampane. Overiť prerušenie a aktualizáciu starého profilu. Opakovanie 01 iba cez Postup.
- [ ] **Q3.2** Nová hra začína 02, ponechá archív. Pokračovať obnoví presnú pozíciu. Zachovať potvrdenie prepisu.
- [ ] **Q3.3** Vyrobiť nový obraz Chronosa a Hydry podľa 01, jemne oživiť svetlo, vietor a postavy. Zachovať hudbu a R6. Otestovať aj pokojný a úsporný režim.

### Q4

**[Réžia a prvá záchrana](docs/KVALITA_2.0.md#q4-od-filmu-k-rozhodnutiu)**

- [ ] **Q4.1** Doplniť gestá a reakcie v 02, meno, úlohu, ukážku schopností a dostupnosť pri voľbe. Zachovať sedem trás aj uložené poradie.
- [ ] **Q4.2** Zjednotiť tempo, kapitoly, preskočenie k ďalšiemu rozhodnutiu, obnovu 02 a prechody filmu do hry. Vysvetliť pomoc cez kryštál a návrat pôvodnej trojice.

### Q5

[Plán V8](docs/BOJISKO_V8.md) · V8.1–3 · Spoločné predlohy filmu a boja, Hydra a Keeper, kontrola okien, poškodenia a svetla.

**[Hydra a prechod do boja](docs/KVALITA_2.0.md#q5-hydra)**

- [ ] **Q5.1** Zachovať morálnu dilemu, rozpad a počítadlo. Podľa filmu vyrobiť bojovú Hydru, zjednotiť anatómiu, veľkosť, znak a farby. Oživiť hlavy a ponechať zelený kruh.
- [ ] **Q5.2** Odstrániť oslavu, avízo a nabíjanie po 0 HP. Jeden pád, jeden kľúč, jedna záchrana, správna mapa, 3 → 4, reakcia, odmena.

### Q6

[Plán V8](docs/BOJISKO_V8.md) · V8.4–5 · Samostatne schváliť panel 3/5/7, preveriť 0–7 kariet a porovnať výkon oboch bojísk na A36.

**[Súboje, náhľady a humor](docs/KVALITA_2.0.md#q6-čitateľnosť-súboja)**

- [ ] **Q6.1** Vylepšiť kontaktné tiene, postoje, odozvu, kotvy efektov a výber cieľa. Stabilizovať ruku a zväčšiť detaily kariet, ulti a pasívnych schopností.
- [ ] **Q6.2** Ukázať prerušenie 18/18, čistú energiu, bloky, odraz, horenie, kombinácie, očakávanú ujmu, Nadčas a držiteľa Podpisu ešte pred použitím. [Základ náhľadu](docs/AUDIT_21.md#náhľad-zásahu) je na vývojovej vetve. Doplniť najmä rozdiel v strate HP pre každý dostupný cieľ pred potvrdením a vysvetlenie okamžitých tímových kariet. Pri prenose [príbehových názvov](docs/simulations/b4/PROGRESS.md#nazvy) do klienta zmeniť avízo, opis zásahu, výučbu a testy spolu. Hydra má Trojité hodnotenie a Keeper Časovú pečiatku.
- [ ] **Q6.3** Zaviesť [situačné bubliny](docs/KVALITA_2.0.md#hlášky-v-boji) bez nových scén. Prvú výmenu pri návrate ku Keeperovi overiť s rôznymi zostavami. Viesť zásobník 15–25 situácií na bossa, pre všetkých 15 bossov v bežnom boji 3–4 hlášky bossa a najviac dve vhodné odpovede živých hrdinov. Medzi výmenami aspoň jeden ťah ticha. Pri kratšom boji menej. Pridať tri formulácie opakovaných situácií, občasný situačný humor a obmenu pri ďalšom pokuse. Simulátor má banku Replikátora, doplniť ostatných 14. Strážiť tón, dostupnosť hovoriaceho, kolízie a opakovanie. Dodržať [osobnosti hrdinov](docs/simulations/b8-campaign/DISKUSIA.md#osobnosti). Občasné podpichnutie dvoch živých členov tímu sa započítava do limitu dvoch replík hrdinov za boj.

### Q7

**[Kontextový tutorial](docs/KVALITA_2.0.md#q7-výučba)**

- [ ] **Q7.1** Podľa schváleného poradia odomykania upraviť pracovný plán výučby. Osem situácií na Hydre podľa skutočných kariet vrátane komba, ulti a prerušenia. Rady raz, možnosť preskočiť a znova aktivovať. Pri ďalších bossoch iba nové pravidlá.

### Q8

**[Medzičas a porážka](docs/KVALITA_2.0.md#medzičas)**

- [ ] **Q8.1** Vyrobiť prostredie zastavenej kancelárie, jeden súvislý výber, obnovu zdravia, zostavu s výhodami a stratami, oprávnenosť a prehľad výziev. [Pri nútenom návrate](docs/AUDIT_21.md#zrozumiteľnosť-návratu) vysvetliť odpočinok, strop zranenia aj prenos HP. Na rozdaní 1028 ukázať, prečo Chronos po obnove zo 17 HP vstupuje s 9 alebo 15 HP.
- [ ] **Q8.2** Porovnať starú a novú kartu vedľa seba, ukázať rozdiel, cenu, stratenú kombináciu, animáciu a stupeň na karte. Zapojiť overené pravidlá B5–B6.
- [ ] **Q8.3** Po prehre ukázať chýbajúce HP, štatistiky a konkrétnu radu zo záznamu. Overiť všetky cesty návratu bez opakovaných strát a odmien.

### Q9

**[Sedem nových oslobodení](docs/KVALITA_2.0.md#q9-sedem-oslobodení)**

- [ ] **Q9.1** Najprv preveriť Elixir v súvislej ceste s Medzičasom a Keeperom. Potom samostatne vyrobiť Oracle, Hex, Aurora, Volt, Nexus a Nox s vlastným gestom a emóciou.
- [ ] **Q9.2** Pri každej identite overiť jeden rozbitý kryštál, nadväznosť, mapu, náhradný portrét, zmenené karty, preskočenie a návrat.

### Q10

**[Keeper 04a a 04b](docs/KVALITA_2.0.md#q10-deadline-keeper)**

- [ ] **Q10.1** Nanovo vyrobiť obe časti. Skontrolovať hodiny a zaklapnutie, výraz Chronosa, tri prechody, panel 3/3, jediné stlačenie, reťaz, štít a fyzické dovretie.
- [ ] **Q10.2** Zjednotiť jazvu Ember, hodinky Aegis a zdroj kľúča. Zachovať odhalenie druhej kamery až po Overlordovi. Overiť s predchádzajúcim aj ďalším záberom.

### Q11

**[Profily a Postup](docs/KVALITA_2.0.md#q11-postup-a-profily)**

- [ ] **Q11.1** Prepracovať portréty a profily vrátane pasívnej schopnosti, úrovní, aktívneho balíka a stavu zálohy. Oddeliť Cestu, Väzenia a archív. Jasne ukázať koniec dostupnej časti a možnosť doplniť výzvy.

### Q12

**[Zvuk](docs/KVALITA_2.0.md#q12-až-q14-zvuk-výkon-a-vydanie)**

- [ ] **Q12.1** Zladiť hlasitosť, prechody a stíšenie. Doplniť odlišné zvuky UI, kariet, kúziel, ulti, zásahov, blokov a bossov. Zachovať dramatické ticho a overiť posluch na mobile.

### Q13

**[Výkon, Android a offline](docs/KVALITA_2.0.md#q12-až-q14-zvuk-výkon-a-vydanie)**

- [ ] **Q13.1** Oddeliť štart pripraveného súboja od sťahovania filmov. Testovať výpadok siete, nedostatok miesta, časové limity a obnovu.
- [ ] **Q13.2** Zmerať reálny Android na šírku, cieľ 60 FPS, načítavanie, náročné efekty, pamäť, dlhú hru, návrat z pozadia a aktualizáciu.

### Q14

**[Výstupná kontrola](docs/KVALITA_2.0.md#kritériá-prijatia)**

- [ ] **Q14.1** Prejsť všetkých sedem ciest prvých dvoch kapitol, zostavy a prechody. Oddelene posúdiť každú oblasť, nevyhovujúci výstup prerobiť a opakovať testy až po 9,5/10 bez závažných chýb.
- [ ] **Q14.2** Pozorovať nových hráčov bez pomoci. Zaznamenať zaváhania, čas do hry, porozumenie prehre a chuť opakovať. Až po kontrole pokračovať časťou 05. Nasadenie riešiť samostatne.

---

## Staršie záznamy a požiadavky

Doterajšie výsledky a otvorené body ostávajú dohľadateľné. Pri rozpore s novou dohodou platí poradie a zadanie vyššie. Pôvodný zoznam 1.x je oddelený.

## 2026-12-30 – 8A.2 · Kampaň cez Keepera vo v21.0

- [x] Prepojiť oba prológy, dvojicu súbojov, automatické prechody, správne oslobodenia, odmeny, pokračovanie a záver kapitoly. [Vydanie 21.0](docs/PWA_V21.md).
- [x] Doplniť Postup, archív, náhľady desiatich hrdinov, ozubené koliesko, príručku a statický zelený kruh. Odstrániť diagnostické ovládanie z hráčskeho rozhrania.
- [x] Zachovať sivú bundu Aegis a ďalšie detaily podľa pôvodného hárka. Vymeniť evakuáciu za záber pred stlačením tlačidla.
- [ ] Overiť celú offline kópiu v Chrome na telefóne s dostatkom voľného miesta, výkon, zvuk, čitateľnosť a návrat z pozadia.
- [ ] Vyhodnotiť spätnú väzbu k 04, siedmim predstaveniam a poradiu po prvom výbere. Pred pokračovaním na 05 overiť nadväznosť jazvy a skrytého návratu Ember.

## 2026-12-30 – 8A.1 · Kryštály, film 04 a záchrany

- [x] Vytvoriť sedem výstupov z kryštálu a spoločný katalóg schopností. Pripraviť scénu 04 pred bojom i po ňom. Zachovať siluetu aj sivú bundu Aegis.
- [x] Prepojenie menu, PWA, odmien a archívu aj súkromné vydanie sú v 8A.2.
- [ ] Dopracovať šesť rezervných sád do boja a overiť ich balans. Bez nových zvukov tlačidiel, kúziel, postáv a bossov počas boja.

## 2026-12-30 – OPT.8 · Karty, odmeny a oprava Keepera vo v20.0

- [x] [OPT.8](docs/PWA_V20.md) Opraviť telo Keepera po doostrení, overiť výrezy a dať Hydre pri zacielení zelený kruh.
- [x] Zobraziť účinok novej karty, vylepšenia aj ulti. Pri výmene porovnať obe karty. Vysvetliť plný blok pri Tepelnej poistke a ukázať pasívky aktuálnej trojice.
- [x] Z ponuky aj filtrov po Hydre vylúčiť čerstvo zachránenú hrdinku. Zachovať núdzové zastúpenie a už potvrdené odmeny.
- [x] Obmedziť prípravu efektov počas zosielania a opakované výpočty podlahy.
- [ ] V ďalších súbojoch kampane uplatniť rovnaké pravidlo oprávnenia na odmenu podľa stavu pred poslednou záchranou.
- [ ] Na telefóne preveriť v20 pri prvom a opakovanom zoslaní, po snímke obrazovky a pri návrate z inej aplikácie. Skontrolovať aj druhú fázu Keepera.

## 2026-12-30 – 8A · Schválené prechody v kampani

- [x] Zaznamenať schválené [prechody v kampani](docs/8A_PLAN_SCEN.md#návrh-prechodov-v-kampani). Implementáciu a nasadenie ponechať pozastavené.
- [ ] Posúdiť [predstavenie zachránenej postavy](docs/8A_PLAN_SCEN.md#predstavenie-zachránenej-postavy) s jedným výstupom z kryštálu, pasívkou, základnými kartami, úrovňou II, novou kartou a ulti. Prvý vhodný príklad je Elixir.
- [ ] Pred zapojením potvrdiť pevné poradie pre zvyšných šesť záchran. Overiť voľbu, opätovný vstup, prerušenie, preskočenie, zhodu s odmenami, kuchynku a kontinuitu na telefóne.

## 2026-12-30 – 8A · Excel Hydra 03 R2 schválená

- [x] Zaznamenať schválenie filmu [Excel Hydra 03 R2](docs/8A_PLAN_SCEN.md#záznam-03--excel-hydra-r2).
- [x] Používateľ schválil poradie záchrany a odmeny pre budúcu príbehovú kampaň.
- [ ] Ďalšia filmová časť je 04 s Deadline Keeperom. Dodržať spoločnú časovú os dverí pre 04, 05 a 17.

## 2026-12-30 – OPT.7 · Čitateľnosť a plynulosť bojiska vo v19.0

- [x] [OPT.7](docs/PWA_V19.md) Doostriť hrdinov a bossov pri zostavení. Pri nádychu Ember udržať lem mikiny na páse.
- [x] V pravom okraji bojiska vysvetliť účinok, čísla a podmienky zvolenej karty vrátane druhého stupňa a nedostatku energie. Bez nového okna.
- [x] Plynule meniť zdravie postáv pri zásahu a liečení. Zjednotiť spodný pás a upraviť názov Hydry aj Keepera.
- [x] Spracovať len viditeľnú časť animovanej scény, obmedziť prekreslenie pri zmene výberu a pripravovať ďalšie kúzla počas nečinnosti. Preveriť prekrytie nad kartami v oboch arénach.
- [ ] Porovnať v18 a v19 na tom istom telefóne. Skontrolovať písmo v popise, ostrosť bossov, pás Ember pri nádychu, ukazovatele pri viacnásobnom zásahu, výber pri pravom okraji, prvé aj opakované ulti a návrat po snímke obrazovky.

## 2026-12-30 – 8A · Excel Hydra 03 R2 na posúdenie

- [x] V úvode [Excel Hydra 03 R2](docs/8A_PLAN_SCEN.md#záznam-03--excel-hydra-r2) ponechať jeden súvislý záber na Hydru a trojicu až po Ember.
- [x] Nahradiť kreslenie mapy v kóde hotovou ilustráciou. Pridať jemný pohyb svetla po správnej trase a skontrolovať všetkých sedem volieb.
- [x] Získať rozhodnutie o 03 R2. Film bol schválený.

## 2026-12-30 – 8A · Excel Hydra 03 R1 na posúdenie

- [x] Skontrolovať tváre, oblečenie, doplnky, siluety a polygonálnu kresbu podľa pôvodných ilustrácií. Opraviť Aegis, Chronosa a nadväznosť skupinových záberov. Uchovať porovnanie v súkromnom ZIPe.
- [x] Overiť [Excel Hydra 03 R1](docs/8A_PLAN_SCEN.md#záznam-03--excel-hydra-r1) podľa scenára, obrazu po porážke, siedmich možností záchrany a hudobných nástupov. Overiť oddelenie oboch častí bez predelu.
- [x] Zapracovať pripomienky k opakovanému záberu Hydry a k mape v 03 R2.

## 2026-12-30 – OPT · Výkon bojiska a prvá záchrana vo v18.0

- [x] [OPT.1 až OPT.6](docs/PWA_V18.md) Zmerať starú a novú verziu, odstrániť kópiu obrazu, vopred pripraviť podklady, rozdeliť vrstvy, ošetriť dlhé prestávky a prispôsobiť efekty pri záťaži.
- [x] Zjednotiť podlahu pri zmene ťahu. Porovnať obe arény aj bez vstupu a pri zmene detailu.
- [x] Odobrať obdĺžnik pri zmene voľby v prológu. Vyskúšať všetkých sedem kryštálov a návrat k prvej voľbe.
- [ ] V Chrome a nainštalovanej PWA na fyzickom Androide zopakovať prvý boj, prvé aj ďalšie ulti, snímku obrazovky, návrat z pozadia a dlhšiu hru. Zaznamenať verziu pri FPS, prípadný výpadok obrazu a čas zotavenia. Pri pretrvávajúcom trhaní porovnať rovnaký okamih v priamom a záložnom režime.

## 2026-12-30 – 8A · Schválenie Prvej záchrany R4 a scény po boji

- [x] Zapísať schválenie 02 R4, priebeh porážky, prípravu predlôh, filmové tempo a samostatnú kontrolu kvality do [plánu scén](docs/8A_PLAN_SCEN.md). Rozpísať návrhy pre všetkých desať bossov.
- [x] Pri výrobe 03 nadviazať na schválený pohľad z 02. Najprv pripraviť chýbajúce uhly a fázy, porovnať ležiacu Hydru so záverom boja a overiť výdych, rozpad, kľúč a údaj 3 → 4. Po vlastnej kontrole odovzdať celý diel pred bojom aj po ňom v ZIPe na posúdenie.

## 2026-12-30 – A4.10 · Odmena po Hydre, tempo súbojov a výkon Ember

- [x] Odobrať voľbu zostavy po Hydre, ponechať výber jednej odmeny a ošetriť staršie uloženie pred zrušeným oknom. Zachovať ukazovateľ výkonu vpravo hore.
- [x] [Predĺžiť všetky bojové akcie oboch strán na dvojnásobok](docs/PWA_V17.md) so svižným kontaktom vrátane premeny a oboch pádov. Predpripraviť grafiku ohňa a odstrániť zbytočné prekresľovanie pri výbuchu.
- [ ] V Chrome na fyzickom telefóne posúdiť tempo, plynulosť prvého Kolapsu serverovne proti obom bossom a správanie po snímke obrazovky. Pri ďalšom teste si všimnúť aj to, či pravidlo nástupu Elixir po výbere bonusu hráčovi vyhovuje.

## 2026-12-30 – 8A · Plán 19 častí a Prvá záchrana R3

- [x] [Rozdeliť príbeh na 19 častí](docs/8A_PLAN_SCEN.md), overiť hudbu a podklady. Pripraviť samostatný návrh 02 R3 s celým filmom a interaktívnym výberom v ZIPe.
- [x] Spracovať pripomienky k 02 R3 a odovzdať celý návrh R4. Po otázke Aegis nechať Chronosa priamo odpovedať a Hydru odhaliť pomalšie podľa predlohy.
- [x] Používateľ schválil celú časť 02 Prvá záchrana R4 vrátane Chronosovej odpovede a odhalenia Hydry.
- [ ] V 04 zafixovať pôdorys pre 05 a 17. Pre 05 až 14 postupne doplniť a schváliť výzor bossov 3 až 9 a pred 16 pripraviť fyzickú podobu Architekta. Každý ďalší diel podlieha samostatnému posúdeniu.
- [ ] Až pri integrácii overiť všetky odomknutia, lokálne prehrávanie a nulové sťahovanie scén počas boja vrátane kontroly na fyzickom Androide.

## 2026-12-30 – A4.9 · Dva súboje v súkromnej PWA v16.0

- [x] V [súkromnej v16.0](docs/PWA_V16.md) sprístupniť oba súboje, všetky štyri trojice a samostatné skúšky animácií. Po poslednom zásahu prehrať porážku pred odmenou či výsledkom.
- [x] Pridať meranie cez 39 skutočných akcií od Hydry až po Keepera bez zápisu do kampane.
- [ ] Porovnať v Chrome a nainštalovanej PWA prvé kúzlo, premeny, pády a okamžité hranie po systémovej snímke. V náhľade sa pri kartách objavil interval 185 ms. Zaznamenať verziu, režim vykreslenia a výsledok merania z telefónu.
- [ ] A5 rozšíriť skúšky výhry, výmeny kariet a obnovy. V kampani overiť uloženie po zatvorení okna počas posledného zásahu aj počas výberu odmeny.

## 2026-12-30 – A4.7 a A4.8 · Premena a porážka Keepera

- [x] Schváliť A4.6 a pripraviť nástup druhej fázy aj samostatnú porážku Keepera. Overiť celistvosť, pohyb rúk a hodiniek aj pri premiestnení.
- [x] A4.9 spojiť útoky a porážky oboch bossov so štyrmi sadami hrdinov a sprístupniť súkromný test na mobile.
- [ ] Pri každom ďalšom bossovi zaradiť do jeho bloku vlastnú animáciu porážky. Overiť všetky spôsoby posledného zásahu aj návrat do hry.

## 2026-12-30 – A4.6 · Posledný podpis R1

- [x] Po schválení Nadčasu B pripraviť [Posledný podpis R1](v2/lab/a46/README.md). Ukázať účinok poradia dvoch kariet, liečenie inej postavy, spoločný odraz a druhú fázu.
- [x] Overiť jeden zásah na každého živého, skutočného držiteľa, útok bez zahrania karty, presun postáv, samostatný zdroj a prerušenie horiacim účinkom. Opraviť pretrvávajúci oznam o cene ďalšieho ťahu po skončení boja.
- [x] Posúdiť označenie držiteľa, ťah perom, rozlíšenie pečatí a okamih dopadu.
- [x] Po schválení R1 pripraviť prechod Keepera do druhej fázy pri najbližšom avíze od 68 HP nadol. Potom samostatne jeho porážku.

## 2026-12-30 – A4.5b · Spoločné efekty a poloha na bojisku

- [x] Zapísať [trvalé pravidlo](docs/A45B_ANIMACIE.md) pre obe strany. Jedna sekvencia môže obslúžiť viac kariet, postáv aj rozostavení. Zachovať pôvodné výtvarné motívy.
- [x] Oddeliť telo, miesto a účinok v živom vykresľovaní a ukážkach A4.1 až A4.5. Preveriť samostatný bod, posun v oboch osiach, obsadenie inej pozície, odraz, zásah, vyradenie a rôzne príčiny smrti Hydry.
- [x] Vypustiť samostatné sady snímok pre posunutých kúzelníkov. Preveriť aj náhradné prehrávanie a dotyk.
- [ ] Pri každom novom hrdinovi a bossovi doplniť jednorazovo jeho kresbu, pózu a lokálne kotvy. Pri každej schopnosti najprv vybrať existujúci pohyb. Zopakovať skúšku so zmeneným zdrojom a cieľom.
- [ ] Pri najbližšom dohodnutom nasadení vyskúšať na telefóne najmä zmenené pozície, potvrdenie ulti a režim bez Canvasu.

## 2026-12-30 – A4.5 · Nadčas B R1

- [x] Pripraviť [obe podoby Nadčasu R1](v2/lab/a45/README.md) a porovnať dôsledok poslednej karty na tom istom rozdaní.
- [x] Overiť oba stupne sily, rôzne poradie hrdinov, vyradenie, bloky a odraz. Udržať spojenie závažia s retiazkou aj v zákrute.
- [x] Používateľ schválil Nadčas B R1 s kyvadlami.
- [x] A4.6 · Pripraviť Posledný podpis. Rozlíšiť držiteľa, jeho jediný silnejší zásah a spoločný odraz. Overiť aj ťah bez zahrania karty.

## 2026-12-30 – A4.4 · Tlak termínu R1

- [x] Pripraviť [Tlak termínu R1](v2/lab/a44/README.md) s dopadom na správne miesto pri rôznych zostavách. Zobraziť zásah, prelomenie, odraz aj silnejší zásah v druhej fáze.
- [x] Opraviť návrat pôvodného čísla štítu po zásahu. Pridať skúšky zostatku 0 a 1.
- [x] Používateľ schválil Tlak termínu R1 vrátane silnejšieho úderu na Ember.
- [x] A4.5 · Pripraviť ukážku Nadčasu B. Pri zostatku energie zasiahnuť jedného živého hrdinu a pri nule všetkých živých.
- [ ] Pri integrácii overiť aj náhradné zobrazenie, návrat do hry, výkon a ovládanie na telefóne.

## 2026-12-30 – G1.10 · Schválenie prológu V4 R4

- [x] Uzavrieť [prvý prológ V4 R4](PROLOGUE_2.0.md) podľa schválenia používateľa. Overiť a zaznamenať optimalizovaný export 720p aj pôvodné súkromné zálohy.
- [x] Rozobrať prvé scény pred súbojom a po ňom v [schválenom scenári 8A](docs/8A_SCENAR_KAMPANE.md). Pri dialógu s bossom do potvrdenia celej desiatky vystupujú iba Chronos, Aegis a Ember.
- [ ] Pri samostatnej integrácii overiť na telefóne prehrávanie, preskočenie a návrat do menu bez prekrývania hudby. Prológ č. 2 ponechať pri voľbe Nová hra.

## 2026-12-30 – Prológ V4 · G1.9 · Pomalší úvod a zvuk R4

- [x] Predĺžiť úvod [R4](PROLOGUE_2.0.md), zabezpečiť čas na čítanie aj na scénu a oddialiť prvé slová Architekta bez zastavenia obrazu.
- [x] Prestrihnúť deväť dodaných skladieb. Odstrániť dvere, odpojenie, dôraz na slove „Chyba!“ a trblietky pri štíte aj v pôvodných časoch 03:43 a 04:08. Ostatné ruchy ponechať.
- [x] Overiť časovanie, zachovanie replík, export, dekódovanie a opätovné zostavenie zo súkromnej zálohy.
- [x] Používateľ schválil upravené tempo, pauzu pred replikou Architekta a zvuk v R4.
- [ ] Pred prípadným verejným vydaním overiť podmienky použitia nahrávok a výsledné uvedenie autorov.

## 2026-12-30 – A4.3 · Deadline Keeper a zasadačka R1

- [x] Pripraviť [pózu Keepera a zasadačku R1](v2/lab/a43/README.md) s celým bojiskom aj samostatným detailom. Zachovať úchop hodiniek, spoločný čas a pevnú polohu nôh.
- [x] V štyroch zostavách preveriť viditeľnosť oboch ciferníkov, tváre a kúzliacej dlane aj výber cieľa útočnou kartou. Overiť obmedzený pohyb.
- [x] Používateľ schválil postoj Keepera, hodiny aj zasadačku R1.
- [x] A4.4 · Pripraviť ukážku Tlaku termínu. Zosúladiť gesto, výber živého hrdinu a dopad s reakciami A4.2.
- [x] Obe vetvy Nadčasu, Posledný podpis, zmena fázy, zásah, porážka a živé mierenie na hruď Keepera sú zapojené v A4.9.
- [ ] Na telefóne porovnať plátno s náhradným zobrazením.

## 2026-12-30 – Prológ V4 · G1.8 · Hudba a zvuk R3

- [x] Doplniť hudbu k celému [prológu V4 R3](PROLOGUE_2.0.md) z nových aj starších nahrávok. Zachovať obraz R2 a časovanie textov.
- [x] Zosúladiť ruchy s odpojením, projekciou Architekta, kúzlami trojice a svetlami v úlomku. Overiť stereo, mono, úplné dekódovanie z rozbaleného archívu aj obnovu zo zdrojov.
- [x] Pripomienky používateľa k tempu a zvukom R3 zapracovať v G1.9. Posúdenie na zariadení a kontrolu pred vydaním sledovať pri R4.
- [ ] Po uzavretí prológu sa vrátiť ku scénam pred a po súbojoch. Do odomknutia celej zostavy vedie dialóg s bossom iba Chronos, Aegis alebo Ember.

## 2026-12-30 – A4.2b · Smrť Excel Hydry R2

- [x] Odstrániť dojem, že Hydre odpadnú hlavy. V [samostatnej ukážke R2](v2/lab/a42b/README.md) podlomiť predné nohy, preniesť pohyb pliec po krkoch a nechať hlavy dosadnúť bez odskoku. Nadviazať na [víťazný obraz R2.2](docs/visuals/vitazstvo-R2.2.png).
- [x] Skontrolovať napojenie každej hlavy na krk aj trup na všetkých snímkach pádu. Overiť priamy zásah, horenie, odplatu aj odraz a jedinú odmenu.
- [x] Používateľ schválil pád Hydry R2 a pokračovanie na A4.3.
- [x] A4.9 · Prepojiť pád Hydry s prehrávačom a odmenou.
- [ ] A5 · Rozšíriť skúšky na ďalšie posledné karty, vyradených spojencov, výber zachraňovaného hrdinu, obmedzený pohyb, zamknutie vstupu, návrat z pozadia a jednu odmenu po obnovení. Zmerať výkon na telefóne.

## 2026-12-30 – Prológ V4 · G1.7 · Obrazový strih R2

- [x] V [R2](PROLOGUE_2.0.md) zobraziť Ember pri vysvetlení PZP aj odpovedi Nox. Pri Architektovi zosúladiť čas replík s viditeľnosťou projekcie.
- [x] Odstrániť zmenu záberu počas výboja. Zachovať fialový úlomok aj v poslednom celku.
- [x] Prepracovať Emberinu reakciu a dialógy S11 a S13. Zálohovať zdroj a overiť rozbalený ZIP s videom.
- [x] Na žiadosť používateľa použiť obraz R2 pre zvukovú verziu G1.8. Čitateľnosť na zariadení zostáva v kontrole R3.

## 2026-12-30 – A4.2 · Reakcie hrdinov R1

- [x] Zaznamenať schválenie Excel Hydry A4.1 a pripraviť [ukážku A4.2](v2/lab/a42/README.md) pre štyroch hrdinov vrátane horenia, odplaty, odrazu a liečenia.
- [x] Opraviť v zdrojovom kóde zobrazenie kariet pri 0 HP. Overiť dvojité vyradenie počas odplaty a vyradenie Elixir počas Automatickej obnovy.
- [x] Používateľ schválil reakcie hrdinov A4.2. Pred Keepera je zaradená smrť Excel Hydry v A4.2b.
- [ ] Pri najbližšom schválenom nasadení zahrnúť opravu kariet, preveriť vyradenie aj po obnove hry, náhradné snímky bez plátna, obmedzený pohyb a výkon na telefóne.

## 2026-12-30 – A4.1 · Excel Hydra R1

- [x] Zaznamenať schválenie v15.0 vrátane Veľkej uzávierky R2.
- [x] Predložiť [tri akcie Hydry](v2/lab/a41/README.md) v šiestich záberoch. Overiť zásah, prelomenie štítu, úplný blok a rozdiel medzi 17 a 18 bodmi pri Ochrane dát.
- [x] Excel Hydra R1 schválená. Nadväzujúci návrh reakcií je v A4.2.
- [ ] Na telefóne preveriť avízo ochrany, odplatu, odraz, úsporný režim a výkon v oboch arénach.

## 2026-12-30 – Prológ V4 · G1.6 · Pracovný strih R1

- [x] Vytvoriť súvislý [pracovný strih R1](PROLOGUE_2.0.md) bez zvuku a overiť prechod U17 → U18 → U19 → S04 na zmenšenom náhľade. Zálohovať zdroj.
- [ ] Posúdiť U18–U19 v kontexte celého obrazu. Na telefóne overiť tempo vtipu, smer pohľadu Chronosa, čitateľnosť otázky po zobrazení procesu, ruky pri zajatí a prejav Architekta. Zmeny strihu dokončiť pred hudbou.
- [x] Hudbu a efekty zladiť so strihom. Prológ dokončený a schválený v R4.

## 2026-12-30 – A3.10 · Štyria hrdinovia v súkromnej PWA v15.0

- [x] Porovnať všetky štyri ulti v rovnakej mierke, zvýrazniť Veľkú uzávierku a ponechať čas zásahu, silu aj cenu.
- [x] Po schválení Elixir nasadiť animácie štvorice v [súkromnej v15.0](docs/PWA_V15.md). Pridať opakovateľnú skúšku a zachovať uloženú kampaň.
- [ ] Na fyzickom telefóne porovnať prvé a opakované zoslanie pri všetkých štyroch ulti, FPS po snímke obrazovky a správanie po návrate do hry.
- [ ] Overiť celú cestu cez prológ, výhru, výmenu člena a odmenu na fyzickom telefóne aj v nainštalovanej PWA. Preveriť náhradné snímky pri padlom spojencovi.

## 2026-12-30 – Prológ V4 · G1.5 · Chronos pri monitore (U18–U19)

- [x] Zaznamenať schválenie U12–U17 s U16 R2 a pripraviť U18–U19 a súhrnný prehľad U01–U19.
- [ ] U18–U19 posúdiť vo verzii G1.6. Pokračovanie a kontroly sú vedené v G1.6.

## 2026-12-30 – Prológ V4 · G1.4 · Porada o kampani na PZP (U12–U17)

- [x] Zaznamenať schválenie U09–U11 a pripraviť náhľady porady U12–U17 s jednotnou vrstvou displeja a opravenou rukou Nox v U16.
- [x] Schválené U12–U17 vrátane U16 R2. Návrhy U18–U19 sú v G1.5.

## 2026-12-30 – Prológ V4 · G1.3 · Polovica croissantu (U09–U11)

- [x] Zaznamenať schválenie U06–U08 a pripraviť náhľady U09–U11 s Elixir, Ember a Aegis.
- [x] Schválené U09–U11. Porada od U12 vrátane vrstvy 12 → 1 je v G1.4.
- [ ] Pri zajatí Elixir použiť polohu rúk z U09 ako predlohu pre okamih, keď ich rozdelí kryštál.

## 2026-12-30 – A3.9 · Sada animácií Elixir

- [x] Pripraviť [ukážky Elixir R1](docs/A3_9_ELIXIR.md) pre obe úrovne štyroch kariet, pasívku a ulti. Skontrolovať zvoleného príjemcu, zostatok na štít, horenie a prechod do ďalšieho ťahu.
- [x] Používateľ schválil Prenos zostatku, Delenú dávku, Dvojité sérum, Automatickú obnovu, Druhú dávku a Núdzovú obnovu. Pokrytie štvorice je v A3.10.
- [x] Zapojenie Elixir vrátane voľby zostavy, liečenia a odmeny je v A3.10. Skúška na fyzickom telefóne zostáva otvorená vyššie.

## 2026-12-30 – Prológ V4 · G1.2 · Červená fabia (U06–U08)

- [x] Zaznamenať schválenie U01–U05 a pripraviť náhľady U06–U08 vrátane kontroly počtu buniek v U08.
- [x] Schválené U06–U08 vrátane vrstvy tabuľky na tretej strane PDF. Návrhy U09–U11 sú v G1.3.

## 2026-12-30 – Prológ V4 · G1.1 · Oracle a Hex (U01–U05)

- [x] Schválené všetky tri skupiny G0.2. Pripraviť [U01–U05](PROLOGUE_2.0.md) s opravami U04 R2 a U05 R2.
- [x] Schválené U01–U05. Návrhy U06–U08 sú v G1.2.

## 2026-12-30 – A3.8 · Sada animácií Ember

- [x] Pripraviť [spoločnú ukážku Ember R1](docs/A3_8_EMBER.md) s oboma úrovňami kariet, pasívnou schopnosťou a ulti. Oddeliť zapálenie od spotreby dávky, ukázať odplatu za tri úplné bloky a rozlíšiť Krycí oheň s ochranou aj bez nej.
- [x] Používateľ schválil Chybnú formulu, Prehriatie, Tepelnú poistku, Krycí oheň, Žeravé jadro a Kolaps serverovne v sade Ember R1.
- [x] Zapojenie Ember vrátane horenia a reakcie na blok je v A3.10. Skúška na fyzickom telefóne zostáva otvorená vyššie.

## 2026-12-30 – Prológ V4 · G0.2 · Rozmiestnenie hrdinov

- [x] Používateľ schválil kanceláriu a zasadačku G0.1.
- [x] Pripraviť [tri zábery G0.2](PROLOGUE_2.0.md) a overiť rozmiestnenie desiatich hrdinov a nadväznosť pozadia.
- [x] Používateľ schválil kanceláriu R2, croissant R1 a poradu R1. Prvá scéna je v G1.1.

## 2026-12-30 – Prológ V4 · G0.1 · Predlohy interiérov

- [x] Schválený plán [prológu V4](PROLOGUE_2.0.md) a úvod s kampaňou na PZP. Pripraviť a ukázať obe predlohy prostredia R1.
- [x] G0.1 · Kancelária aj zasadačka posúdené a schválené. Stav rozmiestnenia hrdinov je v G0.2.
- [x] G1 · Úvod U01–U19 po scénach. Priestor pre všetkých desať, najmä pre sedem budúcich zajatcov. Reakcie podľa situácie.
- [ ] G2–G14 · Kontinuita pracovísk, zajatia, priestoru a rúk pri útokoch, podlahy a ohňa Ember, následkov boja, úlomku a záverečných póz.
- [x] Nadväznosť obrazu, animácie, dialógy, hudba a ruchy schválené v R4. Nasadenie riešiť samostatne.

## 2026-12-30 – A3.7 · Sada animácií Aegis

- [x] Na žiadosť používateľa pripraviť [spoločnú ukážku](docs/A3_7_AEGIS.md) zostávajúcich animácií Aegis. Ukázať obe úrovne kariet, skutočné prevzatie útoku na spojenca, pasívnu schopnosť a odraz pri ulti. Zastupovanie II označiť ako skúšku.
- [x] Používateľ schválil Úder štítom, Záložnú kópiu, Zastupovanie, Pamäť kryštálu a Nedobytný archív v sade Aegis R1.
- [x] Zapojenie Aegis vrátane prevzatia útoku a odrazu je v A3.10. Skúška na fyzickom telefóne zostáva otvorená vyššie.

## 2026-12-30 – A3.6 · Aegis a Validácia dát

- [x] Pripraviť [samostatnú animáciu R1](docs/A3_6_VALIDACIA_DAT.md) pre ochranu seba aj spojencov. Skontrolovať obe úrovne, ukotvenie na dlani, správny cieľ, návrat do postoja a obmedzený pohyb.
- [x] Používateľ schválil Validáciu dát R1. Úder štítom je súčasťou A3.7.
- [x] Zapojenie Validácie dát s cieľom podľa aktuálnej zostavy je v A3.10. Skúška na fyzickom telefóne zostáva otvorená vyššie.

## Vizuál všetkých obrazoviek

**Krok 5A · Pred prvou kompletnou verziou.** Po optimalizácii výkonu a pred krokom 6 prejsť celú hru obrazovku po obrazovke. Nadviazať na I4.2b. Začať sekciami Hrdinovia a Mapa, potom upraviť všetky ďalšie miesta, ktoré zaostávajú za schváleným hlavným menu R6 a bojiskom R2.1.

- [ ] Spísať všetky obrazovky, okná a ich stavy. Ku každej priložiť snímku z hry a uviesť, čo ponechať a čo upraviť. Pri nových obrazovkách v ďalších blokoch zopakovať rovnakú kontrolu.
- [ ] **Hrdinovia.** Zladiť galériu, portréty spredu, detail hrdinu, štatistiky, karty, pasívku, ulti a výber trojice. Hráč má rozoznať, kto je zajatý, zachránený alebo práve v zostave.
- [ ] **Mapa.** Vychádzať zo schválenej mapy R2. V pohľade zhora jasne ukázať prejdenú cestu, aktuálnu polohu, ďalší dostupný súboj a kuchynky. Zachovať tajomstvo zamknutých bossov.
- [ ] **Ostatné obrazovky.** Prejsť úvod, hlavné menu, novú hru a pokračovanie, Karty a pravidlá, nastavenia, zvuk, pauzu, načítavanie, bojové ponuky, odmeny, výhru, prehru a opakovanie. Zahrnúť potvrdenia, chybové hlásenia, výzvu na otočenie telefónu a prechody medzi obrazovkami.
- [ ] Pri každej potrebnej úprave predložiť návrh na schválenie. Zjednotiť ilustrácie, písmo, ikony, tmavomodré tlačidlá so zlatým rámom, zvýraznenie výberu, rozostupy a návrat späť. Zachovať schválené prvky.
- [ ] Pred krokom 6 porovnať pôvodné a upravené obrazovky v hre. Overiť čitateľnosť, dotyky, okraje, celú obrazovku a plynulosť pri rôznych pomeroch strán v Chrome aj v nainštalovanej PWA.

## Príbehové scény v kampani

**Krok 8A · [Scenár kampane a všetky repliky](docs/8A_SCENAR_KAMPANE.md) schválené 30. 12. 2026.** Spracovanie scén v hre prichádza po rozšírení kampane, pred finálnym ladením. Samostatné náhľady vznikajú podľa [plánu výroby](docs/8A_PLAN_SCEN.md). [Pravidlá obsadenia](PROLOGUE_2.0.md#príbehové-scény-v-kampani) platia aj pri obnovení uloženej hry.

- [x] Zaznamenať hlavnú líniu kampane v časti [Architekt a ľudská chyba](PROLOGUE_2.0.md#príbehové-scény-v-kampani). Architekt sa ako súčasť stroja považuje za neomylného. PZP sa z úvodného vtipu vracia v epilógu pri trinástej kalkulácii.
- [x] [Chronosova odpoveď Architektovi](PROLOGUE_2.0.md#príbehové-scény-v-kampani) patrí do záverečnej konfrontácie. Schválené znenie aj krátka pauza pred „Ty nie.“
- [x] Vyradiť 8A.1 a zapísať pravidlo obsadenia do pokynov a scenára. [Pravidlo účasti postáv](PROLOGUE_2.0.md#príbehové-scény-v-kampani) platí pri každom bossovi.
- [ ] Po dokončení prológu overiť pri každom budúcom dialógu, či poznáme stav všetkých odomknutí. Pred úplným odomknutím vystupujú len Chronos, Aegis a Ember. Pri kontrole zahrnúť každú prvú voľbu, chýbajúcu poslednú záchranu a neúplné uloženie.
- [x] Prejsť dej od prológov po finále. Pri rozhodnutiach hrdinov sledovať, čo Architekt vyhodnotí ako chybu a ako na to zareaguje. Pri každej navrhnutej scéne zapísať, čo ju spustí, kto je prítomný, čo nové sa hráč dozvie a ako to ovplyvní ďalšiu cestu.
- [x] Po uzavretí prológu rozobrať scény pred súbojmi a po nich pri všetkých desiatich bossoch.
- [x] Zaznamenať schválené znenie oboch prológov, všetkých stretnutí, kuchyniek, odhalení, dialógov a epilógu. [Nové repliky Prvej záchrany](docs/8A_SCENAR_KAMPANE.md#prológ-č-2) sú v scenári, v hre ostáva R2.
- [ ] Po častiach pripraviť a schváliť obrazové návrhy, overiť čitateľnosť a časovanie. Prepojenie scén s hrou zostáva odložené.
- [ ] Overiť všetky voľby prvej záchrany, poradie ďalších záchran, preskočenie scény, prerušenie a pokračovanie. Zachovať rovnaký výsledok pri prehratí aj preskočení, bez dvojitej odmeny či opakovanej záchrany.

## Prednačítanie súboja

Prvá časť je v [teste v18.0](docs/PWA_V18.md). Menu a prológ pripravujú grafiku pred bojom, štart súboja zahŕňa úvodnú ruku a dostupné ulti. Dlhá hudba sa prehráva priebežne. Ďalšie kroky A6 zahŕňajú meranie času do prvého ťahu a pamäte na Androide aj doplnenie budúcich zvukov. Nová načítavacia obrazovka nie je súčasťou vydania.

- [ ] **Zmerať východiskový stav.** Pri rovnakom rozdaní zaznamenať čas od stlačenia „Do boja“ po prvý možný ťah, prvé aj ďalšie použitie kúzla a počet snímok dlhších ako 50 ms. Porovnať čerstvé spustenie a opakovaný súboj.
- [ ] **Vybrať obsah podľa súboja.** Pripraviť arénu, aktuálneho bossa a jeho útoky, vybranú trojicu, jej pózy, dostupné karty, kúzla, ulti, zvuky, hlasy a hudbu. Pre súboj držať v operačnej pamäti len potrebné podklady. Zachovať súbory na hranie bez siete.
- [ ] **Rozložiť prácu.** Najprv pripraviť obraz bojiska, úvodnú ruku a prvé akcie. Ďalšie efekty a krátke zvuky spracovať po dávkach podľa dostupnej pamäte, dlhú hudbu načítavať priebežne. Po boji uvoľniť nepotrebné podklady. Príprava nesmie zahrať kartu, spustiť zvuk ani zmeniť uloženú pozíciu.
- [ ] **Navrhnúť krátku načítavaciu obrazovku.** Pri citeľnom čakaní ukázať schválenú ilustráciu aktuálneho bossa alebo arény, stručný herný tip a skutočný priebeh prípravy. Neodhaliť zamknutých bossov. Pri rýchlom štarte obrazovku preskočiť, po pripravení boja ihneď povoliť ťah. Vzhľad najprv predložiť na schválenie.
- [ ] **Ošetriť slabší telefón a chyby.** Obmedziť rozsah prípravy pri nedostatku pamäte. Chýbajúci voliteľný zvuk nesmie blokovať súboj. Pri chybe dôležitého súboru umožniť nový pokus bez straty postupu.
- [ ] **Porovnať výsledok na telefóne.** V Chrome a v nainštalovanej PWA prejsť rovnaký test pred zmenou aj po nej, online aj bez siete. Overiť prvé zoslanie vrátane ulti, dotyky, ostrosť textu, plné animácie, opakované súboje a vývoj spotreby pamäte. Zaznamenať, či menej trhnutí vyváži prípadné dlhšie čakanie.

**Samostatné meranie A3.5h.** Podľa hráča je bežný boj vo v14.5 plynulý. Spomalenie sa prejaví pri hre ihneď po vytvorení snímky obrazovky. Porovnať rovnakú akciu bez snímky, hneď po nej a po návrate z pozadia. Zmerať čas zotavenia aj pri opakovaní už použitého kúzla. Príčina zatiaľ nie je potvrdená.

## 2026-12-30 – A3.5h · Mierenie ulti a čitateľnosť bojiska vo v14.5

- [x] Potvrdiť útočné ulti na bossovi a tímovú ochranu na živom spojencovi. Ošetriť nesprávny cieľ, výmenu hrdinu, návrat, dvojitý dotyk a pôvodné miesto tlačidla.
- [x] Oddeliť texty na kartách a informácie o boji od rozlíšenia animácií. Zachovať plné efekty a porovnať obe verzie v Chrome.
- [x] Pred prvým zoslaním pripraviť podklady úvodných kúziel. Pri skrytí aplikácie zastaviť čas animácie a po návrate pokračovať bez opätovného minutia energie.
- [ ] Zmerať na fyzickom Androide prvé zoslanie po štarte a čas návratu na obvyklé FPS po snímke obrazovky. Pri dlhšom spomalení odlíšiť záťaž telefónu od času kreslenia hry.

## 2026-12-30 – A3.5g · Prvé ťuknutie a stabilita bojiska vo v14.4

- [x] Zachytiť výber viditeľnej karty na prvý dotyk počas predchádzajúceho kúzla. Ošetriť pohyb prsta, zmenu rozloženia ruky a zdvojený klik.
- [x] Zobrazovať až hotovú snímku, zachovať rozmer plátna pri kolísaní výšky okna a preveriť pokojové animácie oboch bossov.
- [x] Zachovať plynutie času kúzla, keď prehliadač oneskorene žiada ďalšiu snímku a pridať voľbu bez pohybu medzi akciami, ktorá zachová efekty kúziel.
- [ ] Overiť na fyzickom Androide v Chrome aj z ikony PWA, či počas nečinnosti vymizlo periodické prebliknutie, a dokončiť skúšku bez siete.

## 2026-12-30 – A3.5f · Oprava animácií kúziel v PWA v14.3

- [x] Vrátiť živé kúzla pri priamom vstupe a doplniť chýbajúcu vrstvu Absolútnej hodnoty R2.
- [x] Pri výpadku Canvasu prehrať snímky hrdinu a kúzla podľa cieľa a priebehu ťahu. Zachovať možnosť vypnúť pohyb aj opäť zapnúť animácie.
- [x] Overiť prechod cez prológ v Chrome so simulovanou chybou prvého obrazu, zásahy, energiu a obsah offline balíka.
- [ ] Na fyzickom Androide overiť v14.3 z Chrome aj z ikony PWA vrátane prvého zoslania, celoobrazovkového režimu a štartu po odpojení siete. Táto skúška nadväzuje na otvorený bod v14.2.

## 2026-12-30 – A3.5e · Nezávislé zobrazenie súboja vo v14.2

- [x] Po zlyhaní prvého obrazu spustiť súboj bez Canvas a pridať priamy vstup cez `/boj-142.html`. Overené aj pri simulácii chyby z v14.1.
- [ ] Overiť oba vstupy v14.2 na fyzickom Androide v Chrome aj v nainštalovanej PWA vrátane celej obrazovky a štartu po odpojení siete.


## 2026-12-30 – A3.5d · Vstup do boja po prológu vo v14.1

- [x] Súkromná PWA v14.1 upravuje prechod **Nová hra → prológ č. 2 → Do boja**. Menu vytvorí iba jeden prológ. Hra spustí bojovú hudbu a zapíše novú pozíciu po kontrole obrazu. Pri chybe prenosu použije bežné plátno, pri chýbajúcej grafike ponúkne opakovanie. Profil v14 a pravidlá boja ostávajú zachované. [Podrobnosti a testy](docs/PWA_V14.md).
- [ ] Potvrdiť zobrazenie po prológu na telefóne v Chrome aj v nainštalovanej PWA, pri prepnutí na celú obrazovku a po odpojení siete. Ak príde ďalšie hlásenie, zistiť verziu v menu, poslednú viditeľnú obrazovku a výsledok vstupu cez `/boj.html`.


## 2026-12-30 – A3.5c · Živý boj a súkromná PWA v14

- [x] Na pôvodnej súkromnej adrese je nasadená [PWA v14](docs/PWA_V14.md). Vstupy Súboj a Test FPS používajú rovnaké kreslenie a pravidlá. Nová hra zachováva prológ č. 2. Zostavenie pre v14 je v `v2/live`. Pôvodný profil zostáva dostupný cez `?classic=1`. Režim merania nezapisuje do kampane.
- [x] Chronos má tri stupne 14, 18 a 22. Energia prichádza z okolia. Každý živý efekt funguje bez výtvarnej závislosti od spojencov.
- [ ] Ďalej preveriť meranie na reálnom Androide v Chrome aj po inštalácii. Zamerať sa na snímky nad 50 ms a návrat hudby do menu. Samostatne pripraviť Aegis a Validáciu dát, dotiahnuť efekty Ember, overiť výtvarnú podobu Keepera a ďalšie zostavy. Zatiaľ sú hrateľní dvaja bossovia s úvodnou trojicou.
- [ ] Rozšíriť nadväzujúcu kampaň o záchranu a liečenie pri kuchynkách po 3., 6. a 9. bossovi. Overiť aj všetky permutácie funkčných póz pred odomknutím.


## 2026-12-30 – A3.5b · Chronos v rôznych zostavách

- [x] [A3.5b](docs/A3_5B_ZOSTAVY.md) · uzavrieť kontrolu návrhov Chronosa a oddeliť poradie aktérov od zdrojov energie. Otestovať 36 dvojíc s testovacími bodmi.
- [ ] V každom návrhu A3 skontrolovať odlišnosť gesta, zdroja, dráhy a zásahu aj bez názvu a farby. Kúzla nad hlavou nesmú byť predvoleným vzorom.
- [ ] Ďalej pripraviť Validáciu dát pre Aegis na seba aj spojenca. Pri každej novej póze preveriť zdroj tímového kúzla aj po zrkadlení a pohybe. Pri integrácii prekontrolovať prekrytia v skutočných zostavách.

## 2026-12-30 – A3.5 · Chronos a Veľká uzávierka

- [x] Zaznamenať schválenie A3.4 a pripraviť [A3.5](docs/A3_5_VELKA_UZAVIERKA.md) pre 0, 1 a 2 spojencov. Skontrolovať napojenie dlaní, vlasy, prívesok, energiu, náhľad, jednorazovosť a vynechanie pasívky.
- [x] Po schválení A3.5 porovnať štyri Chronosove karty a jednu ulti s aktuálnymi pravidlami. Skontrolovať jedinečnosť väzieb a zoznam otvorených integračných bodov.
- [ ] Pri integrácii A3.5 zapojiť živé súradnice tímu a bossa, vyhodnotiť štít, vyradenie, Elixir po záchrane a inú zostavu. Overiť pauzu a výkon na telefóne. Pred potvrdením zachovať možnosť odísť z výberu bez zaplatenia.

## 2026-12-30 – AND3.2 · Oprava orezania v PWA pre Chrome

- [x] Sprístupniť súkromnú PWA s opravou orezania AND3.1 cez existujúcu adresu a zachovať ikonu Architekta. Skontrolovať súbory a oba pravé ovládacie prvky v Chrome.
- [ ] Overiť inštaláciu z Chrome na fyzickom mobile, otočenie v oboch smeroch a opätovné spustenie po načítaní obsahu bez siete.

## 2026-12-30 – A3.4 · Chronos a Časová ozvena

- [x] Zaznamenať schválenie A3.3. Pre [A3.4](docs/A3_4_CASOVA_OZVENA.md) porovnať obe poradia, nulový bonus, čiastočné krytie a úroveň II. Skontrolovať napojenie oboch paží aj dráh kúzla.
- [x] Po schválení A3.4 pripraviť A3.5 · Veľká uzávierka. Ukázať tri fázy a silu 14, 18 alebo 22 podľa počtu rôznych spojencov, ktorí už hrali. Overiť nabitie 6, cenu 2 a vynechanie Presného súčtu.
- [ ] Pri integrácii A3.4 odvodiť bonus zo živého ťahu, preveriť výmeny za všetky tri štartovné karty, živú polohu cieľa, štít a výkon na telefóne. Nepoužiť ukážkovú odmenu v prvom boji.

## 2026-12-30 – AND3.1 · Pravý okraj boja v testovacom APK

- [x] Reprodukovať orezanie, opraviť rozloženie a pripraviť podpísanú [aktualizáciu APK 13.2](docs/ANDROID_APP_2.0.md). Overiť ľavý aj pravý výrez, dotykové ovládanie a načítanie profilu v simulácii.
- [ ] Na fyzickom Samsungu Galaxy A36 overiť inštaláciu cez 13.1 bez odinštalovania, postup kampane, pauzu a koniec ťahu pri otočení mobilu na obe strany.

## 2026-12-30 – A3.3 · Chronos a Súčet hodnôt

- [x] Zaznamenať schválenie A3.2. V [A3.3](docs/A3_3_SUCET_HODNOT.md) porovnať Súčet hodnôt samostatne, po Prehriatí, proti štítu a na úrovni II. Preveriť aj porážku bossa pred posledným efektom.
- [x] Po schválení A3.3 pripraviť A3.4 · Časová ozvena. Otestovať nulový bonus, útok pod stropom aj nad stropom 5, prerušenie vloženou kartou, nový ťah a oba stupne. Zobraziť len oprávnenú časť priameho útoku.
- [ ] V integrácii A3.3 používať skutočné udalosti boja. Overiť blok a stratu HP pri čiastočnom krytí, prípad štyroch dávok, ukončenie animácie pri porážke a výkon na mobile.

## 2026-12-30 – A3.2 · Chronos a Požičaný čas

- [x] Potvrdiť päť kariet po [K2.12d](docs/K2_12D_LADENIE.md) a pripraviť [A3.2](docs/A3_2_POZICANY_CAS.md) vrátane úrovne II, ceny, čistého zisku a dlhu.
- [x] Po schválení A3.2 pripraviť A3.3 · Súčet hodnôt. Zvlášť ukázať priamy zásah cez štít a odpálenie horenia. Bez horenia nehrať druhú časť.
- [ ] Pri integrácii prepojiť cieľ letu s aktuálnou polohou ukazovateľa energie. Overiť rôzne ruky, pauzu, prerušenie a návrat, znížený pohyb a plynulosť na zariadení. Pozíciu hlásenia o dlhu prispôsobiť voľnému priestoru.

## 2026-12-30 – Android aplikácia · R5/1

- [x] Schváliť a archivovať [ikonu R5 č. 1](docs/visuals/office-nightmares-icon-r5-1.png).
- [ ] AND1: pripraviť samostatný Capacitor wrapper bez zmeny enginu.
- [ ] AND2: ikona aplikácie, intro, landscape/fullscreen, offline a mobilné funkcie.
- [ ] AND3: dokončiť fyzický test aktualizácie APK a zachovania progresu podľa AND3.1.
- [ ] AND4: opakovateľný APK build, neskôr AAB a príprava Google Play, iba po schválení.

Podrobný [plán](docs/ANDROID_APP_2.0.md). Neprerušovať aktuálne herné podbloky ani nasadenie bez pokynu.

## 2026-12-29 – K2.12d · Načasovanie a náročnosť po zranení

- [x] [Porovnať stropy Ozveny a alternatívy ohňa](docs/K2_12D_LADENIE.md) na I a II, otestovať tímy s Aegis aj bez nej a priechod Hydra → obnova polovice stratených HP → Keeper.
- [x] Uzavrieť parametre a texty kariet pre samostatný návrh animácií podľa K2.12d.
- [ ] Pri návrhu výmeny odmeny upozorniť na stratu lacného útoku Chronosa. Pri Krycom ohni vyžiadať cieľ štítu iba pri aktívnej ochrane a vopred ukázať vplyv poslednej energie.
- [ ] Pri ďalších bossoch opätovne preveriť výhodu dvojice Aegis a Elixir pri nízkych HP aj cenu zranení v štartovnej trojici.

## 2026-12-29 – K2.12c · Návrhy na výmenu piatich kariet

- [x] [Porovnať päť náhrad v simulátore](docs/K2_12C_NAHRADY.md) vrátane oboch úrovní, zmeny poradia, rizika straty lacného útoku a zloženia tímu.
- [x] V simulátore doladiť prijaté mechaniky. Porovnať strop Ozveny 4, 5 a 6, cenu výmeny Absolútnej hodnoty a výsledky bez Aegis. Preveriť prekryv Ohnivej vlny s Prehriatím. Zachovať následky slabého hrania.
- [ ] Zopakovať kontrolu pri ďalších bossoch. Upravovať ilustrácie, animácie a pravidlá dotknutých kariet až po schválení. Nasadenie riešiť samostatne.

## 2026-12-29 – K2.12b · Prvé porovnanie kariet

- [x] [Skontrolovať 16 kariet a 120 dvojíc](docs/K2_12B_VYSLEDKY.md), vrátane oboch úrovní a zostáv s Elixir.
- [x] K2.12c – porovnať nový útok Aegis so súčasným, preveriť Maticový súčin ako odmenu, Katalyzátor bez Ember a načasovanie Doplnenia hodnôt. Žiadnu zmenu nebrať ako schválenú len podľa frekvencie hrania.

## 2026-12-29 – K2.12 · Užitočnosť a rozmanitosť kariet

- [x] Zaradiť [K2.12](docs/K2_12_KONTROLA_KARIET.md) do pracovného postupu pred A3.
- [x] K2.12b – zmerať užitočnosť prvých 16 kariet, porovnať dvojice aj medzi hrdinami a otestovať Požičaný čas s Elixir.
- [x] K2.12c – zoradiť kandidátov od najmenej prínosných, navrhnúť zaujímavejšie náhrady a preveriť obe úrovne proti pôvodným kartám.
- [ ] Pri každom novom hrdinovi a po dokončení všetkých desiatich zopakovať kontrolu všetkých kariet aj s novými bossmi.

## 2026-12-29 – K2.11 · Požičaný čas I a II

- [x] [K2.11](docs/K2_11_POZICANY_CAS.md) – overiť obe úrovne, automatické zahranie pri dobraní, voľné poradie a následky dlhu.
- [x] Potvrdiť finálny účinok druhej karty Chronosa.
- [x] Po kontrole s Elixir pripraviť A3.2. V náhľade rozlíšiť cenu, čistý zisk a energiu na začiatku ďalšieho ťahu.

## 2026-12-29 – Schválenie A3.1 R2 a alternatíva k Náhodnej vzorke

- [x] Overiť, či niekto zo štvorice obnovuje energiu, a porovnať [možnosti druhej karty](docs/K2_10_ENERGIA.md).
- [x] Druhú kartu nahradí Požičaný čas. Kontrola ďalších zostáv patrí do K2.12.

## 2026-12-29 – A3.1 R2 · Absolútna hodnota a skúška Náhodnej vzorky

- [x] Pripraviť [výraznejší útok A3.1 R2](docs/A3_1_R2.md) a preveriť využitie Náhodnej vzorky pri rovnakých počiatočných rozdaniach.
- [x] Vizuálne schváliť A3.1 R2.
- [ ] Neskôr samostatne overiť reakciu štítu, integráciu a výkon na fyzickom telefóne.


## 2026-12-29 – A3.1 · Chronos a Absolútna hodnota

- [x] [A3.1](docs/A3_1_ABSOLUTNA_HODNOTA.md) – ukážka jedného zásahu za 8 alebo 10, s prípadným ďalším 1 za poslednú energiu.
- [x] Po spätnej väzbe na A3.1 pripraviť R2 s výraznejším zásahom.


## 2026-12-29 – K2.9 · Kuchynka a návrat padlých

- [x] Overiť v simulátore [K2.9](docs/K2_9_KUCHYNKA.md) kuchynku výlučne po víťazstvách 3, 6 a 9, dve straty s nulou, jednou alebo dvoma náhradami, jednorazový odpočet a voľbu liečenia či vylepšenia.
- [x] Používateľ schválil prenos 4 HP za núdzový návrat, povinnú prestávku pri dostupnej náhrade, zranenie do prežitej výhry alebo Oddychu a jednu voľbu v kuchynke namiesto bežnej odmeny.
- [ ] Overiť náročnosť s reálnymi bossmi 4 a 5, neskôr so 7 a 10 a postupne odomknutou rezervou.
- [ ] Pred integráciou ukázať vizuál mapy a kuchynky, náhľad HP pred rozhodnutím a odlíšenie už využitej zastávky. Pri integrácii overiť opakovanie súbojov, uloženie pred voľbou aj po nej a návrat do hry na telefóne.

## 2026-12-29 – K2.8 · Súhra kariet a bossov

- [x] [K2.8](docs/K2_8_KOMBINACIE.md) preveril poradie akcií, pasívky, ulti, 66 možností odmeny a zostavy a oba súboje. V simulátore opravené zostávajúce karty po páde hrdinu a úroveň II v ruke aj pri podržaní.
- [x] A3.1 – pripraviť samostatnú ukážku Absolútnej hodnoty I a II s oboma rukami, príveskom a osobitným zásahom pasívky.
- [ ] Pri testovaní s hráčmi porovnať Keepera s Aegis aj bez nej pri rovnakej odmene. Sledovať čitateľnosť Posledného podpisu a Nadčasu a stratu posledného štítu. Pri integrácii skontrolovať kartu II aj hru s jedným hrdinom na telefóne.

## 2026-12-29 – K2.7 · Odmena po víťazstve

- [x] Zaznamenať schválenie K2.6. Pripraviť [K2.7](docs/K2_7_ODMENY.md), porovnanie II a NEW, výber nahrádzanej karty, stav po potvrdení, kontrolu ochrany posledného útoku a upozornenie pre Elixir.
- [x] Vizuál K2.7 schválený. K2.8 vykonaný interne bez skúšobného HTML pre hráča.
- [ ] Pri integrácii preveriť podržanie, filter a potvrdenie na telefóne. Uloženie a znovuotvorenie kampane nesmie duplikovať odmenu ani obnovu HP.

## 2026-12-29 – K2.6 · Pasívky a ulti

- [x] Zaznamenať schválenie K2.5. Vytvoriť [návrh K2.6](docs/K2_6_ULTI.md) pre štyri pasívky, spoločné nabitie a výber jednej ulti.
- [x] Schváliť výber pod hrdinami a náhľad výsledku ťahu.
- [ ] Pred integráciou overiť čitateľnosť na telefóne a dotykovú plochu potvrdenia.
- [ ] Pri napojení overiť zmeny zámeru Keepera pred potvrdením a zabrániť dvojitému minutiu energie. Nasadenie zostáva pozastavené.

## 2026-12-29 – K2.5 · Karty na bojisku

- [x] [K2.5](docs/K2_5_KARTY_NA_BOJISKU.md) – spoločná šablóna, [16 kariet](docs/visuals/k25-cards.webp), [bojisko R2.1](docs/visuals/k25-battle.webp) a [rozdania](docs/visuals/k25-hands.webp). Overiť stabilnú veľkosť pri doberaní a hraní kariet.
- [x] Posúdiť vizuál K2.5 vrátane zväčšenia karty pri podržaní a označenia spojenca kruhom.
- [x] K2.6 – vizuál pasívok, nabíjania a aktivácie ulti bez zmenšenia bojiska.
- [x] K2.7 – návrh získavania, výmeny a vylepšovania kariet.
- [x] K2.8 – spoločná kontrola kombinácií.
- [ ] Pri integrácii overiť podržanie bez nechceného zahrania, čitateľnosť a výkon na fyzickom mobile.

## 2026-12-29 – K2.4 · Elixir

- [x] [Elixir K2.4](docs/K2_4_ELIXIR.md), štyri ilustrácie, testy liečenia, odkladu, poradia a Katalyzátora.
- [x] [Sada Elixir](docs/visuals/elixir-k24-board.webp) schválená.
- [x] Pri návrhu výmeny označiť stratu posledného pravidelného štítu v zostave bez Aegis.
- [ ] Pri ďalšom bossovi preveriť budúcu II pre Iskru aj Automatickú obnovu.

## 2026-12-29 – K2.3 · Ember

- [x] [Ember K2.3](docs/K2_3_EMBER.md) a interné testy poradia, štítov a dávok ohňa.
- [x] [Sada Ember](docs/visuals/ember-k23-board.webp) schválená. A3 a nasadenie sú osobitné kroky.

## 2026-12-29 – K2.2 · Aegis

- [x] [Aegis K2.2](docs/K2_2_AEGIS.md) má štyri ilustrácie, šablónu spoločnú s Chronosom, testy a námety pohybu pre každú kartu.
- [x] V K2.2 overiť výber cieľa pri Nadčase po prevzatí útoku vrátane pádu Aegis.
- [x] Schválený [návrh kariet Aegis](docs/visuals/aegis-k22-board.webp).
- [ ] V ďalšej časti kampane preveriť vylepšenie Zastupovania z 11 na 13 proti ďalšiemu bossovi.
- [x] K2.3 Ember. Navrhnuté karty, odplata a oslabenie.
- [ ] Pri neskoršej integrácii preveriť aj spoločnú ruku piatich kariet na mobile.

## 2026-12-29 – K2.1 · Chronos a obnova zdravia

- [x] Používateľ potvrdil obnovu polovice stratených HP medzi súbojmi.
- [x] [K2.1](docs/K2_1_CHRONOS.md) – štyri Chronosove ilustrácie, návrhy účinkov, poradia, vylepšení a pohybu, interné skúšky v troch zostavách.
- [x] Používateľ schválil [Chronosovu sadu](docs/visuals/chronos-k21-board.webp) vrátane odmeny 2 × 8 a neskoršieho vylepšenia 2 × 9.
- [ ] Po Aegis pokračovať po jednej sade pre Ember a Elixir. Ďalších šesť hrdinov podľa ich úloh. Pre každú kartu zachovať odlíšiteľný motív a preveriť náhľad účinku v tíme.
- [ ] Počas budúcej integrácie zabezpečiť jednorazovú obnovu HP vrátane návratu z uloženia. Produkčné animácie patria do A3.

## 2026-12-29 – K1.6.1 · päť kariet a Keeper

- [x] Rozhodnutie používateľa pre 5 kariet na začiatku ťahu. Ďalšie ladenie smerovať na HP, silu a mechaniky bossov.
- [x] [K1.6.1](docs/K1_6_1_KEEPER.md) – v samostatnom tréningu porovnať vyššie HP, silnejšie zásahy, Povinnú poradu a Posledný podpis. Pridaná skúška poradia dvoch kariet.
- [x] Používateľ schválil Keepera so 136 HP a Posledným podpisom ako treťou akciou.
- [ ] Na mobile posúdiť, či je zmena držiteľa Podpisu zrozumiteľná. Sledovať Maticový súčin, útok po dobre zvládnutej Hydre a prežitie trojice bez Aegis.
- [x] Obnova polovice straty je schválená. Povinná porada ostáva iba návrhom pre ďalšieho bossa.

## 2026-12-29 – K1.6 · vyváženie súbojov

- [x] Používateľ schválil K1.5 vrátane spoločného nabitia 6 a jednej ulti za tím za 2 energie na súboj. Šestnásť starších testovacích kariet tým nezískava finálne schválenie.
- [x] [K1.6](docs/K1_6_VYVAZENIE.md) – dokončené simulácie veľkosti ruky, prenosu HP, štyroch zostáv, štýlov hry, cien doberania a odmien. Pripravená samostatná skúška s históriou výsledkov.
- [x] Voľba veľkosti ruky uzavretá rozhodnutím pre päť kariet. Ďalšie skúšky odmien a zostáv sa presúvajú do K1.6.1 vyššie.

## 2026-12-29 – K1.5 · pasívky, ultimátky a odmeny

- [x] Používateľ schválil Nadčas B. Pri zostatku energie Keeper zasiahne jedného za 9 alebo 12, pri 0 energie každého za 5 alebo 8 podľa fázy. Hydra zostáva jednoduchá.
- [x] [K1.5 · Pasívky, ulti a odmeny](docs/K1_5_ULTI_A_ODMENY.md) – návrh a skúška prvých štyroch hrdinov vrátane kontroly posledného útoku a porovnania II s NEW.
- [x] Schválenie smeru K1.5 a porovnanie pravidiel v simulátore K1.6. Skúška s hráčmi a finálne potvrdenie kariet ostávajú otvorené vyššie.

## 2026-12-29 – K1.4.1 · prvá výmena

- [x] Používateľ potvrdil, že Excel Hydra má zostať jednoduchým úvodom. Od druhého bossa má náročnosť rásť vďaka zaujímavým rozhodnutiam pri hre.
- [x] [K1.4.1 · Prvá výmena a Nadčas](docs/K1_4_1_PRVA_VYMENA.md) – porovnať štyri zostavy pri prvej záchrane Elixir a overiť rozdiel medzi šetrením a minutím poslednej energie.
- [ ] Vybrať po vyskúšaní Nadčas A alebo B a posúdiť balík Elixir vrátane Katalyzátora. Ďalšie zostavy preverovať s ich vlastnými kartami.
- [ ] K1.5 – jedna pasívka a jedna ulti každému z úvodnej štvorice, odmena II alebo NEW.
- [ ] K1.6 – pri Keeperovi overiť tempo bez Chronosa, pády bez Aegis a úspešnosť čistých útokov bez Ember. Zahrnúť odmenu, veľkosť ruky a skúšky s hráčmi. Pri Hydre overiť zrozumiteľnosť výučby, nezvyšovať jej obťažnosť pre samotnú vysokú úspešnosť.

## 2026-12-29 – K1.4 · štartovný balík

- [x] [K1.4 · Štartovný balík](docs/K1_4_STARTOVNY_BALIK.md) pre úvodnú trojicu, skúška celých súbojov, poradia kariet, obrany a Nadčasu v samostatnom tréningu.
- [ ] K1.4 – potvrdiť karty. Po výbere náhradných kariet preveriť výmenu hrdinu, najmä Aegis. V šiestich päťkartových rukách bez jej kariet stratí trojica pri výdychu aspoň 15 HP bez doberania, prenesených účinkov či dorazenia bossa.
- [ ] K1.5 – navrhnúť jednu pasívku a jednu ulti na hrdinu, vylepšenia II a odmeny NEW pre vybrané karty.
- [ ] K1.6 – porovnať 4/5/6 kariet, mieru ohrozenia pri Hydre a trvanie Keepera po prvej odmene. Pridať skúšku s hráčmi. Až po schválení mechaník priradiť kartám opakovane použiteľné efekty.

## 2026-12-29 – K1.3 · orientačná obťažnosť

- [x] [Skúška celých súbojov K1.3](docs/K1_3_OBTIAZNOST.md) s pracovným balíkom K1.2.
- [ ] K1.6 – overiť prínos obrany voči čisto útočnej stratégii, prežitie pri ignorovaní avíz a náročnosť Keepera po odmene za Hydru. Potvrdiť testami s hráčmi.

## 2026-12-29 – K1.3 · zámer, útoky a obrana

- [x] Pripraviť [K1.3 · Útoky prvých dvoch bossov](docs/K1_3_UTOKY_BOSSOV.md) a ukážku zámerov, cieľov, obrany a zmeny fázy.
- [ ] Rozhodnúť o navrhovanom prerušení štítu, Nadčase, poradí útokov a výbere cieľov. Hru dovtedy nemeníme.
- [ ] K1.4 – navrhnúť vyvážený balík štartovnej trojice. Pri výmene hrdinu preveriť odpovede na oba cykly. V K1.6 otestovať celé boje a podľa veľkosti ruky prehodnotiť prah poškodenia.

## 2026-12-29 – K1.2 · čitateľné karty a avíza bossov

- [x] [K1.2 · Čitateľné karty a správanie bossov](docs/K1_2_JEDNODUCHY_BOJ.md) a overenie základných odpovedí v existujúcom engine.
- [ ] K1 – pred výberom kariet navrhnúť sled avíz Hydry a Keepera. Pri každej akcii uviesť viac jednoduchých odpovedí. Vyhnúť sa povinným dvojiciam postáv.
- [ ] K1/K2 – väčšina kariet s jedným pevným účinkom, opakovať malý počet známych kombinácií. Overiť zapamätanie pri opakovanom útoku a zmene zostavy. Pomer 7 + 2 je skúšobný.
- Nápad do rezervy bez záväzku – presný zásah v jednej voliteľnej karte, ak po overení dvoch bossov chýba aktívny moment. Výbava a minihra nie sú schválené úlohy.

## 2026-12-29 – K1.1 · poradie kariet, pasívky, ulti a odmeny

- [x] Pripraviť návrh [K1.1 · Kniha kúziel](docs/K1_1_KUZLA.md) vrátane pasívok, jednej ultimátky pre každého hrdinu a príkladov vylepšenia kariet.
- [x] Zaznamenať požiadavku hráča na logické poradie kariet. Rovnaká ruka má ponúkať rozličné riešenia pri zmene zámeru bossa.
- [ ] K1 – rozhodnúť o konkrétnych pasívkach, cene a spôsobe nabíjania ulti, vetvení II a odmenách NEW. Potom porovnať 4/5/6 kariet v identických situáciách.
- [ ] K2 – pri každej karte uviesť samostatný efekt, možné zdroje komba, poradie, načasovanie, náhľad účinku a vhodný zdieľaný efekt. Overiť predvídateľnosť, slučky a rovnováhu. Nasadenie zostáva pozastavené.

## 2026-12-29 – A2 · pokojový pohyb tímu a Hydry

- [x] A2 – pripraviť [samostatnú ukážku](v2/lab/a2) so všetkými tromi hrdinami a Hydrou.
- [x] A2 – pohyb schválený používateľom. Nasadenie len na samostatný pokyn.
- [x] K1 – prieskum mechaník a [K1 – možnosti kartového boja](docs/K1_MOZNOSTI.md) vrátane porovnania rôznych veľkostí ruky.
- [ ] K1 – vybrať princípy kúziel a kombinácií. Počet kariet v ruke zostáva otvorený, otestovať 4, 5 a 6 podľa zvolenej skladby.

## 2026-12-29 – Schválené A0 a A1, plán kariet pre všetkých hrdinov

[Plán kariet a animácií](docs/ANIMACIE_2.0.md#karty-vsetkych-hrdinov) platí pre všetkých 10 hrdinov.

- [x] A0 a A1 – používateľ schválil vizuálny štandard aj skúšobnú animáciu karty Súčet hodnôt.
- [x] A2 – ukážka miernych pohybov tímu a Hydry v pokoji schválená.
- [ ] K1 – navrhnúť počet, typy a rozdelenie kariet podľa úloh hrdinov. Všetkých 16 kariet prototypu slúži iba na vyskúšanie hry. Používateľ zatiaľ finálne neschválil ani jednu z nich. Zvážiť aj úplnú náhradu všetkých 16 vrátane karty Súčet hodnôt.
- [ ] K2 – spracovať a schváliť každú kartu vrátane nákladov, cieľa, účinku, vylepšení, ilustrácie a výberu spoločného efektu.
- [ ] A3 – po kartách pripraviť pohybové ukážky, schváliť a integrovať ich. Overiť, že žiadna hrateľná karta nepoužíva náhradnú všeobecnú animáciu.
- [ ] A6 – overiť prehrávače A1 a A2 v skutočnom prehliadači a na telefóne.

## 2026-12-29 – A1 – Chronos a Excel Hydra, skúšobná animácia
[Ukážka A1](v2/lab/a01) nadväzuje na zálohu A0 a31359e1. Chronos oboma rukami vyčaruje Súčet hodnôt. Zásah znaku Hydry v čase 4,20 s zníži HP z 80 na 66. Šesť sekúnd, 180 snímok pri 30 fps. Vizuálne skontrolované hárky rúk bez kúzla. Vzdialenú ruku čiastočne zakrýva telo. Prešli skúšky opory, spojitosti siluety, prívesku, projekcie dlaní, kontrola polôh v Blenderi, ovládače HTML v Node, 120 testov a zostavenie. Výstup hry zhodný s lokálnou kópiou v13. Priamy test prehrávača v prehliadači a na telefóne zostáva otvorený. Bez nasadenia a zvuku.
- [x] A1 – pohyb a vzhľad schválené. Priamy test prehrávača je vedený samostatne v A6.

## 2026-12-29 – A0 – vrstvy bojiska R2.1
[Skúšobná scéna](v2/lab/a01) obsahuje samostatné vrstvy z R2.1, kontaktné body a skúšku udalostí pre Súčet hodnôt. Záloha 00d4c01a. Overené porovnanie vybraných oblastí predlohy, kontrola stavu 80 → 66 a 120 testov. V13 a zvuk nezmenené.
- [x] Po ukážke potvrdený vizuálny štandard.

## 2026-12-29 – Víťazstvo R2.2 a plán animácií
[Schválené odmeny R2.2](docs/visuals/vitazstvo-R2.2.png) nadväzujú na bojisko R2.1 bez zmeny mierky. Vylepšenia ukazujú pôvodnú a novú hodnotu, nové karty nesú NEW. [Plán A0 až A6](docs/ANIMACIE_2.0.md) čaká na realizáciu. Iba dokumentácia, zvuky a súkromná verzia 13 bez zmien. Nasadenie pozastavené.
- [x] A0 – kontrolný záber R2.1 a oddelené vrstvy.
- [x] A1 – skúšobná sekvencia Chronos a Hydra na schválenie.

## 2026-12-29 – Schválená šablóna všetkých súbojov
[Bojisko R2.1](docs/visuals/bojisko-R2.1.png) je finálna predloha R2 s kryštálom priamo v dlani Aegis. Nahrádza návrh R1. Nasadenie pozastavené na pokyn používateľa. Súkromný playtest zostáva vo verzii 13.

## 2026-12-29 – P12.4 · Portál v prológu č. 2
Súkromná verzia 13. Žiara sleduje škáru pri kľučke až po prah vrátane priblíženia. Záloha v12. Prešlo 120 testov, produkčný build a vizuálna kontrola záberu pri 7,18 s v Chrome. Nové bojisko R1 je len obrazový návrh a čaká na schválenie.
- [x] Schválená predloha R2.1 pre všetky boje.
- [ ] Implementácia a mobilné testy R2.1. Nasadiť až na ďalší pokyn.

## 2026-12-29 – P12.3 · Prológ č. 2 v súkromnej verzii 12
- [x] Rámy R6, druhá skladba, herné potvrdenie, Prológ č. 2, zámok Elixir a obnova celej obrazovky pri geste.
- [ ] Overiť fullscreen na Androide od menu cez potvrdenie po súboj.
- [ ] Pripraviť bojové verzie ďalších šiestich zajatcov a doplniť ich do tímu podľa záchrany.

## 2026-12-29 – P12.2 Prvá záchrana R2
- [x] P12.2 R2 – zjednotené tlačidlá a menovky so schváleným menu R6 v prototype Prvá záchrana.
- [x] Prológ č. 2 – celá scéna R2 aj interaktívny výber schválené.
- [ ] Overenie na fyzickom telefóne. Nasadené v P12.3.

## 2026-12-29 – P12.1 Prvá záchrana (súkromný návrh)
- [x] P12.1 – oddelený interaktívny návrh a skúšky v prehliadači.
- [x] P12.2 – portréty a scéna schválené ako súčasť Prológu č. 2.

- [x] P4 V3 – Architekt s výkričníkom, pauza, vysvetlenie 8 s, oheň podľa obrysov, export a QA.
- [x] P4 – používateľ schválil V3.
- [ ] P4 – test V3 na zariadení.

- [x] P4 V2 – oprava monitora, porada a kábel, vysvetlenie schopností po štíte, pohyb písmen, horiace PEKLOM, celý MP4 a technická kontrola.
- [x] P4 – pripomienky používateľa k V2 zapracované vo V3.

- [x] I4.R6 – predložený, odmietnutý kvôli opticky odpojenej pomocnej ruke.
- [x] I4.R8 schválené animácie troch hrdinov, pevná mierka arény a hrdinov pri odmenách, privátne nasadenie v11.
- [ ] I4.R8 mobilná kontrola plynulosti, hrán a kotvenia efektov na zariadení.

- [x] I4.R3.0: 5 grafických návrhov + 3 pohybové GIF štúdie (48 odlišných snímok), QA a vizuálny review. Čaká na schválenie, nič nenasadené.
- [ ] I4.R3.1–3: po schválení samostatné produkčné transparentné sekvencie Chronos, Aegis, Ember (ručne merané palm anchors pre každý frame, správny cieľ, osvetlenie, fade/impact, prívesok); neprehrávať kompozitné GIFy.
- [ ] I4.R3.4: nový ilustrovaný HUD a tri Hydra spell intent polia s živými hodnotami a skutočnými cieľmi.
- [ ] I4.R3.5: nové víťazstvo a panel odmien presne podľa schváleného R3, kontakt Hydry s podlahou, ornamenty ako art vrstvy, skutočné stále dynamické karty; žiadny flattenovaný obrázok UI.
- [ ] I4.R3.6: fyzický mobilný/desktop test vizuálu aj všetkých skutočných cieľov, regresie enginu a nasadenie až po schválení.

- [x] P3.6 S06-A/B/C/D/E/F akceptované; animácia v kompletnom MP4 a technický decode PASS; 7 zajatých = 2+4+1, 3 nezajatí. Vizuálny retest v celku otvorený.
- [x] P3.7 S07-A/B/C/D/E výslovne schválené.
- [x] P3.8 S08-A/B/C (R2) výslovne schválené; Aegis ochranný spell (02:16–02:30).
- [x] P3/P4: samostatný 36 s spell test S07–S08 vytvorený v HTML + MP4, natívny Canvas a simulácia ovládania PASS; MP4 dekódovanie PASS.
- [x] P4: R2 revízia Architectovho jadra, vlny a Aegisinho štítu na základe výhrad k R1, zdroj kúzla výlučne dlaň, čisté zápästia. Samostatný HTML/MP4 test, natívne vykreslenie, simulácia a dekódovanie PASS.
- [x] P4: používateľské schválenie R2 VFX.
- [x] P3.9/P3.10/P4: návrhy S09 Chronos + S10 Ember, 28 s samostatný HTML/MP4 test, natívne Canvas, simulácia ovládania a celé dekódovanie PASS.
- [x] P3.9/P3.10: používateľské schválenie S09/10.
- [x] P3.11/P4: S11 Nádej, 19 s samostatný HTML/MP4 test, natívne Canvas, simulácia ovládania a celé dekódovanie PASS.
- [x] P3.11: S11 akceptovaná na pokračovanie storyboardu (bez výslovného schválenia animácie); presný cue retest otvorený.
- [x] P3.12/P4: S12 Kancelársky komplex, 18 s samostatný HTML/MP4 test, natívne Canvas, simulácia ovládania a celé dekódovanie PASS.
- [x] P3.12: používateľské schválenie S12.
- [x] P3.13–14/P4: S13 Prísaha + S14 Titul, dokončený prvý MP4 04:00 so všetkými 14 scénami; celé dekódovanie a kontrola 32 snímok PASS.
- [ ] P3/P4: presný cue retest po schválení V3.
- [ ] P4: produkčný interaktívny 2.5D prológ (fullscreen, skip, audio unlock, prechod menu), reálny browser/Android a výkon; animované vrstvy a integrácia po schválení celého MP4.

- [x] P3/P4: súkromný 87 s MP4 export testu 06 pre WhatsApp; H.264/AAC dekódovanie PASS. Reálny recipient retest otvorený.

- [x] P3.3: S03-A/B/C výslovne schválené; hodinová vrstva a bliknutie svetla patria do P4.
- [x] P3.4: S04-A/B/C R2/D výslovne schválené; perspektívny log, 2.5D a testy otvorené v P4.
- [x] P3.5: S05-A/B/C/D výslovne schválené; približné vrstvy testu 06 pripravené.
- [ ] P3/P4: test 06 00–87 s (17 záberov, WebP) pripravený, natívny Canvas a simulácia PASS; reálny browser/Android a používateľský retest otvorené. Produkčné vrstvy a integrácia otvorené. Ďalší storyboard S06 Zajatie (01:27–01:54).

- [x] P3.2 S02-A/B/C akceptované pre súkromnú 34 s ukážku; S02-C výslovne schválený.
- [x] P3/P4: test 05 00–34 s schválený, nahradený samostatnou ukážkou test 06 00–87 s; pôvodný checkpoint ponechaný.

- [ ] P3.2: A R2 schválený, B používateľ požiadal pokračovať, C návrh na schválenie; potom synchronizácia S02 a ďalšia scéna S03.

- [ ] P3.2 S02-A R2: rozličné pracoviská a nová kamera, návrh čaká na schválenie. Test 04b s redukovanými ovládacími prvkami pripravený, mobilný retest otvorený.

- [x] P3.1 S01-A/B/C – všetky tri obrazové návrhy schválené.
- [ ] 17 s HTML test 04 pripravený; skutočný browser/mobilný retest, produkčné vrstvy a integrácia otvorené. Ďalšie zábery S02.

- [ ] P3.1: S01-C návrh na schválenie; potom 17 s 2.5D test vrátane malých Fullscreen a Preskočiť hore vpravo.

- [x] P3 typografia: Office Obsidian Facets R2 výslovne schválený.
- [ ] P3/P4: test 03 s novým fontom – reálny browser/mobilný retest; pri S04/S05 návrh čitateľného polygonálneho rozpadu písmen.

- [ ] P3.1 / 2.5D-02: kinetická typografia bez bublín, font a pohyb slov – test vytvorený, schválenie a reálny browser retest otvorené.

- [ ] P3.1: S01-A/B schválené; súkromná 12 s 2.5D skúška pripravená, reálny browser/mobilný retest a spätná väzba otvorené. S01-C ďalej otvorený.

- [ ] P3.1: S01-A schválený; S01-B návrh na schválenie; S01-C a ďalšie scény otvorené. [STORYBOARD_2.0.md](STORYBOARD_2.0.md).

## Prológ / príbehovka 02 – P bloky
- [x] P1: schválený scenár a pravidlá prvej záchrany – [PROLOGUE_2.0.md](PROLOGUE_2.0.md).
- [x] P2: soundtrack prologu V1 schválený; pôvodné menu audio zachovať.
- [ ] P3: storyboard, replikové sloty, kontinuita a prvé obrazové návrhy na schválenie; presné hudobné cue.
- [ ] P4–P5: 2.5D prehrávač, skúšobný 15–20 s záber Chronosa.
- [ ] P6–P9: postupne schválené produkčné ilustrácie a vrstvy; P10–P11 synchronizácia, testy a privátna integrácia.
- [ ] P12: príbehovka 02, perzistencia voľby, záchrana po Hydre; plná voľba až s produkčnými hrdinami, fixné neskoršie poradie schváliť, testy bez duplicít. Boss order identický. Aktuálne MVP nedotknuté.
- [ ] Hudba budúcich bossov/víťazstiev: výber zo súkromných zdrojov, mix a licencia; žiadne zmeny menu hudby.

- [x] Vizuálny roster / všetkých 10: civilná aj magická súhrnná predloha výslovne schválená 29.12.2026; referencie a kontrolné súčty v HEROES.md. Produkčné assety a integrácia ostávajú samostatné otvorené podbloky.

- [x] Vizuálny roster / Volt, Nexus, Nox: R2 koncept výslovne schválený 29.12.2026, podrobnosti v HEROES.md. Predchádzajúce požiadavky na návrh palice/dýk a bleskov splnené v koncepte.
- [ ] Vizuálny roster / Volt, Nexus, Nox: po MVP vyrobiť produkčné pózy, VFX (blesky, palica, dýky), karty, integrovať a otestovať. Dve súhrnné civilné/magické predlohy všetkých 10 schválené; bez rozšírenia MVP.

- [ ] Vizuálny roster / Nox: navrhnúť dvojicu charakteristických tieňových dýk a civilný outfit, vizuálne schváliť pred produkciou. Hex R2 zachovať s knižkou, bez dýk.

- [ ] Vizuálny roster / Nexus: navrhnúť kúzelnú palicu, jej VFX a civilný outfit podľa zadania používateľa; vizuálne schváliť pred produkciou. Volt: odlíšené elektrické VFX/blesky a civilný charakter. Bez rozšírenia MVP.

- [x] Vizuálny roster / Aurora: R1 koncept výslovne schválený 29.12.2026, podrobnosti v HEROES.md.
- [ ] Vizuálny roster / Aurora: po MVP vyrobiť konzistentné portréty a produkčné bojové pózy zo schváleného R1, vlastné svetelné VFX a karty, integrovať a otestovať. Nevytvárať GLB/rig; aktuálne 4 MVP postavy bez zmeny.

- [x] Vizuálny roster / Oracle a Hex: R2 koncept výslovne schválený 29.12.2026, podrobnosti v HEROES.md.
- [ ] Vizuálny roster / Oracle a Hex: po MVP vyrobiť konzistentné portréty a produkčné bojové pózy zo schváleného R2, vlastné VFX a karty, integrovať a otestovať. Nevytvárať GLB/rig; aktuálne 4 MVP postavy bez zmeny.

- [x] A1: zvukový engine, 16 kariet, hlasové mapovanie, Hydra varianty, menu/boj, výsledky a nastavenia hlasitosti; 98 unit a browser smoke.
- [ ] A1 gate: posluch v súkromnom playteste (fyzický mobil, mix, súbeh a synchronizácia ulti), vyhodnotiť spätnú väzbu. Pred akoukoľvek distribúciou audio audit licencií.
- [ ] A2: prologue, inventár, výbava a budúci Power BI boss – priradiť pripravené zvuky pri implementácii týchto obrazoviek/mechaník. Deadline Keeper má dočasne všeobecné bojové zvuky.

## Aktívny 2.0 backlog – ilustrovaný smer (28.12.2026)
- [x] I1: záloha + pravidlá nového štýlu, Hydra office plate, 8 hero idle/cast spritov, 16 unikátnych kartových ilustrácií, skutočné herné UI/2D canvas, 92/92 unit + 3 viewporty + fallback + offline HTML.
- [x] I1: používateľ potvrdil zlepšenie vizuálneho smeru.
- [x] I1.1 / Blok 1: fixná veľkosť/rozloženie kariet, 0–7 scroll, názvy/efekty/ceny, oddelený status, fullscreen, frame/HP/HUD polish, QA 5 viewportov.
- [x] I1.2: iba landscape, gate s výzvou/voliteľným fullscreen+orientation lock, zachovanie stavu pri otočení; oddelený súkromný 2.0 playtest.
- [ ] I1.1 gate: reálny mobil a používateľove ďalšie vizuálne pripomienky; overiť fullscreen v Samsung content:// prehliadači.
- [x] I2.1 / Blok 2: 8 nových WebP kľúčových póz (4× guard + 4× hit), napojených na skutočné shield/damage eventy.
- [x] I2.2 / Blok 2: 12 nových fallen/victory/signature ilustrácií, skutočný výsledok, charakteristické karty.
- [x] I2.3: ulti má tri odlišné kľúčové ilustrácie (príprava, náboj, vypustenie), dlhšie trvanie, zber energie z okolia a jedinečný efekt podľa hrdinu; 3200 ms, 8 nových charge/release ilustrácií, 94/94 unit a reálny browser test všetkých 4; bez zmeny pravidiel. Portréty v I4.
- [x] I2 / Blok 2: 9 kľúčových póz pre každého zo 4 MVP hrdinov, charakteristické efekty, trojfázové ulti; ďalšie individuálne efekty bežných kariet a HUD polish podľa spätnej väzby. Portréty v I4.
- [x] I3.1 / Blok 4: Excel Hydra oddelená od pozadia, 4 kľúčové pózy, výdych na pravé ciele, štít, reálny hit/defeat, pôvodná zapečená aréna ako bezpečný fallback, 99/99 unit + browser QA.
- [ ] I3.2 / Blok 4: samostatná aréna a ilustrácia Deadline Keeper, útok/reakcia/porážka; kompletný I3 až po overení druhého bossa.
- [x] I4.1: implementácia schváleného menu R5, profil, výber 3/4, mapa a skutočný katalóg kariet, nastavenia, návrat z pauzy, reset; unit/build PASS.
- [ ] I4.1 gate: reálny browser/mobilný test menu (runtime blokovaný chýbajúcou Chromium binárkou/stará cache); posúdenie používateľom.
- [x] I4.1a: používateľský feedback – schválený R3 výber hrdinov spredu/3⁄4, dynamický výber a karty detailu; stabilná vizuálna formácia, menu hudba/indikátor a retry. 103 unit + build.
- [ ] I4.1a gate: používateľ znova overí menu hudbu, všetky zostavy, viditeľnosť labelov, reálny dotyk.
- [x] I4.1b: zladenie šiesteho R5 tlačidla, rovnomerne škálovaná aréna a prirodzené/deeper Hydra proporcie, fazetované ochranné plochy namiesto kupoly; 105 unit + reálne browser a offline QA.
- [ ] I4.1b gate: fyzický mobilný retest vizuálu menu, perspektívy a štítov podľa používateľa.
- [x] I4.1c audio: skrátená pomalá prvá stopa o 22 s, 0,28 s nábeh; druhá nezmenená, reálne dve stopy a crossfade overené v browseri.
- [ ] I4.1c gate: fyzický posluch kratšieho intra.
- [x] I4.V0: štyri vizuálne návrhy R6/menu, 3×3 kúzla, zvýraznené ciele + zelený ochranný štít Hydry, rámy a rank II; odložené v `v2/design/drafts/I4.1c/` iba ako náčrty.
- [x] I4.1d/e: nové návrhy plného boja s prémiovými kartami a výhradne intenzívnymi modrými kruhmi spojencov, víťazného panelu a odmien, Aegis a Ember GIF + Chronos R2 GIF (Σ prívesok viditeľný 16/16 snímok). Archivované ako neimplementované návrhy; R1 Chronos GIF chybný.
- [x] I4.1d/e gate: používateľ výslovne schválil všetky aktuálne grafické návrhy vrátane Chronos R2 (29.12.2026). Produkčné podbloky samostatne. Schválený dizajn 10 hrdinov zachovať.
- [x] I4.V1: aktívne schválené R6 menu, všetky 6 rámov v obraze, priamy dych, živé klikanie/progres. 106/106 unit + oba buildy, managed Chromium smoke PASS; mobilný retest otvorený.
- [x] I4.V2: prémiové dynamické karty v boji aj katalógu, zachovaných všetkých 16 ilustrácií a živé údaje (cena, názov, efekt, rank). Kovové zlaté viacvrstvové okraje, farebná príslušnosť 4 hrdinov, medailóny a rank II, zvýraznenie výberu. Rám je implementáciou schválenej grafickej predlohy v CSS, nie statickou kópiou makety. 106/106 unit a Vite + standalone build PASS. Managed Chromium 1363×936: päť kariet s prémiovým rámom, čitateľné dvojriadkové názvy/efekty, zmena počtu 5→4→3→2 pri zachovaní 167 px šírky, energia 4→3→1→0, Hydra HP 80→71→56, platná podporná karta dala Chronosovi 8 štítu a neumožnila výber bossa. Fyzický mobil/rank II vizuálny retest ostáva otvorený, lokálna viacviewportová automatizácia nedostupná. GitHub parent d0cbd4bc8c79fe7f85e79c9df48566abccf546a3, záloha work/backup-before-I4V2-code.tar.gz SHA256 387401a9692cc91e02a53e1a47ab81804598776fca20867281f85c746824707f. Audio nezmenené.
- [x] I4.V3: oprávnení spojenci výlučne dvojitý intenzívny modrý podlahový kruh a odraz, žiaden box, tieň obrysu ani zmenený HP rám (záložné DOM ovládanie zachované). Boss samostatný zlatý segmentovaný kruh, zlaté rohy rámu a halo podľa schváleného návrhu. Hydra ward: tri transparentné smaragdové fazetované panely s tabuľkovými znakmi, zeleným odrazom, zábleskom pri absorpcii, bez prekrytia celého modelu kupolou. 110/110 unit PASS (4 nové testy geometrie, oddelenia ally/boss a ward), Vite produkčný + standalone PASS. Managed Chromium 1363×936: vizuálne všetky 3 modré dvojkruhy bez obrysu (CSS filter none), pri útočnej karte 0 oprávnených spojencov a výrazný boss target, reálne 3 ťahy a team štít: Hydra HP 71/80 + štít 11 v 4. ťahu, Absolútna hodnota 9 štít znížila na 2 bez poškodenia HP a energia 3/4. Vizuál aj mechanika PASS. Audio 58 súborov byte-identické. Záloha work/backup-before-I4V3-code.tar.gz SHA256 1b02c03ec43334ec30dbd21a4131595750856390911ad9608f6169fa44d9b844. Fyzický mobilný retest otvorený.
- [x] I4.V4: technická implementácia v10 a testy; používateľ 29.12. vizuálne zamietol (nahradiť R3).
- [ ] I4.V4 follow-up: používateľský mobilný test, samostatné detailné Elixir animácie a vizuálny polish podľa spätnej väzby.
- [x] I4.2a: technická implementácia v10 a claim test PASS; používateľ 29.12. vizuálne zamietol (nahradiť R3).
- [ ] I4.2a follow-up: fyzický Android/reflow; doladiť ukotvenie ležiacej Hydry a vyrezávaný detail podľa porovnania so schválenou maketou.
- [ ] I4.2b: schválená mapa R2, odomknuté/porazené/zamknuté levely, detail každého hrdinu (živé štatistiky, karty, ranky), výhra/prehra/retry a dokončenie kampane podľa schválených návrhov.
- [ ] I4.3: krátky úvod, prechod medzi súbojmi a dokončenie MVP; zladiť obrazovky/menu/hudbu, bez zmeny balansu.
- [ ] I7 (po schválení rozšírenia): návrh pasív a komb (pre každú dvojicu), progres/výbava a obtiažnosť, príbeh a epilóg, záverečné štatistiky; rozsah a mechaniky samostatne schváliť. Neimportovať automaticky 1.x.
- [ ] I5: celý dvojlevelový playtest vrátane fyzického Androidu; schválenie MVP.
- [ ] I6: ďalší hrdinovia a bossovia v jednotnom štýle až po schválení MVP.
**Staré úlohy model-first/3D nižšie sú zrušené a uchované len ako záznam. 1.x backlog nezmenený a oddelený.**


## Model-first – výsledok C/D (28.12.2026)
- [x] C: získať reálne bezplatné mužské a ženské modely, technicky načítať GLB v Blender a Three.js/WebGL, preveriť kompatibilitu 62 joints a priamy prenos klipu.
- [x] D: pripraviť R4 kandidáta (CC0 Casual_2 + pôvodná projektová R12 tvár/krk), skutočný model a animácie, rendery/video/HTML, dočasný test pôvodnej hry bez produkčných zmien.
- [ ] D gate: výslovné schválenie R4 vzhľadu a animačných klipov; opraviť podľa pripomienok, porovnať proporcie, kvalitné pohybové deformácie a mimiku. Pôvodný R12 neprepisovať.
- [ ] C/E: female clipping pri bojovom postoji; preveriť rozpor názvu v dodanom licenčnom súbore, modulárne ženské oblečenie a tváre, boss ekosystém. Reálny mobil/fps, produkčný rig a lifecycle adapter, matematické efekty, potom E/F/G.


## 2026-12-28 – Model-first (nová nadradená stratégia)
Najprv reálne funkčné 3D modely, rigy a animácie, až po ich schválení portréty, karty a ilustrácie. Staršie obrázky sú orientačné referencie; schvaľovať skutočné rendery a funkčné animačné náhľady. Toto pravidlo nahrádza rozporné image-first pokyny nižšie. Zachovať engine, mechaniky, 1.x a MVP 4 hrdinovia/2 bossovia; ekosystém navrhnúť pre 10 hrdinov a rôznorodých bossov. Výhradne bezplatné CC0 externé assety s overením konkrétnych súborov a evidenciou pôvodu, verzie, licencie, hashov a úprav. A: audit a záloha; B: výber ekosystému; C: mužský/ženský technický prototyp, retarget, deformácie, WebGL a výkon; D: nový kandidát Chronos (okuliare, brada, hnedé vlasy, károvaná košeľa, tmavé nohavice, vreckové hodinky ako civilný doplnok podľa najnovšieho zadania, matematické kúzla zachovať); E: modulárna knižnica; F: ďalší hrdinovia a bossovia po jednom; G: grafika zo schválených modelov. R12/Rig R1 nenahrádzať bez schválenia. Záložná vetva backup/v2-before-model-first-20261228 vytvorená; privátne archívy R12/Rig R1 sú evidované v starších checkpointoch, v tomto rune neboli znovu overené. B predbežný kandidát Quaternius Universal Base Characters + Universal Animation Library; staršie Ultimate Modular Men/Women ako zdroj komponentov. Bezplatný rozsah, licencie konkrétnych archívov a kompatibilita zatiaľ neoverené; žiadne nové assety ani runtime testy. Ďalší krok: overiť archívy, alternatívy a predložiť reálne ukážky pred technickým prototypom.


- [x] 01 Získaný originál Sites c224903; záloha ZIP s kódom, grafikou a audiom; 61 identických blobov v GitHube; baseline 6/6 testov. (2026-12-27)
- [x] 02 / 03.1 Oracle a Hex: nové portréty, zadné idle a cast pózy v pôvodnom štýle podľa dostupných herných ilustrácií a textových požiadaviek HEROES.md; odlíšené vlasy a kúzla, pôvodné schopnosti zachované. Nedostupné súkromné fotografie nepoužité. Príbehové ilustrácie ponechané na bod 12. 11/11 testov PASS, browser QA 3 viewportov vrátane Levelu 6, v1.4. (2026-12-27)
- [x] 03 / 03.2 Aurora: schválený vzhľad, 3 samostatné WebP portrét/idle/cast, desiata hrdinka, odomknutie po Leveli 4 aj pre staré kampane, Dawnlight každá tretia karta Aurory +5 štítu najslabšiemu živému spojencovi, sedem kariet vrátane Prism Burst a Rising Sun. Integrácia UI, progres, NEW a fallback; 12/12 testov PASS, orientačný balans 87/90 výhier v troch zostavách, browser QA 390/540 px. Široký balans a kombá ostávajú v bodoch 13/15. v1.5. (2026-12-27)
- [x] 04 Bojové UI: väčší boss a kompaktný HUD oddelený od bojiska, stabilná veľkosť bojiska s kartami aj bez nich, neorezané pasíva pri výbere. Browser QA Levelu 1 na 320×568, 390×844, 510×936: 5 → 0 → 5 kariet bez zmeny rozmerov bojiska; 6/6 testov PASS. Publikované v0.7. Širší audit ostatných hrdinov/bossov a fyzických zariadení v bodoch 06/11. (2026-12-27)
- [x] 05 Bossovia: odstránené samostatné mechaniky troch hláv Hydry; zachovaná trojhlavá grafika a spoločné útoky. Automatizovaný kontrolér prešiel všetkých 6 levelov, preverenie obtiažností PASS; desktop prehliadač overil Level 1. Nasadené v0.6. (2026-12-27)
- [ ] 06 Testovať všetkých hrdinov, levely, mobil/desktop, zdieľanie, publikovanie a zálohu.
- [x] 07 +4 HP odmena je od v0.8 voliteľná trvalá kumulatívna odmena pri prvom víťazstve (levely 1–5, max. +20). Platí pre aktívnych, rezervných aj neskôr odomknutých hrdinov; boj začína plným novým max HP, výbava sa sčíta. Viditeľná v zostave, obchode a boji, zachovaná po reload/retry/replay; aktívny starý HP boon migrovaný, spotrebované historické voľby nie sú dostupné. 7/7 testov PASS; browser QA Level 3→4 a výmena Nox, desktop + mobilné viewporty. (2026-12-27)
- [ ] 08 Zobraziť všetky dostupné kombá pre zostavu, zvýrazniť vhodné karty, názov, efekt, animáciu.
- [x] 09 Prehra nesmie resetovať hru: retry, zmena zostavy, návrat na zvolenú mapovú miestnosť a farmenie, obchod/výbava. Zachované progres, mince, odomknutia, permanentné bonusy. Opakované víťazstvo dá presné coiny (18 %, min. 15), bez ďalšej trvalej odmeny. 7/7 testov PASS, browser QA prehry Level 4 na troch viewportoch. Publikované v0.9. (2026-12-27)
- [ ] 10 Po finálnom bossovi príbehový epilóg, rozhovory hrdinov, kancelársky humor, záverečné štatistiky.
- [x] 11 Regresný audit načítania obrázkov všetkých šiestich bossov, deviatich hrdinov, 30 WebP, 10 vložených príbehových JPEG a 14 MP3. Náhradné vykreslenie pri chybe atlasu/kontextu, obnoviteľné načítanie zvuku a príbehových obrázkov; 8/8 testov PASS, browser QA troch viewportov vrátane simulovaného výpadku, v1.0. Fyzické zariadenia a širší audit ostávajú v bode 06. (2026-12-27)
- [ ] 12 Prológ aj epilóg: automatický motion comic, 2.5D parallax, živé postavy, pohyb kamery, plynulé prechody, hudba, dialógové bubliny smerujúce k hovoriacemu, časovanie podľa textu, Pause/Resume/Skip. Prológ 60–90 s, epilóg 45–75 s, 5–8 scén (schválený koncept). Epilóg podľa víťaznej zostavy. Referencie na ďalšie overenie: Gravity Rush 2, E.X. Troopers, Max Payne 2.
- [ ] 13 Každá dvojica z 10 hrdinov má vlastné kombo (45). Tri hrdinovia tvoria 3 dvojice; používateľ chce 2 použiteľné kombá v boji, návrh výberu dvoch pred bojom zatiaľ nepotvrdený. Rôzne damage, heal, shield, taktické efekty a zvuky. Aj pri kombinácii použiť spoločné animácie podľa A4.5b.
- [ ] 14 Desať bossov podľa BOSSES.md; unikátne tematické útoky a stupňovanie mechaník.
- [ ] 15 Prepočítať HP, damage, energiu, ceny kariet, ekonomiku a levelovanie; simulovať 120 trojčlenných zostáv. Silné útoky avizovať, umožniť obranu a viacero životaschopných zostáv.
- [ ] 16 Medium náročnejšie; návrh +15 % HP, +20 % damage, +25 % špeciálne útoky oproti súčasnému Medium, overiť simuláciami, nie slepo aplikovať. Easy/Medium/Hard/Nightmare sú navrhované úrovne.
- [x] 17 Hero Management (dokončené, v1.3).
  - [x] 17a / 02.1 Detail odomknutého alebo rezervného hrdinu medzi bojmi (menu/mapa/Detail pri výbere tímu): efektívne štatistiky, pasíva, 7 kariet s rankmi a stavom odomknutia, existujúce kombá a nasadený predmet. Priamy prechod do existujúceho obchodu/výbavy a návrat bez straty zvoleného hrdinu a zostavy. 9/9 testov PASS, browser QA 3 viewportov. (2026-12-27)
  - [x] 17b / 02.2 Priama správa výbavy v detaile: inventár a držiteľ, náhľad všetkých štatistík pred/po vrátane straty bonusov pôvodného držiteľa, potvrdenie, zrušenie, bezpečný zápis/ochrana pri zlyhaní. Nasadenie/výmena/presun/odobratie, rezerva a zachovaná rozpracovaná zostava; jeden predmet na hrdinu. 10/10 testov PASS, 81 porovnaní s enginom, browser QA troch viewportov, v1.2. (2026-12-27)
  - [x] 17c / 02.3 NEW a loot upozornenia: nový hrdina, predmet a dostupná/naučená schopnosť; počítadlá v menu/mape, explicitné potvrdenie po kategóriách, uloženie prečítaného stavu, migrácia, replay bez duplicít, reset. 11/11 testov PASS a browser QA 3 viewportov, v1.3. (2026-12-27)
  - [ ] 17d Voliteľný návrh rozšírenia slotov zbraň/brnenie/amulet: posúdiť v bloku 06, až po audite balansu a návrhu migrácie. Zatiaľ jeden predmet na hrdinu.
- [ ] 18 Audio: nahradiť Temporal Fracture hlbokým magickým zvukom narušenia času bez pískania; unikátne špeciálne spelly, ultimátky, kombá, bossovia, odlíšenie heal/shield/crit/debuff, synchronizácia, normalizácia hlasitosti, prevencia prekrývania, oddelená hlasitosť hudby a SFX.

- [x] 19 Nová hra: z hlavného menu explicitne potvrdiť úplný reset kampane (progres, mince, hrdinovia, kúzla, výbava, trvalé bonusy, obtiažnosť a legacy fallback), zvuk zachovať. Zrušenie a neúspešný zápis nič nezmažú, po potvrdení a reloade čistý prológ a Level 1. Otestované automatizovane aj v lokálnom prehliadači; produkčný profil sa sám nezresetuje. v0.9. (2026-12-27)

- [ ] 20 Office Nightmares 2.0: samostatný 3D projekt, Three.js, skutočné animované modely a bossovia, landscape 16:9 aj mobil, kancelárske civilné outfity s malým fantasy prvkom (záväzné), postupovať po 12 blokoch a ich podblokoch podľa [ROADMAP_2.0.md](ROADMAP_2.0.md). Pred plnou výrobou jeden plnohodnotný hrateľný vertical slice, izolácia od verejného 1.x playtestu, migrácia uloženého postupu, 10 hrdinov a bossov, 45 kômb, QA a rollback. Plán vytvorený 27.12.2026; izolovaný technický základ začatý, samotné nové pravidlá a 3D herné modely zatiaľ nie.

  - [x] 20a / 2.02.1 Použiť konkrétne polygonálne postavičky z dodanej montáže; vzhľad, oblečenie aj proporcie zachovať, doplniť len malý fantasy prvok. Nežiadať znovu fotografie. Všetky 4 identity MVP priradené k bunkám montáže a ich 2D model sheets schválené 28.12.2026; finálne 3D modely ostávajú. Súkromnú predlohu nezverejniť.

  - [ ] 20b / 2.02.1–2.03.2 Živý štylizovaný low-poly podľa používateľovej referenčnej montáže (27.12.2026): výrazné fazety, prirodzené civilné siluety, expresívne tváre a plynulá 3D animácia. Tento smer má prednosť pred realistickým renderovaním starších konceptov. Koherentný vizuál bossov a prostredí; finálnu kvalitu schváliť pri vertical slice. Štýl a dodané 2D vzhľady schválené, konkrétne 3D modely zatiaľ nie.

  - [ ] 20c / MVP 2.0 – iba 4 hrdinovia a 2 bossovia do prvého playtestu; zvyšok 10/10 a 45 kômb odložiť. Nové role a 3 štartovné karty/hero, nové karty a level-up, slovenské analytické názvy, jedinečné ilustrácie a individuálne farebné podpisy (Chronos červená). Pracovný návrh [GAMEPLAY_2.0.md](GAMEPLAY_2.0.md), hodnoty ešte schváliť a testovať. Samostatný profil bez zásahu do 1.x.

  - [ ] 20d / 2.02.3 Dva pôvodné low-poly boss koncepty (Excel Hydra a Deadline Keeper) vytvorené 27.12.2026. Oba vizuálne koncepty schválené 27.12.2026; Oba model sheets výslovne schválené 28.12.2026; zostávajú GLB rig a animácie; podrobnosti v BOSSES.md.

  - [x] 20e / 2.01.1–2.01.2 Audit, baseline záloha a izolovaný Three.js/Vite workspace `v2/` hotové. 12/12 legacy testovacích súborov, 3 legacy viewporty; 5/5 nových unit testov, build, 3 nové viewporty + 2 WebGL fallback scenáre PASS. Fyzické zariadenia, engine a final art ostávajú otvorené. (2026-12-27)

  - [x] 20f / 2.01.3a Základný deterministický kartový engine MVP: 4 hrdinovia, 12 štartovných kariet so slovenskými názvami, 2 bossovia, výber 3/4, energia, balík, poškodenie, obrana, liečenie, stavové efekty, avizovanie útokov a fázy. 21/21 testov, 512 simulácií, 508 výhier, 4 prehry, build a regresný browser smoke PASS. Hodnoty pracovné; art, progres a UI ešte nie. (2026-12-27)

  - [x] 20g / 2.01.3b Progres 4 odomykateľných kariet a ranky, jedna odmena za prvú výhru nad každým bossom, nový izolovaný profil, retry a potvrdený reset, odomknutie Keepera. 37/37 testov, 32 Hydra + 512 Keeper vetvených simulácií, build PASS; zatiaľ bez UI (2026-12-27).

  - [x] 20h / 2.01.3c Controller, deterministický replay, event queue a ochrana pred dvojklikom; napojenie pravidiel a profilu na HUD/renderer, testy.
    - [x] 20h.1 / 2.01.3c1 Controller/read model, revision guard, event queue, skip/timeout, replay. 50/50 unit, build, 3/3 controller browser runtime, 3/3 kalibračný smoke + 2/2 fallback PASS (27.12.2026).
    - [x] 20h.2 / 2.01.3c2 Session a campaign/profile-storage integrácia, persist výsledku pred animáciou, retry, odmena, potvrdený reset a obnova pri chybe. 65/65 unit, build, 3/3 session browser runtime/localStorage reload/reset a regresné browser smoke PASS (27.12.2026).
    - [x] 20h.3 / 2.01.3c3 Vizuály HUD/ovládania a animácie na výslovné schválenie v chate; potom integrácia HUD/renderer a ovládania. Návrh bojového rozhrania A2 (revízia A) výslovne schválený 27.12.2026; finálne assety, modely a animácie schváliť samostatne.
      - [x] 20h.3b / 2.01.3c3b Prvý klik vyberie kartu, druhý klik na hrdinu (support) či bossa (útok) ju aktivuje. Programová targeting vrstva a testy 77/77 unit, build, 3/3 browser runtime (27.12.2026).
      - [x] 20h.3c / 2.01.3c3c Zviazať výber kariet a klik/dotyk na skutočné 3D entity, zvýrazniť oprávnené ciele po schválení vizuálu, overiť skutočné ovládanie.
        - [x] 20h.3c1 / 2.01.3c3c1 battle.html technický HUD A2, Three.js raycast, ovládanie/HP a pevná aréna s proxy. 78/78 unit, build, 5/5 battle browser a 5/5 calibration regresia PASS.
        - [x] 20h.3c2 / 2.01.3c3c2 Výber presne 3/4, obaja bossovia, odomknutie/upgrade karty, retry/reload, potvrdený reset a obnova zápisu. 78/78 unit, Vite multi-entry build, 2/2 celé kampane (1280×720 myš a 844×390 emulovaný dotyk), 5/5 battle UI + 5/5 kalibračná regresia PASS.
        - [x] 20h.3c3 / 2.01.3c3c3 Presentation eventy/animácie po schválení vizuálu, testy.
          - [x] 20h.3c3a Pripravené a zobrazené B1 storyboardy vrátane B1.1-R1 (prirodzená reakcia Ember, bez neprirodzeného otáčania hlavy); návrh výslovne schválený 27.12.2026. Žiadna implementácia.
          - [x] 20h.3c3b Presentation adaptér a proxy pohyb po schválení B1. 84/84 unit, Vite multi-entry build, 2/2 nové presentation browser, 5/5 battle UI + 5/5 kalibračné smoke, 2/2 celé kampane s prezentáciou PASS.
          - [x] 20h.3c3c Integračné testy animácií, skip/reduced motion/timeout/in-flight fallback, terminálna výhra a reload. 88/88 unit, Vite multi-entry build, 5/5 lifecycle browser, 2/2 presentation browser, 5/5 battle UI + 5/5 kalibračné smoke, 2/2 celé kampane PASS.

  - [ ] 20i / všetky grafické podbloky 2.0: povinný vizuálny návrh v chate a výslovné schválenie pred finálnou tvorbou/implementáciou; scény, menu/HUD, karty, hrdinovia, bossovia, modely, animácie, efekty a ostatná grafika. Revízie znovu predložiť, zaznamenať schvaľovací stav. Trvalé akceptačné pravidlo podľa AGENTS.md (2026-12-27).

  - [ ] 20j / 2.02.1–2.03.1 Chronos vo veku približne 30 rokov, plné prirodzené vlasy bez dojmu plešiny, okuliare/brada/košeľa podľa predlohy. Model sheet predložiť na schválenie. Farebne prepojiť kúzla, magické doplnky a karty každého hrdinu (Chronos červená, Aegis modrá, Ember oranžová, Elixir zelená); unikátne ilustrácie zachovať a civilný outfit kvôli farbe nepremaľovať (27.12.2026).

  - [x] 20k / MVP Chronos 2.0 tematická zmena: premenované štyri karty na Absolútna hodnota, Náhodná vzorka, Súčet hodnôt, Maticový súčin; art námety matematické, pôvodné interné ID a efekty nezmenené. 78/78 unit, build, 3/3 targeting/browser a regresné simulácie PASS (27.12.2026).
  - [ ] 20l / 2.02.1–2.03 Chronos visual: červené čísla/funkcie/matice, drobný matematický doplnok namiesto magických hodiniek; bez časových efektov. Nový model sheet a samostatné card art/animácie na schválenie. Návrh A má staré motívy, pri implementácii nepreberať (27.12.2026).
  - [x] 20m / 2.01.4 Landscape shell a bezpečné načítanie.
    - [x] 20m.1 / 2.01.4a Safe-area, scroll min. 84 px kariet bez zmeny arény, ovládanie dotykom a klávesnicovým fokusom, otočenie a regresie. 88/88 unit, build, 4/4 landscape browser + 15/15 regresné browser kontroly PASS (27.12.2026).
    - [x] 20m.2 / 2.01.4b Offline/načítavanie statických súborov prototypu, watchdog a error/retry, kompletná versioned cache a scope izolácia. 88/88 unit, build, 6/6 startup/offline browser + 19/19 regresie PASS (28.12.2026). Budúce GLB/audio a fyzické zariadenia v ďalších blokoch.
  - [x] 20n / 2.01.5 Základ výkonu: pixel cap, adaptívna kvalita, render-on-demand, hidden pause, telemetria a pracovný GLB budget. 92/92 unit, build, 5/5 performance browser + 25/25 regresné kontroly PASS (28.12.2026). Fyzický mobil, final GLB/audio a asset validator zostávajú v 2.03–2.12.
  - [ ] 20o / 2.02–2.04 Vizuály riešiť jednu postavu (hrdinu/bossa) naraz; viac pohľadov/póz pre aktuálnu postavu, jednotná identita, outfit a proporcie, schválenie/revízia pred presunom k ďalšej. Chronos 2.02.1a R1 výslovne schválený 28.12.2026; Aegis 2.02.1b: potvrdená ľavá horná bunka, R1 výslovne schválený 28.12.2026; Ember 2.02.1c: potvrdená horná stredná bunka, R1 výslovne schválený 28.12.2026; Elixir 2.02.1d: potvrdená ľavá stredná bunka, R1 výslovne schválený 28.12.2026; Excel Hydra 2.02.3a R1 výslovne schválený 28.12.2026; Deadline Keeper 2.02.3b R1 výslovne schválený 28.12.2026. Všetkých 6 model sheets schválených, smer útokov a animácie ostávajú na samostatné schválenie. Žiadny hotový GLB/rig.
  - [ ] 20p / 2.02.3c Samostatné tematické arény bossov; Excel Hydra Open Space R1 výslovne schválený 28.12.2026; Deadline Keeper rokovacia miestnosť R1 výslovne schválená 28.12.2026; oba environment 2D koncepty schválené, 3D produkcia a QA ostávajú.
  - [x] 20q / 2.02.4a Hlavné menu R5: používateľ 28.12.2026 požaduje akčnú cinematic scénu Chronos vs Hydra, Ember a Aegis tiež bojujú v pozadí, živý polygonálny štýl. V budúcom 3D bude scéna opakujúca sa a nezávislá od skutočného tímu/profilu, s 5 čitateľnými ovládacími prvkami, zobrazením progresu 0–2 a explicitným potvrdením novej hry/resetu iba profilu 2.0. R2 revidovaný podľa požiadavky prirodzenejšie natočiť hrdinov k Hydre s viditeľnými tvárami; R4 logo bez 2.0, R5 jemne zdvihnutá Emberina ruka a plynulý smer plameňa k Hydre, Aegisin štít smerom k hlave Hydry. R5 výslovne schválený 28.12.2026 ako vizuálny návrh, nie implementované menu.
  - [ ] 20r / 2.02.4b Výber 3 zo 4 dostupných hrdinov, 4 farebne odlíšené panely, výber/odznačenie, rola a aktuálne HP/ATK podľa katalógu, potvrdiť iba kompletnú zostavu, detail k hrdinovi a návrat bez straty rozpracovaného výberu. Používateľ žiada výrazne odlišné ilustračné akčné pózy (nie schválené animácie); R3 výslovne schválený 28.12.2026. Detail hrdinu R1 (príklad Chronos) výslovne schválený 28.12.2026 ako rozloženie; pracovné card art ešte neschvaľuje finálne karty.
  - [ ] 20s / 2.02.4c1 Rozšíriteľná mapa kampane: vzdialený vysoký pohľad zhora, kancelárska šachovnicová mriežka s trasou, miniatúrna figúrka dostupného bossa, neodomknutý boss bez odhalenia vzhľadu/siluety, neutrálna hmla a otáznik/zámok. Dvaja funkční bossovia v MVP, ďalšie miesta rezervované, nie implementované. R2 výslovne schválený 28.12.2026 ako dizajn, implementácia neskôr.
  - [x] 20t / 2.02.4c2 Odmena R1 po prvej výhre: zvoliť práve 1 odomknutie novej karty alebo jedno vylepšenie I → II pre ľubovoľného zo 4 hrdinov. Karty a porovnania z reálneho katalógu, potvrdenie, následný postup; bez duplicitnej odmeny pri replay. R1 výslovne schválený 28.12.2026 ako rozloženie; produkcia neskôr.
  - [x] 20u / 2.02.4d Schválených 16 unikátnych card art po hrdinoch (Chronos, Aegis, Ember, Elixir R1 výslovne schválené 28.12.2026); pri produkcii jednotný rám a dynamické údaje, nie hotové assety.
  - [x] 20v / 2.02.4e Stavové obrazovky R3: reset, nastavenia, prehra/retry, dokončenie kampane. Používateľ požaduje univerzálne scény prehry a dokončenia bez konkrétnych hrdinov ani bossov (budú pribúdať); R3 nahradila postavy neutrálnou zlomenou šachovou figúrou a trofejou, dynamický počet bossov. Výslovne schválené 28.12.2026; audit konceptov, finálny responzívny audit a implementácia neskôr.
  - [x] 20w / 2.02.5 Výtvarný register 18/18 overených PNG, 16/16 mapovaní card art ID, súkromne archivovaný ZIP; staršie storyboardy A2/B1 evidované samostatne, ich binárne súbory nie sú v ZIP. Skutočná 3D výroba, pohyby a validácia pokračujú 2.03–2.04.
  - [x] 20x / 2.03.1a Originálny neutrálny dvojkostrový probe s dvoma skutočnými klipmi, Blender 4.3.2 GLB 2.0 export/reimport a Three.js r180 native loader/mixer PASS, nezávislý klon a návrat do rest. Žiadna finálna postava.
  - [ ] 20y / 2.03.1b Samostatný WebGL browser test pripravený, fixture build PASS; browser runtime blokovaný chýbajúcou binárkou a nedostupnosťou localhost. Dokončiť desktop/mobil pred integráciou hotového 3D, zatiaľ pokračovať modelovaním 2.03.2.
  - [x] 20z / 2.03.2a Základný opakovateľný 26-kostrový humanoidný rig, dva neutrálne QA profily, skinning, Blender GLB reimport a skutočný Three.js CPU mixer, prenos rotácií medzi proporciami PASS. Žiadny finálny model.
  - [ ] 20aa / 2.03.2b Chronos R12 – vzhľad výslovne schválený (R4 hlava + R11 telo); Rig R1: 26 kostí, 4 225 vertexov s normalizovanými váhami, rigidná hlava, všetkých 10 mesh/topológia/UV/materiálové parametre/celý atlas presne zachované. 2 technické QA klipy, Blender/GLB/Three.js CPU + 92/92 unit/build PASS. Ďalšie: návrhy a schválenie herných animácií, dolaďovanie váh pri konkrétnych pózach, optimalizácia materiálov/LOD, WebGL/mobile QA a integrácia. Ďalšie postavy sekvenčne.
    - [ ] 20aa.1 / 2.03.2b1 Battle Idle Proposal R1 predložený 28.12.2026: 3,2 s reálny rig/skin loop, pôvodný R12 nezmenený, fixné členky/podrážky, Blender reload/render, 92/92 unit + Vite build PASS. Čaká na výslovné schválenie a následnú produkčnú animáciu/GLB QA; cast/attack, hit, defeat až po tomto gate.
