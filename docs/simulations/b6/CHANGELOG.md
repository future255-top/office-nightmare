# B6 · História zmien

## 1. 1. 2027 · B6.QA6 · Integrácia a odovzdanie

- [Odovzdanie](ODOVZDANIE.md) obsahuje postup, rozhrania a súbory na prevzatie. Overených 29 výsledkov B7 bez výbavy a návrat cez B5.

## 1. 1. 2027 · B6.QA5 · Príprava merania

- [Meranie](MERANIE.md) rozlišuje použitie, nevyužitú príležitosť, priamy efekt a rozdiel voči kontrole pre desať fragmentov.

## 1. 1. 2027 · B6.QA4 · Dávkové skúšky

- 10 020 deterministických syntetických postupností, každá prehratá dvakrát. Bez rozdielu, duplicity, straty alebo porušenia vlastníctva.

## 1. 1. 2027 · B6.QA3 · Odolnosť ukladania

- Izolovaný denník B6 kontroluje identitu, poradie a obnovenie z posledného platného záznamu. Odmieta aj duplicitné hlásenie aktivácie.

## 1. 1. 2027 · B6.QA2 · Kombinácie fragmentov

- Overených 176 zostáv s odmenami, z toho 130 pred finále a 46 ďalších iba pri návrate. B6 odmieta nebezpečné súčty štítov.

## 1. 1. 2027 · B6.QA1 · Audit všetkých 30 výziev

- [Tabuľka výziev](VYZVY.md) obsahuje 30 overených podmienok, pracovné odmeny aj riziká.

## 1. 1. 2027 · B6.2j · Corporate Nightmare

- Overených 30/30 výziev. Podpis, prerušenie protokolu a obrana dverí sa dajú spojiť v jednom víťazstve.

## 1. 1. 2027 · B6.2i · Hallucination Engine

- Overených 27/30 výziev. Hráč rozozná jednu aj dve kópie, zmení naučený útok a zaplatí príplatok pred ďalšou kartou.

## 31. 12. 2026 · B6.2h

- [Grand Auditor](auditor-challenges.mjs) overuje poradie schopností aj cez hranicu správy a odlišuje odobratý štít od bloku. Odmeny menia rozdelenie štítu za tretiu rôznu schopnosť.
- [Skúšky](auditor-challenges.test.mjs) pokrývajú prvý priechod, návrat, obnovu a jednorazové odmeny. Zmeny ostali v simulátore B6.

## 31. 12. 2026 · B6.2g

- [Meeting Puppeteer](meeting-challenges.mjs) zohľadňuje kvórum, úľavu pre jednotlivých rečníkov a predčasnú námietku. Vybraná odmena chráni vlastníka prenesenej karty.
- [Skúšky](meeting-challenges.test.mjs) pokrývajú prvý priechod, návrat, obnovu a jednorazové odmeny. Zmeny ostali v simulátore B6.

## 31. 12. 2026 · B6.2f

- [SAS Necromancer](sas-challenges.mjs) má tri výzvy. Po prevzatí odmeny možno vyhradiť fragment na opakovanie, náklady alebo spojenie účinkov.
- [Skúšky](sas-challenges.test.mjs) pokrývajú prvý priechod, návrat, obnovu a jednorazové odmeny. Zmeny ostali v simulátore B6.

## 31. 12. 2026 · B6.2e

- [Query Architect](query-challenges.mjs) získal tri výzvy a voliteľné podmienky pre jediný bonus za najviac 3 HP. Základná voľba pri štíte bossa zostáva dostupná.
- [Skúšky](query-challenges.test.mjs) pokrývajú prvý priechod, návrat, obnovu a jednorazové odmeny. Zmeny ostali v simulátore B6.

## 31. 12. 2026 · B6.2d

- [Dashboard Colossus](dashboard-challenges.mjs) získal tri výzvy a výber príjemcov bonusu pri tímovej ochrane. Bonus ostáva 3 body spolu.
- [Skúšky](dashboard-challenges.test.mjs) pokrývajú prvý priechod, návrat, obnovu a jednorazové odmeny. Zmeny ostali v simulátore B6.

## 31. 12. 2026 · B6.2c

- [Inbox Overlord](inbox-challenges.mjs) získal tri výzvy a voliteľný filter ceny pri prvej výmene. Spoločná kontrola odpovedí overuje skutočné ciele, bloky a stratu HP.
- [Skúšky](inbox-challenges.test.mjs) pokrývajú prvý priechod, návrat, obnovu a jednorazové odmeny. Zmeny ostali v simulátore B6.

