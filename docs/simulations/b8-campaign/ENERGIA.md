# B8.5.2 · Energia a kombinácie

**Odporúčanie na ďalší test je V3 s vyrovnanejšími kombináciami.** Pri bossoch 4 až 10 stúpol priemer z 3,08 na 3,79 karty za ťah. V3 ponecháva úvodnú energiu a nevyžaduje správu prenosu. Náročnosť však klesla, najmä na Dashboarde (30 → 97 výhier zo 126). Od siedmeho bossa už V5 pridáva ďalšiu energiu, no v celom meraní dal iba o 0,02 karty za ťah viac než V4. Oba varianty sa líšia aj prenosom.

Priame porovnanie V4 a V6 ukazuje, že všeobecná odmena za trojicu sa spúšťa oveľa častejšie. V6 umožnil viac kariet, no výhra v 92 % modelovaných bojov je dôvod na opatrnosť. V4 oproti V3 pomohol s počtom kariet, na Keeperovi však klesli výhry z 80 na 70 z 84. Samotné konkrétne kombá pri štyroch energiách (V2) nepriniesli pravidelné dlhšie ťahy.

## 6 741 súbojov na 963 spoločných vstupoch

Každý variant má rovnakých 963 prípadov a desať bossov. Spolu 24 rôznych trojíc a desať hrdinov. [Podrobné údaje](energy.json) rozlišujú bossov, štýly a hlavné či alternatívne zostavy.

| Variant | Karty/ťah | Najviac 2 | 3 až 4 | 5 a viac | Ťahy/boj | Zvyšok/koniec | Použitia ulti | Výhry |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| V0 · 4 | 3,07 | 18,7 % | 74,8 % | 6,4 % | 12,86 | 0,20 | 622 | 679 (70,5 %) |
| V1 · 5 | 3,67 | 10,4 % | 71,1 % | 18,4 % | 10,93 | 0,34 | 817 | 824 (85,6 %) |
| V2 · 4 + kombá | 3,13 | 19,4 % | 71,3 % | 9,4 % | 12,49 | 0,23 | 642 | 668 (69,4 %) |
| V3 · 4 → 5 + kombá | 3,63 | 12,2 % | 64,3 % | 23,5 % | 10,91 | 0,34 | 778 | 862 (89,5 %) |
| V4 · 4 → 5 + kombá + prenos | 3,75 | 10,7 % | 62,0 % | 27,3 % | 10,44 | 0,40 | 849 | 856 (88,9 %) |
| V5 · 4 → 5 → 6 + kombá | 3,77 | 10,9 % | 58,9 % | 30,2 % | 10,48 | 0,47 | 813 | 880 (91,4 %) |
| V6 · 4 → 5 + trojica + prenos | 3,90 | 9,8 % | 53,1 % | 37,1 % | 10,02 | 0,56 | 873 | 886 (92,0 %) |

## Kedy energia navyše zaplatila ďalšiu akciu

| Variant | Bonusy | Ťahy s bonusom | Ďalšia karta | Ulti | Prenesené body | Získané výhry oproti V0 | Stratené výhry oproti V0 |
|---|---:|---:|---:|---:|---:|---:|---:|
| V0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| V1 | 0 | 0 | 0 | 0 | 0 | 164 | 19 |
| V2 | 1495 | 1495 | 844 | 21 | 0 | 20 | 31 |
| V3 | 1705 | 1705 | 932 | 44 | 0 | 196 | 13 |
| V4 | 1706 | 1706 | 804 | 51 | 2598 | 194 | 17 |
| V5 | 1629 | 1629 | 702 | 33 | 0 | 211 | 10 |
| V6 | 4386 | 4386 | 2066 | 148 | 3250 | 218 | 11 |

Vo V3 pochádzalo 1 525 z 1 705 bonusov zo štítu a Tepelnej poistky. Dva bonusy v jednom ťahu sa v hlavnej vzorke nevyskytli. Hex a Nox nespustili v hlavnej vzorke bonus ani raz. Samostatná kontrola V3 vybrala prvú dostupnú zostavu s požadovanou dvojicou od piateho bossa na trase Nox (semená 1, 47 a 10001, oba štýly). Kliatba sa aktivovala 23-krát v 213 ťahoch, oheň 4-krát v 166, štít 36-krát v 205 a liečenie 36-krát v 292. Výber zostáv podľa dostupnosti nevyrovnáva rozdiely v náročnosti. Týchto 98 skúšok nezvyšuje počty v hlavnej tabuľke.

