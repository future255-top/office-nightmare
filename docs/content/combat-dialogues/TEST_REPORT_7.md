# BD68–BD79 · výsledky a reprodukcia

Linux x86_64, Node 24.24.0, Bash. Žiadne npm balíčky. Ide o behy pravidiel a potvrdenia v pamäti Node. Výsledky nehodnotia zábavnosť, odozvu mobilu ani férovosť herného balansu.

| Vstup | Pripnutý commit |
|---|---|
| B11.14e na v2-3d | `ceacac8410bd3392b98ac07d5c07d1070250ebfa` |
| BD67 na content-combat-dialogues | `72c55b8f6083df3ab83e7b2b809fb8980f6ca508` |
| KS72 na content-kitchen-story | `f2fce0326636c10d2b4ed202c78b4548b08fb24c` |
| MP79 na content-meta-progression | `eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437` |
| B11.12c pre pôvodný balík | `f795b2eeb784fd656679a77e83feb14f14278df1` |
| BD55 pre pôvodný balík | `60870bee90af2542062d8fceb50fe6fac75c6398` |
| KS60 pre pôvodný balík | `794b0d9ac511cc5da30bfb07bd2a813938a962b8` |
| MP66 pre pôvodný balík | `29f16424ea208f09081177fea7ca3366a715d98f` |

## Reprodukcia

Z čistého adresára `docs/content/combat-dialogues/` na BD79. Argumenty sú korene nezávislých kópií repozitára na uvedených SHA v poradí tabuľky. Potrebné sú aj Markdown súbory a moduly simulácií. Jadro zo starej vetvy s dialógmi nepoužívaj. S prvými štyrmi argumentmi beží siedma etapa. S ôsmimi sa najprv zopakuje aj pôvodné `verify6.sh` zo stromu BD67.

```sh
bash verify7.sh /ref/B11.14e /ref/BD67 /ref/KS72 /ref/MP79 /ref/B11.12c /ref/BD55 /ref/KS60 /ref/MP66
```

Skript používa dočasné dáta. Porovnáva reprodukovateľné súbory po bajtoch. Časy zapisuje iba do výstupu merania. Pri vývoji boli kroky spustené aj samostatne a nezávislé sady súbežne. Na zopakovanie ukážky alebo spoločného testu po tomto príkaze nastav `BD_DATA` na vypísaný dočasný priečinok.

```sh
export B11_ROOT=/ref/B11.14e BD_ROOT=/ref/BD67 KS_ROOT=/ref/KS72 MP_ROOT=/ref/MP79
export BD_DATA=/cesta/z/vystupu
node example7.mjs
node joint7.mjs 1
node --test --test-concurrency=3 *.check.mjs
```

Na novšom kompatibilnom MP opakuj `node joint7.mjs 1 --require-native` v samostatnej sade. Na MP79 sa očakáva nesplnená podmienka natívnej relácie. Výsledky nových revízií nemiešaj s referenčným exportom.

## Kontroly

| Sada | Prešlo | Zlyhalo | Preskočené |
|---|---:|---:|---:|
| Pôvodný BD67, lokálne testy | 136 | 0 | 0 |
| Pôvodná kampaň B11.12c | 199 | 0 | 0 |
| Doplnková referencia BD55, prekrýva pôvodné kontroly | 3 | 0 | 0 |
| Opakovaná regresia B01–B07 v oddelenej kópii so súbormi BD7 | 136 | 0 | 0 |
| Kampaň B11.14e | 224 | 0 | 0 |
| Lokálne skúšky BD68–BD79 | 33 | 0 | 0 |

Sady sa prekrývajú. `test.mjs` zahŕňa `test-saves.mjs`. V pôvodnej sade prešli aj samostatné ukážky, platformová kontrola a porovnanie troch súborov BD67 po bajtoch. Na B11.14e prešiel aj `check-slot-story.mjs` s exportom, importom a návratom do room2. Prvé spustenie `check-platform.mjs` skončilo pred začiatkom bojov chybou ENOENT. V lokálnej izolovanej kópii chýbal dynamicky načítaný `v2/live/platform.mjs`. Po doplnení súboru s overeným hashom z toho istého pripnutého SHA prešli na všetkých troch zmluvách aj boje po Auditora a oba návraty s náhradami závislostí prehliadača. Jadro nebolo upravené. V čistej pracovnej kópii súhlasili aj tri nové exporty po bajtoch. Ukážka porovnala 26 bodov Firewallu a 44 Auditora na Home Office.

## Spoločný vstup

