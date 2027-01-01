# B6 · Fragmenty moci a dobrovoľné výzvy

## Pravidlá práce pre ďalšie podbloky B6

- Približne každých 60 sekúnd stručne oznámiť aktuálny krok a prípadnú prekážku. Na správu „Stav?“ odpovedať hneď a pokračovať v pôvodnej úlohe.
- Dodržať povinné načítanie podľa [zadania](README.md) a pravidiel projektu. Ďalšie súbory a časti dokumentácie čítať len podľa potreby. Pri zhodných identifikátoroch súborov neopakovať analýzu nezmeneného kódu.
- Pracovať po malých overiteľných podblokoch. Počas vývoja spúšťať cielené skúšky. Pred dokončením vždy vykonať všetky predpísané regresie. Výpisy obmedziť na počty, zlyhania a údaje potrebné na opravu.
- Zachovať kvalitu aj pri úspore času a tokenov. Pred zásahom overiť zálohu vstupného SHA na GitHube. Aktualizovať štyri miestne dokumenty. Pred zápisom overiť SHA a rozsah zmien, vytvoriť jeden commit a posunúť iba `b6-fragments` s očakávaným SHA a `force: false`. Na GitHube skontrolovať výsledok.
- Výsledky komunikovať stručne. Oddeliť overené správanie od pracovných návrhov a pripojiť odkaz na commit, testy, otvorené otázky a ďalší krok.

## 1. 1. 2027 · B6.QA6 · Integrácia a odovzdanie

[Odovzdanie](ODOVZDANIE.md) obsahuje postup, rozhrania a súbory na prevzatie. Overených 29 výsledkov B7 bez výbavy a návrat cez B5.

Prešlo 4/4 cielených skúšok, 429/429 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Balík uzavretý. Ďalšiu prácu prideľuje hlavný agent.

## 1. 1. 2027 · B6.QA5 · Príprava merania

[Meranie](MERANIE.md) rozlišuje použitie, nevyužitú príležitosť, priamy efekt a rozdiel voči kontrole pre desať fragmentov.

Prešlo 12/12 cielených skúšok, 425/425 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA6 · Integrácia a odovzdanie.

## 1. 1. 2027 · B6.QA4 · Dávkové skúšky

10 020 deterministických syntetických postupností, každá prehratá dvakrát. Bez rozdielu, duplicity, straty alebo porušenia vlastníctva.

Prešlo 3/3 cielených skúšok, 413/413 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA5 · Príprava merania.

## 1. 1. 2027 · B6.QA3 · Odolnosť ukladania

Izolovaný denník B6 kontroluje identitu, poradie a obnovenie z posledného platného záznamu. Odmieta aj duplicitné hlásenie aktivácie.

Prešlo 7/7 cielených skúšok, 410/410 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA4 · Dávkové skúšky.

## 1. 1. 2027 · B6.QA2 · Kombinácie fragmentov

Overených 176 zostáv s odmenami, z toho 130 pred finále a 46 ďalších iba pri návrate. B6 odmieta nebezpečné súčty štítov.

Prešlo 7/7 cielených skúšok, 403/403 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA3 · Odolnosť ukladania.

## 1. 1. 2027 · B6.QA1 · Audit všetkých 30 výziev

[Tabuľka výziev](VYZVY.md) obsahuje 30 overených podmienok, pracovné odmeny aj riziká.

Prešlo 11/11 cielených skúšok, 396/396 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA2 · Kombinácie fragmentov.

## 1. 1. 2027 · B6.2j · Corporate Nightmare

Overených 30/30 výziev. Podpis, prerušenie protokolu a obrana dverí sa dajú spojiť v jednom víťazstve.

Prešlo 6/6 cielených skúšok, 385/385 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.QA1 · Audit všetkých 30 výziev.

## 1. 1. 2027 · B6.2i · Hallucination Engine

Overených 27/30 výziev. Hráč rozozná jednu aj dve kópie, zmení naučený útok a zaplatí príplatok pred ďalšou kartou.

Prešlo 6/6 cielených skúšok, 379/379 testov B6, 305/305 testov B1 až B4 s profilmi v21 a tri kontroly kampane. Ďalej B6.2j · Corporate Nightmare.

