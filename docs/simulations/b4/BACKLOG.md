# B4.1 · Úlohy na vetve b4-bosses

- [x] **B4.1a · Excel Hydra** — samostatný [model](hydra.mjs), [testy](hydra.test.mjs) a porovnanie s kampaňou. [Výsledky](PROGRESS_2.0.md#hydra).
- [x] **B4.1b · Deadline Keeper** — [model](keeper.mjs) a [testy](keeper.test.mjs) pre obe fázy, energiu, presmerovanie, časovú pečiatku a pád spojenca. [Výsledky](PROGRESS_2.0.md#keeper).
- [x] **B4.1c · Inbox Overlord** — [pracovný model](inbox.mjs), [testy](inbox.test.mjs) a [vstupy pre simulátor ruky](PROGRESS_2.0.md#inbox). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1d · Dashboard Colossus** — [pracovný model](dashboard.mjs), [testy](dashboard.test.mjs) a [odovzdanie voľby cieľa](PROGRESS_2.0.md#dashboard). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1e · Query Architect** — [pracovný model](query.mjs), [testy](query.test.mjs) a [odovzdanie ruky a poradia akcií](PROGRESS_2.0.md#query). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1f · SAS Necromancer** — [pracovný model](sas.mjs), [testy](sas.test.mjs) a [odovzdanie účinkov, cien a cieľov](PROGRESS_2.0.md#sas). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1f.1 · Názvy schopností SAS** — päť jednoduchých slovenských názvov v modeli a avízach. [Porovnanie pred a po zmene](PROGRESS_2.0.md#sas).
- [x] **B4.1g · Meeting Puppeteer** — [pracovný model](meeting.mjs), [testy](meeting.test.mjs) a [odovzdanie poradia a dostupných akcií](PROGRESS_2.0.md#meeting). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1h · Grand Auditor** — [pracovný model](auditor.mjs), [testy](auditor.test.mjs) a [odovzdanie histórie schopností a štítov](PROGRESS_2.0.md#auditor). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1i · Hallucination Engine** — [pracovný model](hallucination.mjs), [testy](hallucination.test.mjs) a [odovzdanie voľby podvrhov, odolnosti a ceny](PROGRESS_2.0.md#hallucination). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1j · Corporate Nightmare** — [pracovný model](corporate.mjs), [testy](corporate.test.mjs) a [odovzdanie záznamu cieľa, KPI a voľby pri Druhých dverách](PROGRESS_2.0.md#corporate). Čísla čakajú na overenie obťažnosti.
- [x] **B4.1j.1 · Príbehové názvy** — [35 názvov desiatich bossov](PROGRESS.md#nazvy), analytická téma a väzba na dej. [Rozdiely voči kampani a overenie](PROGRESS_2.0.md#nazvy).
- [x] **Záverečný audit a príprava odovzdania B4.1** — [spoločné skúšky](PROGRESS_2.0.md#audit), [rozhranie pre názvy v21](v21/labels.mjs) a [pokyny na prevzatie](ODOVZDANIE.md).
- [ ] **Hlavný agent · prevzatie** — porovnať aktuálne SHA, zopakovať spoločné testy s `B4_MODELS=docs/simulations/b4/v21`, vyriešiť predvolenú cestu pre v21 a skontrolovať oba názvy vo výučbe. Až po prevzatí uzavrieť spoločnú B4.1 a dokončiť B4.2.

Pri poklese 39 → 21 HP sa ochrana Hydry preruší. Starší text na východiskovej vetve uvádzal štít 11. [Náhľad na v2-3d](https://github.com/future255-top/office-nightmare/blob/c8d3ea23554b27ec34ac08c2b5ae8fc9f5ad6325/v2/live/forecast.mjs) už pri 18/18 rozlišuje priame prerušenie a prerušenie ohňom. Vizuálnu kontrolu na telefóne ponechať hlavnému agentovi.

Pre spoločný simulátor zostáva zapojiť voľbu odhodenia pred hraním, overiť limit pri doberaní a odstránenie spamu pred miešaním. Pri meraní porovnať cenu stratenej karty s ušetrenými HP aj s menším počtom živých hrdinov.

Pri Dashboarde zostáva v spoločnom simulátore zapojiť cielenie kariet, zníženie energie a blok bonusu kombinácie. Preveriť súbeh s Požičaným časom, viacnásobné zásahy a karty III. Porovnať priame útoky na bossa s rozbíjaním jedného alebo oboch kryštálov pri rovnakých rozdaniach.

Pri Query treba pripojiť odloženie karty do konca ťahu a záznam straty HP po každej akcii. Pri rovnakých rozdaniach zmerať, ako často po DELETE chýba druhý útok na prerušenie ROLLBACK. Osobitne sledovať zostavy s jediným preživším a bez dostupnej ulti.

Pri SAS v spoločnom simulátore zapojiť cenu pred zaplatením karty, odstraňovanie účinkov a výber prisluhovača. Porovnať včasnú obranu s útokom na prisluhovačov pri rovnakých rozdaniach. Sledovať počet živých hrdinov aj ich HP pred druhou kuchynkou. Overiť súbeh so zľavami, úrovňou III a návrhom fragmentu SAS.

Pri Meeting Puppeteer zapojiť do spoločného simulátora zoznam hrateľných kariet a ulti po každej zmene energie a dobere. Zmerať, ako často je námietka možná pri jednom, dvoch a troch živých hrdinoch. Pri rovnakých rozdaniach porovnať obe poradia po druhej kuchynke. S hráčmi overiť zrozumiteľnosť avíz.

Pri Grand Auditorovi zapojiť náhľad opakovania pred potvrdením karty a odovzdávať kľúč aktívnej schopnosti aj po výmene. Zmerať, ako často je možné ochrániť štíty tromi rôznymi akciami pri rôznych zostavách a po páde spojenca. Preveriť súbeh s úrovňou III, fragmentom Auditora a bonusmi kombinácií.

Pri Hallucination Engine zapojiť voľbu pred hraním, výpočet ceny pred zaplatením a odolnosť pred štítom. Pri rovnakých rozdaniach porovnať úspešné, čiastočné a vynechané odhalenie. Overiť dostupnosť rôznych útokov, súbeh so zľavami a opakovaním dobratia. S hráčmi na telefóne preveriť čitateľnosť odrazu pri siedmich zobrazených kartách.

Pri Corporate Nightmare zapojiť záznam posledného aktívneho hrdinu, zvyšnú energiu a voľbu obrany na začiatku druhej fázy. Pri rovnakých rozdaniach porovnať počet preživších aj zostávajúce HP. Overiť, či je prerušenie Protokolu dostupné rôznym zostavám po tretej kuchynke. Pri integrácii preveriť prechod cez hranicu fázy až na nulu jedinou akciou, aby príbeh nadviazal aj pri okamžitej výhre.