## 31. 12. 2026 · B6.2b

- [Deadline Keeper](keeper-challenges.mjs) vyhodnocuje výhru do siedmeho ťahu, vyhnutie sa plošnému Nadčasu a krytie držiteľa Časovej pečiatky. [Evidencia výziev](challenges.mjs) zachová aj splnenia a odmeny Hydry.
- [Simulátor zostáv](effects.mjs) umožní pred bojom presunúť Keeperov jediný bod energie na odomknutý ťah. Prvý ťah ostáva predvolený. Obnova kontroluje zvolený ťah aj to, či už hráč bod dostal.
- [Sedemnásť nových testov](keeper-challenges.test.mjs) zahŕňa víťazstvo so základnou trojicou, 54 kontrol štítu a spoločné použitie s Hydrou a Meetingom. [Výsledky a príklad pre B7](PROGRESS_2.0.md) platia iba pre simulátor.

## 31. 12. 2026 · B6.2a

- [Excel Hydra](hydra-challenges.mjs) má tri dobrovoľné výzvy. [Evidencia kampane](challenges.mjs) rozlišuje získanie fragmentu, splnenie úlohy a prevzatie odmeny. Pri návrate možno doplniť chýbajúce úlohy.
- [Simulátor zostáv](effects.mjs) použije prevzatú odmenu len s vybaveným fragmentom Hydry. Pri splnení jednej alebo viacerých podmienok zosilní jediný protiútok z 3 na 4 body.
- [Šestnásť skúšok](hydra-challenges.test.mjs) zahŕňa víťazstvo bez vylepšení, rozdiel medzi smrteľným a nesmrteľným horením, odraz, obnovu aj opakovanie. [Výsledky pre B7](PROGRESS_2.0.md) oddeľujú otestované správanie a otvorený balans.

## 31. 12. 2026 · B6.1v

- [Porovnanie slotov](slot-audit.mjs) meria dva úvodné ťahy so štartovacou trojicou aj so zostavou s Oracle. Pri rovnakých vstupoch porovnáva obranu a útok od prázdnej výbavy po tri sloty.
- [Sedem skúšok](slot-audit.test.mjs) kontroluje poradie volieb a aktivácií, obnovu po každom kroku, dostupnosť, využitie aj výber zostavy bez znalosti konkrétneho poradia balíka.
- [Výsledky a návrh pre ďalšie merania](PROGRESS_2.0.md) rozlišujú prvý postup a návraty. Pravidlá účinkov, klient a živý balans ostali bez zmeny.

## 31. 12. 2026 · B6.1u

- [Oprava odhadu v zostavách](effects.mjs) presunie existujúci štít pred odpoveďou bossa. Spoločná voľba s Meetingom overí aj kartu pred potvrdením. Náhľad neodhalí ďalšie rozdanie.
- [Osemnásť nových testov](corporate-loadout.test.mjs) preverilo všetkých desať návratov, súbeh s ostatnými fragmentmi, voľbu pri Druhých dverách aj obnovu po výhre, prehre a remíze. [Kontrola prípravy](loadout.test.mjs) vylučuje Corporate z bežného postupu.
- [Príklad pre B7](PROGRESS_2.0.md) ukazuje presun štítu, protiútok Hydry a prenos karty pri jedinom ukončení ťahu. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1t

- [Hallucination Engine v zostavách](effects.mjs) zopakuje skutočný počet dobratých kariet do limitu ruky a balíka. Náhľad oznámi iba počet. Potvrdenie znova overí pokus, ťah, poradové číslo dobratia a dostupné miesto.
- [Osemnásť nových testov](hallucination-loadout.test.mjs) pokrýva aj výmenu medzi náhľadom a potvrdením, prenos čerstvej karty, zľavu Oracle a počítanie schopností. Obnova odmietne záznam z iného ťahu aj pri rovnakom počte zahraných kariet.
- [Kontrola kombinácií](loadout.test.mjs) povoľuje prvých deväť fragmentov do troch slotov. [Príklad pre B7](PROGRESS_2.0.md) ukazuje zmenu poradia po výmene cez Inbox. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1s