Vždy prvá voľba Elixir, seed 47. `joint7.mjs` ide cez `storySlots` od Hydry, vrátane predchádzajúcich odmien a kuchyniek. `prepare7.mjs` používa `secondRoom(i)`, ktoré skladá skutočný stav zo starších bojov. Párová časť `path7.mjs` začína jeho potvrdenou snímkou v room2. Nepripočítava jej zostavenie k párovým krokom. Spoločný základ do B07 používa odmeny a/v/v, C, h a prvú platnú voľbu po Query. Mimo spoločného poradia akcií má hostiteľ ešte vlastné odpovede príbehu a revízie.

| Zmluva | B07 a počet príkazov | III-B | B08 a počet príkazov | Šiesta voľba | B09 a počet príkazov | Rezerva |
|---|---|---|---|---|---|---|
| Home Office | Chronos, Elixir, Nexus · 40 | a | Chronos, Elixir, Nox · 25 | r III-A | Aegis, Elixir, Hex · 43 | Volt-0 |
| Pracovný deň | Chronos, Ember, Nexus · 41 | h | Aegis, Ember, Elixir · 152 | v III-A | Oracle, Hex, Volt · 28 | Nox-0 |
| Nadčasy | Chronos, Volt, Nexus · 32 | a | Chronos, Aegis, Aurora · 58 | r II | Ember, Elixir, Hex · 46 | Nox-0 |

Počet v tabuľke zodpovedá dĺžke príslušnej `line` v `meeting-lines.mjs`, `firewall-lines.mjs` a `auditor-lines.mjs`. Poradie je presne poradie polí. Najprv tím, otvorenie a príkazy B07, potom odmena B07, potvrdenie a príkazy B08, výber B08, otvorenie a príkazy B09 s Hex, automatická rezerva a potvrdenie návratu. Pri opätovnej výhre sa pôvodné nároky obnovia. Odbočky retry8 a retry9 vychádzajú zo snímky pred príslušným otvorením. Opakované `end` vedú k prehre, potom prichádza iná zostava s pomocou energy a jeden ďalší príkaz. Nie je to jedna kampaň s tromi výhrami navyše.

**MP79** ponechal natívnu reláciu B07 prázdnu na všetkých troch zmluvách. Pozorovateľ nad BD67 prijal 41, 42 a 33 potvrdení vrátane otvorenia a vybral 1, 2 a 1 vetu. Pri skorších bojoch sa relácia nachádzala v 133, 181 a 170 sledovaných stavoch. To sú stavy, nie počty vyslovených viet. KS mal prednosť. Overené cez skutočné moduly s presmerovaním importov na pripnuté stromy. B08 a B09 sú samostatné potvrdenia Path. Spoločný zápis týchto dvoch bojov do slotov MP79 nie je podporovaný.

**Párová kontrola** porovnala 245, 471 a 299 potvrdení, spolu 1 015 dvojíc. Z toho bolo 159, 383 a 229 vstupov do hlasového modulu, spolu 771. Zhodoval sa celý primárny JSON aj odvodené bojové stavy vrátane RNG, kariet, poradia balíka, HP, energie, zámeru, špecializácií, nárokov a konca. V každej zo šiestich odbočiek bol zvlášť odmietnutý zápis a opakovaný príkaz. Týchto 12 očakávaných odmietnutí sa nepočíta ako potvrdenia. Žiadne z nich nevyrobilo odmenu. Opakované doručenie rovnakého potvrdenia relácii vrátilo `null`.

[trace7.jsonl](trace7.jsonl) uchováva porovnávacie body a vetvu odmeny. Pre MP používa skutočný slot, revíziu a ID potvrdeného príkazu. Path ich nemá, preto obsahujú `null`. `localIndex` označuje poradie vo vlastnom behu, `step` polohu v žurnáli boja. `owner` označuje pôvod dôkazu. Návrat nemá aktívny boj. Identifikátory a počty krokov rôznych trás nie sú zameniteľné.

## Deterministické prehratia pravidiel

Každá kombinácia bossa a zmluvy obsahuje 100 rôznych vstupov. Z platných tímov sa vyberá cyklicky. Seed rozdania je `4700 + 500 × index zmluvy + n`. Náhodný generátor hry nemeníme. Toto je izolovaná zmena rozdania na získanej výbave, nie prehratie celých kampaní s iným seedom. Stratégiu average vykonáva existujúci výber rozhodnutí. B09 pri každom treťom vstupe necháva námietku nevyužitú. Pri ostatných ju volí pri prvej možnosti ukončenia ťahu. Rozhodnutie je v testovacom hráčovi mimo dialógov.

Na každého bossa je 300 unikátnych bojov podľa zmluvy, tímu, úvodnej ruky a celej postupnosti príkazov. Každý bol ešte raz prehratý cez `replayFirewall` alebo `replayAuditor` s presnou zhodou konečného stavu. Druhé vykonanie, opakovanie rovnakého výberu, ladenie a kontroly potvrdenej trasy nezvyšujú počet unikátnych vstupov. Meranie používa iba potrebnú časť legálnych ťahov pre námietku. Úplnú legalitu overí druhé prehratie. Výsledky sa nevydávajú za klientsky alebo ľudský test.

