# B4.1 · Odovzdanie desiatich modelov hlavnému agentovi

**Stav k 31. 12. 2026.** Vedľajší agent dokončil kontrolu na `b4-bosses`. Na prevzatie je pripravený celý adresár `docs/simulations/b4/` vrátane podadresára `v21/`. Preberaný commit je ten, ktorý pridáva tento súbor. Zlúčenie, zápis do spoločných dokumentov a uzavretie B4.1 zostávajú hlavnému agentovi.

## Čo skontrolovať pri prevzatí

1. Znova over konce `b4-bosses` a `v2-3d`. Pri audite bol spoločný predok [91f8ebc](https://github.com/future255-top/office-nightmare/commit/91f8ebcf00ca43c865e09c9a90f6bd6455235013). Pred auditom mala [vetva B4](https://github.com/future255-top/office-nightmare/commit/72b95a371710ccfe9c59b0ac5e72e73cba432b0e) 12 vlastných commitov a 25 zmenených súborov. [Kontrolovaná verzia v2-3d](https://github.com/future255-top/office-nightmare/commit/c8d3ea23554b27ec34ac08c2b5ae8fc9f5ad6325) mala 9 vlastných commitov a 40 zmenených súborov. Zoznamy sa neprekrývali.
2. Audit pridáva šesť súborov a mení štyri miestne záznamy. Voči spoločnému predkovi očakávaj celkovo 31 zmenených súborov výhradne pod `docs/simulations/b4/`. Pôvodný [README](README.md) ostáva. Súbory `docs/simulations/b4-*.mjs` patria hlavnému agentovi. Pred zásahom zálohuj aktuálny cieľ a skontroluj prípadné novšie rozdiely.
3. Na spoločnej pracovnej kópii zopakuj skúšky nižšie. Výsledky, obe SHA, odchýlky a otvorené úlohy zapíš do spoločných záznamov. Hodnoty bossov 3 až 10 zostávajú návrhmi. Merania obťažnosti a rozhodnutia o živom balanse sú samostatné kroky.

## Dva názvy v kontrolnej verzii v21

Priama skúška `b4-turns.test.mjs` z vetvy `v2-3d` porovnáva celý objekt vrátane názvu. S príbehovým rozhraním zlyhala na `signature-wg` na začiatku tretieho ťahu. Pre v21 použi [Hydru](v21/hydra.mjs) a [Keepera](v21/keeper.mjs) z podadresára `v21/`. [Preklad](v21/labels.mjs) mení iba presne určený názov v avíze a vykonanom útoku. Ostatné polia, neznáme názvy i zrušený útok ostávajú bezo zmeny.

| Model | Schválený príbehový názov | Kontrolný názov vo v21 |
|---|---|---|
| Excel Hydra · 2. avízo | Trojité hodnotenie | Trojitý výdych |
| Deadline Keeper · 3. avízo | Časová pečiatka | Posledný podpis |

Na `v2-3d` pri prevzatí nastav pre porovnanie s v21 predvolený adresár `./b4/v21/` v [teste](https://github.com/future255-top/office-nightmare/blob/c8d3ea23554b27ec34ac08c2b5ae8fc9f5ad6325/docs/simulations/b4-turns.test.mjs) a `docs/simulations/b4/v21` pri [spustení porovnania](https://github.com/future255-top/office-nightmare/blob/c8d3ea23554b27ec34ac08c2b5ae8fc9f5ad6325/docs/simulations/b4-turns.mjs), prípadne zadaj cestu výslovne podľa príkazov nižšie. Bez toho automatický výber siahne po príbehových názvoch. Pre budúci obsah používaj [schválené názvy](PROGRESS.md#nazvy). Pri aktualizácii klienta zosúlaď avízo, výučbu a očakávania testov v rovnakom kroku.

## Ako zopakovať výsledky

Na samotnej vetve B4 stačia z koreňa repozitára tieto príkazy. Verzia pri audite bola Node.js 24.24.0.

```sh
node --test docs/simulations/b4/*.test.mjs
node --test docs/simulations/b[12]-*.test.mjs
node v2/campaign/test.mjs
```

Na pracovnej kópii so súbormi oboch vetiev použi v Bash tieto príkazy. Prever, že sa načítali aj testy B3 a porovnanie ťahov hlavného agenta.

```sh
B4_MODELS=docs/simulations/b4/v21 node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b4/*.test.mjs
node docs/simulations/b4-turns.mjs docs/simulations/b4/v21 500
node docs/simulations/b4/check-heroes.mjs docs/simulations
node v2/campaign/test.mjs
```

Pri audite sa moduly hlavného agenta čítali z pevného SHA do pamäte a kontrolovali podľa Git identifikátorov. Spoločná skúška načítala testy spolu v jednom procese Node.js. Porovnanie použilo `compareDeals(await loadModels('docs/simulations/b4/v21'), 500)`. Vetvy sa nezlúčili.

| Kontrola | Výsledok |
|---|---|
| Modely a [spoločný audit](audit.test.mjs) | 181 zo 181. Z toho 177 pôvodných a 4 spoločné testy. |
| B1 a B2 | 36 z 36 |
| Spolu so skúškami hlavného agenta | 295 z 295 vrátane uvedených 217, ďalších 39 pre B3 a 39 pre kontroly B4. Prešlo aj odhalenie šiestich zámerných chýb. |
| Kampaň na oboch sadách závislostí | Prešli kampaň, Q0.1 a Q0.2. Kampaň obsahuje dva hrateľné súboje. |
| [Jednotlivé úvodné ťahy s B3](check-heroes.mjs) | 50 400 základných prípadov a 8 640 s ulti Aegis. Zhodovali sa HP hrdinov, HP bossa, štít bossa pri zásahu a číslo ťahu. |

### Priebeh porovnania v21

| Skupina | Súboje | Ťahy | Náhľady | Vyhodnotenia konca ťahu |
|---|---:|---:|---:|---:|
| Hydra | 500 | 2 838 | 9 853 | 2 471 |
| Keeper | 6 500 | 58 636 | 215 906 | 55 026 |
| Zmeny zostáv, zranenia a výmeny | 236 | 2 310 | 8 243 | 2 216 |
| Cielené prípady | 6 | 54 | 193 | 53 |
| **Spolu** | **7 242** | **63 838** | **234 195** | **59 766** |

Vo všetkých porovnaniach cez `v21/` bola úplná zhoda. Zvyšných 4 072 ťahov ukončila karta pred odpoveďou. Z vyhodnotených koncov ťahu bolo 1 492 smrteľných dávok ohňa. Medzi cielenými prípadmi je aj remíza pri odraze. Skupiny obsahujú opakované rozdania s odlišnými rozhodnutiami. Tieto počty nevyjadrujú úspešnosť hráčov.

## Rozhranie pre spoločný simulátor

Použi `intent(state, effects)` na náhľad a `resolve(state, effects)` na jediný výsledok. Tri pozície 0–2 zodpovedajú poradiu hrdinov v boji. Pri liečení zachovaj `openingLife` a počas ťahu pôvodné HP bossa `before`. Pred odpoveďou dodaj aktuálne `life`, `sh`, `boss`, `ward` a účinky. Počítaj so stavmi `active`, `win`, `loss` a `draw`. Ďalší ťah priprav len pri `active` z `result.after`.

| Boss | HP · druhá fáza od | Vstup alebo osobitné pravidlo |
|---|---|---|
| [Excel Hydra](PROGRESS_2.0.md#hydra) | 80 · jedna fáza | `before` pre prerušenie. Strata 18 HP vrátane ohňa zabráni doplneniu štítu na 11. |
| [Deadline Keeper](PROGRESS_2.0.md#keeper) | 136 · 68 | Pri Nadčase `e` a skutočný príjemca `prev`. Pri pečiatke `effects.lastActor`. |
| [Inbox Overlord](PROGRESS_2.0.md#inbox) | 144 · 72 | Pôvodná `openingHand` s položkami `{id, owner}`, `spam` a výber `effects.discard` pred hraním. |
| [Dashboard Colossus](PROGRESS_2.0.md#dashboard) | 150 · 60 | `start`, `applyHit` po jednotlivých zásahoch, `result.next` pre energiu a kombinácie. |
| [Query Architect](PROGRESS_2.0.md#query) | 156 · 78 | Pred hraním `opening`. Pre ROLLBACK zoznam `effects.actionLoss` vrátane núl. |
| [SAS Necromancer](PROGRESS_2.0.md#sas) | 160 · 80 | `start`, `cost`, `cleanse`, `applyHit` a `warning` po štvrtom ťahu cyklu. |
| [Meeting Puppeteer](PROGRESS_2.0.md#meeting) | 152 · 76 | `start`, `allowed` po každej zmene možností, `speak` raz za potvrdenú akciu. |
| [Grand Auditor](PROGRESS_2.0.md#auditor) | 168 · 84 | `start`, `effects.actions` s vlastníkmi a kľúčmi. `stripped` sa nezapočíta do bloku. |
| [Hallucination Engine](PROGRESS_2.0.md#hallucination) | 176 · 88 | `start`, `openingHand` s `{key, owner}`, `layout`, `offer`, `identify`, potom `play` iba s pravými kartami. |
| [Corporate Nightmare](PROGRESS_2.0.md#corporate) | 192 · 96 | `start`, posledný aktér a energia. Po `scene` potvrď `effects.cover` hodnotou `'team'` alebo živou pozíciou vrátane 0. |

### Hranice prevzatia

- **Poškodenie uplatni raz.** B3 `endTurn` aj B4 `resolve` počítajú horenie, blok a odraz. Pri skúške prebehli oddelene na rovnakom vstupe. V spoločnom výpočte vyber jediného vlastníka každého účinku. Neodovzdávaj už znížené HP na druhé spracovanie. Pri porovnaní s B3 mapuj `forces[i]` na ID živého hrdinu, pred štítmi. Samostatne zohľadni odobratie štítu Auditorom a obnovu štítu Colossa.
- **Rozsah skúšky B3.** Pre každý model sa preverilo 120 trojíc, šesť poradí a sedem neprázdnych skupín živých. Ide o zadané úvodné stavy s jednou dávkou ohňa, pri živej Aegis aj s nabitou ulti. Nevypovedajú o dostupnosti danej trojice v konkrétnej kapitole. Neskoršie cykly, špeciálne voľby a postup všetkými desiatimi bojmi s B3 čakajú na spoločnú simuláciu.
- **Ďalšie rozhodnutia.** Hydra v kontrolných podmienkach používa oslabenie 3. Ostatné modely podporujú 3 a 4. Úroveň III, fragmenty, postup odmien a cieľové pásma vyžadujú ďalšie merania. [Otvorené prípady po jednotlivých bossoch](BACKLOG.md). Vizuály, mobilné ovládanie a nasadenie tento audit nemenil ani netestoval.