## 31. 12. 2026 · B6.2h overené v simulátore

Hotových je 24 z 30 dobrovoľných výziev. Grand Auditor si pamätá dve schopnosti aj po uzavretí správy. Pri pevnom rozdaní tím splnil všetky tri výzvy v dvanástich kolách bez fragmentov. Aegis zostali 3 HP, Chronosovi 20 a Ember 16.

Prešlo 11/11 nových skúšok, 373/373 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md).

## 31. 12. 2026 · B6.2g overené v simulátore

Hotových je 21 z 30 dobrovoľných výziev. Meeting Puppeteer zmenil poradie programu po hlasovaní jedinej hrdinky. Tím tak splnil všetky tri výzvy v jednom jedenásťkolovom boji bez fragmentov. V prvých šiestich kolách nestratil ani bod HP.

Prešlo 10/10 nových skúšok, 362/362 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md).

## 31. 12. 2026 · B6.2f overené v simulátore

Hotových je 18 z 30 dobrovoľných výziev. Proti SAS Necromancerovi stačilo pri pevnom rozdaní desať kôl bez fragmentov. V prvom cykle tím ochránil označeného hrdinu a zničil záznam, v druhom zastavil už samotné označenie.

Prešlo 8/8 nových skúšok, 352/352 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md).

## 31. 12. 2026 · B6.2e overené v simulátore

Hotových je 15 z 30 dobrovoľných výziev. Zhodné kľúče, Ani riadok nazmar a COMMIT sa podarili v jednom deväťťahovom boji bez fragmentov. Tím zabránil trom vymazaniam karty a dvakrát prerušil ROLLBACK.

Prešlo 12/12 nových skúšok, 344/344 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md).

## 31. 12. 2026 · B6.2d overené v simulátore

Hotových je 12 z 30 dobrovoľných výziev. V jednom osemťahovom boji tím rozbil filter pri jeho avíze, nechal DAX zosilniť Mieru rizika a až potom prerušil Obnovu dát. Výzvy Falošný poplach, Nulové riziko a Odpojený zdroj sa dajú spojiť bez fragmentov.

Prešlo 8/8 nových skúšok, 332/332 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md).

## 31. 12. 2026 · B6.2c overené v simulátore

Hotových je 9 z 30 dobrovoľných výziev. Aegis, Chronos a Ember v jednom osemťahovom boji splnili Čisté vlákno, Všetky prílohy a Incident uzavretý. Na prvú vlnu spamu odpovedali odhodením karty, na ďalšiu úplným blokom bez odhodenia.

Prešlo 8/8 nových skúšok, 324/324 B6, 305/305 B1 až B4 s profilmi v21 a všetky tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md).

## 31. 12. 2026 · B6.2b overené v simulátore

Hotových je 6 z 30 dobrovoľných výziev. Aegis, Chronos a Ember v jednom [sedemťahovom boji](keeper-challenges.test.mjs) splnili Pred termínom, Bez nadčasov aj Zodpovedná osoba. Pri pevných rozdaniach stačili základné karty I a ulti Aegis bez fragmentov.

[Pracovné odmeny](PROGRESS_2.0.md) odomknú voľbu načasovania jedného bodu energie. Presun z prvého na druhý ťah pri rovnakej dvojici kariet zabránil plošnému Nadčasu. Prešlo 17/17 nových skúšok, 316/316 B6, 305/305 B1 až B4 a tri kontroly kampane. Otvorená je užitočnosť jednotlivých termínov v celých kampaniach.

## 31. 12. 2026 · B6.2a overené v simulátore

Hotové sú 3 z 30 dobrovoľných výziev. Aegis, Chronos a Ember v jednom [päťťahovom boji](hydra-challenges.test.mjs) splnili Bez straty kolegu, Chyba odstránená aj Dokonalá obrana. Použili základné karty I a pevné rozdania bez fragmentov. Ďalší test doplnil pri návrate dve chýbajúce výzvy bez druhého fragmentu.

