# B8 · Záznamy o overení

## 31. 12. 2026 · B8.2a · Rovnaké rozdania Hydry

[Odovzdanie s priemermi, mediánmi, príkazmi a obmedzeniami](ODOVZDANIE.md) · [Výpočet](compare.mjs) · [Kontroly párovania](compare.test.mjs)

Pred úpravou sa všetkých 225 súborov pracovnej kópie zhodovalo s overeným vstupom `0330f6c5fc6233734fc08efb80bc34fa1366616c`. Ten istý commit chráni [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-before-b8-2a-0330f6c5). Šesť stratégií B8.1a až B8.1c zostalo bez zmeny.

### Koľko bojov trvalo daný počet ťahov

Každý riadok má 100 ukončených bojov so záchranou `elixir`. Aegis, Chronos aj Ember prežili všetkých 600 súbojov. Počet preživších bol v každom páre rovnaký. HP sme zaznamenali pred obnovou. Šesť kontrolných rozdaní sa do dávky nepripočítava.

| Stratégia | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Začiatočník | 0 | 0 | 2 | 19 | 24 | 27 | 22 | 6 | 0 | 0 |
| Útočník | 0 | 13 | 49 | 32 | 3 | 3 | 0 | 0 | 0 | 0 |
| Obranca | 0 | 0 | 14 | 39 | 20 | 15 | 9 | 2 | 0 | 1 |
| Priemerný | 0 | 3 | 51 | 24 | 8 | 12 | 2 | 0 | 0 | 0 |
| Skúsený | 0 | 43 | 47 | 10 | 0 | 0 | 0 | 0 | 0 | 0 |
| Expert | 1 | 65 | 27 | 7 | 0 | 0 | 0 | 0 | 0 | 0 |

### Porovnanie každej dvojice na 100 rozdaniach

Prvé dva stĺpce s počtami porovnávajú **pravú stratégiu s ľavou**. Každá trojica čísel udáva menej / rovnako / viac. Posledný stĺpec porovnáva HP kratšieho boja s dlhším v oboch smeroch a vynecháva rovnakú dĺžku.

| Ľavá | Pravá | Ťahy pravej | HP pravej | HP pri kratšom boji |
|---|---|---:|---:|---:|
| Začiatočník | Útočník | 90 / 8 / 2 | 38 / 5 / 57 | 31 / 4 / 57 |
| Začiatočník | Obranca | 60 / 22 / 18 | 3 / 0 / 97 | 18 / 0 / 60 |
| Začiatočník | Priemerný | 82 / 12 / 6 | 20 / 3 / 77 | 12 / 3 / 73 |
| Začiatočník | Skúsený | 100 / 0 / 0 | 5 / 1 / 94 | 5 / 1 / 94 |
| Začiatočník | Expert | 99 / 1 / 0 | 3 / 0 / 97 | 3 / 0 / 96 |
| Útočník | Obranca | 6 / 17 / 77 | 4 / 0 / 96 | 73 / 0 / 10 |
| Útočník | Priemerný | 14 / 47 / 39 | 16 / 9 / 75 | 23 / 2 / 28 |
| Útočník | Skúsený | 55 / 35 / 10 | 7 / 3 / 90 | 6 / 2 / 57 |
| Útočník | Expert | 68 / 28 / 4 | 7 / 3 / 90 | 5 / 1 / 66 |
| Obranca | Priemerný | 70 / 18 / 12 | 89 / 3 / 8 | 60 / 3 / 19 |
| Obranca | Skúsený | 88 / 11 / 1 | 54 / 4 / 42 | 45 / 3 / 41 |
| Obranca | Expert | 93 / 7 / 0 | 56 / 4 / 40 | 51 / 4 / 38 |
| Priemerný | Skúsený | 67 / 28 / 5 | 15 / 5 / 80 | 9 / 3 / 60 |
| Priemerný | Expert | 83 / 13 / 4 | 19 / 3 / 78 | 16 / 2 / 69 |
| Skúsený | Expert | 30 / 68 / 2 | 31 / 46 / 23 | 14 / 1 / 17 |

