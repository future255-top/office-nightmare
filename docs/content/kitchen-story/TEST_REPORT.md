# Overenie kuchynky · 1. 1. 2027

Node.js v24.24.0, všetkých osem modulov vrátane testov prešlo kontrolou syntaxe. [Automatická regresia](kitchen.test.mjs) prešla v 18 z 18 testov bez vynechaní.

```sh
cd docs/content/kitchen-story
for f in *.mjs; do node --check "$f" || exit 1; done
node --test kitchen.test.mjs
```

## Čo sa overilo

| Oblasť | Výsledok |
|---|---|
| Trasy | Všetkých 7 štandardných poradí B1 a širší priestor všetkých 7! permutácií vrátane týchto siedmich. Spolu 5 040 poradí × 4 vstupy. Vždy 6, 9, 10 a 10 prítomných, pätnásť predmetov a tri otázky na osobu. |
| Neplatný postup | Chýbajúca, duplicitná, cudzia či preusporiadaná záchrana, nesprávny víťazný tím, preskočená návšteva a repliky neprítomných zablokované. |
| Osobné kapitoly | Skúška poslednej záchrany každej zo siedmich zachraňovaných postáv, prerušenie a opätovné čítanie. Súvislá kampaň prečítala 40 kapitol a uložila desať rôznych poznámok. |
| Otázky | Sedem priechodov po 105 otvorených uzloch vrátane obnovy medzi návštevami. Dosiahnuteľných 120 zo 120. |
| Rozhovory na pozadí | Sto ID kampane na každú zo siedmich trás pri každej návšteve pokrylo 52 z 52 scén. Skúšané aj stíšenie, prekrytie, prahy 12 a 30 sekúnd, limit dvoch po načítaní i návrate. |
| Predmety a kamera | 60 prvých, opakovaných aj podmienených reakcií, kontrola štvrtej reakcie, neplatnej prílohy a jednorazového nálezu. Obe hranice panorámy, široký výrez, uloženie polohy. |
| Pravidlá | Plné HP a návrat všetkých postáv, povinné hrdinky, zmena III aj v rezerve, výbava, minimálna obťažnosť, dve automatické vylepšenia mimo víťaznej trojice. |
| Zápisy | Odmietnutý zápis, opakovanie, poškodené dáta, rozčítaný dialóg, kontrola revízie pri návrate a prázdny zoznam udalostí po obnove. |
| Redakcia | Poradie scén, hovoriaci, motívy, načasovanie, ID, odkazy, úmyselne poškodené dáta. Kontrola presnej zhody textov a limitu 96 znakov UTF-16. |

## Kontrola slovenských textov

| Obsah | Textové položky | Najdlhšia |
|---|---:|---:|
| Vstupné scény | 48 | 90 |
| Osobné kapitoly | 200 | 67 |
| Otázky a odpovede | 240 | 77 |
| Rozhovory na pozadí | 155 | 51 |
| Predmety | 180 | 53 |
| **Spolu** | **823 rôznych** | **90** |

Počet zahŕňa otázky hráča a popisy predmetov. Réžia ani titulky kapitol sa doň nepočítajú. Pri redakcii sa odstránila opakovaná otázka a zosúladili sa dve narážky na automatické vylepšenie. Prvý test výberu rozhovorov na štandardných trasách dosiahol iba 51 z 52. V prvej kuchynke teraz na hodené hrozno reaguje Elixir, ktorá môže byť zachránená spolu s Volt. Opakované overenie prešlo. Dlhšie schválené repliky nechaj čitateľovi potvrdiť ručne.

## Samostatné kontroly mimo testovacieho súboru

- Ukážka z [návodu](INTEGRATION.md) vrátila prvú repliku Ember, DOC-01 a šesť ľudí po obnove.
- V pamäti sa overil externý adaptér a vyhľadanie dokumentov z [verzie c4cdd5d7](https://github.com/future255-top/office-nightmare/tree/c4cdd5d7bb9efb0ff17c0bcc7ebd28c1edda3a40/docs/content/meta-progression). Tri sloty × (4 vstupy + 12 príloh) dali 48 správnych udalostí. Opätovné načítanie nevydalo ďalšiu. Zhoduje sa 40 ID kariet, desať maximálnych HP a tri názvy obťažnosti. Po verziu 2541c130 sa v tejto vetve zmenili iba dokumenty.
- Testy používajú pripravené vstupy kampane. Nevykonávajú súboje ani zápis skutočného profilu. Ovládanie, čitateľnosť na zariadení, zvuk, pohyb a obnovu z úložiska klienta treba otestovať pri integrácii.