| Boss a dĺžka | Boje | Výhry | Boss 3–4 | Tím 1–2 | Oboje | Tím mlčal | Výmena | Najdlhšie ticho |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| B08 do 6 | 18 | 12 | 7 | 7 | 0 | 11 | 0 | 2 |
| B08 7–12 | 160 | 120 | 150 | 154 | 144 | 6 | 6 | 5 |
| B08 od 13 | 122 | 82 | 122 | 122 | 122 | 0 | 2 | 24 |
| B09 do 6 | 68 | 45 | 50 | 10 | 0 | 58 | 0 | 2 |
| B09 7–12 | 226 | 182 | 205 | 220 | 199 | 6 | 2 | 4 |
| B09 od 13 | 6 | 5 | 6 | 6 | 6 | 0 | 0 | 3 |

Z 386 bežných bojov splnilo oba ciele 343 (88,9 %). Pri krátkom boji sú pri dvojťahovom rozostupe najviac tri okná. Uprednostňujeme medzeru a ticho na konci. Časť bežných bojov tiež končí skôr, než nastane vhodná ďalšia akcia živého hrdinu alebo nový význam bossa. V plnej vzorke nebol žiadny úplne tichý boj. Pri 3–4 hlasoch bossa a 1–2 reakciách tímu ide o cieľ, nie povinnú kvótu.

| Boss | Tímy | Snímky | Výhry HO / PD / N | Vety bossa | Vety tímu | Výmeny | Duplicity textu / významu |
|---|---:|---:|---|---:|---:|---:|---|
| B08 | 120 | 19 805 | 95 / 75 / 44 | 996 | 450 | 8 | 0 / 0 |
| B09 | 36 | 10 842 | 97 / 81 / 54 | 882 | 306 | 2 | 0 / 0 |

Výmeny sa počítajú do limitu tímu. Duplicita znamená zhodný text alebo kľúč významu v jednom boji. Nejde o porovnanie významu medzi rôznymi hráčmi. Pri rovnakom vstupe a rovnakom seede je výber zámerne rovnaký. Vo vzorke prehovorilo pri oboch bossoch všetkých desať hrdinov. [validation7.json](validation7.json) uvádza presné počty podľa zmlúv, útokov, postáv, dôvodov ticha a významov. Najčastejšie rozhodol odstup (9 069 a 7 249 snímok). Zaznamenaných bolo 39 prijatí námietky, 15 vyslovených potvrdení, 203 výhier bez prijatia, z toho 11 po výslovnom odmietnutí ponuky. Ticho nevypína mechaniku.

Samotný `choose7` nad pripravenou udalosťou mal na B08 medián 3,285 µs, p95 16,795 µs a p99 101,613 µs. Na B09 to bolo 4,116 µs, 22,714 µs a 113,230 µs. Maximá 162,86 ms a 66,81 ms pochádzajú zo súbežného behu viacerých procesov. Meranie času zahŕňa aj možné prerušenie procesu. Nezahŕňa obnovu Path, serializáciu potvrdenia ani vykresľovanie. Na zariadení treba merať celý reťazec.

## Nálezy a opravy

- Prvý test 33-ťahového boja zlyhal na 12 prázdnych ťahoch. Po úprave prišli vety na ťahoch 1, 4, 8, 15, 22 a 31. Maximum je osem úplne tichých ťahov vrátane koncového úseku.
- Prvé meranie bežných bojov dalo 123/160 a 157/226 pre oba ciele. Hráč často končil siedmy ťah skôr než prišiel nový úder bossa. Reakcia na skutočný zásah pod štvrtinou HP v druhej fáze a priestor na výslovné rozhodnutie Hex zvýšili výsledok na 144 a 199. Zachovali sa oba limity.
- B08, Pracovný deň, 5230, Ember, Elixir, Aurora. V 67 ťahoch pôvodne chýbala replika posledných 37 ťahov. Neskoršia rezerva a obmedzenie skorého podpichovania v pomalom boji znížili maximum na 24. Nové okná sú 1, 5, 8, 15, 22, 43. Extrém ostáva rizikom.
- B09, Home Office, 4717, Ember, Hex, Aurora. Po ťahoch 1, 3, 5 a 7 nasledovali štyri tiché ťahy do výhry. Hlas na poslednú chvíľu by konkuroval odmene.
- Hranice opravy 11/12/13 a smrteľné horenie boli riadené pozície vložené do skutočných pravidiel. Potvrdené kampane a vzorku v tabuľkách tvoria samostatné behy. Slovenčina a osobnosti boli kontrolované aj v [skutočných prepisoch](TRANSCRIPTS_7.md).