[Pravidlá pre B7](PROGRESS_2.0.md) vyžadujú potvrdenú výhru. Odmenu možno prevziať raz za výzvu v kampani. Podmienené posilnenie protiútoku z 3 na 4 je pracovný návrh. Prešlo 16/16 nových testov, 299/299 B6, 305/305 B1 až B4 a tri kontroly kampane. Klient, živý balans a spoločné súbory ostali bez zmeny.

## 31. 12. 2026 · B6.1v overené v simulátore

[Audit desiatich fragmentov](slot-audit.test.mjs) preveril 176 rôznych zostáv vrátane prázdnej. Pri 933 spôsoboch výberu sa po obnove každého kroku zhodovalo poradie aktivácií aj stav boja. Prešlo 7/7 nových skúšok, 283/283 B6, 305/305 B1 až B4 a tri kontroly kampane.

[Porovnanie slotov](PROGRESS_2.0.md) zahŕňa 9 168 dvojťahových skúšok pri postupe a 42 240 pri návratoch. Pri priorite obrany druhý slot pri postupe znížil stratu HP v 22 z 32 skupín. Tretí pomohol v 7 z 32, pri návratoch v 35 zo 40. Pre ďalšie meranie navrhujem jeden slot po Keeperovi, druhý po Dashboarde a tretí skúšať samostatne pri návratoch po finále. Načasovanie a vplyv na obťažnosť celých bojov ostávajú otvorené. Živý balans sa nemenil.

## 31. 12. 2026 · B6.1u overené v simulátore

[Corporate Nightmare](effects.mjs) pri návrate po finále umožňuje raz za boj presunúť 1 až 4 body štítu medzi dvoma živými hrdinami. Presun a prenos karty cez Meeting možno potvrdiť spoločne. Boss odpovie raz. Ak vlastník karty padne alebo boj skončí, presun zostáva platný a Meeting sa nespotrebuje.

Všetkých desať fragmentov už funguje v zostavách do troch slotov. Prešlo 276/276 testov B6 vrátane [18 nových](corporate-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Porovnanie pre B7](PROGRESS_2.0.md) zahŕňa 11 040 presunov pri návratoch ku všetkým desiatim bossom. Otvorené ostáva odporúčanie počtu slotov a pracovný limit presunu.

## 31. 12. 2026 · B6.1t overené v simulátore

[Hallucination Engine](effects.mjs) môže raz za boj zopakovať posledné úspešné dobratie v aktuálnom ťahu. Berie reálne karty z vrchu balíka. Hráč si môže najprv uvoľniť miesto alebo zmeniť poradie výmenou cez Inbox. Čiastočný úspech fragment spotrebuje. Ak sa nezmestí žiadna karta, možnosť zostane dostupná.

