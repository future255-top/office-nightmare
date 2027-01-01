# Kontrola KS10–KS20 · 1. 1. 2027

Node.js 24.24.0, bez externých balíkov. Kontrolou syntaxe prešlo 20 modulov vrátane oboch testovacích súborov. Samostatne prešlo 12 príbehových testov. Spoločný beh prešiel v 30 z 30 testov, z toho 18 pôvodných pre C2. Bez vynechaní.

```sh
cd docs/content/kitchen-story
for f in *.mjs; do node --check "$f" || exit 1; done
node --test story.test.mjs
node --test kitchen.test.mjs story.test.mjs
```

## Pokrytie

| Skúška | Výsledok |
|---|---|
| B1, prvá voľba | Sedem úplných priechodov so štyrmi skutočnými stavmi C2 v pamäti. Každý obsahuje 15 potvrdených výsledkov. 49 oslobodení v správnom poradí. |
| Zostavy | 7 trás × 15 pozícií × 120 trojíc. Validátor prijal 5 838 a odmietol 6 762. Pre každú trasu postupne 1, 4, 10, 20, 35, 56, 84, 120, 36, 36, 120, 36, 36, 120, 120 prípustných trojíc. |
| Povinné hrdinky | Oznámenie pred výberom, obsadenie aj po prehre, odmietnutie duplicitnej schopnosti a neaktívnej hrdinky. Samostatný ôsmy priechod po replikách použil schopnosť v prehratom pokuse a vyhral bez nej vo všetkých štyroch prípadoch. |
| Kontinuita | 60 z 60 reakcií dostupných v platných kontextoch. Kontrola uzamknutých replík, čítania, dokumentov a výsledkov. Prvý test spoločnej scény zachytil chýbajúceho mlčiaceho Chronosa v zozname účastníkov. Po doplnení sú prítomní všetci desiati. |
| Finále | 120 trojíc × 105 konfigurácií podpory. Všetkých 12 600 bez prekrývania rolí. Plné aj náhradné dvere, dve reakcie protokolu, návrat z náhľadu a potvrdenia, 10 dôsledkov a 1 024 kombinácií epilógov. |
| Stav | Preskočenie iba aktuálnej scény, obnova uprostred repliky a náhľadu, poškodený záznam, odmietnutý zápis, stará revízia, opakovaný výsledok, uzavretá galéria a jedna udalosť konca. |
| Spis | Dodatočné odomknutie po titulkoch, kontrola hraníc 15, 30 a 60, všetkých DOC-01 až DOC-15, duplicitných ID a opakovaného prehrania bez zmeny profilu. |
| Redakcia | Presné kľúčové vety, hovoriaci, povolené opakovania, rozsah a delenie na stránky. Overené časové hranice druhej kamery, izolácie, pravidla s budúcim dátumom, predpísaného rozsudku a tajného priznania. |

## Kontroly so zdrojmi GitHubu

Doplnkové skúšky prebehli v pamäti mimo lokálnej regresie. Nevyžadovali zmenu žiadneho spoločného modulu.

- B1–B3 pri a4e38006. Zhoda siedmich trás, 21 základných ID a siedmich pasívok a ulti podľa vlastníka. V skúške načítania bola použitá úroveň I.
- Bojové dialógy e6d17730. Všetkých 15 ID z roster.mjs a štyri povinné schopnosti zo story.mjs sú zhodné s rozhraním.
- Profil 2541c130. Porovnanie názvov a ID odmien s katalógmi dokumentov, odmien a úspechov. Pri fd0b4029 overené aj mapovanie všetkých 15 ID cez dialogueId a postup vstup → zmena zmluvy → DOC-01 cez packetEvents vo všetkých troch slotoch. Výsledkom je práve jedna udalosť každého typu na slot.
- Ukážka z [integračného návodu](INTEGRATION_2.md) overená v Node.js.

Testy pracujú s potvrdenými udalosťami. Nehrajú za bojový engine. Neprebehlo nasadenie, overenie skutočného úložiska klienta ani meranie ľudského čítania. Kontrola spoilerov kombinuje konkrétne zákazy a ručnú redakciu. Nejde o automatický dôkaz všetkých možných významov viet.
