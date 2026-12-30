# A4.5b · Spoločné efekty a voľné umiestnenie na bojisku

30. 12. 2026 · Vývojová vetva `v2-3d` · Záloha `backup/v2-before-a45b-animation-548022f0`

## Pravidlo pre všetky ďalšie bojové animácie

Jedno kúzlo môže použiť viac kariet a postáv. Platí to aj pre ulti, pasívky, útoky bossov, obranu a reakcie. Pri ďalšej karte najprv vyberieme existujúci pohyb a nastavíme zdroj, ciele, silu a časovanie. Nový pohyb pridáme iba pre nový druh účinku. Nevyrábame varianty pre konkrétne dvojice, poradie postáv, rohy obrazovky ani posledný úder.

Nová postava potrebuje vlastnú kresbu a raz definované miestne body na tele. Dlaň, čeľusť, oko, jadro alebo predmet sledujú danú pózu. Do súradníc scény ich prenesieme podľa aktuálnej polohy tela. Samostatný zdroj môže byť kdekoľvek na bojisku. Po vypustení si projektil pamätá miesto odletu. Pripojená reťaz alebo lúč sleduje pohybujúci sa bod. Pri páde ostávajú kĺby pripojené podľa stavby tela.

## Čo sa opravilo

| Pôvodná väzba | Aktuálne riešenie |
| --- | --- |
| Kód karty vyberal kresbu aj pohyb konkrétnej postavy. | [Katalóg motívov](../v2/live/motifs.mjs) zachováva východiskové priradenia starých kariet. [Prehrávač](../v2/live/party.mjs) vie ten istý efekt spojiť s vlastným gestom ďalšieho pôvodcu. |
| Poradie v zostave určovalo polohu na obrazovke, ukotvenie kúzla alebo obranu. | [Poloha a kotvy](../v2/live/space.mjs) oddeľujú účastníka súboja od jeho výtvarného podkladu a polohy v osiach X a Y. [Dotyk](../v2/live/input.mjs) pri presune používajú karty aj ulti rovnako. |
| Zásah či podpora mohli sledovať pôvodný zámer útoku alebo postavu na predpokladanom mieste. | [Príjemcovia](../v2/live/presentation.mjs) vychádzajú zo skutočného priebehu ťahu. Zachováva sa presmerovanie, viac cieľov, čiastočný aj úplný blok a vyradenie. |
| Snímky efektov sa duplikovali pre ďalšie pozície. | [Príprava snímok](../v2/live/bake-spells.mjs) prechádza katalóg efektov. Pri inej geometrii sa v [náhradnom režime](../v2/live/images.mjs) použije jednoduchší pohyblivý efekt medzi skutočnými bodmi. |

V ukážkach [A4.1](../v2/lab/a41) a [A4.2](../v2/lab/a42) sleduje výdych Hydry skutočné telo príjemcu. [Pád Hydry](../v2/lab/a42b) preberá záverečnú akciu zo súboja. V [A4.3](../v2/lab/a43), [A4.4](../v2/lab/a44) a [A4.5](../v2/lab/a45) sa pri premiestnení Keepera presúva aj ruka, hodinky a očko retiazky. Tlak termínu sa po vypustení odpúta. Nadčas zostáva zavesený na hodinkách.

## Použitie pri vývoji

V [kontexte boja](../v2/live/combat.mjs) nastavíme pred vytvorením akcie nový objekt `field`. Rozmer scény je 1672 × 941. Vlastné rozostavenie zadávame v poradí účastníkov v pravidlách boja. Každý bod `party` označuje chodidlá. `boss` je referenčný bod tela. Ak polohy chýbajú, platí pôvodné rozostavenie.

```js
ctx.field = {
  party: [[1170, 526], [410, 464], [785, 502]],
  boss: [628, 216]
}
ctx.animations = {
  ...ctx.animations,
  [key]: {motif: 'barrier'}
}
```

Premenná `key` je kľúč už existujúcej schopnosti s vhodným typom cieľa. Zmena štýlu neudelí štít, nevytvorí kartu a nemení výsledok boja. Cielenú podporu dostane zvolený živý príjemca. Pre priestorový efekt možno určiť aj spoločný stred `hub`. Aktívna akcia si uloží rozostavenie pri štarte, pohyb rúk a predmetov sa počíta počas prehrávania.

```js
ctx.field = {...ctx.field, source: [313, 184], target: [1400, 233]}
ctx.animations[key] = {motif: 'projectile', reach: 'boss'}
```

Týmto príkladom sa dá ukázať let od samostatného bodu k ďalšiemu bodu. Bez `source` sa použije kotva pôvodcu. Bez `target` sa cieľ vypočíta z príjemcu. Pre spoločný projektil možno zvoliť `boss`, `ally`, `self` alebo `team`. Po skončení priestorového efektu vynecháme prepisy bodov z ďalšieho rozostavenia.

## Overenie a hranice

- `npm test` v priečinku `v2` prešiel so 164 testami. [Test rozostavenia](../v2/tests/animation-space.test.js) pokrýva 120 trojíc z desiatich skúšobných identít a všetkých troch pôvodcov v každej trojici. Používa štyri existujúce kresby. Ďalších šesť hrdinov tým nevzniklo.
- [Kontrola vykreslenia](../v2/live/check-space.mjs) prešla na 170 snímkach. Pri zmene identifikátora bolo zhodných 40 porovnaní. Prehrávanie s iným pôvodcom sa overilo pri 16 kartách a štyroch ulti. Skontrolovalo sa tiež 27 bodov dráh a kontaktov pri premiestnení bossov.
- Test živého boja prešiel cez 73 zahraní a 893 snímok. Overili sme aj dotyk, presun cieľa, odraz, vyradenie a všetkých šesť ukážok od A4.1 po A4.5 vrátane A4.2b. Pri porážke Hydry prešiel priamy zásah, horenie, protiútok aj odraz.
- V lokálnom zostavení klesol počet náhradných sekvencií zo 108 na 76 a počet hárkov zo 115 na 82. Súbory snímok kúziel spolu zaberajú približne 25,8 MB oproti 39,3 MB. Ide o veľkosť súborov. Spotrebu pamäte a FPS na telefóne treba zmerať samostatne.
- Pre ďalšiu postavu zopakovať test so zmeneným pôvodcom, novou kartou, zameneným poradím, presunom v oboch osiach, vyradeným členom tímu a zdrojom mimo postavy. Skontrolovať aj zariadenie bez dostupného Canvasu.

Kontroly používali Node, `@napi-rs/canvas` a simulované rozhranie prehliadača. Živý prehliadač a fyzický telefón ostávajú na overenie pri dohodnutom nasadení. Zmeny sa týkajú zdrojov aktuálnej hry 2.0 a vývojových ukážok. Archívny režim `?classic=1`, staré videá, súkromná PWA v15.0 aj aktuálny stav schvaľovania Nadčasu B R1 ostávajú bez zmeny. A4.6 zatiaľ nezačal.