Prešlo 258/258 testov B6 vrátane [18 nových](hallucination-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. Z prvých deviatich fragmentov vzniklo 130 zostáv do troch slotov vrátane prázdnej. V 37 z nich bol Hallucination Engine. [Výsledky pre B7](PROGRESS_2.0.md) zahŕňajú 15 910 prípadov dobratia a opravu obnovy starého záznamu.

## 31. 12. 2026 · B6.1s overené v simulátore

[Grand Auditor](effects.mjs) pridá raz za boj každému živému hrdinovi 2 body štítu po tretej rôznej schopnosti v ťahu. Ak je to prvý štít tímu, Dashboard pridá prvému živému ďalšie 3 body. Ulti sa počíta raz. Výmena cez Inbox a prenos cez Meeting počet schopností nemenia.

Prešlo 240/240 testov B6 vrátane [16 nových](auditor-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. Z 93 zostáv z prvých ôsmich fragmentov do troch slotov vrátane prázdnej obsahuje 29 Auditora. V [skúške s Tepelnou poistkou](PROGRESS_2.0.md) Hydra s Auditorom pokryli všetky tri zásahy už pri dvoch slotoch. O celkovom počte slotov rozhodnú až širšie merania.

## 31. 12. 2026 · B6.1r overené v simulátore

[Meeting Puppeteer](effects.mjs) prenesie jednu nezahranú kartu na prvé miesto ďalšej ruky aj v kombináciách. Hráč si ju vyberie pred odpoveďou bossa. Po výmene cez Inbox môže vybrať získanú kartu. Ak vlastník padne alebo boj skončí, prenos sa nespotrebuje.

Prešlo 224/224 testov B6 vrátane [14 nových](meeting-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. Zo 64 zostáv s najviac tromi zo siedmich podporovaných fragmentov vrátane prázdnej obsahuje 22 Meeting. [Kontroly pre B7](PROGRESS_2.0.md) zahŕňajú 11 880 prípadov poradia kariet. Počet slotov aj vplyv prvého miesta na obťažnosť ostávajú otvorené.

## 31. 12. 2026 · B6.1q overené v simulátore

[SAS Necromancer](effects.mjs) skracuje prvý nový postih tímu o jeden ťah aj v kombináciách. Po odpovedi bossa sa najprv vyhodnotí protiútok Hydry. Ak boj pokračuje, SAS môže skrátiť postih ešte pred pridelením energie. Až v ďalšom ťahu môže Dashboard posilniť nový štít Aegis.

Prešlo 210/210 testov B6 vrátane [13 nových](sas-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Skúšky pre B7](PROGRESS_2.0.md) zahŕňajú 42 zostáv z prvých šiestich fragmentov do troch slotov vrátane prázdnej. V 16 z nich je SAS. Jeho využiteľnosť v závere kampane a počet slotov zostávajú otvorené.

## 31. 12. 2026 · B6.1p overené v simulátore

[Query Architect](effects.mjs) funguje aj v zostavách s Hydrou, Keeperom, Inboxom a Dashboardom. Pri prvom priamom útoku, ktorý spotrebuje štít bossa, zníži po celej akcii jeho zostávajúce HP najviac o 3. Samotná pasívka Volt ani protiútok Hydry bonus nespotrebujú.

Prešlo 197/197 testov B6 vrátane [15 nových](query-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Skúšky pre B7](PROGRESS_2.0.md) zahŕňajú všetkých 26 zostáv z prvých piatich fragmentov do troch slotov vrátane prázdnej. V 11 z nich je Query. Počet slotov aj sila bonusu zostávajú otvorené do meraní obťažnosti.

## 31. 12. 2026 · B6.1o overené v simulátore

[Inbox](effects.mjs) umožňuje jednu bezplatnú výmenu v prvom ťahu aj v kombináciách s Hydrou, Keeperom a Dashboardom. Náhľad neodhalí náhradu. Výmena zachová energiu, nabitie ulti aj štíty. Oracle a Dashboard môžu reagovať až na skutočné dobratie a získanie štítu.

Prešlo 182/182 testov B6 vrátane [11 nových](inbox-loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Porovnanie pre B7](PROGRESS_2.0.md) zahŕňa všetkých 15 zostáv z prvých štyroch fragmentov do troch slotov vrátane prázdnej. V siedmich zostavách je Inbox. Počet slotov v hre zostáva otvorený.

## 31. 12. 2026 · B6.1n overené v simulátore

[Hydra, Keeper a Dashboard](effects.mjs) fungujú spolu vo všetkých ôsmich zostavách vrátane prázdnej. Pri Chybe vzorca za 13 posilní Dashboard štít za 10 na presný úplný blok. Hydra potom vráti 3 body. Pri štíte za 9 chýba aj po posilnení jeden bod a Hydra ostáva pripravená.

Prešlo 171/171 testov B6 vrátane [12 nových](trio.test.mjs), 305/305 spoločných testov B1 až B4 a všetky tri kontroly kampane. [Výsledky a príklad pre B7](PROGRESS_2.0.md) ukazujú aj vplyv poradia hrdinov. Zatiaľ je overená jedna trojica. Odporúčaný počet slotov zostáva otvorený.

## 31. 12. 2026 · B6.1m overené v simulátore

[Hydra a Keeper](effects.mjs) fungujú v jednom boji. Keeper pridá bod energie iba pri štarte. Hydra vráti najviac tri body po prvom úplnom bloku, aj keď tím zablokuje tri zásahy naraz. Každý fragment má vlastný záznam o použití. Obnova z JSON neprehrá účinky a odpoveď bossa sa vyhodnotí raz.

Prešlo 159/159 testov B6 vrátane [13 nových](loadout.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Porovnanie štyroch zostáv](PROGRESS_2.0.md) ukázalo aj situáciu, keď nevyužitá energia oddiali pasívku Chronosa. Zatiaľ je overená jedna dvojica. Počet slotov v hre ostáva otvorený.

## 31. 12. 2026 · B6.1l overené v simulátore

[Výber pred bojom](slots.mjs) podporuje porovnanie jedného, dvoch a troch slotov. Po Keeperovi možno z dvojice Hydra a Keeper vytvoriť iba jednu dvojicu. Tretí slot vtedy nepridá ďalšiu možnosť. Z deviatich fragmentov pred finále vznikne 36 dvojíc a 84 trojíc. Pri návrate so všetkými desiatimi je to 45 dvojíc a 120 trojíc.

Prešlo 146/146 testov B6 vrátane [11 nových](slots.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Výsledky a rozhranie pre B7](PROGRESS_2.0.md) pokrývajú výber a obnovu. Boj zatiaľ používa jeden fragment. Počet slotov aj termín ich odomknutia zostávajú otvorené.

## 31. 12. 2026 · B6.1k overené v simulátore

**Oprava odhadu** je pracovný účinok [fragmentu Corporate Nightmare](effects.mjs). Po výhre nad Architektom môže hráč pri návrate k porazenému bossovi raz za súboj presunúť 1 až 4 body štítu medzi dvoma živými hrdinami. Presun potvrdí pri ukončení ťahu. Zachová celkovú ochranu a nemení záznam posledného aktéra.

Prešlo 135/135 testov B6 vrátane [13 nových](corporate.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a skúšky návratu](PROGRESS_2.0.md). Pracovné účinky má 10 z 10 fragmentov. Vybavenie dvoch alebo troch fragmentov a 30 výziev ešte čakajú na overenie.

## 31. 12. 2026 · B6.1j overené v simulátore

Vybavený fragment [Hallucination Engine](effects.mjs) umožní raz za súboj dobrovoľne zopakovať posledné úspešné dobratie navyše v aktuálnom ťahu. Berie ďalšie karty z vrchu balíka. Pri plnej ruke alebo prázdnom balíku ostáva nepoužitý. Pri čiastočnom úspechu sa spotrebuje.

Prešlo 122/122 testov B6 vrátane [13 nových](hallucination.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7, Oracle a miesto pre spam](PROGRESS_2.0.md). Pracovné účinky má 9 z 10 fragmentov.

## 31. 12. 2026 · B6.1i overené v simulátore

Vybavený fragment [Grand Auditora](effects.mjs) po tretej rôznej schopnosti v jednom ťahu pridá raz za súboj každému živému hrdinovi 2 body štítu. Hodnota je pracovná. Všetky tri schopnosti môže použiť aj jediný hrdina. Ulti sa počíta raz bez ohľadu na počet zásahov.

Prešlo 109/109 testov B6 vrátane [14 nových](auditor.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a porovnanie s Tepelnou poistkou](PROGRESS_2.0.md). Pracovné účinky má 8 z 10 fragmentov.

## 31. 12. 2026 · B6.1h overené v simulátore

Vybavený fragment [Meeting Puppeteera](effects.mjs) dovolí na konci ťahu odložiť jednu nezahranú kartu na začiatok ďalšieho rozdania. Pracovný limit je jeden úspešný prenos za súboj. Ak vlastník karty pri odpovedi bossa padne, fragment zostane k dispozícii.

Prešlo 95/95 testov B6 vrátane [13 nových](meeting.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a dôsledky poradia pri DELETE](PROGRESS_2.0.md). Pracovné účinky má 7 z 10 fragmentov.

## 31. 12. 2026 · B6.1g overené v simulátore

Vybavený fragment [SAS Necromancera](effects.mjs) raz za súboj skráti prvý nový postih tímu o ťah. Opakovaný výpočet zasiahne ešte raz. Pri jednoťahovom postihu účinok zanikne pred ďalším ťahom. Pôvodný zásah aj blok zostávajú zachované.

Prešlo 82/82 testov B6 vrátane [13 nových](sas.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7, rozsah postihov a zmena cieľa pri Celkovom súčte](PROGRESS_2.0.md). Pracovné účinky má 6 z 10 fragmentov.

## 31. 12. 2026 · B6.1f overené v simulátore

Vybavený fragment [Query Architecta](effects.mjs) pri prvom priamom útoku, ktorý spotrebuje aspoň jeden bod štítu bossa, po skončení akcie odoberie najviac 3 HP. Štít môže pôvodný zásah aj úplne pohltiť. Pri obídení štítu ostáva bonus k dispozícii. Hodnota a spôsob zásahu sú pracovné.

Prešlo 69/69 testov B6 vrátane [13 nových](query.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a výsledky](PROGRESS_2.0.md). Pracovné účinky má 5 z 10 fragmentov.

## 31. 12. 2026 · B6.1e overené v simulátore

Vybavený fragment bossa [Dashboard Colossus](effects.mjs) pridá raz za súboj 3 body k prvému skutočne získanému štítu. Pri cielenej ochrane dostane bonus zvolený hrdina. Pri súčasnej ochrane viacerých ho dostane prvý živý príjemca v poradí zostavy. Nulový prírastok bonus nespotrebuje.

Prešlo 56/56 testov B6 vrátane [12 nových](dashboard.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. V 6 048 porovnaniach tímovej ochrany sa oproti B3 posilnil vždy práve jeden štít. [Pravidlá a rozhranie pre B7](PROGRESS_2.0.md). Pracovné účinky majú 4 z 10 fragmentov.

## 31. 12. 2026 · B6.1d overené v simulátore

Vybavený fragment [Inbox Overlorda](effects.mjs) umožní v prvom ťahu raz zadarmo vymeniť bežnú kartu za vrchnú kartu balíka. Pôvodná karta ide naspodok. Náhľad, prázdny balík ani neplatný výber možnosť nespotrebujú. Výmena funguje aj pri siedmich kartách a nemení spam bossa.

Prešlo 44/44 testov B6 vrátane [10 nových](inbox.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a výsledky](PROGRESS_2.0.md). Pracovné účinky majú 3 z 10 fragmentov.

## 31. 12. 2026 · B6.1c overené v simulátore

[Hydra a Keeper](effects.mjs) majú prvé dva pracovné účinky. Vybavená Hydra pri prvom úplnom bloku v súboji vráti spolu 3 body poškodenia aj pri viacerých zablokovaných zásahoch. Vybavený Keeper dá 1 energiu navyše pri začatí súboja. Obnova pokračuje s už započítaným účinkom.

Prešlo 34/34 testov B6 vrátane [15 nových](effects.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a výsledky](PROGRESS_2.0.md). Overená je mechanika oboch fragmentov. Ich vplyv na obťažnosť ostáva otvorený.

## 31. 12. 2026 · B6.1b overené v simulátore

Po prvej potvrdenej výhre nad Keeperom sa odomkne jeden prázdny slot. Pred ďalším súbojom si hráč môže vybrať Hydru, Keepera alebo iný už získaný fragment. Zmena nahradí pôvodnú voľbu a zachová všetky vlastníctva. Pri návrate k skoršiemu bossovi aj po obnove zostane výber zachovaný.

Prešlo 19/19 [testov B6](fragments.test.mjs) vrátane ôsmich nových, 305/305 spoločných testov B1 až B4 a všetky tri kontroly kampane. V tomto kroku sa overoval samotný výber.

## 31. 12. 2026 · B6.1a overené v simulátore

Prvé potvrdené víťazstvo nad každým z desiatich bossov pridá jeho fragment raz za kampaň. Opätovný priechod zachová všetkých desať pôvodných záznamov. Remíza s Keeperom pri rozdaní 47 ponechá hráčovi iba dovtedy získané fragmenty.

[Model](fragments.mjs) a [testy](fragments.test.mjs) fungujú samostatne bez B5. Prešlo 11/11 skúšok B6, 305/305 spoločných skúšok B1 až B4 aj kontrola kampane. [Podrobnosti a rozhranie pre B7](PROGRESS_2.0.md).

## Ďalší krok

**B6.2i · Hallucination Engine.** Overiť rozpoznanie kópie podľa hodín, zmenu naučeného vzorca a cenu ilúzie vrátane dvojitej projekcie. Ďalšie úlohy sú v [miestnom zozname](BACKLOG.md).
