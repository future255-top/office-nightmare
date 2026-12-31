# B8 · Záznamy o overení

## 31. 12. 2026 · B8.1a · Začiatočník a útočník proti Hydre

Na vetve `b8-strategies` bol vstup [a65e3b56d7ea44b828d424f3fe2a6764419ac0b7](https://github.com/future255-top/office-nightmare/commit/a65e3b56d7ea44b828d424f3fe2a6764419ac0b7). Pred úpravami ukazovala [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-before-b8-1a-a65e3b56) na rovnaký commit. V B8 bolo iba [zadanie](README.md).

### Pravidlá merania

- [B7.1a](../b7-hydra.mjs) má verziu `B7.1a/hydra/v21/1`. Záchrana je vždy `elixir`. Pre každú stratégiu sa samostatne volá `startHydra(seed)`. Počiatočná ruka sa v páre kontroluje. Neskoršie ruky sa môžu líšiť podľa poradia zahraných kariet.
- [Výber akcie](strategies.mjs) používa verziu `B8.1a/1` pre `beginner` aj `attacker`. K dispozícii sú aktuálna ruka, tím, HP, štíty, energia, nabitie, použitie ulti, známe účinky a avízo `hydraIntent`. Stratégie nedostanú číslo rozdania, generátor, balík, odhodené karty ani budúcu ruku.
- Začiatočník skúša karty v poradí ruky. Pre cieľ spojenca sa živé sloty prechádzajú od prvého. Potom nasledujú použiteľné ulti v poradí tímu. Ciele a vlastníci sú z [B2](../b2-cards.mjs), cena a dostupnosť ulti z [B3](../b3-abilities.mjs).
- Útočník porovná okamžitý úbytok HP Hydry pri každej dostupnej karte s cieľom a každej dostupnej ulti. [Vykonávacia časť](run.mjs) vyhodnotí jednotlivú akciu cez `stepHydra` na oddelenej kópii bez skrytých kariet. Vráti len číslo. Do zásahu sa ráta okamžité odpálenie ohňa aj okamžitá pasívna schopnosť. Budúce horenie ani odraz sa neodhadujú.
- Pri rovnosti vrátane nulového zásahu a dorazenia má prednosť prvá možnosť podľa začiatočníka. Obe stratégie ukončia ťah až po vyčerpaní dostupných akcií. Každú potvrdenú akciu vrátane konca ťahu spracuje výhradne `stepHydra`. Náhľad konca ťahu je zakázaný.

### Šesť kontrolných príkladov

Ruka je zapísaná kľúčmi B2. Za počtom ťahov sú HP pred obnovou v poradí Aegis / Chronos / Ember. Všetkých 12 súbojov skončilo víťazstvom s 0 HP Hydry.

| Rozdanie | Prvá ruka | Začiatočník · ťahy a HP | Útočník · ťahy a HP |
|---|---|---|---|
| 1 | `r h a w p` | 6 · 31 / 19 / 15 | 4 · 30 / 24 / 20 |
| 7 | `v h d u g` | 7 · 25 / 24 / 20 | 5 · 35 / 24 / 20 |
| 47 | `w u p g r` | 8 · 28 / 21 / 17 | 6 · 17 / 16 / 12 |
| 104 | `v g d w a` | 9 · 18 / 14 / 10 | 6 · 33 / 16 / 12 |
| 1027 | `w a g r v` | 9 · 12 / 16 / 12 | 7 · 25 / 21 / 17 |
| 1028 | `p a v d h` | 9 · 33 / 21 / 17 | 7 · 22 / 16 / 12 |

Pri **47** začiatočník začal Chybnou formulou (`w`). Hydra ostala na 80 HP. Útočník zvolil Súčet hodnôt (`u`) a znížil HP na 70. Prvý ťah pokračoval v poradí `w u p` oproti `u p w`. Celému tímu po víťazstve zostalo 66 oproti 45 HP. Ide o rozdiel dvoch celých postupov. Vplyv samotnej prvej karty sa neizoloval.

### Samostatná dávka 1–100

| Stratégia | Výhry | Prehry | Remízy | Nedokončené | Spolu |
|---|---:|---:|---:|---:|---:|
| Začiatočník | 100 | 0 | 0 | 0 | 100 |
| Útočník | 100 | 0 | 0 | 0 | 100 |

Počiatočná ruka sa zhodovala pri všetkých pároch. V 82 zo 100 párov sa líšila prvá karta. Šesť kontrolných čísel sa spustilo pred dávkou osobitne. Čísla 1, 7 a 47 sa do dávky počítajú len raz. Celkovo bolo prehraných 212 záznamov vrátane kontrol. Vzorka slúži na overenie merania. Nedáva odhad úspešnosti ľudí ani dôvod zmeniť živú náročnosť.

### Záznam a reprodukcia

Z koreňa repozitára v Node.js v24.24.0 spusti nasledujúce príkazy. Posledný vypíše úplný JSON na štandardný výstup. Veľký výpis sa v repozitári neukladá.

```sh
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8/run.mjs
node docs/simulations/b8/run.mjs --records
```

Polia `checks` a `batch` obsahujú samostatné páry. Napríklad `checks[2].attacker` nesie stratégiu, verziu, prvú ruku, výsledok, počet ťahov a HP tímu aj Hydry. Objekt `record` sa odovzdáva priamo do `replayHydra(record)`. Obsahuje verziu pravidiel, záchranu, číslo rozdania a postupnosť dvojíc akcia a cieľ. Sloty sa číslujú od nuly. Pri akcii bez výberu cieľa B7 druhú hodnotu ignoruje.

Každý dokončený beh znova prejde cez JSON a `replayHydra` s porovnaním prvej ruky a celého konečného stavu. Limity na zachytenie chyby sú 40 ťahov alebo 240 akcií. Pri neplatnom kroku, prekročení limitu či nezhode prehratia sa vráti `incomplete` s diagnostikou, rozdaním a dovtedy platnými krokmi. Príkaz pri takej chybe skončí neúspešne. V teste opakované použitie `w` na rozdaní 47 zlyhalo podľa očakávania pri druhej akcii a nezapočítalo sa ako prehra.

### Kontroly

| Príkaz po nastavení B4_MODELS | Výsledok |
|---|---|
| `node --test docs/simulations/b8/*.test.mjs` | 12/12 |
| `node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs` | 440/440 vrátane B8 |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2 |

[Testy rozhodovania](strategies.test.mjs) pokrývajú zmeny skrytého poradia a generátora, živé ciele, vyradenie, ceny, ulti, remízu v hodnotení aj nulový zásah. [Testy dávok](run.test.mjs) overujú každý záznam aj cez [kontrolu s v21](../b7-hydra-check.mjs), zmenu poradia, delenie dávky a chybové stavy. B8 zatiaľ meria iba Hydru s počiatočnou trojicou. Nasleduje B8.1b.