- [Grand Auditor v zostavách](effects.mjs) počíta rôzne schopnosti v ťahu a odovzdá B4 aj opakovania. Pri obnove overí vlastníkov, počty kariet, ťah ulti a použitie Dashboardu. Ak boj ukončí bonus Query, ďalší štít sa nepridelí.
- [Šestnásť nových testov](auditor-loadout.test.mjs) zahŕňa súbeh bonusov, opakované karty, výmenu a prenos, obnovu po vyradení hrdinu aj remízu. [Kontrola podporovaných kombinácií](loadout.test.mjs) povoľuje prvých osem fragmentov do troch slotov.
- [Príklad pre B7](PROGRESS_2.0.md) porovnáva rovnakú postupnosť kariet a ulti pri jednom až troch slotoch. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1r

- [Meeting v zostavách](effects.mjs) pri potvrdení znova kontroluje kampaň, pokus, ťah a aktuálnu ruku. Prenos vyhodnotí po protiútoku Hydry a skrátení postihu cez SAS, pred novým štítom Dashboardu.
- [Štrnásť nových testov](meeting-loadout.test.mjs) pokrýva aj odmietnutie odloženej karty, smrť vlastníka, posledný zásah, zľavu Oracle a DELETE. [Kontrola podporovaných kombinácií](loadout.test.mjs) povoľuje prvých sedem fragmentov do troch slotov.
- [Príklad pre B7](PROGRESS_2.0.md) ukazuje výmenu, prenos a obnovu bez ďalšej odpovede bossa. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1q

- [SAS v zostavách](effects.mjs) skracuje postih až po protiútoku Hydry. Poradie nezávisí od výberu slotov. Smrteľný protiútok zabráni spotrebovaniu SAS aj posilneniu nového štítu.
- [Trinásť nových testov](sas-loadout.test.mjs) preverilo aj príplatok za kartu, oba postihy Dashboard Colossa, Cenu ilúzie a obnovenie uloženého súboja. [Kontrola podporovaných kombinácií](loadout.test.mjs) povoľuje prvých šesť fragmentov do troch slotov.
- [Rozhranie pre B7](PROGRESS_2.0.md) zachováva samostatné časy aktivácií vrátane účinkov na hranici ťahov. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1p

- [Query](effects.mjs) používa rovnaké pravidlo bonusu v pôvodnom jednom slote aj pri kombináciách. Ak akcia poskytne tímu štít a zároveň zasiahne štít bossa, Dashboard aj Query si zaznamenajú vlastné použitie.
- [Pätnásť nových testov](query-loadout.test.mjs) pokrýva aj pasívku a ulti Volt, výmenu Inboxu, kombinácie s Hydrou a obnovu pri dobití štítu. [Kontrola povolených zostáv](loadout.test.mjs) teraz zahŕňa prvých päť fragmentov do troch slotov.
- [Príklad pre B7](PROGRESS_2.0.md) používa štít získaný Hydrou v treťom ťahu. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1o

- [Výmena Inboxu](effects.mjs) používa spoločné pravidlá pre pôvodný jeden slot aj nové zostavy. Pri viacerých slotoch kontroluje aj ID pokusu. Náhľad a zamietnutie vrátia dôvod bez nového stavu.
- [Jedenásť nových testov](inbox-loadout.test.mjs) preverilo aj plnú ruku, zľavu Oracle, prípravu štítu Dashboardu, protiútok Hydry, energiu Keepera a pôvodné rozdanie pre Inbox Overlorda. [Kontrola nepodporovaných zostáv](loadout.test.mjs) teraz povoľuje prvé štyri fragmenty do troch slotov.
- [Príklad pre B7](PROGRESS_2.0.md) ukazuje obnovu medzi výmenou a zahraním karty. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1n

- [Dashboard](effects.mjs) posilňuje prvý získaný štít aj vo dvojici a trojici s Hydrou a Keeperom. Výber cieľa je spoločný s pôvodným jedným slotom.
- Pri jednom vyhodnotení môže Hydra odpovedať na blok a Dashboard následne posilniť nový štít Aegis. Záznam zachová obe udalosti s príslušnými ťahmi. Pri obnove sa odmietne rozpor medzi oznámenou aktiváciou a jej uloženým časom.
- [Dvanásť nových testov](trio.test.mjs) a [kontroly podporovaných kombinácií](loadout.test.mjs) pokrývajú prvú trojicu. [Porovnanie pre B7](PROGRESS_2.0.md) sa týka simulátora. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1m

