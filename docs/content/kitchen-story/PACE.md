# Rozsah a tempo

Pôvodný report KS19. Pre aktuálne počty po redakcii používaj [tempo KS45](PACE_4.md).

Výpočet z [dátových modulov](pace.mjs). Počítajú sa skupiny písmen alebo číslic vo viditeľnom texte. Réžia, mená rečníkov, bojové hlášky, tutoriál, obsah externých dokumentov a opakované prehratie sú mimo súčtu. Časy sú v minútach pri 120, 180 a 240 slovách za minútu. Zahŕňajú iba čítanie.

| Skupina | Položiek | Slov | 120 | 180 | 240 |
|---|---:|---:|---:|---:|---:|
| Hlavná os 1–14 a záchrany | 282 | 1699 | 14,16 | 9,44 | 7,08 |
| Štyri príchody a vstupy C2 | 56 | 372 | 3,1 | 2,07 | 1,55 |
| Dobrovoľné otázky aj odpovede | 240 | 1675 | 13,96 | 9,31 | 6,98 |
| Osobné kapitoly | 200 | 1173 | 9,78 | 6,52 | 4,89 |
| Spontánne rozhovory | 155 | 734 | 6,12 | 4,08 | 3,06 |
| Predmety vrátane opakovaní | 180 | 1062 | 8,85 | 5,9 | 4,42 |
| Situačné reakcie a štyri dohry | 64 | 607 | 5,06 | 3,37 | 2,53 |
| Finále vrátane základných titulkov | 104 | 566 | 4,72 | 3,14 | 2,36 |
| Navyše za úplné osobné príbehy | 20 | 207 | 1,73 | 1,15 | 0,86 |
| Náhľad odstránenia a návrat | 12 | 94 | 0,78 | 0,52 | 0,39 |
| Tajné scény a poznámka | 41 | 214 | 1,78 | 1,19 | 0,89 |
| Ďalšie varianty a rezerva | 16 | 95 | 0,79 | 0,53 | 0,4 |

Katalóg má 1370 textových položiek a 8498 slov. Súčet zahŕňa alternatívy, ktoré nemožno naraz vidieť. Na jednej trase je prístupných 105 otázok a najviac osem spontánnych rozhovorov. Rezerva obsahuje aj fázovú hlášku Hydry, ktorú pri jednofázovej verzii nespúšťať. Druhé dvere už obsahujú svoju hlášku, preto sa generický prechod B15 nečíta navyše.

## Model jedného priechodu

Hlavná os, vstupy C2, finále a 68 slov existujúceho druhého prológu spolu predstavujú 2705 slov. Referenčný priechod počíta s fázami 2–14, použitím štyroch schopností, úplnou scénou dverí, jednou reakciou na protokol, priamym potvrdením a základnými epilógmi. Zvolené tempo môže byť rýchlejšie pri preskakovaní alebo pomalšie pri opakovaní. Prvý prológ V4 R4 pridáva pri prvom spustení 5 minút a 2,25 sekundy.

| Slov/min | Čítanie hlavnej trasy | S prvým prológom | Zvyšok z 57,5 minúty mimo boja |
|---|---:|---:|---:|
| 120 | 22,54 | 27,58 | 29,92 |
| 180 | 15,03 | 20,07 | 37,43 |
| 240 | 11,27 | 16,31 | 41,19 |

D5 uvádza medián 262 minút pri 75 sekundách na ťah. Zahŕňa už 57,5 minúty mimo boja. Z toho vychádza približne 204,5 minúty na boj a opakovania. Pre cieľ 240–360 minút ostáva 35,5–155,5 minúty na celý zvyšok hry. Pri 180 slovách za minútu po povinnom čítaní a prvom prológu zostane v pôvodnom rozpočte asi 37 minút na výber kariet, prechody, odpočinok aj voliteľné čítanie. Nepripočítavať celú tabuľku k 262 minútam. Overiť na zariadení vrátane času na rozhodnutia. Samotné čítanie nepotvrdzuje celkovú dĺžku kampane.

## Redakcia

Opakujú sa verdikt „Chyba používateľa.“, kópia vety „Ty prvý.“ a krátke odpovede áno a nie. Prvé dve opakovania majú význam pre odhalenie mechanizmu. Dve schválené dlhšie vety majú 102 a 105 znakov. Funkcia pages ich delí na hranici slov bez prepisu. Aj pri zalomení ostáva jeden hovoriaci a jeden index repliky. Nezrýchľovať hráča pri výbere ani pri dôsledkoch rozhodnutia.

```sh
node --input-type=module -e "import {stats,core,pool} from './pace.mjs'; console.table(stats); console.log({core,pool})"
```
