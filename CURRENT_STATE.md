# Office Nightmares · Aktuálny stav

## 2. 1. 2027 · Vetva `v2-3d`

**Hlavná predloha hry** je [Prológ 01 R4](PROLOGUE_2.0.md) s výnimkou farby vlasov Volt B-009. Schválený film (08:04) zatiaľ nie je v hre. Z05 má vlastný stav.

**Posledná hrateľná verzia** je [súkromná 21.0](docs/PWA_V21.md) z [8A.2](https://github.com/future255-top/office-nightmare/commit/6297b61626fb090c7675cff431c49808d0b7bfbe). Dva súboje, dve záchrany, dve odmeny. Z desiatich profilov majú bojové dáta Chronos, Aegis, Ember a Elixir. V tejto verzii idú pri Novej hre oba prológy za sebou. Ďalších šesť sád je v návrhu.

**Schválené na vývoj** je [Q0 → B1–B8 → B8.5 → B9–B10 → potvrdenie mechaník → voľba štýlu → Q1–Q14](ROADMAP_2.0.md). Vo vývojovej vetve sú dokončené [Q0.1](docs/AUDIT_21.md#kontrola-opravy-q01), [Q0.2](docs/AUDIT_21.md#kontrola-q02), [Q0.3](docs/AUDIT_21.md#kontrola-q03), [B1.1–B1.2](docs/BALANS_2.0.md#b11--pracovný-katalóg-hrdinov) a [B2.1–B2.3](docs/AUDIT_21.md#kontrola-b23). V simulátore sú dokončené [schopnosti](docs/BALANS_2.0.md#b31) aj [zostavy B3](docs/BALANS_2.0.md#b32). [B4.1 a B4.2](#stav-po-b4) sú overené v simulátore. [B5](#stav-po-b5) je prevzatý. [B7.1](docs/AUDIT_21.md#b71f--opakovanie-keepera) pokrýva oba súboje v21 vrátane opakovania Keepera. [B8 na Hydre](#b8-na-hydre), [dávky D1 až D3](docs/AUDIT_21.md#prevzatie-dávok-b8) a [B8.2b · využitie kariet a ulti](docs/AUDIT_21.md#prevzatie-b82b) sú prevzaté. [B6](#stav-po-b6) je prevzatý. [B8.2c · načasovanie ulti na Hydre](docs/AUDIT_21.md#prevzatie-b82c) je prevzaté. Súkromná 21.0 tieto zmeny neobsahuje. Plán zahŕňa prvý prológ iba raz pred menu, nový Medzičas, merania obťažnosti kampane a nové filmové spracovanie. Tieto zmeny ešte čakajú na realizáciu.

**Vývojové jadro B11.17c** na vetve `v2-3d` zahŕňa [tri kuchynky](docs/B11_KITCHEN.md) a súboje od Hydry po [Archivára](docs/B11_ARCHIVIST.md). Pri opakovanom načítaní nezmenenej pozície D5 už netreba prehrávať celú históriu. Jedenásť z pätnástich bojov, sedem rôznych záchran, desať hrdinov, osem výberov vylepšenia a bonus pre rezervu. Špecializácie A a B sú v boji prvýkrát použiteľné proti Firewallu. Pred vstupom do tretej kuchynky návrat do druhej obnoví deväť hrdinov a odoberie postup po odchode. Objavy a záznamy o už vybraných odmenách zostanú. [Tri sloty s príbehom](docs/B11_SLOT_STORY.md) fungujú oddelene po siedmu výhru v pamäťovej skúške. Overené aj s voliteľnými hlasmi BD67 v porade. Ôsmy až jedenásty boj v slotoch, IndexedDB, mobil a nasadenie zostávajú otvorené.

**Ďalší postup** je v [backlogu](BACKLOG.md). [Deviaty súboj](docs/B11_AUDITOR.md) vyžaduje Hex, desiaty Auroru. Po [KPI](docs/B11_KPI.md) si hráč proti Archivárovi volí voľnú trojicu. Návrat do tretej kuchynky si pamätá obe odmeny. Nasleduje Replikátor s povinnou Nox. [Rozhodnutia o hrateľnosti](docs/simulations/b8-campaign/DISKUSIA.md) a výsledky simulátora treba odlišovať od postupne zapracovaných mechaník v klientovi.

**Q1.0 · čaká sa na schválenie realizácie.** [Bojisko V8](docs/BOJISKO_V8.md) má schválený polygonálny smer 2.5D. Po B10 predložiť plán prototypov Hydry a Keepera a počkať na súhlas. Panel kariet a detail zostávajú otvorené.

[Pravidlá práce](AGENTS.md) · [Stav vývoja](PROGRESS_2.0.md) · [Otvorené úlohy](BACKLOG.md#aktuálny-plán) · [Zmeny](CHANGELOG.md)

### Stav po B8

[Podklady a otázky pre B8.5](docs/simulations/b8-campaign/DISKUSIA.md) · [Vstupy a výsledky](docs/simulations/b8-campaign/KAMPAN.md) · [Prenos do ďalšieho boja](docs/simulations/b8-campaign/PRENOS.md)

| Rozsah | Vytvorené / cieľ | Zmena od prevzatia B6 |
|---|---|---|
| Scenár | 19/19 častí (100 %), nasadené 4/19 (21 %) | Bez zmeny |
| Simulátor | 10/10 hrdinov, 40/40 kariet, 10/10 pasívnych schopností, 10/10 ulti, 10/10 bossov (100 %) | Bez zmeny počtov |
| Výzvy a výbava | 30/30 výziev, 10/10 fragmentov (100 %) | Všetky druhy odmien sa porovnali v celých bojoch, vrátane cielených vstupov |
| Merania | 7/7 štýlov, 7/7 trás a 70/70 zastávok (100 %) | Uzavreté B8.1 a B8.2 |
| Nasadená v21 | 2/10 bossov (20 %), 2/7 záchran (29 %), 4/10 hrdinov a 16/40 kariet (40 %) | Bez zmeny |
| Aktívne úlohy | Q0 má 3/3, B1–B10 s B8.5 majú 18/21, Q1–Q14 majú 0/28 | Z 19/52 na 21/52 (40,4 %) |

| Kontrola | Výsledok a hranice |
|---|---|
| Priebeh | 470/700 kontrolných trás dokončených pri možnosti revízie bez účinkov fragmentov. Zo 230 zastavení pripadá 162 na Hallucination. |
| Odmeny | V bežnom postupe splnených 28/30 druhov výziev, v cielených skúškach aj ostatné dve. Dve cesty po oprave správne započítavajú vrátenú kartu. |
| Opakovateľnosť | 1 409/1 409 testov simulátora, 198/198 hry a tri kontroly kampane. Zhodných 8 471 pokusov bez výbavy v dvoch implementáciách priechodu. |
| Otvorené | Druhá ulti sa nezahrala. Úspešnosť ľudí, pocit rastu, ovládanie a výkon na telefóne sa nemerali. Stupeň III v okamžitej voľbe B5 nie je dostupný. |
| Ďalší krok | Spoločná diskusia B8.5. Bez voľby používateľa nezačínať B9 ani výtvarnú prácu. |

### Stav po B6

[Prevzatie zo samostatnej vetvy](docs/AUDIT_21.md#b6--prevzatie-fragmentov-a-výziev) po B7.

| Rozsah | Simulátor | Zmena od B7 |
|---|---|---|
| Fragmenty a výzvy | 10/10 a 30/30 (100 %) | Prevzaté 10 a 30 |
| Výbava | 130 možností pred finále, po ňom ďalších 46 | 176 overených vrátane prázdnej |
| Úlohy plánu | Q0 má 3/3, B1–B10 s B8.5 majú 16/21, Q1–Q14 majú 0/28 | Z 17/52 na 19/52 (36,5 %) |
| Nasadená v21 | 2/10 bossov, 4/10 hrdinov, 16/40 kariet | Bez zmeny |

| Kontrola | Výsledok |
|---|---|
| Regresie | 1390/1390 simulátora, 198/198 hry a tri kontroly kampane. |
| Hranice | Výzvy a účinky sú v simulátore. Spoločná obnova a vplyv na boje sa preverujú v B8. Hranie ľudí nebolo merané. |

### Prípravné merania B8 na Keeperovi

Na v21 bez fragmentov sme overili [šesť stratégií](docs/AUDIT_21.md#b81f--prvý-pokus-proti-keeperovi), [rotáciu experimentátora](docs/AUDIT_21.md#b81g--experimentátor-a-striedanie-elixir), [odmeny](docs/AUDIT_21.md#b82d--vplyv-odmeny-na-súboj-s-keeperom) a [načasovanie ulti](docs/AUDIT_21.md#b82e--načasovanie-ulti-proti-keeperovi). Merania sa prekrývajú. [Opakovanie a zranenia](docs/simulations/b8-paired/RETRY.md) sú doplnené v B8.2f. Vtedajší stav bol 17/52.

### Stav po B7

[Overenie finále](docs/AUDIT_21.md#b79f--výhra-vo-finále-a-uzavretie-kampane) uzatvára oba body B7 v simulátore. Skúšky prebehli v Node.js. Hrateľná a nasadená verzia je 21.0.

| Obsah | Vytvorené / cieľ | Zmena od B5 |
|---|---|---|
| Scenár a nasadené časti | 19/19 (100 %), nasadené 4/19 (21 %) | Bez zmeny |
| Hrateľná kampaň | 2/10 bossov (20 %), 2/7 záchran (29 %) | Bez zmeny |
| Hrateľné schopnosti | 4/10 hrdinov, 16/40 kariet, 4/10 pasívnych schopností, 4/10 ulti (40 %) | Bez zmeny |
| Simulátor tímu | 10/10 hrdinov, 40/40 kariet, 10/10 pasívnych schopností, 10/10 ulti, 45/45 dvojíc, 120/120 trojíc (100 %) | Bez zmeny počtov |
| Prehratie kampane B7 | 10/10 bossov, 7/7 trás, 3/3 kuchyniek (100 %) | Od samotnej Hydry po celú kampaň |
| Úlohy aktívneho plánu | Q0 má 3/3, B1–B10 vrátane B8.5 majú 14/21, Q1–Q14 majú 0/28 | Od B5 z 15/51 na 17/52 (32,7 %), pribudla B8.5 |

| Kontrola | Výsledok a otvorené hranice |
|---|---|
| Finále | 2 372 bojov, 397 víťazných záznamov. Odmena po finále a duplicitné potvrdenia odmietnuté. |
| Regresie | 920/920 simulátora, 198/198 hry a tri kontroly kampane. Samostatná vetva B6 je mimo tejto sady. |
| Výzvy a meranie | Druhý chat má [24/30 výziev B6](https://github.com/future255-top/office-nightmare/commit/8d0faa3fce510219755581b86d094739b16b3699). Po prevzatí zostáva spoločné uloženie s B5 a B7. Tretí chat odovzdal merania Hydry. Hlavný chat nadviaže B8. |
| Hráči | Čísla bossov 3 až 10 sú pracovné. Úspešnosť ľudí, výkon na telefóne a vzhľad 9,5/10 zostávajú neoverené. Bez nasadenia. |

### B7.9f · Výhra vo finále a uzavretie kampane

[Simulátor](docs/AUDIT_21.md#b79f--výhra-vo-finále-a-uzavretie-kampane) uzatvára kampaň po desiatom bossovi a zachová výsledok každej zo siedmich trás.

### B7.9e · Opakovanie finále

[Simulátor](docs/AUDIT_21.md#b79e--opakovanie-finále) obnoví finále po remíze alebo prehre a pri výmene členov zachová druh voľby z tretej kuchynky.

### B7.9d · Celý súboj s Corporate Nightmare

[Simulátor](docs/AUDIT_21.md#b79d--celý-súboj-s-corporate-nightmare) pri prechode na 96 HP alebo menej otvorí Druhé dvere a po obrane začne nový cyklus Ľudskou chybou.

### B7.9c · Prvý cyklus finále

[Simulátor](docs/AUDIT_21.md#b79c--prvý-cyklus-finále) vyhodnotí Ľudskú chybu, Prepočet rizika a Ochranný protokol aj s horením a štítmi.

### B7.9b · Karty proti Corporate Nightmare

[Simulátor](docs/AUDIT_21.md#b79b--karty-proti-corporate-nightmare) pri každej potvrdenej karte a ulti zmení avízo Ľudskej chyby podľa posledného aktéra.

### B7.9a · Vstup do finále

[Simulátor](docs/AUDIT_21.md#b79a--vstup-do-finále) prenesie potvrdenú voľbu z tretej kuchynky do boja s Corporate Nightmare.

### B7.8g · Tretia kuchynka

[Simulátor](docs/AUDIT_21.md#b78g--tretia-kuchynka) po deviatej výhre ponúkne oddych všetkých desiatich hrdinov alebo jedno oprávnené vylepšenie na II.

### B7.8f · Výhra nad Hallucination Engine

[Simulátor](docs/AUDIT_21.md#b78f--výhra-nad-hallucination-engine) po deviatej výhre obnoví zdravie účastníkov a otvorí tretiu kuchynku. Ďalší hrdina už nepribudne.

### B7.8e · Opakovanie deviateho boja

[Simulátor](docs/AUDIT_21.md#b78e--opakovanie-deviateho-boja) po prehre obnoví pôvodnú zostavu aj hádanku alebo prepočíta zmenu ôsmej odmeny. Remíza hneď otvorí ďalší pokus.

### B7.8d · Celý súboj s Hallucination Engine

[Simulátor](docs/AUDIT_21.md#b78d--celý-súboj-s-hallucination-engine) prehrá celý deviaty boj vrátane druhej fázy, porovná karty po potvrdení odrazu a rozlíši tri výsledky.

### B7.8c · Prvý cyklus ilúzií

[Simulátor](docs/AUDIT_21.md#b78c--prvý-cyklus-ilúzií) vyrieši Falošný odraz, Naučený vzorec aj Cenu ilúzie a pripraví štvrtý ťah.

### B7.8b · Karty proti Hallucination Engine

[Simulátor](docs/AUDIT_21.md#b78b--karty-proti-hallucination-engine) vyžiada potvrdenie odrazu pred kartou a pri ďalších ťahoch zohľadní odolnosť a príplatok.

### B7.8a · Vstup do deviateho boja

[Simulátor](docs/AUDIT_21.md#b78a--vstup-do-deviateho-boja) po ôsmej výhre pripraví odmenu, zostavu a prvý Falošný odraz proti Hallucination Engine.

### B7.7f · Výhra nad Grand Auditorom

[Simulátor](docs/AUDIT_21.md#b77f--výhra-nad-grand-auditorom) po ôsmej výhre prepočíta zdravie, zachová desať hrdinov a umožní vybrať ôsmu odmenu.

### B7.7e · Opakovanie ôsmeho boja

[Simulátor](docs/AUDIT_21.md#b77e--opakovanie-ôsmeho-boja) po prehre umožní návrat k ôsmemu boju aj zmenu zostavy so siedmou odmenou. Remíza hneď spustí rovnaké rozdanie.

### B7.7d · Celý súboj s Grand Auditorom

[Simulátor](docs/AUDIT_21.md#b77d--celý-súboj-s-grand-auditorom) prehrá ôsmy boj až po výsledok a porovná dostupné akcie s okamžitým ukončením ťahu.

### B7.7c · Prvý cyklus Grand Auditora

[Simulátor](docs/AUDIT_21.md#b77c--prvý-cyklus-grand-auditora) prehrá všetky tri útoky auditu, odstránenie štítov a zosilnenie Záverečnej správy.

### B7.7b · Karty proti Grand Auditorovi

[Simulátor](docs/AUDIT_21.md#b77b--karty-proti-grand-auditorovi) zapisuje do auditu jednu potvrdenú schopnosť za každú kartu alebo ulti. Zohľadní aj predchádzajúce dve schopnosti.

### B7.7a · Vstup do ôsmeho boja

[Simulátor](docs/AUDIT_21.md#b77a--vstup-do-ôsmeho-boja) po siedmej záchrane pripraví odmenu, zostavu a prvú ruku proti Grand Auditorovi.

### B7.6f · Výhra nad Meeting Puppeteerom

[Simulátor](docs/AUDIT_21.md#b76f--výhra-nad-meeting-puppeteerom) uzavrie siedmy boj, oslobodí posledného hrdinu a ponúkne odmenu podľa pokračujúcej zostavy.

### B7.6e · Opakovanie siedmeho boja

[Simulátor](docs/AUDIT_21.md#b76e--opakovanie-siedmeho-boja) po prehre obnoví siedmy boj, umožní zmeniť zostavu v rámci zaplatenej voľby a po remíze rovno zopakuje rozdanie.

### B7.6d · Celý súboj s Meeting Puppeteerom

[Simulátor](docs/AUDIT_21.md#b76d--celý-súboj-s-meeting-puppeteerom) prehrá poradu až po výhru, prehru alebo remízu a ukáže dôsledok každej dostupnej akcie oproti ukončeniu ťahu.

### B7.6c · Prvý cyklus Meeting Puppeteera

[Simulátor](docs/AUDIT_21.md#b76c--prvý-cyklus-meeting-puppeteera) spája karty a ulti s hlasovaním, poradím útokov a úľavou za účasť.

### B7.6b · Karty proti Meeting Puppeteerovi

[Simulátor](docs/AUDIT_21.md#b76b--karty-proti-meeting-puppeteerovi) počíta jeden hlas za každého hrdinu, ktorý zahral kartu alebo ulti. Pri Povinnej účasti prepočítava poradie po každej akcii.

### B7.6a · Vstup do siedmeho boja

[Simulátor](docs/AUDIT_21.md#b76a--vstup-do-siedmeho-boja) prenáša výber z druhej kuchynky do siedmeho boja a určí cieľ Tichého súhlasu.

### B7.5g · Druhá kuchynka

[Simulátor](docs/AUDIT_21.md#b75g--druhá-kuchynka) po šiestej výhre ponúkne oddych všetkých deviatich hrdinov alebo jedno oprávnené vylepšenie na II.

### B7.5f · Výhra nad SAS Necromancerom

[Simulátor](docs/AUDIT_21.md#b75f--výhra-nad-sas-necromancerom) po šiestej výhre obnoví zdravie poslednej víťaznej trojice, oslobodí šiesteho hrdinu a otvorí druhú kuchynku.

### B7.5e · Opakovanie šiesteho boja

[Simulátor](docs/AUDIT_21.md#b75e--opakovanie-šiesteho-boja) po prehre v šiestom boji obnoví pôvodný pokus alebo prepočíta piatu odmenu pre zmenený tím. Remíza automaticky spustí rovnaké rozdanie.

### B7.5d · Celý súboj so SAS Necromancerom

[Simulátor](docs/AUDIT_21.md#b75d--celý-súboj-so-sas-necromancerom) prehrá šiesty boj až po výsledok vrátane druhej fázy a opakovaných cyklov.

### B7.5c · Prvý cyklus SAS Necromancera

[Simulátor](docs/AUDIT_21.md#b75c--prvý-cyklus-sas-necromancera) prehrá prvých päť ťahov šiesteho boja vrátane makra, prirážky, spojenia účinkov a útoku Celkový súčet.

### B7.5b · Karty proti SAS Necromancerovi

[Simulátor](docs/AUDIT_21.md#b75b--karty-proti-sas-necromancerovi) započíta prirážku označenému hrdinovi a umožní zamerať útok aj na samostatný obnovený záznam.

### B7.5a · Vstup do šiesteho boja

[Simulátor](docs/AUDIT_21.md#b75a--vstup-do-šiesteho-boja) vyberie piatu odmenu, pripraví prvú ruku proti SAS Necromancerovi a určí cieľ Opakovaného výpočtu.

### B7.4f · Výhra nad Query Architectom

[Simulátor](docs/AUDIT_21.md#b74f--výhra-nad-query-architectom) po výhre nad Query Architectom obnoví zdravie tímu a oslobodí piateho hrdinu podľa trasy.

### B7.4e · Opakovanie piateho boja

[Simulátor](docs/AUDIT_21.md#b74e--opakovanie-piateho-boja) po prehre umožní opakovanie, zmenu zostavy alebo návrat cez menu a výzvy. Remíza hneď obnoví rovnaký boj.

### B7.4d · Celý súboj s Query Architectom

[Simulátor](docs/AUDIT_21.md#b74d--celý-súboj-s-query-architectom) dokončí piaty súboj vrátane druhej fázy, výhry, prehry a remízy.

### B7.4c · Prvý cyklus Query Architecta

[Simulátor](docs/AUDIT_21.md#b74c--prvý-cyklus-query-architecta) vyhodnotí prvé tri odpovede Query Architecta a rozdá štvrtú ruku.

### B7.4b · Karty proti Query Architectovi

[Simulátor](docs/AUDIT_21.md#b74b--karty-proti-query-architectovi) prehrá všetkých 40 kariet a pri každej akcii zaznamená skutočnú stratu HP bossa.

### B7.4a · Vstup do piateho boja

[Simulátor](docs/AUDIT_21.md#b74a--vstup-do-piateho-boja) po výbere odmeny a tímu rozdá prvú ruku proti Query Architectovi. INNER JOIN označí dvoch hrdinov s najvyšším aktuálnym zdravím.

### B7.3f · Výhra nad Dashboard Colossom

[Simulátor](docs/AUDIT_21.md#b73f--výhra-nad-dashboard-colossom) po výhre nad štvrtým bossom obnoví zdravie tímu, oslobodí štvrtého hrdinu a otvorí jednu voľbu odmeny.

### B7.3e · Opakovanie štvrtého boja

[Simulátor](docs/AUDIT_21.md#b73e--opakovanie-štvrtého-boja) po remíze obnoví boj automaticky. Po prehre umožní návrat z menu aj výziev, zmenu zostavy a nový pokus.

### B7.3d · Celý súboj s Dashboard Colossom

[Simulátor](docs/AUDIT_21.md#b73d--celý-súboj-s-dashboard-colossom) dokončí štvrtý súboj vrátane druhej fázy, odrazu a súčasného vyradenia oboch strán.

### B7.3c · Prvý cyklus útokov

[Simulátor](docs/AUDIT_21.md#b73c--prvý-cyklus-útokov) po troch odpovediach Dashboard Colossa zachová preživších, poradie kariet a stav kryštálov do štvrtej ruky.

### B7.3b · Cielenie na kryštály a bossa

[Simulátor](docs/AUDIT_21.md#b73b--cielenie-na-kryštály-a-bossa) pri každom priamom zásahu prepočíta zdravie cieľa, štít a avízo. Prebytok po rozbití kryštálu sa neprenesie na bossa.

### B7.3a · Vstup do štvrtého boja

[Simulátor](docs/AUDIT_21.md#b73a--vstup-do-štvrtého-boja) prenesie potvrdenú voľbu v kuchynke do štvrtého boja. Zostava, zdravie a karty určia prvú ruku a avízo Dashboard Colossa.

### B7.2g · Prvá kuchynka

[Simulátor](docs/AUDIT_21.md#b72g--prvá-kuchynka) ponúkne po tretej výhre oddych celej družiny alebo vylepšenie jednej oprávnenej karty na II. Obe voľby rešpektujú poradie nasledujúcej trojice.

### B7.2f · Výhra nad Inboxom

[Simulátor](docs/AUDIT_21.md#b72f--výhra-nad-inboxom) spracuje tretiu výhru podľa poslednej bojujúcej trojice, obnoví zdravie a oslobodí ďalšieho hrdinu.

### B8.2b · Využitie kariet a ulti na Hydre

[Kontrola vo v21](docs/AUDIT_21.md#prevzatie-b82b) overila všetkých 40 156 rozhodnutí v 1 800 bojoch. Na rozdaniach 10 001–10 200 mohol začiatočník použiť ulti v každom boji. Vždy si vybral bežnú kartu. Ostatných päť stratégií použilo po jednej ulti v každom boji. Všetci vyhrali. Zatiaľ to vymedzuje rozdiely v rozhodovaní stratégií iba na Hydre. O počte ulti rozhodneme po výpočtoch v [B8.5](docs/BALANS_2.0.md#počet-ulti-v-boji).

### B8.2c · Načasovanie ulti na Hydre

[Kontrola T1 až T3](docs/AUDIT_21.md#prevzatie-b82c) potvrdila, že v 1 355 z 1 500 bojov s prvou ulti by ďalšie nabitie a energia umožnili druhú. V 330 z nich až v poslednom ťahu. Druhá ulti sa nezahrala. B8.1 aj B8.2 čakajú na ďalších bossov, experimentátora, odmeny, zranenia a celú kampaň.

### B7.2e · Opakovanie Inboxu

[Simulátor](docs/AUDIT_21.md#b72e--opakovanie-inboxu) po prehre umožní zopakovať súboj alebo zmeniť zostavu a poslednú odmenu. Po remíze obnoví aktuálny pokus automaticky. V 474 opakovaniach a 4 368 zmenách sa zhodovali zdravie, odmeny, balík aj avízo s očakávaným vstupom. Výhra uzavrie boj.

[Návrat z menu a výziev B7.2e1](docs/AUDIT_21.md#b72e1--návrat-z-menu-a-výziev) zachová rozdelenie odmien aj zranenia. Simulátor ponúka na výber výzvy Hydry a Keepera. Zapojenie plnenia výziev a spoločného ukladania čaká na B6.

### B7.2d · Celý súboj s Inbox Overlordom

[Simulátor](docs/AUDIT_21.md#b72d--celý-súboj-s-inbox-overlordom) dopočíta tri po sebe idúce súboje až po výsledok Inboxu. Overili sme výhru, prehru, remízu aj obnovenie priebehu z rozhodnutí. Na jednom rozdaní sme skontrolovali 2 016 behov. Obťažnosť tretieho bossa ostáva otvorená.

### B7.2c2 · Volt, Nexus a Nox

[B7.2c2 · Volt, Nexus a Nox](docs/AUDIT_21.md#b72c2--volt-nexus-a-nox) doplnil v simulátore 9 kariet. V prvých troch ťahoch Inboxu je teraz možné zahrať všetkých 30 základných kariet podľa zvolenej zostavy. Pri 216 vstupoch sme skontrolovali 5 056 prvých zahraní a 5 136 nadväzujúcich dvojíc.

### B7.2c1 · Hex a Aurora

[Prvý cyklus Inboxu](docs/AUDIT_21.md#b72c1--hex-a-aurora) po pridaní troch kariet Hex a troch kariet Aurory spracoval 21 z 30 základných kariet. Overených bolo 2 748 zahraní vrátane 1 788 po odhodení.

### B7.2b · Prvý cyklus Inbox Overlorda

[Kontrola](docs/AUDIT_21.md#b72b--prvý-cyklus-inbox-overlorda) porovnala 21 924 odpovedí bossa v 16 044 variantoch odhadzovania na rozdaní 47. Na všetkých siedmich trasách sa zhodujú cieľ, sila útoku, HP, miešanie aj vyradenie kariet. Cielené skúšky overili aj dober Oracle so spamom a obnovenie z rozhodnutí. Záznamy prvého cyklu končia po tretej odpovedi. Hrateľná verzia zostáva na dvoch súbojoch z desiatich.

### B7.2a · Druhá odmena a vstup do tretieho boja

[Kontrola](docs/AUDIT_21.md#b72a--vstup-do-tretieho-boja) overila 25 422 vstupov do boja s Inbox Overlordom na siedmich trasách. Po dvoch záchranách je odomknutých päť hrdinov. Vyradení po Keeperovi odpočívajú. Prenášajú sa zranenia aj karty vrátane predchádzajúcich výmen. Simulátor pripraví úvodné rozdanie a avízo. Celý tretí súboj zostáva otvorený a hrateľná verzia má stále dva súboje z desiatich.

V oddelenej kópii prešlo 739/739 testov s [B6.1o](https://github.com/future255-top/office-nightmare/commit/4220e2842549584124efa2ca445f7a7673c19abf) a [B8.2b U3](https://github.com/future255-top/office-nightmare/commit/dca1567e63925307a20b0157c15f279f4be5dffa). V čase tejto skúšky boli obe vetvy samostatné.

### B7.1f · Opakovanie Keepera

[Kontrola](docs/AUDIT_21.md#b71f--opakovanie-keepera) overila 391 návratov s rovnakou voľbou, 567 výberov po prehre a osobitne remízu 47. Potvrdenie zmeny nezdvojí odmenu ani náklady na návrat vyradených členov. Pri výhre sa do B5 prenesú výsledné HP a druhá záchrana. Na druhú záchranu nadväzuje [B7.2a](docs/AUDIT_21.md#b72a--vstup-do-tretieho-boja).

V samostatnej kópii prešlo 712/712 testov s [B6.1n](https://github.com/future255-top/office-nightmare/commit/61428d2738c2cf967f16a8410db99522b96fd5f6) a [B8.2b U1](https://github.com/future255-top/office-nightmare/commit/6536406d36202de143e5141f664ac1dbd749bc84). Obe vetvy ostávajú oddelené a čakajú na odovzdanie a audit.

### D1 až D3 · Dávky B8 na Hydre

[Kontrola](docs/AUDIT_21.md#prevzatie-dávok-b8) potvrdila zhodu 600 súbojov, 36 samostatných kontrol a 1 500 párových porovnaní. Prešlo 523/523 testov spoločného simulátora, 198/198 hry a v samostatnej kópii s [B6.1n](https://github.com/future255-top/office-nightmare/commit/61428d2738c2cf967f16a8410db99522b96fd5f6) celkovo 694/694. Zmeny B6 zatiaľ ostávajú v samostatnej vetve. Dávky sú určené pre vývojový simulátor Hydry. Hráčske pozície a živý balans sú bez zmien.

Hlavný chat pokračuje [B7.1f](BACKLOG.md#b7), druhý [B6](BACKLOG.md#b6) a tretí dostáva [B8.2b · využitie kariet a ulti](docs/simulations/b8-card-usage/README.md). B8.1 aj B8.2 ostávajú otvorené. V čase prevzatia bol stav 15/51. Bez nasadenia.

### B7.1e · Elixir proti Keeperovi

[Kontrola](docs/AUDIT_21.md#b71e--elixir-proti-keeperovi) potvrdila zhodu s v21 v 21 365 súbojoch s Elixir na všetkých troch miestach. Po dvoch pádoch na Hydre sa aspoň jedna výhra pri rovnakej stratégii našla v 81/82 rozdaniach s Elixir a v 13/82 s pôvodnou trojicou. Zostavy majú rôzne možnosti odmien aj náklady na návrat. Pri troch preživších mala výmena Aegis najhorší výsledok. Vplyv na obťažnosť ostáva na [B9](BACKLOG.md#b9).

Ďalej [B7.1f · opakovanie po zmene voľby](BACKLOG.md#b7). B7.1 ostáva otvorený, spolu 15/51 úloh. Iba simulátor a dokumentácia, bez nasadenia.

V oddelenej kópii prešlo 676/676 testov s [B6.1m](https://github.com/future255-top/office-nightmare/commit/d5aac395261a53e5604eb3657e7668d9c26d5cec) a [D2](https://github.com/future255-top/office-nightmare/commit/4aceeaff2cf716304cc968afeb54f6e488f7c1e4). Druhý chat overil súčasné použitie fragmentov Hydry a Keepera, tretí obnovu dávok po prerušení. V čase B7.1e obe vetvy čakali na odovzdanie a audit.

### B7.1d · Výmeny proti Keeperovi

[Párové porovnanie](docs/AUDIT_21.md#b71d--výmeny-proti-keeperovi) preverilo všetkých 8 výmen v 5 600 súbojoch. Spolu s 9 vylepšeniami II má pôvodná trojica v simulátore overených 17 možností prvej odmeny.

### B8 na Hydre

[Prevzaté B8.1a až B8.2a](https://github.com/future255-top/office-nightmare/commit/56dd36a0f23e9bcee6ee21e90a7c2085ab19c5d8) pokrývajú 6 zo 7 plánovaných stratégií na 1 z 10 bossov. [Kontrola Hydry](docs/AUDIT_21.md#prevzatie-b8-pre-hydru) potvrdila 600 bojov a 36 kontrol. Najrýchlejší bol expert, najviac HP ostalo obrancovi. Všetci traja hrdinovia prežili celú výsledkovú vzorku. Z toho neodhadujeme úspešnosť hráčov. B8.1 aj B8.2 ostávajú otvorené, spolu 15/51 úloh.

Pri preberaní Hydry bolo ďalším krokom B7.1d. Druhý chat mal `b6-fragments` s deviatimi pracovnými účinkami pri skúške [B6.1j](https://github.com/future255-top/office-nightmare/commit/e3936449b706e20698814ad7ac763c90b24f7406). Tretí vtedy dostal na `b8-batches` [dávky simulácií](docs/simulations/b8-batches/README.md). Ďalší bossovia, experimentátor, odmeny, zranenia a celý priechod v B8 čakajú na zapojenie B6 a B7.

### B7.1c · Keeper s pôvodnou trojicou

[Simulátor druhého boja](docs/simulations/b7-keeper.mjs) podporuje všetkých deväť volieb vylepšenia II pre Aegis, Chronosa a Ember. [Kontrola](docs/AUDIT_21.md#b71c--keeper-s-pôvodnou-trojicou) prešla v 6 300 bojoch. Rozdanie 47 končí pri kontrolnej postupnosti remízou. Pri dvoch núdzových návratoch po Hydre ostáva otvorené riziko neprimeranej náročnosti. Výmeny kariet sú overené v [B7.1d](#b71d--výmeny-proti-keeperovi). B7.1 ostáva otvorený. Spolu 15/51 úloh a bez nového nasadenia.

### Stav po B5

[Ekonomika Medzičasu](docs/simulations/b5/ODOVZDANIE.md) z [0a6d8b6](https://github.com/future255-top/office-nightmare/commit/0a6d8b6a5dc18d58e76e0544c98098ed5e418301) prešla [integračnou kontrolou](docs/AUDIT_21.md#prevzatie-b5). V simulátore je možné porovnať jednu voľbu s odloženými bodmi, obnovu HP, zranenia, kuchynku aj možnosti po prehre. Živý balans, vizuály a nasadenie ostali bez zmeny.

| Oblasť | Vytvorené / cieľ | Zmena od B4 |
|---|---|---|
| Príbeh | Scenár 19/19 (100 %), nasadené časti 4/19 (21 %) | Bez zmeny. Obe polovice 04 čakajú na prerobenie. |
| Hrateľná v21.0 | Bossovia 2/10 (20 %), záchrany v jednom prechode 2/7 (29 %) | Bez zmeny. Koniec po druhej odmene. |
| Hrdinovia v boji v21.0 | 4/10 hrdinov, 16/40 kariet, 4/10 pasívnych schopností a 4/10 ulti (po 40 %) | Bez zmeny. Profily 10/10. |
| Simulátor tímu a bossov | 10/10 hrdinov, 40/40 kariet, 10/10 pasívnych schopností, 10/10 ulti, 45/45 dvojíc, 120/120 trojíc, 10/10 modelov bossov (100 %) | Bez zmeny počtov. Parametre bossov 3 až 10 čakajú na meranie. |
| Medzičas v simulátore | B5.1–B5.3 spolu 3/3 úloh a 9/9 podblokov (100 %) | Pribudli všetky tri úlohy v spoločnej vetve. Prenos do hry patrí do Q8. |
| Prehratie bojov B7 | Úplný prvý boj 1/2 referenčných súbojov (50 %) | Pribudla Hydra a overený vstup ku Keeperovi. Priebeh druhého boja ostáva otvorený. |
| [Aktívny plán](BACKLOG.md#aktuálny-plán) | Q0 má 3/3 (100 %), B1–B10 majú 12/20 (60 %), Q1–Q14 majú 0/28 (0 %) | Z 12/51 na 15/51 splnených úloh (23,5 % → 29,4 %). |

| Kontrola kvality | Stav a otvorené hranice |
|---|---|
| Odmena a zostava | Opravené potvrdenie neplatného poradia v21. Prešlo 391 porovnaní B5/B7 aj tri nové testy vrátane kontroly platby pri rozdaní 1028. |
| Regresie | 428/428 skúšok simulátora, 198/198 testov hry a tri kontroly kampane. S [B6.1e](https://github.com/future255-top/office-nightmare/commit/ff018451ce691db1eac26e290ba2de8a77fd2ca3) na oddelenej kópii prešlo 484/484. |
| Ekonomika a výzvy | Ceny 1/2/2 sú pracovné. V kuchynke je schválené liečenie alebo vylepšenie kariet. Ďalšie možnosti, pravidlo šetrenia, III, spoločné uloženie s B6 a reálne plnenie výziev sú otvorené. |
| Hrateľnosť a vzhľad | Úspešnosť ľudí, výkon na telefóne a cieľ 9,5/10 ostávajú neoverené. Vizuálne práce čakajú na Q1.0. |

**Rozdelenie práce pri uzavretí B5.** Po prevzatí B5 nasledoval B7.1c pre Keepera vrátane remízy na rozdaní 47. Druhý chat pokračuje na `b6-fragments`, pri kontrole B6.1e má 4/10 pracovných účinkov (40 %). [Tretí chat](docs/simulations/b8/README.md) má na `b8-strategies` pripravené B8.1a. B6 a B8 čakajú na odovzdanie.

### B7.1b · vstup ku Keeperovi

[Príprava druhého boja](docs/simulations/b7-keeper-entry.mjs) nadväzuje na víťazstvo nad Hydrou. Prešlo [36 580 porovnaní](docs/AUDIT_21.md#b71b--vstup-ku-keeperovi) vrátane zranení, odmien, poradia kariet a obnovy. Ďalej B7.1c pre akcie v súboji s Keeperom a výsledok rozdania 47. B7.1 ostáva otvorený.

Na dočasnej kópii s [B5.3b](https://github.com/future255-top/office-nightmare/commit/47c95d806fe1daee72264b4abf62e0c1050fdebc) a [B6.1b](https://github.com/future255-top/office-nightmare/commit/af3d7be80cb89c99003a28dbbd4117d077fb7965) prešlo 435 testov.

### B7.1a · prvý súboj

[Samostatný simulátor Hydry](docs/simulations/b7-hydra.mjs) prehrá úsek aj celý súboj z verzie pravidiel, čísla rozdania, prvej voľby záchrany a akcií. [Kontrola](docs/AUDIT_21.md#b71a--prehratie-hydry) prešla v 1 600 súbojoch pri 53 387 rozhodnutiach. Opravené spotrebovanie dávok ohňa po smrteľnom priamom zásahu karty Súčet hodnôt. Hra aj nasadenie ostávajú bez zmeny.

Pri kontrole so samostatnými vetvami [B5.3b](https://github.com/future255-top/office-nightmare/commit/47c95d806fe1daee72264b4abf62e0c1050fdebc) a [B6.1a](https://github.com/future255-top/office-nightmare/commit/95b1cb7ddeb2660ba6ae1881d867edf9ba13d439) prešlo 418 testov.

### Stav po B4

| Oblasť | Vytvorené / cieľ | Zmena od B3 |
|---|---|---|
| Príbeh | Scenár 19/19 (100 %), časti v súkromnej v21.0 4/19 (21 %) | Bez zmeny. Obe polovice 04 čakajú na prerobenie. |
| Hrateľná v21.0 | Bossovia 2/10 (20 %), záchrany v jednom prechode 2/7 (29 %) | Bez zmeny. Koniec po druhej odmene. |
| Hrdinovia v boji v21.0 | 4/10 hrdinov, 16/40 kariet, 4/10 pasívnych schopností, 4/10 ulti (po 40 %) | Bez zmeny. Profil má všetkých desať. |
| [Simulátor tímu](docs/BALANS_2.0.md#b31) | 10/10 hrdinov, 40/40 kariet, 10/10 pasívnych schopností a 10/10 ulti, 45/45 dvojíc, 120/120 trojíc (100 %) | Bez zmeny rozsahu. Pribudol spoločný koniec ťahu s bossom. |
| [Simulátor bossov](docs/simulations/b4/ODOVZDANIE.md) | 10/10 modelov a 35/35 príbehových názvov (100 %) | Na `v2-3d` pribudlo všetkých desať. Pri B3 bola na samostatnej vetve overená Hydra. Hodnoty 3 až 10 sú pracovné. |
| [Aktívny plán](BACKLOG.md#aktuálny-plán) | Q0 má 3/3, B1–B10 majú 9/20, Q1–Q14 majú 0/28 | Po B3 bolo 10/50. Pribudla Q1.0, následne uzavreté B4.1 a B4.2. Spolu 12/51 úloh (23,5 %). |

**Kvalita a rozsah.** Po prevzatí prešlo 305/305 testov B1–B4, 198/198 testov hry a kampaň. [Porovnanie s v21](docs/AUDIT_21.md#porovnanie-ťahov-s-modelmi) zahŕňa 63 838 ťahov prvých dvoch bossov. [Spoločný výpočet](docs/AUDIT_21.md#spoločný-koniec-ťahu-b3-a-b4) prešiel na 59 040 úvodných situáciách. Desať nadväzujúcich súbojov, obťažnosť pre ľudí a výsledná kvalita na telefóne zostávajú otvorené. Živý balans, vizuály a nasadenie sú bez zmeny.

**Po odovzdaní B4.** Hlavný chat prevzal [B4.1](https://github.com/future255-top/office-nightmare/commit/4e36872aa58b55672e8992879be9c630c03a64ab) od druhého a uzavrel B4.2. Tretí chat pracuje výhradne na `b5-economy`. [B5.2c](https://github.com/future255-top/office-nightmare/commit/e6ee967dafd9ebadd690c18e89c21928abb34978) prešiel 66/66 skúškami a [kontrolou vstupov](docs/AUDIT_21.md#kontrola-vstupov-b5) na oddelenej kópii.

### Príprava porovnania B4.2

Na vývojovej vetve je [zjednotený názov pasívnej schopnosti](https://github.com/future255-top/office-nightmare/commit/bc4a79d6dc5bcbc99507ed9b1c28d43c98a0062c) a [kontrolné rozdania v21](docs/AUDIT_21.md#kontrolné-rozdania-b42). Pri 500 rovnakých rozdaniach sa zopakovalo všetkých 12 výsledkov pôvodného auditu. Pribudla kontrola bez odmeny pri plnom zdraví a dva príklady s rozhodujúcou voľbou v boji. V živej hre sa nič nemenilo.

Doplnili sme [skúšky po vyradení](docs/AUDIT_21.md#keeper-po-vyradení-hrdinu). Pri dvoch vyradených na Hydre a plánovaní celého ťahu vyhrala pôvodná trojica 28 z 246 skúšok so zlepšením karty preživšieho. S Elixir vyhrala zostava v 358 zo 492 skúšok pri dvoch možnostiach náhrady. V tejto záťažovej vzorke sa mení aj zdravie a balík. [Q8.1](BACKLOG.md#q8) má objasniť presun HP ešte pred potvrdením zostavy.

[Náhľad zásahu](docs/AUDIT_21.md#náhľad-zásahu) na vývojovej vetve rozlišuje útok pri ukončení ťahu a po vybranej schopnosti. Ťuknutie na avízo pri prázdnom výbere ukazuje straty HP po štítoch a hroziaci pád. Pri výbere cieľa ešte chýba porovnanie strát pre každú možnosť. Tieto zmeny nie sú v súkromnej 21.0.

Na rozdaní 6 sme overili [prechod Keepera do druhej fázy](docs/AUDIT_21.md#keeperova-druhá-fáza). Pri poklese zo 69 na 68 HP sa zobrazí upozornenie. Aktuálny Nadčas za 5 každému sa nezosilní ani po obnovení pozície. V ďalšom ťahu je Posledný podpis za 11 každému a ďalších 8 držiteľovi. Oprava je iba na vývojovej vetve.

Prvé [porovnanie ťahov](docs/AUDIT_21.md#porovnanie-ťahov-s-modelmi) prešlo pri 7 242 skúšobných súbojoch Hydry a Keepera. Na dočasnej spoločnej kópii s [B4.1j](https://github.com/future255-top/office-nightmare/commit/490f42c44a1cb21f77dd870468eff71e8279690a) prešlo 291/291 testov simulátora. Konečné overenie po prevzatí je v [stave po B4](#stav-po-b4).

**Pred prevzatím B4.** Na samostatnej vetve tretieho chatu prešlo pri [B5.2a](https://github.com/future255-top/office-nightmare/commit/5d4536eee1bcd1c15d24c44693cc6d670dbdaea7) 46/46 testov ekonomiky a obnovy zdravia.

### Stav po B3

| Oblasť | Stav po B3 | Zmena od B2.3 |
|---|---|---|
| Príbeh | Scenár 19/19, v hre časti 01 až 04 z 19 | Bez zmeny. Obe polovice 04 treba prerobiť. |
| Súboje v súkromnej 21.0 | 2/10 bossov, 4/10 hrdinov, 16/40 kariet, 4/10 pasívok a 4/10 ulti | Bez zmeny. V jednom prechode sa dajú zachrániť dvaja zo siedmich. |
| [Schopnosti v simulátore](docs/BALANS_2.0.md#b31) | 10/10 pasívok, 10/10 ulti | Pribudli pravidlá pre všetkých desať hrdinov. Šesť sád je pracovných. |
| [Zostavy v simulátore](docs/BALANS_2.0.md#b32) | 45/45 dvojíc, 120/120 trojíc | Pribudli skúšky poradia, zranení, vyradenia a 49 porovnaní s výberom v21. |
| [Aktívny plán](BACKLOG.md#aktuálny-plán) | Q0 má 3/3, B1–B10 majú 7/20, Q1–Q14 majú 0/27 | 8/50 → 10/50 splnených úloh. Podiel úloh nevystihuje čas potrebný na dokončenie hry. |

**Kvalita.** Prešlo 75 testov simulátora B1–B3, 198 testov hry a kontrola kampane. B3 nemení klienta. Úspešnosť v celej kampani, nový Medzičas, tutorial a výslednú kvalitu na telefóne ešte treba overiť v ďalších blokoch.

**Pri uzavretí B3** bol na samostatnej vetve `b4-bosses` overený [prvý model Hydry](https://github.com/future255-top/office-nightmare/commit/3148fcb40d68dfe9d84a1827ecf1f52d6ceed0fb) (19/19 testov, bez zlúčenia).

### Rozsah k 31. 12. 2026 po B2.3

| Oblasť | Overený rozsah | Čo zostáva |
|---|---|---|
| Príbeh | [Scenár celej kampane](docs/8A_SCENAR_KAMPANE.md) a [19 plánovaných častí](docs/8A_PLAN_SCEN.md) | Vo v21 sú časti 01 až 04. Obe polovice 04 čaká prepracovanie. |
| Súboje | 2 z 10 bossov, 4 z 10 hrdinov, 16 zo 40 kariet | Šesť sád je v profiloch. Návrhy III sú iba v simulátore. |
| Záchrany | 7 prvých volieb, najviac 2 zo 7 záchran v jednom prechode v21 | Pokračovanie za druhou odmenou |
| Aktívny plán | Q0 má 3 z 3 úloh, B1–B10 majú 5 z 20, Q1–Q14 majú 0 z 27 | Súčet 8 z 50 počíta položky aktuálneho plánu. Rozsah jednotlivých úloh sa líši. |

**Rozdelenie práce po B2.3.** Hlavný chat prevzal B3 na `v2-3d`. Vedľajší chat dostal [zadanie pre bossov](docs/simulations/b4/README.md) na `b4-bosses`.

---

## Archív 1.x · Overený stav zdroja 27. 12. 2026

- Názov: Office Nightmares. Playtest: https://office-nightmare-playtest.dewybiscuit2.chatgpt.site
- Aktuálna verzia: v1.5 / Sites verzia 15, zdrojový commit 15238f0fa6207e3e17bf5ccb6a7f8b0a68f4b185; prístup public.
- Originálny zdroj: c224903db07cfd14e4254adf5fde3178b68e63ef, statický HTML/CSS/JS v dist/. Assets v dist/assets/ (grafika a audio), testy v tests/.
- 10 hrdinov: Aegis, Chronos, Ember, Elixir, Oracle, Nox, Volt, Hex, Nexus, Aurora. 70 kariet, 5 existujúcich kômb.
- 6 bossov: Excel Hydra, Report Wraith, Deadline Titan, Closing Colossus, Project Chimera, Audit Archon.
- Obtiažnosti easy/normal/hard (Ľahká/Stredná/Ťažká). Existujú perzistentný progres, odmeny, obchod s kúzlami, výbava, voľby udalostí, prológ a záchranné scény.
- Hydra od v0.6 používa jedno spoločné HP, štít a spoločný cyklus útokov. Tri hlavy zostali vo vizuáli; odstránené individuálne ovládanie a roly.
- Bojové UI od v0.7: HUD mimo bojovej scény, zväčšený boss, pevné rozmery kartu/bez kariet, kompletný text pasív pri výbere; engine a assety bez zmien.
- +4 HP od v0.8: voliteľný permanentný bonus po prvom víťazstve (udalosti levelov 1–5); kumulatívny max. +20 HP pre všetkých hrdinov vrátane rezerv a budúcich, aktuálne HP je plné na začiatku súboja. Profil schémy 6, migrácia ešte aktívneho starého bonusu, replay nepridáva bonus. UI ukazuje efektívne HP aj trvalý bonus.
- Od v0.9: po prehre retry, zmena tímu, mapa, obchod/výbava; opakované víťazstvo dá 18 % coinov (min. 15), žiadne nové permanentné odmeny. V hlavnom menu Nová hra s potvrdením kompletne resetuje lokálnu kampaň, ponechá nastavenie zvuku; bez potvrdenia nič nemaže.
- V0.9: 7/7 testov a verifikácia 300 kampaní PASS. Browser QA prehry Level 4 (320×568, 390×844, 510×936), retry/zmena tímu/obchod/mapa, reset a reload čistého profilu PASS. Fyzické mobilné zariadenie a širší vizuálny audit zostávajú v backlogu.
- Od v1.0: audit 30 WebP, 10 vložených JPEG a 14 MP3, všetkých 6 bossov a 9 hrdinov; statická náhradná bojová scéna pri zlyhaní atlasu/renderera, záložné obrázky mapy a príbehu, opakovateľné načítanie zvuku. Pôvodné médiá, engine a progres bez zmien. 8/8 testov a verifikácia 300 kampaní PASS; browser QA troch viewportov vrátane umelého výpadku atlasu. Hardvérové WebGL, fyzický mobil a subjektívny zvukový mix zatiaľ neoverené. Bod 11 dokončený; širší bod 06 otvorený.
- Od v1.1: Hrdinovia z menu/mapy a Detail pri výbere tímu; odomknuté rezervy, všetky efektívne štatistiky, pasíva, sedem kariet na hrdinu s rankom/odomknutím, existujúce kombá a nasadený predmet. Odkazy do existujúceho obchodu/výbavy s návratom na detail; rozpracovaná zostava a zvolená miestnosť zachované. Prezeranie nič neukladá, engine a profil v6 nezmenené. 9/9 testov a simulácie PASS; browser QA 3 viewportov vrátane zmeny výbavy, kúpy a návratu do boja. Fyzický mobil neoverený.
- Od v1.2: štvrtá karta Výbava v detaile, inventár s držiteľmi, náhľad pred/po/rozdiel všetkých 6 štatistík a straty pôvodného držiteľa. Potvrdené nasadenie, výmena, presun, odobratie; zrušenie alebo neúspešný zápis nič nemenia. Jeden predmet na hrdinu, unikátne predmety, profil v6, engine a ostatné mechaniky bez zmeny. 10/10 testov, 81 porovnaní a verifikácia 300 kampaní PASS. Browser QA troch viewportov vrátane zmeny výbavy rezervy a reálneho boja. Fyzický mobil neoverený.
- Od v1.3: NEW a perzistentné počítadlá nových hrdinov, predmetov, dostupných alebo naučených kúziel. Bez falošných upozornení zo starého save, bez duplicít po replay, upgrade alebo prezeraní. Potvrdenie prezretia v detaile, obchode a inventári, odolnosť voči chybe zápisu, reset s kampaňou; profil v6 s novým voliteľným unread. Balans a assety bez zmeny. 11/11 testov a verifikácia 300 kampaní PASS, browser QA 3 viewportov a reload. Fyzický mobil neoverený.
- Od v1.4: Oracle/Hex nové portréty a zadné idle/cast pózy (6 transparentných WebP), výrazne odlišné účesy, zachovaný pôvodný výtvarný štýl a farby kúziel. Pri chybe novej grafiky nezávislý návrat k pôvodnému vzhľadu. Profil, engine, schopnosti, progres, zvuk a staré assety vrátane príbehových scén nezmenené. 11/11 testov, verifikácia 300 kampaní PASS, browser QA 3 viewportov a reálne kombo Oracle/Hex. Nedostupné fotografie nepoužité; fyzický mobil a hardvérový WebGL neoverené.
- Od v1.5: Aurora, 7 kariet, Dawnlight a Rising Sun, odomknutie po Leveli 4 s Volt aj pre staré profily; NEW a permanentné HP, výbava a ranky fungujú. 3 WebP, idle/cast a fallback, 12/12 testov, 300 kampaní a browser QA PASS. Žiadne nové kombá zatiaľ.
- Bloky 01–03 dokončené (3/8); nasleduje 04.1 Combat Synergy. Voliteľné sloty odložené na audit v bloku 06.
- Ostatné otvorené požiadavky viď BACKLOG.md a ROADMAP.md.

- Neskorší vývoj vetvy 2.0 je v samostatnej [roadmape](ROADMAP_2.0.md).