- [Spoločný boj Hydry a Keepera](effects.mjs) používa rovnaké pravidlá štartu a odpovede bossa ako pôvodný jeden slot. Uložený stav rozlišuje kampaň, pokus, výber a ťah použitia každého fragmentu.
- [Trinásť nových testov](loadout.test.mjs) pokrýva aj tri úplné bloky v jednom ťahu, pohltenie protiútoku štítom, remízu, ukončenie boja pred ďalším rozdaním a oba kompatibilné profily v21.
- [Rozhranie pre B7](PROGRESS_2.0.md) prijíma v tejto skúške iba Hydru, Keepera, ich dvojicu alebo prázdny výber. Ostatné fragmenty zostávajú použiteľné jednotlivo cez pôvodné rozhranie. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1l

- [Výber zostavy](slots.mjs) pre jeden až tri sloty prijíma pôvodnú voľbu a ukladá samostatný výber. Pred bojom možno vymeniť celú zostavu. Pri odmietnutí zostáva predošlá voľba zachovaná.
- Príprava a [boj](effects.mjs) používajú rovnakú kontrolu návratu k porazenému bossovi. Fragment Architekta je dostupný iba po výhre nad ním pri takomto návrate.
- [Jedenásť nových testov](slots.test.mjs) overilo aj 58 368 výberov s obnovou z JSON. [Porovnanie pre B7](PROGRESS_2.0.md) zatiaľ neurčuje počet slotov pre hru. Súbeh účinkov, klient a živý balans ostali bez zmeny.

## 31. 12. 2026 · B6.1k

- [Corporate Nightmare](effects.mjs) uzatvára desať pracovných účinkov. Oprava odhadu umožní pri dobrovoľnom návrate po finále prerozdeliť existujúci štít. Každý nový pokus vyžaduje vlastný identifikátor.
- [Trinásť nových testov](corporate.test.mjs) zahŕňa 240 porovnaní s B3 a B4, 6 936 prípadov plošného útoku Hydry a voľbu pri Druhých dverách. [Všeobecná kontrola](effects.test.mjs) odmieta chýbajúci kontext návratu.
- [Výsledky a rozhranie pre B7](PROGRESS_2.0.md) platia pre simulátor s jedným slotom. B4, B5, klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1j

- [Hallucination Engine](effects.mjs) umožní v tom istom ťahu raz zopakovať úspešné dobratie. Zachová poradie balíka, pôvodnú zľavu Oracle a miesto pre spam. Náhľad neodhalí karty.
- [Trinásť nových testov](hallucination.test.mjs) zahŕňa 1 121 číselných prípadov aj poslednú ruku vyradeného tímu. [Kontrola nepodporovaného fragmentu](effects.test.mjs) teraz používa Corporate Nightmare.
- [Rozhranie a výsledky pre B7](PROGRESS_2.0.md) platia pre simulátor. Modely B4, klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1i

- [Grand Auditor](effects.mjs) pridá tímu štíty po tretej rôznej schopnosti v ťahu. Boss aj fragment čítajú rovnaký zoznam akcií. Opakovanie sa naďalej ráta do prehreškov.
- [Štrnásť nových testov](auditor.test.mjs) zahŕňa všetkých 120 trojíc a porovnanie troch zásahov pri Nedostatku dôkazov. [Kontrola nepodporovaného fragmentu](effects.test.mjs) teraz používa Hallucination Engine.
- [Výsledky, rozhranie a príklad pre B7](PROGRESS_2.0.md) platia pre simulátor. Modely B4, klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1h

- [Meeting Puppeteer](effects.mjs) umožní prenos karty pri potvrdenom ukončení ťahu. Náhľad neodhalí ďalšie rozdanie. Fragment sa spotrebuje iba pri úspechu.
- [Trinásť nových testov](meeting.test.mjs) vrátane 22 230 kombinácií výberu a poradia kariet. [Kontrola nepodporovaného fragmentu](effects.test.mjs) teraz používa Auditora.
- [Príklad pre B7](PROGRESS_2.0.md) vysvetľuje miesto karty, poradie doberania aj obnovu. Modely B4, klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1g

- [Fragment SAS Necromancera](effects.mjs) skracuje prvý nový postih o ťah. Zachová prvú dávku Opakovaného výpočtu aj prípadné ďalšie zdraženie karty. Pri obnove sa riadi uloženým ťahom aktivácie.
- [Trinásť nových testov](sas.test.mjs) vrátane 3 888 číselných prípadov a porovnania celého cyklu s fragmentom aj bez neho. [Kontrola nepodporovaného fragmentu](effects.test.mjs) teraz používa Meeting.
- [Výsledky a pracovné rozhodnutia](PROGRESS_2.0.md) sa týkajú iba simulátora. Modely B4, klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1f

