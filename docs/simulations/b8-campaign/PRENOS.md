# B8.2m · Výbava s prenosom výsledku až do finále

**Obranca s tromi vybranými fragmentmi prešiel bez prehry 357 zo 700 ciest. Bez výbavy prešiel 214.** Priemerná taktika s tými istými prioritami dokončila 10. Väčšina rozdielu medzi štýlmi tak pri tomto výbere výbavy ostáva. Vyhodnotenie slotov závisí aj od toho, čo hráč po prehre spraví.

## Vstupy a rozhodnutia

Dve dávky po 50 rozdaniach, sedem trás na každé rozdanie. Na každej z 700 ciest skúšame tri spôsoby hrania a štyri pevné priority výbavy. Spolu 8 400 priechodov a 69 662 bojov vrátane opakovaní. Všetky skončili rozhodnutím. Opakované úvodné boje sa počítajú v každom variante. Ide o 100 rôznych vstupných rozdaní. Výsledky sa prekrývajú s [porovnaním štýlov](KAMPAN.md).

Priemerný hráč aj obranca končia po prvej prehre. Tretí postup začína priemernou hrou, proti Keeperovi môže zopakovať boj ako expert a potom obranca. Od tretieho bossa nasleduje po prehre obrana a potom expert. Najviac tri pokusy, bez zmeny zaplatenej zostavy. Zostavy sa medzi bossmi môžu meniť. To je iný postup ako kontrola so šiestimi pokusmi a revíziou.

| Postup | Výbava | Výhry z 350 v dávkach | Spolu zo 700 | Oproti bez výbavy získané / stratené | Opakovania | Priemer ťahov úspešnej cesty |
|---|---|---|---:|---|---:|---:|
| Priemer | Žiadna | 3 / 0 | 3 | — | 0 | 132,3 |
| Priemer | Keeper | 0 / 0 | 0 | 0 / 3 | 0 | — |
| Priemer | Keeper a Hydra | 4 / 0 | 4 | 4 / 3 | 0 | 108,0 |
| Priemer | Aj Dashboard | 5 / 5 | 10 | 10 / 3 | 0 | 103,1 |
| Obrana | Žiadna | 102 / 112 | 214 | — | 0 | 153,8 |
| Obrana | Keeper | 140 / 103 | 243 | 148 / 119 | 0 | 135,6 |
| Obrana | Keeper a Hydra | 161 / 140 | 301 | 178 / 91 | 0 | 135,4 |
| Obrana | Aj Dashboard | 168 / 189 | 357 | 192 / 49 | 0 | 128,8 |
| Zmena taktiky | Žiadna | 188 / 143 | 331 | — | 2 504 | 152,1 |
| Zmena taktiky | Keeper | 159 / 185 | 344 | 167 / 154 | 2 587 | 147,4 |
| Zmena taktiky | Keeper a Hydra | 161 / 152 | 313 | 163 / 181 | 2 497 | 141,3 |
| Zmena taktiky | Aj Dashboard | 193 / 208 | 401 | 204 / 134 | 2 359 | 142,3 |

Prvý a druhý fragment sa môžu použiť až po výhre nad Keeperom. Tretí v tejto voľbe pribudne po Dashboarde. Účinky sa aktivujú počas hry. Po víťazstve prejde výsledné HP do obnovy B5 a ovplyvní dostupnosť tímu aj ďalšie rozhodnutia. V týchto variantoch sa nič nezbiera opakovaním výziev a žiadna ich alternatívna odmena nemení účinok fragmentov. Beh bez výbavy stále čerpá povinné bežné odmeny.

Na rozdaní 2 s prvou záchranou Elixir sa postup so zmenou taktiky zastavil bez výbavy pri Auditorovi. S Keeperom a Hydrou vyhral finále. Na rozdaní 7 s rovnakou záchranou bez výbavy vyhral, ale s oboma fragmentmi skončil na SAS. O úspešnosti samotnej kapacity sa z jedného pevného poradia nedá rozhodnúť. [Všetky kombinácie na rovnakom začiatku](FRAGMENTY.md) skúmajú inú otázku, kde sa zdravie ďalej neprenáša.

## Kontrola

[Výsledky](routes.json) sú rozdelené podľa oboch vzoriek, trasy a bossa. Pri 1 400 cestách bez výbavy sa všetkých 8 471 pokusov zhodlo s nezávislým postupom B7 podľa bossa, počtu ťahov, výsledku a života jednotlivých hrdinov. [Testy](equipped-path.test.mjs) kontrolujú aj prepis života v histórii a skoré aj neskoré vstupy. Dĺžku meriame v ťahoch, čas hráča zatiaľ nepoznáme.

```sh
export B4_MODELS=docs/simulations/b4/v21
p=docs/simulations/b8-campaign
node "$p/equipped-path.mjs" 0 1 > /tmp/office-paths.jsonl
node "$p/route-report.mjs" /tmp/office-paths.jsonl | cmp - "$p/routes.json"
```

Pre paralelné dávky použi dvojice 0 7 až 6 7 a odovzdaj všetkých sedem súborov naraz. [Reprodukcia](equipped-path.mjs) cez routeStudy s voľbou trace vracia aj potvrdené ťahy a lístky. replayRoute ich kontroluje od začiatku. Nový formát je určený pre výpočet. Nasadený klient ho nenačítava.