V JSON sú trojice `turns`, `teamHp` a `survivors` usporiadané rovnako. Matica `joint` má riadky podľa rozdielu ťahov, stĺpce podľa rozdielu HP. Pri `shorterHp` rozhoduje rýchlejšia strana. Z celkových 1 500 porovnaní sa dĺžka líšila v 1 185. V 371 z nich mala rýchlejšia družina menej zdravia. Každý boj vstupuje do piatich porovnaní, výsledky preto nie sú nezávislé.

### Skúsený hráč a expert

Expertovi stačilo v priemere o 0,27 ťahu menej a zostalo mu o 1,28 HP menej. Pri 68 rovnako dlhých bojoch mal 17-krát menej HP, 45-krát rovnako a 6-krát viac. Z 30 kratších skončil s nižším zdravím na rozdaniach 9, 20, 30, 31, 37, 52, 53, 54, 69, 77, 89, 96 a 99. Dlhšie bojoval iba na 47 a 73.

| Rozdanie | Skúsený · ťahy / HP | Expert · ťahy / HP | Rozdiel experta |
|---|---:|---:|---|
| 9 | 5 / 90 | 4 / 79 | O ťah skôr, o 11 HP menej |
| 47 | 4 / 84 | 6 / 71 | O dva ťahy neskôr, o 13 HP menej |
| 73 | 5 / 72 | 6 / 90 | O ťah neskôr, o 18 HP viac |

### Kontrola merania

- Porovnanie odmietne duplicitné číslo rozdania, inú prvú ruku oproti B7, zámenu stratégie, verzie, pravidiel či záchrany a neplatné počty ťahov alebo HP.
- Súhrn stratégie používa dokončené boje. Párová tabuľka počíta len prípady, keď obe strany vyhrali. Ostatné eviduje v `excluded`. Chýbajúci priemer alebo medián je `null`. Pri nedokončenom behu príkaz ohlási chybu a skončí neúspešne.
- [Regresia celej dávky](run.test.mjs) a štyri cielené testy doplnili B8 na 31/31. Spoločná sada 459/459 vrátane B8. Kampaň, Q0.1 a Q0.2 prešli.
- Nezávislý prepočet z výpisu `run.mjs --records` v Pythone potvrdil výsledky 636 behov, rozdelenia a prežitie pre šesť stratégií, počty pre všetkých 15 dvojíc a všetkých 1 500 rozdielov. Stručný výstup súhlasil s podrobným po odobratí zoznamov rozdielov. Veľké výpisy sa neukladajú.

## 31. 12. 2026 · B8.1c · Plánovanie ťahu a odhad ďalších dvoch