- [Query Architect](effects.mjs) pridá raz za súboj poškodenie priamo do HP po útoku, ktorý zasiahol štít. Zachová pôvodné vyhodnotenie všetkých zásahov Volt aj počítanie akcií pre ROLLBACK.
- [Trinásť nových testov](query.test.mjs) vrátane 9 084 číselných prípadov. [Výsledky](PROGRESS_2.0.md) platia pre simulátor. Klient, živý balans a nasadenie ostali bez zmeny.
- [Miestne pravidlá práce](PROGRESS.md) upravujú priebežné správy, reakciu na „Stav?“, rozsah čítania a stručné výpisy pri zachovaní záloh, dokumentácie, bezpečného zápisu a úplných regresií.

## 31. 12. 2026 · B6.1e

- [Dashboard Colossus](effects.mjs) posilní prvý kladný štít v súboji o 3. Aj pri tímovej karte alebo ulti sa bonus uplatní iba raz.
- Nové funkcie pre karty a ulti používajú výsledok B3. [Dvanásť testov](dashboard.test.mjs) overilo aj súbeh s Nexus, Oracle, Elixir a Aegis, odstránenie ochrany Auditorom a obnovu súboja.
- [Výsledky](PROGRESS_2.0.md) platia pre simulátor. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1d

- [Fragment Inbox Overlorda](effects.mjs) umožňuje jednu bezplatnú výmenu v prvom ťahu. Náhrada zachová pozíciu v ruke. Karta vrátená naspodok balíka stratí prípadnú zľavu Oracle.
- [Desať nových testov](inbox.test.mjs) overilo aj vlnu jednej alebo dvoch správ podľa fázy, zmenenú ruku medzi náhľadom a potvrdením a návrat po obnove. [Výsledky](PROGRESS_2.0.md) zahŕňajú 9 144 výmen v deväťkartovom balíku.
- Zmena je obmedzená na simulátor B6. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1c

- [Bojové účinky](effects.mjs) vyhodnocujú vybavený fragment Hydry alebo Keepera raz za súboj. Prázdny slot zachováva pôvodné správanie B3 a B4.
- Spúšťač Hydry používa počet úplných blokov z jediného spoločného výpočtu. Jej protiútok rešpektuje štít pri zásahu, odraz, obnovu kryštálov, liečenie a prechod do ďalšej fázy. Keeper pridá energiu pred prvou kartou.
- [15 nových testov](effects.test.mjs) zahŕňa 200 porovnaní s desiatimi modelmi B4 a 2 688 kombinácií plošného útoku. [Výsledky](PROGRESS_2.0.md) platia pre simulátor. Klient, živý balans a nasadenie ostali bez zmeny.

## 31. 12. 2026 · B6.1b

- [Jeden slot](fragments.mjs) sa odomkne získaním fragmentu Keepera. Pred bojom možno vybrať alebo vymeniť jeden vlastnený fragment. Opakovaná voľba ani návrat k porazenému bossovi nevytvoria druhý slot.
- Zachovaná kompatibilita so stavmi B6.1a. [Osem nových testov](fragments.test.mjs) overilo aj zmenu počas boja, chybnú obnovu a výber z inej kampane. [Výsledky](PROGRESS_2.0.md) zahŕňajú všetky dvojice platných výberov.
- Bez bojových účinkov, zmien klienta, živého balansu či nasadenia.

## 31. 12. 2026 · B6.1a

- [Evidencia fragmentov](fragments.mjs) prideľuje jeden fragment na bossa a kampaň po prvom potvrdenom víťazstve. Uchováva poradie prvých výhier a vysvetľuje výsledok každej platnej udalosti.
- [Skúšky](fragments.test.mjs) pokrývajú všetkých desať bossov, remízu pri rozdaní 47, opakovanie, obnovu, novú kampaň aj poškodenú históriu. [Výsledky](PROGRESS_2.0.md) zahŕňajú aj spoločné regresie a pôvodnú kampaň.
- Bez bojových účinkov, slotov, výziev či ďalších odmien. Klient, živý balans a nasadenie ostali bez zmeny.