## Výhry podľa bossa

| Boss | Vstupy | V0 | V1 | V2 | V3 | V4 | V5 | V6 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Hydra | 12 | 12 | 12 | 12 | 12 | 12 | 12 | 12 |
| Keeper | 84 | 80 | 79 | 80 | 80 | 70 | 80 | 80 |
| Inbox | 84 | 76 | 84 | 76 | 76 | 78 | 76 | 78 |
| Dashboard | 126 | 30 | 67 | 23 | 97 | 99 | 97 | 116 |
| Query | 120 | 91 | 112 | 85 | 116 | 116 | 116 | 116 |
| SAS | 120 | 112 | 119 | 112 | 119 | 118 | 119 | 120 |
| Meeting | 126 | 124 | 126 | 124 | 126 | 126 | 126 | 126 |
| Auditor | 126 | 39 | 71 | 39 | 83 | 83 | 96 | 81 |
| Hallucination | 81 | 33 | 70 | 37 | 69 | 70 | 74 | 73 |
| Architekt | 84 | 82 | 84 | 80 | 84 | 84 | 84 | 84 |

## Pravidlá merania

- Rovnaký vstup do každého súboja pre V0 až V6. Šesť semien a sedem prvých záchran, Hydra raz na semeno a štýl. Vstupy z pôvodnej kontrolnej kampane vrátane povolených opakovaní. Neskorší boss má iba dosiahnuteľné vstupy. Zmenené výsledky sa neprenášajú medzi bossmi.
- Základná zostava hrá štýlom začiatočníka a priemerného hráča. Od Inboxu skúšame aj alternatívnu zostavu priemerným štýlom, ak ju výber zmení. Niektoré prípady sú príbuzné alebo rovnaké. Súhrn je vážený počtom bojov a pri kartách počtom ťahov. Nejde o predpoveď úspešnosti ľudí.
- Rovnaká náhoda na presmerovania podľa B8.5.1b. Pôvodný balík, bežné rozdanie piatich kariet, pôvodné schopnosti, cena a nabíjanie ulti, postihy i bonusy. Žiadna nová výmena. V3, V4 a V6 pridávajú bod od Dashboardu. V5 pridáva ďalší od Meetingu. V4 a V6 prenášajú najviac jednu nevyužitú energiu iba v tom istom boji.
- V2 až V5 priznajú po druhej karte +1, najviac dvakrát za ťah. Medzi kartami môžu byť iné karty. Ember zapáli bossa a Chronos odpáli aktívny oheň. Aegis poskytne štít a Ember použije Tepelnú poistku pri aktívnom štíte. Hex uvalí alebo predĺži kliatbu a Nox zaútočí počas kliatby. Elixir reálne doplní HP a Aurora zahrá Svetelné krídla. V6 dáva +1 raz za ťah po kartách troch rôznych hrdinov. Ulti sa nepočíta ako karta. Bonus sa pripisuje po vyriešení karty vrátane efektov poslednej energie.
- Zaznamenávame aj krátky posledný ťah. Pri bonusoch rátame prvú akciu v ťahu, na ktorú by pri tej istej postupnosti a cenách už bez doterajších bonusov nezostala energia. Nemodeluje inú voľbu hráča. Zostatok pred prenosom meriame pri ukončeniach ťahu. Počty bonusov zahŕňajú aj tie na víťaznej karte.
- Obe stratégie zostali pôvodné. Bonus vedia minúť, ale cielene nehľadajú poradie kariet kvôli novým odmenám. V4 a V6 sa líšia aj stropom odmeny. Porovnanie samostatného prenosu bez bonusov v siedmich schválených variantoch chýba.

## Reprodukcia z koreňa repozitára

```sh
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8-campaign/energy.mjs
node docs/simulations/b8-campaign/energy-pairs.mjs
node --test docs/simulations/b8-campaign/{energy,novice,play}.test.mjs
```
