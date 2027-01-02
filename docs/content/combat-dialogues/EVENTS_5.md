# BD43 · Od avíza k potvrdenej replike

Základ [BD42](https://github.com/future255-top/office-nightmare/commit/5721890501a9951bd4156a5e78f2819127b8a3e5) je obnoviteľný pôvodný commit. Pred zápisom bola vytvorená oddelená lokálna kópia a overená zhoda všetkých 145 súborov. Vstupy [B11.11a](https://github.com/future255-top/office-nightmare/commit/c6bd011be48d781e6c62a2b661a81a288692c8c8) sa čítajú mimo tejto vetvy.

`client.mjs` a `play-client.mjs` sledujú `action` a `run.s` pre prvé dva boje. Po nich `run` ešte patrí Keeperovi. Pre boje 3–6 sa používa príslušné `currentInbox / Dashboard / Query / Sas` a rovnomenné `commit*`. Vstupný `confirm*` uzamkne tím. `resume-client.mjs` pozná poradové číslo bubliny, nové denníky navyše rozlišujú pozíciu v pokuse a v histórii boja.

| Udalosť | Dôkaz po úspešnom zápise | Kedy mlčať |
|---|---|---|
| Otvorenie | Fáza *Opening po confirm, prvá snímka bez last, tím z heroes.team | Výber tímu, prehratie filmu, opätovné čítanie |
| Avízo | announcement pred krokom, po kroku nové announcement | Sila ani cieľ ešte neznamenajú zásah |
| Príkaz | Jediný nový prvok *Log.events a zhodný last.move. Karta podľa deck.owner, ulti podľa aktuálnej identity v slote | Náhľad, nulový výsledok, chýbajúci aktér, prepis histórie |
| Útok a obrana | last.result.strike, blocked, loss a výsledné HP | Samotný koniec ťahu, horenie pred úderom |
| Cieľ a fáza | Rozdiel potvrdených avíz v tom istom ťahu, zmena announcement.phase | Bežná rotácia na ďalší ťah, samotná hranica HP |
| Kombinácia | last.earned a uložený objav, refund osobitne | found je celá história, bez dôkazu účinku žiadny jeho opis |
| Koniec | battle.outcome, pri výhre free3 až free6 | Prehra, scéna záchrany, načítaná odmena |
| Odveta | retry zmení attempt, draw je interná druhá položka po rozhodnutí | Pri remíze sa posledný výsledok stratí v obnovenom vstupe. Žiadny odhad víťaza |
| Kuchynka | Vstup do room2 alebo nový príkaz return v kitchen.events | Zrušený návrat, neskorý príkaz, stará odpoveď |

`node route5.mjs "$B11_ROOT" "$BD_DATA"` prejde každú potvrdenú akciu, uloží tri dočasné stopy pre testy a vypíše prvý krok každého boja na každej zmluve. `order` je odvodené poradie v denníku od 1. Do herného uloženia sa nepridáva.
