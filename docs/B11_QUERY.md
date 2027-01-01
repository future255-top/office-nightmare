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
