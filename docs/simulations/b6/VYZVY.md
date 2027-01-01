# B6.QA1 · 30 výziev

Pri každom bossovi sa všetky tri podarili naraz bez fragmentov pri pevnom rozdaní. Výsledok zahŕňa víťazstvo, neúspech, hranicu, opakovanie, návrat, JSON, samostatné prevzatie a zamietnutie cudzej alebo nezaslúženej odmeny. Odmeny sú pracovné varianty.

Hranicou je posledný krok pred výhrou a pri 27 cieľoch aj syntetické ukončenie pred rozhodujúcou odpoveďou. Pri prežití tímu, termíne a Nadčase používame sondy B4 s chýbajúcim hrdinom, ôsmym ťahom alebo nulovou energiou. Presné číselné prahy preverujú testy jednotlivých bossov. Náročnosť pri náhodnom rozdaní ani dostupnosť udalostí v klientovi z toho nevyplýva. Pre posledné dve trojice treba odovzdať aj dôkazy o akciách.

| ID | Výzva | Podmienka | Pracovná odmena | Test | Riziko |
|---|---|---|---|---|---|
| hydra-team | Bez straty kolegu | Vyhraj s tromi živými hrdinami. | +1 pri jednom cieli a troch živých | prešlo | Krehký tím |
| hydra-error | Chyba odstránená | Preruš Ochranu dát a vyhraj. | +1 proti štítu | prešlo | Skoré zabitie |
| hydra-defense | Dokonalá obrana | Úplne zablokuj všetky tri zásahy spoločného útoku a vyhraj. | +1 pri úplnom plošnom bloku | prešlo | Plošná obrana |
| keeper-deadline | Pred termínom | Vyhraj najneskôr v siedmom ťahu. | Presun energie na ťah 7 | prešlo | Dlhý boj |
| keeper-overtime | Bez nadčasov | Vyhraj bez jediného plošného Nadčasu. | Presun energie na ťah 2 | prešlo | Minutie energie |
| keeper-signature | Zodpovedná osoba | Úplne ochráň držiteľa Časovej pečiatky pred zosilneným zásahom a vyhraj. | Presun energie na ťah 3 | prešlo | Poradie aktérov |
| inbox-clean | Čisté vlákno | Pri jednej odpovedi odstráň odhodením kariet všetok spam a vyhraj. | Lacnejšia karta | prešlo | Chýba odhoditeľná karta |
| inbox-attachments | Všetky prílohy | Pri odpovedi na aspoň dvoch hrdinov si ponechaj všetky karty, zablokuj každý zásah a vyhraj. | Drahšia karta | prešlo | Plošná obrana |
| inbox-incident | Incident uzavretý | Odhoď kartu označeného hrdinu, na ňom úplne zablokuj Hlásenie o incidente a vyhraj. | Rovnaká cena | prešlo | Chýba karta cieľa |
| dashboard-filter | Falošný poplach | Rozbi aktívny filter práve pri avíze Filtra ohrozených a vyhraj. | +3 najvyššie HP | prešlo | Načasovanie filtra |
| dashboard-risk | Nulové riziko | Pri funkčnom kryštáli DAX úplne pokry všetky tri zásahy Miery rizika a vyhraj. | Rozdeliť 3 body | prešlo | Skoré zničenie DAX |
| dashboard-offline | Odpojený zdroj | Preruš Obnovu dát vyradením oboch kryštálov v prvej fáze a vyhraj. | +3 najnižšie HP | prešlo | Skorý prechod fázy |
| query-join | Zhodné kľúče | Úplne zablokuj oba podiely jedného INNER JOIN a vyhraj. | +3 po inom aktérovi | prešlo | Rozdelenie štítov |
| query-delete | Ani riadok nazmar | Zaži aspoň jeden DELETE, pri každom zablokuj aspoň 8 bodov a vyhraj. | +3 pri minutí energie | prešlo | Opakovaný DELETE |
| query-commit | COMMIT | Zastav DELETE a hneď v ďalšom ťahu preruš ROLLBACK dvoma útočnými akciami za sebou. Vyhraj. | +3 po ulti | prešlo | Dve akcie po sebe |
| sas-once | Bez opakovania | Štítom zastav Opakovaný výpočet ešte pred označením hrdinu a vyhraj. | Odstrániť obe opakovania | prešlo | Presný blok |
| sas-filled | Doplnená hodnota | Hrdinu s opakovaním ochráň pred zdražením kariet pri Chýbajúcej hodnote a vyhraj. | Uprednostniť postih ceny | prešlo | Treba najskôr dostať značku |
| sas-total | Čistý súčet | Pred Celkovým súčtom odstráň všetky obnovené záznamy, preži zásah a vyhraj. | Uprednostniť väzbu alebo kombo | prešlo | Poradie záznamov |
| meeting-vote | Hlas proti | Pri Tichom súhlase zapoj aspoň dvoch hrdinov, úplne zablokuj útok a vyhraj. | +2 štít neprítomnému tretiemu | prešlo | Dostupní aktéri |
| meeting-present | Plná prezenčka | Pri Povinnej účasti nech prehovoria všetci traja a nikto nestratí HP. Vyhraj boj. | +2 po účasti všetkých | prešlo | Všetci traja živí |
| meeting-objection | Mimo poradia | Keď chýba kvórum, úplne zastav predčasnú Zamietnutú námietku a vyhraj. | +2 po úplnom bloku | prešlo | Úmyselná strata kvóra |
| auditor-change | Zmena postupu | Keď si Auditor po správe pamätá dve schopnosti, použi pri kontrole aspoň dve rôzne schopnosti bez opakovania. Ochráň cieľ pred vyradením a vyhraj. | Presun k prvému | prešlo | Druhý cyklus |
| auditor-proof | Úplný spis | Pri Nedostatku dôkazov použi tri rôzne schopnosti, úplne ochráň všetkých troch hrdinov a vyhraj. | Presun k nehrajúcemu | prešlo | Tri schopnosti aj obrana |
| auditor-clean | Bez výhrad | V každom kole cyklu použi aspoň jednu schopnosť. Záverečná správa musí byť bez pochybení, jej cieľ musí prežiť a tím vyhrať. | Presun k poslednému | prešlo | Každý ťah cyklu |
| hallucination-clock | Sekunda navyše | Označ falošnú kartu podľa hodín v prvej fáze a pri dvojitej projekcii obe kópie. Vyhraj. | Druhá karta | prešlo | Treba obe fázy |
| hallucination-change | Nečakaný ťah | Po naučenom útoku zasiahni počas Naučeného vzorca inou kartou bez opakovania naučených útokov a vyhraj. | Najlacnejšia karta | prešlo | Rozdanie útočných kariet |
| hallucination-price | Cena za pravdu | Pri Cene ilúzie zaplať príplatok, zahraj ešte jednu bežnú kartu, udrž cieľ nažive a vyhraj. | Posledná karta | prešlo | SAS môže odpustiť príplatok |
| corporate-sign | Podpis ostáva | Po Ľudskej chybe nech posledný aktér prežije cielený Prepočet rizika na seba. Vyhraj. | Presun 5 zo štítu ≥8 | prešlo | Presmerovanie rizika |
| corporate-stop | Výnimka z pravidla | Preruš Ochranný protokol stratou aspoň 18 HP bossa za ťah a vyhraj. | Presun 5 na prázdny štít | prešlo | Horenie môže zabiť skôr |
| corporate-door | Dvere pre všetkých | Pri Druhých dverách zablokuj časť útoku. Všetky zasiahnuté ciele musia prežiť. Vyhraj. | Presun 5 pri HP ≤50 % | prešlo | Dvere sú len raz |
