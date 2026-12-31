# B4.1 · Zmeny

## 31. 12. 2026 · B4.1 · Audit a odovzdanie

- [Spoločný audit](audit.test.mjs) doplnil štyri testy pre desať bossov. [Kontrola s B3](check-heroes.mjs) porovnáva spracovanie rovnakého útoku a obrany na zadaných zostavách.
- [Vstup pre v21](v21/labels.mjs) umožňuje porovnať Hydru a Keepera s historickými názvami bez zásahu do schválených názvov, bojových výpočtov a klienta.
- [Odovzdanie](ODOVZDANIE.md) zaznamenáva rozdiely vetiev, príkazy na zopakovanie, rozsah skúšok aj ďalšie kroky hlavného agenta.

## 31. 12. 2026 · B4.1j.1

- [Kontrola príbehových názvov](PROGRESS.md#nazvy) zahŕňa všetkých 10 bossov. V modeloch a očakávaniach testov sa zmenilo 20 názvov. Query Architect si ponecháva tri príkazy SQL.
- Architektov útok Ľudská chyba a jednorazová Chyba modelu pri Druhých dverách prepájajú záznam o rozhodnutí s chybným záverom.
- [Porovnanie voči 490f42c](PROGRESS_2.0.md#nazvy) potvrdilo zhodu bojových výpočtov. Hrateľná verzia naďalej zobrazuje Trojitý výdych a Posledný podpis.

## 31. 12. 2026 · B4.1j

- [Corporate Nightmare](corporate.mjs) spája voľbu posledného aktívneho hrdinu, hospodárenie s energiou a prerušenie štítu. Pri Druhých dverách môže náraz zachytiť jeden hrdina alebo celý tím.
- [19 testov](corporate.test.mjs) preveruje aj 595 priebehov prechodu do finále, 1 512 kombinácií pre Rastúce KPI a 76 320 prípadov obrany pri dverách. Pri smrteľnom horení náhľad už nevyžaduje voľbu.
- [Príklady z rozdaní 3 a 4](PROGRESS_2.0.md#corporate) dokladajú účinok poradia kariet, štítov a prerušenia. Všetkých desať modelov má testy. Spoločná kontrola a meranie obťažnosti zostávajú otvorené.

## 31. 12. 2026 · B4.1i

- [Hallucination Engine](hallucination.mjs) pridáva do skúšky rozpoznania kópie kariet, na jeden ťah sa učí odolávať opakovaným útokom a potom zdraží prvú bežnú kartu.
- [18 testov](hallucination.test.mjs) preveruje voľby pri nule až piatich kartách, hranicu 89 a 88 HP, zaokrúhľovanie, štít, príplatok aj ukončenie boja.
- [Odovzdanie](PROGRESS_2.0.md#hallucination) ukazuje, ako odhaliť podvrh a prečo pri rovnakej cene môže slabší útok spôsobiť viac poškodenia. Klient, živý balans aj ostatné modely ostali bez zmien.

## 31. 12. 2026 · B4.1h

- [Grand Auditor](auditor.mjs) sleduje opakovanie schopností, odoberá ochranu pred plošným útokom a posilňuje správu podľa počtu prehreškov.
- [19 testov](auditor.test.mjs) preveruje históriu, zmeny kariet, hranicu 85 a 84 HP, poradie odobratia štítov a odrazu aj koniec boja.
- [Odovzdanie](PROGRESS_2.0.md#auditor) ukazuje vplyv poradia troch kariet a obranu proti odstráneniu štítov. Predchádzajúce modely, klient aj živý balans ostali bez zmien.

## 31. 12. 2026 · B4.1g

- [Meeting Puppeteer](meeting.mjs) má pracovný model hlasovania, prednosti hrdinov na porade a rastúcej sily diskusie. Náhľad ukazuje poradie ďalších útokov a pri diskusii chýbajúci štít.
- [18 testov](meeting.test.mjs) preveruje obe poradia, hranicu 77 a 76 HP, dostupnosť akcií, sólo hru, oslabenie, presmerovanie a ukončenie boja.
- [Odovzdanie](PROGRESS_2.0.md#meeting) obsahuje porovnanie kariet z kampane a hranice overenia. Predchádzajúce modely, klient a živý balans ostali bez zmien.

## 31. 12. 2026 · B4.1f.1

- [SAS Necromancer](sas.mjs) používa v avízach názvy Opakovaný výpočet, Stĺpec navyše, Spojenie tabuliek, Duplicitné riadky a Celkový súčet.
- [Kontrola](PROGRESS_2.0.md#sas) potvrdila zhodné výsledky boja po premenovaní. Interné kľúče a balans zostali bez zmien.

## 31. 12. 2026 · B4.1f

- [SAS Necromancer](sas.mjs) má pracovný päťťahový cyklus. Sleduje makro, príplatok za karty, spojenie účinkov, privolanie prisluhovačov a avízo záverečného útoku.
- [18 testov](sas.test.mjs) preveruje dva cykly, hraničné hodnoty štítov, trvanie účinkov, cenu karty, odstránenie účinku, ciele, fázy a ukončenie súboja.
- [Odovzdanie](PROGRESS_2.0.md#sas) porovnáva rovnakú ochranu v dvoch rôznych ťahoch. Predchádzajúce modely, klient aj živý balans ostali bez zmien.

## 31. 12. 2026 · B4.1e

- [Query Architect](query.mjs) má pracovný model spoločného zásahu, dočasného odstránenia karty a prerušiteľnej obnovy HP.
- [17 testov](query.test.mjs) zahŕňa dva cykly útokov, blokovanie 7 a 8 bodov, poradie akcií, všetky dvojice HP živého bossa pri liečení a koniec boja.
- [Odovzdanie](PROGRESS_2.0.md#query) obsahuje dva príklady s kartami z kampane a hranice overenia. Predchádzajúce modely, klient aj živý balans ostali bez zmien.

## 31. 12. 2026 · B4.1d

- [Dashboard Colossus](dashboard.mjs) má pracovný model dvoch samostatných cieľov popri bossovi, ich ochrany a obnovy. Pri 40 % HP sa od ďalšieho avíza mení tretia akcia.
- [15 testov](dashboard.test.mjs) zahŕňa štíty, poradie zásahov, prerušenie opravy, zmenu fázy, porážku a remízu.
- [Odovzdanie](PROGRESS_2.0.md#dashboard) obsahuje porovnanie štyroch volieb cieľa a vstupy pre spoločný simulátor. Klient, predošlé modely a živý balans ostali bez zmien.

## 31. 12. 2026 · B4.1c

- [Inbox Overlord](inbox.mjs) má pracovný dvojfázový model s dočasným spamom, plošným útokom a označením cieľa podľa úvodnej ruky.
- [15 testov](inbox.test.mjs) preveruje aj všetkých 126 päťkartových výberov základnej trojice, krátku ruku, zmenu fázy a ukončenie súboja.
- [Odovzdanie](PROGRESS_2.0.md#inbox) opisuje vstupy, voľbu odhodenia a hranice testov. Predchádzajúce modely a hráčska verzia zostali bez zmien.

## 31. 12. 2026 · B4.1b

- [Deadline Keeper](keeper.mjs) počíta obe fázy, presmerovanie Tlaku, účinok zostatku energie a držiteľa Podpisu.
- Oba modely používajú [spoločný výpočet](turn.mjs) horenia, blokov, straty HP, odrazu a výsledku boja. Pravidlá ochrany ostávajú v [Hydre](hydra.mjs).
- Pribudlo [19 testov Keepera](keeper.test.mjs). Pôvodných 19 testov Hydry prešlo bez úprav. [Checkpoint](PROGRESS_2.0.md#keeper) uvádza hranice merania a kontrolované rozdania.

## 31. 12. 2026 · B4.1a

- Pribudol [nezávislý model Excel Hydry](hydra.mjs). Oddeľuje avízo, skutočný zásah, zablokované poškodenie a výsledný štít bossa.
- [19 testov](hydra.test.mjs) porovnáva výpočty s kampaňou a pevnými očakávaniami. Pokrývajú aj prerušenie ochrany, smrteľné horenie, odraz a remízu.
- [Checkpoint](PROGRESS_2.0.md#hydra) obsahuje zálohu, príklad vstupu a výsledky. Zápis sa týka iba `docs/simulations/b4/`. Hra, balans, uloženia aj nasadenie ostali bez zmien.