Vstup vetvy `b8-strategies` a [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-before-b8-1c-a038abc2) pred zásahom mali SHA [a038abc21ba75cdf0f591935fe3ba76185b81bea](https://github.com/future255-top/office-nightmare/commit/a038abc21ba75cdf0f591935fe3ba76185b81bea). Všetkých 222 súborov pracovnej kópie súhlasilo s GitHubom.

### Čo stratégie poznajú

[Skúsený hráč a expert](planning.mjs) používajú verziu `B8.1c/1` a pravidlá [B7.1a](../b7-hydra.mjs) `B7.1a/hydra/v21/1`. Záchrana je `elixir`. Vidia aktuálnu ruku, zostavu a jej stav, HP Hydry na začiatku ťahu aj teraz, štíty, energiu, nabitie, známe účinky a avízo. Skryté karty, odhodené karty, seed ani generátor nevstupujú do plánu.

[Vykonávacia časť](run.mjs) skúša jednu kartu alebo ulti cez `stepHydra` na oddelenej kópii bez skrytých kariet. Po každom kroku sprístupní len viditeľné údaje a aktualizované avízo. Obe stratégie prejdú legálne pokračovania až po okamžité víťazstvo alebo vyčerpanie možností. Každý krok spotrebuje kartu alebo jedinú ulti. Pri piatich kartách má plán najviac šesť takýchto akcií. Skutočný koniec ťahu vykoná B7 iba pri potvrdení, ak boj ešte trvá. Ďalšiu ruku plánovač nedostáva.

1. Prednosť má najkratšia okamžitá výhra. Pri nájdení výhry sa preskočia vetvy, ktoré už nemôžu priniesť kratšiu. Pri rovnosti platí prvé nájdené poradie podľa ruky, živých cieľov a ulti.
2. Bez okamžitého dorazenia má prednosť najmenej hrdinov ohrozených smrteľným zásahom podľa avíza. Ďalej obaja hodnotia aktuálny stav. Dva body má jednotka úbytku HP Hydry, prvá dávka ohňa a potenciálny protiútok za úplné bloky. Jeden bod má jednotka odstráneného štítu Hydry alebo pokrytej sily ohláseného útoku. Sú to odhady pred zásahom.
3. **Expert** navyše hodnotí viditeľné následky na dva ďalšie ťahy. Prvý odhad tvorí druhá dávka ohňa mínus dvojnásobok dlhu energie a riziko štítu pri avíze Ochrany dát. Riziko vychádza z aktuálneho poklesu HP a hranice prerušenia podľa [B4](../b4/hydra.mjs). Druhý odhad tvorí tretia dávka a hodnota nabitia, ak ulti ešte nebola použitá. Prvý odhad má dvojnásobnú váhu oproti druhému. Ide o pracovné váhy. Neodhaľujú budúce karty ani skutočné výsledky ďalších ťahov.

### Výsledky

V dávke 1–100 všetkých šesť stratégií vyhralo po 100 súbojov. Každá mala 0 prehier, 0 remíz a 0 nedokončených behov. Pri 14 rozdaniach sa líšila prvá akcia skúseného hráča a experta. V oddelenej kontrole je za počtom ťahov uvedené zdravie pred obnovou v poradí Aegis / Chronos / Ember.

| Rozdanie | Skúsený hráč · ťahy a HP | Expert · ťahy a HP |
|---|---|---|
| 1 | 4 · 30 / 24 / 20 | 4 · 30 / 24 / 20 |
| 7 | 4 · 35 / 24 / 20 | 4 · 35 / 24 / 20 |
| 47 | 4 · 40 / 24 / 20 | 6 · 33 / 21 / 17 |
| 104 | 5 · 33 / 32 / 28 | 5 · 33 / 32 / 28 |
| 1027 | 5 · 40 / 32 / 28 | 5 · 28 / 24 / 20 |
| 1028 | 5 · 38 / 27 / 23 | 5 · 36 / 27 / 23 |

**Rozdanie 47.** Skúsený hráč otvoril postupom `p g r u`, expert zvolil `w p u`. Obaja znížili HP Hydry na 66. Skúsený hráč mal pred zásahom nekrytú silu 8, plné nabitie a dlh jednej energie. Expert mal nekrytú silu 10, nabitie 4 a žiadny dlh. Po započítaní odhadu dostali oba postupy u experta rovnaké skóre. Rozhodlo poradie ruky. V tomto prípade expert potreboval o dva ťahy viac a tímu zostalo o 13 HP menej. Výsledok závisí aj od neskorších rozhodnutí.

**Záťažová skúška 104 mimo dávky.** Po siedmich vynechaných ťahoch z B8.1b mali hrdinovia 6 / 3 / 12 HP a hrozil zásah 8 na každého. Obaja naplánovali `h w r p v` so štítom pre Chronosa. Oslabenie znížilo avízo na 5 a Požičaný čas umožnil zahrať všetkých päť kariet. Po zásahu zostalo 1 / 3 / 7 HP. Obaja v 13. ťahu prehrali. Celý priebeh súhlasil s v21. Bežné rozdanie 104 začína bez vynechania ťahov.

### Cena výpočtu a overenie

[Meranie](cost.mjs) najskôr zahreje obe stratégie na šiestich kontrolách. Potom zopakuje dávku 1–100 trikrát s obráteným poradím pri druhom behu. Overí zhodu záznamov. Čas zahŕňa celý priebeh aj prehratie v B7, bez kontrol v21 a bez výpisu. Medián platí pre toto pracovné prostredie s Node.js v24.24.0.

| Stratégia | Plány | Náhľady akcií | Vyhodnotené postupy | Najviac náhľadov na ťah | Medián za 100 bojov |
|---|---:|---:|---:|---:|---:|
| Skúsený hráč | 467 | 114 481 | 67 242 | 1 534 | 1 108 ms |
| Expert | 440 | 112 452 | 66 278 | 1 534 | 1 046 ms |

Expert v tejto dávke odohral menej ťahov. Z času celej dávky sa nedá určiť, či je rýchlejší pri rovnakej pozícii. Plán sa počíta raz na ťah. Časy sú mimo opakovateľných záznamov.

Z koreňa repozitára v Bash nastaviť `export B4_MODELS=docs/simulations/b4/v21`.

| Príkaz | Výsledok |
|---|---|
| `node docs/simulations/b8/cost.mjs` | Zhodné záznamy vo všetkých troch behoch, časy vyššie. |
| `node docs/simulations/b8/run.mjs --records` | 36 kontrolných a 600 dávkových záznamov prešlo prehratím po prenose cez JSON. |
| `node --test docs/simulations/b8/*.test.mjs` | 26/26 vrátane kontroly všetkých 636 záznamov proti v21. |
| `node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs` | 454/454 vrátane B8. |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2. |

[Nové testy](planning.test.mjs) overujú aj zákaz čítania skrytých údajov, dobíjanie ulti uprostred ťahu a neplatné predčasné ukončenie náhľadu. Kontrolný súčet pôvodných 424 záznamov sa oproti B8.1b nezmenil. Výsledky neodhadujú úspešnosť ľudí. Ďalej B8.2a podľa [zadania](README.md).


## 31. 12. 2026 · B8.1b · Obranca a priemerný hráč

Pred zmenami mala vetva `b8-strategies` aj [samostatná záloha](https://github.com/future255-top/office-nightmare/tree/backup/b8-before-b8-1b-2b980f05) rovnaké SHA [2b980f05d2db0c1ff1013f9b66ee42507f3540dd](https://github.com/future255-top/office-nightmare/commit/2b980f05d2db0c1ff1013f9b66ee42507f3540dd). Všetkých 221 lokálnych súborov súhlasilo s GitHubom.

### Rozhodovanie podľa avíza

[Obe stratégie](strategies.mjs) majú verziu `B8.1b/1`. Zohľadňujú jednu aktuálne dostupnú akciu. [Simulátor](run.mjs) použije `stepHydra` a `hydraIntent` z [B7.1a](../b7-hydra.mjs). Náhľad vracia HP bossa, členov tímu so zdravím a štítmi a aktuálne avízo. Nevykonáva sa koniec ťahu. Výber nemá prístup k číslu rozdania, generátoru, skrytému balíku ani budúcej ruke.

1. Prvá akcia, ktorá okamžite porazí Hydru, má prednosť. Inak obe stratégie najprv maximalizujú počet zachránených. Ohrozený je živý hrdina, ktorému podľa avíza po odpočítaní štítu hrozí zásah aspoň za jeho zostávajúce HP. Za zachráneného sa počíta, ak po akcii už táto hrozba nie je smrteľná.
2. Ochrana je pokles nekrytej sily ohláseného zásahu plus prípadná obnova HP pri akcii. Zahŕňa aj oslabenie Hydry. Štít nad výšku útoku nepridáva hodnotu. Základná trojica v tomto boji nemá liečivú kartu, takže liečenie tu nebolo overené.
3. **Obranca** pri rovnakom počte zachránených uprednostní väčšiu ochranu celého tímu, potom väčšiu ochranu hrdinov s nízkym zdravím a potom priamy zásah.
4. **Priemerný hráč** pri zhode hodnotí dva body za každý okamžite odobratý HP Hydry, jeden bod za jednotku ochrany a ďalší bod za ochranu hrdinu s nízkym zdravím. Pri zhode uprednostní ochranu pri nízkom zdraví a následne zásah. Konečné poradie pre oboch je poradie ruky, živých cieľov a potom ulti ako pri začiatočníkovi.

Nízke zdravie znamená najviac štvrtinu maxima pred akciou. Hranica a váhy sú pracovné predpoklady správania. Pri rovnakom avíze 13 a štíte 6 na Aegis volí priemerný hráč pri 12/48 HP Validáciu dát a pri 13/48 HP Úder štítom. Obranca v oboch situáciách volí ochranu. Ide o samostatný test jednej akcie.

### Záťažové prípady mimo dávky

Na rozdaniach 47 a 104 sme úmyselne sedemkrát ukončili ťah bez akcie. V ôsmom ťahu mali Aegis, Chronos a Ember 6 / 3 / 12 HP a Hydra hlásila zásah 8 na každého. [Testy](protection.test.mjs) porovnali celý priebeh vrátane pokračovania po tomto ťahu s v21.

| Rozdanie | Rozhodnutie | HP po zásahu v 8. ťahu |
|---|---|---|
| 47 · obe stratégie | Záložná kópia dá každému 5 štítu. Chronos by prišiel presne o zostávajúce 3 HP, preto dostane aj Validáciu dát. | 3 / 3 / 9 |
| 104 · obranca | Chybná formula zníži avízo z 8 na 5 pre všetkých. Validácia dát potom chráni Chronosa. | 1 / 3 / 7 |
| 104 · priemerný hráč | Najskôr chráni Aegis. Potom oslabí Hydru, ale 5 poškodenia stále stačí na vyradenie Chronosa. | 6 / 0 / 7 |

Na rozdaní 104 prvá ochranná akcia odvráti jednu smrteľnú hrozbu v oboch prípadoch. Obranca zvolí celkovú ochranu 9 namiesto 8. Priemerný hráč pri svojej váhe pre nízke zdravie pridelí štítu 16 bodov a oslabeniu 15. Druhú akciu si vopred neplánuje.

### Kontroly a dávka

Výber záchrany je `elixir`, pravidlá `B7.1a/hydra/v21/1`. Kontrolné rozdania 1, 7, 47, 104, 1027, 1028 prešli samostatne. Za počtom ťahov sú HP pred obnovou v poradí Aegis / Chronos / Ember.

| Rozdanie | Obranca · ťahy a HP | Priemerný hráč · ťahy a HP |
|---|---|---|
| 1 | 5 · 38 / 32 / 28 | 6 · 25 / 19 / 15 |
| 7 | 9 · 38 / 24 / 20 | 5 · 38 / 27 / 23 |
| 47 | 9 · 36 / 27 / 23 | 8 · 20 / 24 / 20 |
| 104 | 9 · 29 / 24 / 20 | 8 · 24 / 19 / 10 |
| 1027 | 8 · 35 / 32 / 28 | 7 · 31 / 24 / 20 |
| 1028 | 6 · 38 / 27 / 23 | 8 · 25 / 19 / 15 |

V samostatnej dávke 1–100 mala každá zo štyroch stratégií 100 výhier, 0 prehier, 0 remíz a 0 nedokončených behov. Obranca a priemerný hráč začali inou kartou v 93 prípadoch. Pri bežnom rozdaní 47 zostalo tímu obrancu 86 HP po deviatich ťahoch a tímu priemerného hráča 64 po ôsmich. Z týchto skúšok sa nedá odhadnúť úspešnosť ľudí ani určiť finálna náročnosť.

### Reprodukcia a testy

V Node.js v24.24.0 z koreňa repozitára najprv nastaviť `export B4_MODELS=docs/simulations/b4/v21`.

| Príkaz | Výsledok |
|---|---|
| `node docs/simulations/b8/run.mjs --records` | 24 kontrolných a 400 dávkových záznamov, všetky sa dali prehrať cez `replayHydra` po prenose cez JSON. |
| `node --test docs/simulations/b8/*.test.mjs` | 19/19 vrátane kontroly všetkých 424 súbojov proti v21. |
| `node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs` | 447/447 vrátane B8. |
| `node v2/campaign/test.mjs` | PASS pre 7 trás, 108 variantov prvej voľby, oba boje, uloženia, Q0.1 a Q0.2. |

Pôvodných 212 záznamov začiatočníka a útočníka má po oddelení nových stratégií totožný kontrolný súčet ako pred úpravou. Ďalší krok B8.1c sa týka plánovania a ceny výpočtu.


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
