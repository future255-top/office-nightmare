# B11.9 · Query Architect

## B11.9a · Výber po výhre nad Dashboard Colossom

Po potvrdení odmeny v stave `dashboardDone` vráti `queryTeams(p)` všetky povolené trojice. Zo siedmich hrdinov je pri plnej dostupnosti 35 možností. Ak niekto v predchádzajúcom boji padol, musí ďalší boj vynechať, kým existuje dosť náhradníkov. Životy, úrovne a výbava sa priraďujú podľa ID hrdinu.

- `previewQuery(p, team, changes)` overí zostavu, výmenu neaktívnej karty a zmeny už objavených kombinácií. Neukáže budúcu ruku ani útok.
- `confirmQuery(storage, p, team, changes)` uloží výber aj poradie členov. Až v stave `queryOpening` sprístupní `queryEntry(p)` prvú ruku, zásobu a oznámenie. Hráč má päť energií, päť kariet v ruke a štyri v zásobe. Po načítaní sa rozdanie nezmení.
- Návrat do poslednej kuchynky ukáže stratu štvrtej záchrany a príslušnej voľby. Staré potvrdenie sa po vstupe do piateho súboja odmietne.

| Zmluva | HP bossa | INNER JOIN na každého | DISTINCT pred kartami na každého |
|---|---:|---:|---:|
| Home Office | 140 | 9 | 8 |
| Pracovný deň | 156 | 11 | 9 |
| Nadčasy | 161 | 12 | 9 |

Obidva útoky označia na začiatku dvoch hrdinov s najvyšším aktuálnym zdravím. Pri zhode rozhodne poradie v tíme. Zaokrúhľuje sa zásah na každého zvlášť. Pôvodný simulátor si ponecháva limit 156.

[Skúšky prvého rozdania](../v2/campaign/test-query-opening.mjs) pokrývajú 105 vstupov troch zmlúv so všetkými trojicami, 35 porovnaní rozdaní s modelom a 512 predpovedí variantu a cieľov na Pracovnom dni. Ďalšie skúšky overujú všetkých sedem trás prvej záchrany, vyradenie Ember po skutočnej výhre, poškodený zápis a návrat z piateho boja. Kontrola závislostí prebieha v Node so zástupnými modulmi klienta.

## B11.9b · Boj a porovnanie s D5

[Pravidlá](../v2/live/query-rules.mjs) a [spoločné pohyby B7](simulations/b7-query-actions.mjs) prehrajú boj od uzamknutého rozdania. Druhá fáza sa začína pri najviac 78 HP na začiatku ťahu. Zásah počas ťahu nezmení už oznámenú fázu.

- INNER JOIN rozdelí 22 alebo 26 medzi dvoch hrdinov. Oslabenie sa odpočíta pred rozdelením. Ak ostane jediný živý hrdina, druhý podiel prepadne.
- DISTINCT (5a) má namiesto bežného spojenia základ 9 na každého označeného hrdinu. Hra sleduje rôznych vlastníkov zahraných kariet. Po prvej, druhej a tretej rôznej postave klesne základ na 7, 5 a 3. Opakovanie rovnakej postavy ani ulti ho ďalej neznížia.
- DELETE za 16 alebo 19 odloží poslednú kartu ďalšieho rozdania na jeden ťah. Zablokovanie aspoň 8 bodov tomu zabráni. Pri jedinej karte zostáva ruka použiteľná.
- ROLLBACK za 12 alebo 15 vráti najviac 10 alebo 14 HP zo straty počas hráčskych akcií. Dve po sebe potvrdené akcie s reálnym úbytkom HP liečenie zastavia. Viac úderov jednej karty je jediná akcia. Horenie a odraz sa nevracajú.
- Pri zmene cieľa môže Query Architect ešte raz skúsiť rovnaký cieľ, pokiaľ je vhodný. Aj plošný útok spotrebuje túto príležitosť. Pri ďalšom útoku sa zachová prestávka v presmerovaní.

[Automatické skúšky](../v2/campaign/test-query-combat.mjs) pokrývajú 40 kariet a desať ulti na troch zmluvách. Na Pracovnom dni sa 35 tímov pri štyroch rozdaniach zhodlo s D5 vo výhre, HP, ťahoch, oznámených aj vykonaných útokoch, presmerovaniach, kombináciách a ulti. Zo 140 priebehov bolo 97 výhier, 45 bojov s DISTINCT a spolu 328 presmerovaní. Skúšky pracujú so spoločnými účinkami kariet.

| Zmluva | Výhry z 35 pri jednom priechode | Priemer ťahov |
|---|---:|---:|
| Home Office | 35 | 11,43 |
| Pracovný deň | 22 | 12,80 |
| Nadčasy | 13 | 12,54 |

Druhé meranie použilo jedno východisko kampane (47), prvú záchranu Elixir a priemernú automatickú stratégiu. Zahŕňa rozdiely v zdraví po štvrtom boji. Neurčuje úspešnosť ľudí ani samostatný vplyv HP bossa. Hodnoty zmlúv zostávajú zachované.

## B11.9c · Uloženie a piata záchrana

- `commitQuery(storage, p, move)` ukladá potvrdené akcie. `currentQuery(p)` obnoví aj odloženú kartu po DELETE, záznam poškodenia počas ROLLBACK, aktérov DISTINCT a následné cielenie. Neúspešný hlavný zápis nepohne záložnými kópiami.
- Po prehre `queryRetryOptions(p)` poskytne povolené zostavy. Pri zadaní tímu a voliteľnej zmeny výbavy vráti aj zoznam pomoci. `['retry', team, changes, help]` potvrdí jeden nový pokus. Voľby sú bez pomoci, HP pri chýbajúcom zdraví, jedna vybavená karta v päťkartovej ruke alebo jedna energia navyše počas prvých dvoch ťahov. Zdravie sa odvodzuje zo štvrtej výhry. Pomoc sa nehromadí.
- Remíza vráti rovnaké rozdanie a zachová objavy. Potvrdená výhra otvorí `free5`, obnoví životy, zaznamená zranenia a zachráni piateho hrdinu podľa trasy. V evidencii je osem hrdinov. Nový člen nemá spätne zásluhu za výhru.
- `queryVictory(p)` poskytne výsledok a vybavenie skutočnej víťaznej trojice. `queryRewards(p)` ponúkne oprávnené karty na II. Po úspešnom `commitQueryReward(storage, p, choice)` sa pozícia presunie do `queryDone` so štyrmi vylepšeniami za päť výhier. Tretia výhra viedla do kuchynky.
- [Návrat do kuchynky](B11_KITCHEN.md) ukáže obidve dotknuté kapitoly, záchrany a vylepšenia. `queryClaim(p)` odlišuje skoršiu a aktuálnu voľbu. Pri nezmenenej oprávnenosti sa obnovia obidve odmeny bez ďalšieho výberu. Záznam predošlého boja zostáva oddelený od nového.

[Kontroly postupu](../v2/campaign/test-query-path.mjs) overujú aj remízu odrazom, výhru s inou zostavou po prehre, výpadok zrkadlovej kópie, odmietnutie zápisu pri rozhodujúcej karte a návrat po dvoch odmenách. [Kontrola závislostí](../v2/campaign/check-platform.mjs) prechádza od Hydry až po piatu odmenu a späť do kuchynky na troch zmluvách. Bez vizuálnych zmien, reálneho mobilného testu alebo nasadenia.
