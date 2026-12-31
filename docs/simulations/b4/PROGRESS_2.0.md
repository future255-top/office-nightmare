# B4.1 · Záznamy o overení

<a id="audit"></a>

## B4.1 · Záverečný audit · 31. 12. 2026

Pred zásahom sa 64 zo 64 miestnych súborov zhodovalo s [72b95a3](https://github.com/future255-top/office-nightmare/commit/72b95a371710ccfe9c59b0ac5e72e73cba432b0e). [Overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1-audit-72b95a37) ukazuje na rovnaký commit. Na porovnanie slúžilo [c8d3ea2](https://github.com/future255-top/office-nightmare/commit/c8d3ea23554b27ec34ac08c2b5ae8fc9f5ad6325) z vetvy hlavného agenta. [Odovzdanie](ODOVZDANIE.md) uvádza presné príkazy, počty a rozdiely. Zdroje desiatich modelov a spoločný výpočet ťahu zostali bez zmeny.

### Spoločné skúšky

[Štyri testy auditu](audit.test.mjs) kontrolujú profily a všetkých 35 názvov, poškodenie a obranu, zrušenie odpovede pri porážke a rozhranie pre názvy v21. Pre každý zo siedmich neprázdnych výberov živých pozícií vzniklo 63 situácií. Zahŕňajú 32 krokov prvých cyklov, 29 krokov v druhých fázach a obe voľby pri Druhých dverách.

- Pri štyroch možnostiach presmerovania, dvoch stavoch oslabenia a štyroch rozloženiach štítov vzniklo 14 112 kontrol. Porovnali sa náhľady, ciele, skutočné bloky, straty HP, odraz, postup ťahu a nemennosť vstupov.
- V 882 prípadoch porážky priamym zásahom alebo ohňom neprišiel útok, protizásah ani ďalší ťah.
- Pri prvom priamom porovnaní s testom hlavného agenta prešlo 6 zo 7 skúšok. Prvý nesúlad bol názov Časová pečiatka oproti Poslednému podpisu. Po použití [dvoch názvov v21](v21/labels.mjs) prešlo všetkých sedem vrátane kontroly šiestich zámerných chýb. Pôvodný test aj referenčné dáta ostali nezmenené.

[Voliteľná skúška s B3](check-heroes.mjs) počítala zhodný úvodný stav oddelene cez B3 a B4. Z 120 trojíc, šiestich poradí, siedmich skupín preživších a desiatich bossov vzniklo 50 400 vstupov. Ďalších 8 640 použilo ulti živej Aegis. Rozpis sily podľa cieľov pochádza z B4. Test porovnáva spracovanie tejto sily, horenia a odrazu. Nejde o nezávislé overenie výberu cieľa cez B3. To pri prvých dvoch bossoch pokrýva porovnanie s kampaňou.

Samostatne prešlo 181 testov B4, 36 testov B1 a B2 a kampaň. Pri spoločnej kontrole s modulmi hlavného agenta prešlo 295 testov vrátane uvedených 217, kampaň, Q0.1 a Q0.2. Všetky výsledky sú z numerických a programových skúšok bez nasadenia.

<a id="nazvy"></a>

## B4.1j.1 · Názvy schopností podľa príbehu · 31. 12. 2026

Pred úpravou zodpovedalo všetkých 64 súborov pracovnej kópie [commitu 490f42c](https://github.com/future255-top/office-nightmare/commit/490f42c44a1cb21f77dd870468eff71e8279690a). [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1-names-490f42c4) má rovnaké SHA.

[Prehľad podľa scén 8A](PROGRESS.md#nazvy) zahŕňa 32 položiek bežných cyklov, odlišný názov pri vypnutej bráne Colossa, avízo druhej fázy Hallucination Engine a jednorazovú voľbu v závere. Z 35 názvov sa zmenilo 20. Nasledujúce dvojice sú v poradí pôvodných položiek. [Query Architect](query.mjs) si ponecháva INNER JOIN, DELETE a ROLLBACK.

| Model | Pred úpravou | Po úprave |
|---|---|---|
| [Excel Hydra](hydra.mjs) | Trojitý výdych | Trojité hodnotenie |
| [Deadline Keeper](keeper.mjs) | Posledný podpis | Časová pečiatka |
| [Inbox Overlord](inbox.mjs) | Záplava spamu · Urgentná požiadavka | Duplicitné správy · Hlásenie o incidente |
| [Dashboard Colossus](dashboard.mjs) | Kontext filtra · Preťaženie DAX | Filter ohrozených · Miera rizika |
| [SAS Necromancer](sas.mjs) | Stĺpec navyše · Duplicitné riadky | Chýbajúca hodnota · Obnovené záznamy |
| [Meeting Puppeteer](meeting.mjs) | Zmena programu · Povinná porada · Nekonečná diskusia | Tichý súhlas · Povinná účasť · Zamietnutá námietka |
| [Grand Auditor](auditor.mjs) | Kontrola postupu · Závažné zistenie | Záznam o pochybení · Nedostatok dôkazov |
| [Hallucination Engine](hallucination.mjs) | Strojové učenie · Vyčerpané tokeny · Nová verzia | Naučený vzorec · Cena ilúzie · Dvojitá projekcia |
| [Corporate Nightmare](corporate.mjs) | Reorganizácia · Rastúce KPI · Protokol nočnej mory · Posledný termín | Ľudská chyba · Prepočet rizika · Ochranný protokol · Chyba modelu |

**Prevzatie.** Na zobrazenie používať `intent.name` a pri vykonanom útoku `strike.name`. Poradie porady vracia `upcoming`, SAS avizuje záverečný útok vo `warning.name` a zmenu projekcie oznamuje `upgrade`. Názov medziscény `Druhé dvere` zostáva v `scene`. Až pri nasledujúcom avíze uvidí hráč názov Chyba modelu. Interné kľúče `signer`, `kpi`, `discussionBonus` a ostatné polia ostali rovnaké.

[Zobrazenie kampane](../../../v2/live/display.mjs) pri tomto SHA používa Trojitý výdych a Posledný podpis. Pri prevzatí skontrolovať oba názvy aj vo výučbe a opisoch. V B4 sa menia výlučne modely, očakávania testov a miestne záznamy. Historické zápisy v zozname zmien zachovávajú dobové názvy.

**Overenie.** Pri porovnaní zdrojov všetkých desiatich modelov s východiskom sa líšili iba texty názvov. Samostatná kontrola spustila pôvodné aj upravené funkcie nad rovnakými argumentmi zo skúšok B4. Po nahradení pôvodných názvov podľa tabuľky sa zhodovali celé návratové hodnoty pri 288 078 úspešných volaniach `intent` a `resolve`. Výstupy pokryli všetkých 35 názvov. Počet zahŕňa opakované volania pri rovnakom stave. Táto skúška nemeria náročnosť ani úspešnosť hráčov.

| Skúška z koreňa repozitára | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 177 zo 177 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 |
| Príklady v tomto súbore | Spustených 10 z 10 vrátane náhľadu upraveného poradia porady |

<a id="corporate"></a>

## B4.1j · Corporate Nightmare · 31. 12. 2026

Východisko na `b4-bosses` je [967d97d1b71fda163c39eb827c3410e4033b76a1](https://github.com/future255-top/office-nightmare/commit/967d97d1b71fda163c39eb827c3410e4033b76a1). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1j-967d97d1) s rovnakým SHA. Identifikátory všetkých 62 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** V [desiatom stretnutí 8A](../../8A_SCENAR_KAMPANE.md#10-the-corporate-nightmare) sa Architekt drží starého záznamu. [Model](corporate.mjs) využíva časovú pečiatku a poslednú energiu od Keepera, prerušenie ochrany od Hydry a novú voľbu pri dverách. [Námety schopností](../../../BOSSES.md) rozvíja [cyklus s dvoma fázami](PROGRESS.md). V oboch možnostiach Chronos počká, kým Ember prejde. Rozhodnutie sa týka rozloženia nárazu v aktuálnej trojici. Nevyžaduje konkrétneho hrdinu v zostave.

### Rozdanie 3 · Kedy sa oplatí stratiť viac HP

[Kampaň](../../../v2/live/combat.mjs) cez `context({}).begin(3)` rozdá `w g p v a`. Chybná formula, Záložná kópia a Validácia dát na prvého hrdinu minú štyri energie. Oslabenie zníži zásah o 3. Štíty majú 13, 5 a 5 bodov. V modeli pri nulovom bonuse KPI náraz na prvého hrdinu spôsobí stratu 8 HP. Rozložený náraz odoberie druhému a tretiemu po 2 HP.

| HP pred nárazom | HP po prevzatí prvým hrdinom | HP po rozložení na tím | Ako zachrániť všetkých |
|---|---|---|---|
| 8, 9, 9 | 0, 9, 9 | 8, 7, 7 | Rozložiť náraz |
| 18, 2, 2 | 10, 2, 2 | 18, 0, 0 | Vybrať prvého hrdinu |

Príklad druhého riadka z koreňa repozitára cez `node --input-type=module`. Pozícia pri dverách je kontrolný vstup. Oba výpočty používajú rovnaký stav pred útokom.

```js
import {start, resolve} from './docs/simulations/b4/corporate.mjs'
const s = {...start([18, 2, 2]), turn: 7, finalTurn: 7, before: 96, boss: 96,
  weak: true, sh: [13, 5, 5]}
const guard = resolve(s, {cover: 0})
const team = resolve(s, {cover: 'team'})
console.log(guard.after.life.join(','), team.after.life.join(',')) // 10,2,2 18,0,0
```

### Ako odovzdať ťah

1. Začať cez `start(life)`. Ďalej použiť `after`. Počas ťahu zachovať `before` z avíza a pri zmene zdravia aj `openingLife`. Do `boss` a `ward` dať aktuálne hodnoty po kartách. Na náhľad použiť `intent(state, effects)`, na výsledok `resolve(state, effects)`. Polia `record`, `kpi` a `finalTurn` prenáša model.
2. **Ľudská chyba.** Priebežne odovzdať do `effects.lastActor` živú pozíciu 0–2 posledného hrdinu, ktorý použil kartu alebo ulti. Pasívna schopnosť ani jednotlivé zásahy majiteľa nemenia. Ak nikto nekonal, rozhodujú najvyššie HP pri avíze, pri zhode skoršia živá pozícia. Architekt zapíše `record` pred prípadným presmerovaním. V rozdaní 3 je po poradí `a v` cieľom prvý hrdina so štítom 8 a stratí 10 HP. Pri `v a` zostáva štít na tom istom mieste, ale druhý hrdina stratí 18 HP.
3. **Prepočet rizika.** Odovzdať zostatok energie `state.e` po všetkých úpravách. Pri kladnom zostatku Architekt opäť mieri na zaznamenaného hrdinu. Ak padol, vyberie živého podľa HP pri novom avíze. Pri nule útočí na všetkých živých a `nextKpi = min(4, kpi + 2)`. Aktuálny zásah ešte používa starú hodnotu. Zachovaná energia doterajší bonus nezníži. Po útoku záznam zanikne.
4. **Ochranný protokol.** `missing` ukazuje, koľko chýba do straty 18 HP od avíza vrátane záverečnej dávky ohňa. Zásahy do štítu sa nepočítajú. Pri úspechu je `interrupted` pravdivé a KPI sa vynuluje. Existujúci štít zostane. Inak sa štít doplní na maximum zo zvyšku a `wardFloor` (11 alebo 14). Oslabenie ostane na ďalší útok. V rozdaní 4 Absolútna hodnota a Súčet hodnôt spolu zasiahnu nechráneného bossa za 8 + 10, presne na prerušenie.
5. **Hranica 97 a 96 HP.** Avizovaný ťah sa dokončí podľa `before`. Po prekročení hranice v pokračujúcom boji vráti `scene` raz hodnotu `Druhé dvere`. `after.finalTurn` určí prvý ťah druhej fázy. Záznam hrdinu sa vymaže, štít a výsledný bonus KPI ostanú. Vstup do finále platí aj po horení alebo odraze. Pri okamžitej výhre, prehre či remíze sa už ďalší ťah ani medziscéna neplánujú.
6. **Chyba modelu.** Pri `turn === finalTurn` ukazuje náhľad bez voľby tímovú obranu. Ak `pending` platí, pred ukončením ťahu treba potvrdiť `effects.cover`. Hodnota `'team'` znamená 10 každému živému, číslo živej pozície znamená 24 na jedného. K sile sa pripočíta KPI a odčíta oslabenie. Smrteľná dávka ohňa voľbu aj úder zruší. Pri pokračovaní sa od nasledujúceho ťahu opakuje bežný cyklus od Ľudskej chyby.
7. Pri každom samostatnom útoku môže živá pozícia v `effects.redirect` prevziať zásah. Pri plošnom útoku sa presmerovanie ignoruje. [Spoločný výpočet](turn.mjs) používa dávku `tick`, štíty `sh`, úplné bloky `perBlock` a limit odrazu `reflectCap`. Model podporuje silu oslabenia 3 alebo 4. Výstup `outcome` určuje výsledok boja, odmeny aj prehrávanie scén rieši volajúci.

### Skúšky Corporate Nightmare

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 177 zo 177, z toho 19 pre Corporate Nightmare a 158 pre predchádzajúcich deväť bossov |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane siedmich trás, 108 variantov prvej odmeny a zostavy, oboch hrateľných bossov, obnovy a ukladania. |

[Testy](corporate.test.mjs) zahŕňajú dva cykly pred dverami, jeden po nich a ukončenie boja. Osobitne preverili tri množiny kontrolných vstupov.

- **595 priebehov** s prechodom v 1. až 12. ťahu. Pre každý termín sa vystriedali oba výsledky všetkých dovtedajších prepočtov rizika a ochranných protokolov. Rozdelenie straty 96 HP je umelé, aby sa presne trafila hranica.
- **1 512 prípadov Prepočtu rizika** zahŕňa sedem neprázdnych zostáv živých pozícií, dve fázy, tri záznamy, štyri možnosti presmerovania, tri zostatky energie a tri hodnoty KPI.
- **76 320 prípadov pri dverách** zahŕňa HP 0, 1, 10, 24 alebo 28 na každej pozícii. Pre 124 neprázdnych trojíc existuje 124 tímových a 300 jednotlivých volieb. Každá sa preverila so štyrmi možnosťami presmerovania, tromi bonusmi KPI, tromi úrovňami oslabenia a piatimi veľkosťami rovnakého štítu pre všetkých.

Rozdania, majitelia kariet, ich cena a účinky pochádzajú z kampane. HP pri dverách sú skúšobné. Priebeh celej kampane s desiatimi bossmi, spoločná simulácia s B3, zrozumiteľnosť voľby pre hráčov aj [cieľ 20–35 % výhier na prvý pokus](../../BALANS_2.0.md#bossovia) zostávajú na overenie.

<a id="hallucination"></a>

## B4.1i · Hallucination Engine · 31. 12. 2026

Východisko na `b4-bosses` je [392c30bdf48978bfa562d4f03faebdc5e67e6a6a](https://github.com/future255-top/office-nightmare/commit/392c30bdf48978bfa562d4f03faebdc5e67e6a6a). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1i-392c30bd) s rovnakým SHA. Identifikátory všetkých 60 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** V [deviatom stretnutí 8A](../../8A_SCENAR_KAMPANE.md#9-the-hallucination-engine) Oracle spozná ilúziu podľa zastaveného odrazu sekundovej ručičky. [Model](hallucination.mjs) používa na kartách dva pevné údaje o sekundách. Na pravej karte sa zhodujú, na kópii odraz zaostáva o sekundu vrátane prechodu 00 → 59. Voľba nemá časový limit. Pravidlá podvrhov, odolnosti a ceny rozvíjajú [námety schopností](../../../BOSSES.md). [HP a sily útokov](PROGRESS.md) čakajú na overenie obťažnosti.

### Rozdanie 1 · Prečo sú na stole dve Chybné formuly

[Kampaň](../../../v2/live/combat.mjs) cez `context({}).begin(1)` rozdá `r h a w p`. Pri `layout = 13` a `second = 24` skúška ukáže `r h w a w p`. Tretia karta má údaje 24 a 23, piata 24 a 24. Hráč vyberá **pozíciu**, lebo obe karty majú rovnaký názov aj majiteľa.

| Označenie pred hraním | Prehliadnuté kópie | Strata HP prvého hrdinu bez štítu | Hrateľná ruka |
|---|---:|---:|---|
| Tretia karta `[2]` | 0 | 16 | `r h a w p` |
| Piata karta `[4]` | 1 | 21 | `r h a w p` |
| Vynechanie `[]` | 1 | 21 | `r h a w p` |

Príklad prvého riadka z koreňa repozitára cez `node --input-type=module`.

```js
import {start, offer, identify, resolve} from './docs/simulations/b4/hallucination.mjs'
const openingHand = [...'rhawp'].map(key => ({key, owner: 'ra'.includes(key) ? 1 : 2}))
const s = {...start([48, 32, 28]), openingHand, layout: 13, second: 24}
const {after, hand} = identify(s, [2])
console.log(offer(s).cards.length, hand.length, resolve(after).loss[0]) // 6 5 16
```

### Ako odovzdať ťah

1. Začať cez `start(life)`, potom používať `after`. Počas ťahu zachovať `before` z avíza a pri zmene HP hrdinov aj `openingLife`. Samostatný útok mieri na živého s najviac HP pri avíze, pri zhode na skoršie miesto. `effects.redirect` smeruje na živú pozíciu. Plošný útok zasiahne všetkých živých aj pri presmerovaní.
2. Pred hraním v ťahoch 1, 4, 7 a ďalej každé tri ťahy doplniť `openingHand` a `layout`. Ruka obsahuje 0 až 5 rôznych kariet `{key, owner}`, najviac tri na živú pozíciu 0–2. Použiť jedinečné kľúče aktívnych kariet. Volajúci drží ruku, nezáporné celé číslo rozloženia aj voliteľnú sekundu 0–59 rovnaké do potvrdenia. Predvolená sekunda je `(turn - 1) % 60`. Číslo rozloženia určí zdroje kópií bez opakovania a ich pozície.
3. `offer(state)` vráti počet kópií `copies` a najviac sedem položiek `{face, owner, clock, reflection}` iba na zobrazenie. Počet kópií je minimum z počtu originálov a čísla fázy. Kým `intent(state, effects).pending` platí, avízo ukazuje najhorší prípad. Pred hraním aj ukončením ťahu zavolať `identify(state, marked)` raz. Pole obsahuje rôzne indexy od nuly, najviac toľko, koľko je kópií. Prázdne pole platí aj pri prázdnej ruke.
4. Použiť vrátené `hand` a `after`. Kópie sa do balíka vôbec nedostanú. Chybná voľba minie jeden pokus. Za každú prehliadnutú kópiu stúpne sila o 5. Pri dvoch kópiách tak odhalenie žiadnej, jednej alebo oboch vedie k sile 29, 24 alebo 19. Pri pokračujúcom boji s neprázdnou skúškou hlási `interrupted` odstránenie celého bonusu. Základný zásah zostáva.
5. Pre jednu kartu alebo ulti vyžiadať náhľad `play(state, {owner, key, cost, amount, ultimate, bypass})`. Volajúci kontroluje príslušnosť, dostupnosť a energiu. Do `cost` dá cenu po úpravách hrdinu. Až pri potvrdení odpočíta `price` a použije `after`. Pri zrušení oboje zahodí. Cena ilúzie pridá `extra = 1` k prvej bežnej karte aj pri nulovej cene. Ulti príplatok nevyčerpá. Po ťahu zaniká.
6. Do `amount` spočítať priame zásahy jednej akcie pred štítom. Pri Falošnom odraze sa každý kľúč bežnej karty s kladným priamym zásahom zapíše do `learned` raz, aj pri úplnom bloku. Pri Naučenom vzorci ukáže `intent` zoznam `resistant`. Pri zhode sa odráta `floor(amount / 2)` raz za kartu. Potom sa uplatní štít bossa s výnimkou `bypass`. Platí `resisted + blocked + lost + excess = amount`. Odolnosť vyprší po tomto ťahu. Ulti označiť `ultimate: true`. Horenie, pasívnu schopnosť a odraz počítať osobitne bez učenia alebo krátenia.
7. Po akciách doplniť aktuálne HP a štíty a zavolať `resolve(state, effects)`. [Spoločný výpočet](turn.mjs) rieši záverečnú dávku ohňa, zásah, oslabenie o 3 alebo 4, bloky a odraz. Pokles zo stavu nad 88 HP na 88 alebo menej v pokračujúcom boji vráti `upgrade` s názvom Dvojitá projekcia. Avizovaný útok sa spätne nemení. Pri konci boja sa vymaže voľba, pamäť aj príplatok.

### Rozdanie 1 · Dva útoky za rovnakú cenu

V prvom ťahu hráč odhalí kópiu a použije Absolútnu hodnotu za 8 poškodenia. Bossovi zostane 168 HP. V druhom rozdaní `v u g d a` dá Validácia dát prvému hrdinovi štít 8. Hráč teraz môže porovnať dva útoky. V oboch prípadoch ostanú dve energie a po plošnom zásahu tím stratí 0, 8 a 8 HP.

| Druhá karta po Validácii dát | Priamy zásah | Odolnosť | Strata HP bossa | Zostatok HP bossa |
|---|---:|---:|---:|---:|
| Absolútna hodnota | 8 | 4 | 4 | 164 |
| Úder štítom | 7 | 0 | 7 | 161 |

### Skúšky Hallucination Engine

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 158 zo 158, z toho 18 pre Hallucination Engine a 140 pre predošlých osem bossov |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane oboch hrateľných bossov, odmien, obnovy a ukladania. |

[Testy](hallucination.test.mjs) použili pre každú dĺžku ruky od 0 do 5 jedno pevné poradie originálov. V oboch fázach preverili 1 418 rozložení podľa poradia vkladania a 34 892 kombinácií rozloženia a povoleného výberu. Rôznych zobrazení po započítaní fáz bolo 746, lebo dve kópie môžu vzniknúť v oboch poradiach. Každý výber zachoval pôvodné karty aj poradie. Samostatne prešlo všetkých 60 sekúnd pri jedinom preživšom a 12 096 kombinácií poškodenia 0–20, štítu 0–8, HP bossa 1–16, odolnosti a obídenia štítu.

Z kampane pochádzajú rozdania, ceny, štít a základné zásahy kariet. Deviaty boss existuje len v modeli. Čitateľnosť podvrhu na telefóne, súbeh s B3 a [cieľ 30–45 % výhier priemerného hráča na prvý pokus](../../BALANS_2.0.md#bossovia) zostávajú na overenie.

<a id="auditor"></a>

## B4.1h · Grand Auditor · 31. 12. 2026

Východisko na `b4-bosses` je [07de83e643df811458a239b0194659004190a977](https://github.com/future255-top/office-nightmare/commit/07de83e643df811458a239b0194659004190a977). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1h-07de83e6) s rovnakým SHA. Identifikátory všetkých 58 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** V [ôsmom stretnutí 8A](../../8A_SCENAR_KAMPANE.md#8-the-grand-auditor) Auditor otvára knihu rozhodnutí. [Model](auditor.mjs) spája [cenu opakovania](../../BALANS_2.0.md#bossovia) s [tromi schopnosťami](../../../BOSSES.md). Dĺžka histórie, pravidlá ochrany a [číselné hodnoty](PROGRESS.md) sú návrhom pre simulátor.

### Ako odovzdať ťah

1. Začať cez `start(life)`. Ďalej použiť `after`. Počas ťahu zachovať `before`, `recent` a `findings` z jeho začiatku. Po liečení zachovať aj `openingLife`. Druhá fáza platí od nového avíza pri 84 HP alebo menej. Samostatný útok mieri na živého s najviac HP pri avíze, pri zhode na skoršie miesto. Presmerovanie platí iba pre samostatný útok.
2. Do `effects.actions` vložiť všetky potvrdené karty a ulti tohto ťahu v poradí použitia. Položka `{owner, key}` obsahuje živú pozíciu 0–2 a jedinečný kľúč aktívnej schopnosti. V [kampani](../../../v2/live/combat.mjs) použiť `event.owner` a `event.id`. Pre [katalóg B2](../b2-cards.mjs) použiť `card.key` a oddelené kľúče ulti. Úroveň ani cieľ kľúč nemenia. Pri výmene karty použiť nový kľúč. Príslušnosť karty, cenu a dostupnosť kontroluje volajúci. Pasívnu schopnosť, jednotlivé zásahy, horenie a odraz nepridávať.
3. Na náhľad ďalšej karty zavolať `intent(state, {...effects, actions: [...actions, candidate]})`. Výstup `lastRepeated` ukáže, či sa posledný kľúč nachádzal medzi dvoma bezprostredne predchádzajúcimi. `repeats` spočíta opakovania v tomto ťahu, `added` nové prehrešky do limitu troch a `findings` ich celkový počet. Aj dve zhody naraz spôsobia iba jeden prehrešok za jednu akciu. Po zrušení voľby kandidáta zahodiť. Výstup náhľadu neprepisuje vstupnú históriu.
4. Pri Zázname o pochybení pridá prvé opakovanie v danom ťahu 4 k sile útoku. Pri Nedostatku dôkazov rozhoduje počet rôznych kľúčov v aktuálnom ťahu `distinct`. Pole `needed` udáva, koľko ešte chýba na ochranu štítov. Aj opakovanie z predošlého ťahu sa môže počítať ako prvé použitie tejto schopnosti v novom ťahu. Prehrešok pritom zostáva.
5. Po kartách poslať do `resolve(state, effects)` aktuálne HP a štíty pred odobratím. Ak hráč pri Nedostatku dôkazov nezahral tri rôzne schopnosti, Auditor odoberie každému živému hrdinovi až 5 bodov štítu. Pole `stripped` v náhľade predpovedá odobratie, `result.stripped` udáva skutočne odobraté body. Tie sa nepočítajú do bloku ani odrazu. Pole `interrupted` hlási zabránenie odobratiu pri pokračujúcom boji, v ostatných prípadoch je `null`.
6. [Spoločný výpočet](turn.mjs) rieši záverečnú dávku ohňa, zásah, oslabenie o 3 alebo 4, bloky a odraz. Smrteľný oheň zruší aj odoberanie štítov. Záverečná správa započíta aj poslednú akciu pred jej zásahom. Potom `after.findings` klesne na nulu. `after.recent` nesie najviac dva posledné kľúče od staršieho po novší aj cez prázdny ťah. Pri výhre, prehre a remíze sa vymaže aj história.

### Rozdanie 28 · Rovnaké tri karty v inom poradí

V prvom ťahu tím vynechá akcie. V druhom použije iba Absolútnu hodnotu. Pred tretím útokom má tím 24, 24 a 20 HP a Auditor 160 HP. V oboch poradiach ostáva jedna energia, prvý hrdina má štít 8 a oslabenie znižuje útok o 3. Bossovi zostane 152 HP.

| Poradie pred Záverečnou správou | Prehrešky | Sila po oslabení | Strata HP tímu |
|---|---:|---:|---:|
| Absolútna hodnota → Validácia dát → Chybná formula | 1 | 19 | 11 |
| Validácia dát → Chybná formula → Absolútna hodnota | 0 | 15 | 7 |

Príklad druhého riadka z koreňa repozitára cez `node --input-type=module`.

```js
import {start, resolve} from './docs/simulations/b4/auditor.mjs'
const a = {owner: 1, key: 'a'}
const first = resolve(start([48, 32, 28])).after
const second = resolve({...first, boss: 160}, {actions: [a]}).after
const actions = [{owner: 0, key: 'v'}, {owner: 2, key: 'w'}, a]
const r = resolve({...second, boss: 152, sh: [8, 0, 0], weak: true}, {actions})
console.log(r.strike.findings, r.strike.force, r.loss[0]) // 0 15 7
```

### Rozdanie 2 · Ochrana štítov

Pri Nedostatku dôkazov v prvej fáze dá Záložná kópia každému štít 5. Chybná formula zníži priamy zásah z 8 na 5. Pri ukončení ťahu po dvoch kartách zmiznú všetky tri štíty a tím stratí 15 HP. Za poslednú energiu môže Chronos zahrať Absolútnu hodnotu. Tretia odlišná schopnosť zachová štíty a všetci traja celý zásah zablokujú.

### Skúšky Grand Auditora

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 140 zo 140, z toho Auditor 19, Meeting 18, SAS 18, Query 17, Dashboard 15, Inbox 15, Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane oboch hrateľných bossov, odmien, obnovy a ukladania. |

[Testy](auditor.test.mjs) porovnali 1 600 usporiadaných dvojíc kľúčov zo 40 kariet. Pre tri rôzne kľúče preverili všetky postupnosti dĺžky 0 až 5 so všetkými rozdeleniami do troch ťahov, spolu 6 652 prípadov. Ďalších 49 152 stavov zahŕňalo hodnoty troch štítov od 0 do 15, obe fázy, oslabenie o 0, 3 alebo 4 a oba výsledky obrany proti odobratiu.

Výpočtové skúšky histórie zahŕňajú aj umelé postupnosti bez kontroly balíka a ceny. Rozdania a jednotlivé účinky kariet v príkladoch pochádzajú z kampane, útoky Auditora počíta iba návrh. Ôsmy súboj v kampani ešte chýba. Dostupnosť obrany naprieč zostavami, úroveň III a úspešnosť ľudí zostávajú otvorené. Pásmo 35–50 % je cieľ na prvý pokus priemerného hráča.

<a id="meeting"></a>

## B4.1g · Meeting Puppeteer · 31. 12. 2026

Východisko na `b4-bosses` je [359582a33c05845501ec3614b99a44735e4a27ef](https://github.com/future255-top/office-nightmare/commit/359582a33c05845501ec3614b99a44735e4a27ef). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1g-359582a3) s overeným rovnakým SHA. Identifikátory všetkých 56 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** V [siedmom stretnutí 8A](../../8A_SCENAR_KAMPANE.md#7-the-meeting-puppeteer) považuje boss mlčanie za súhlas. [Model](meeting.mjs) spája túto tému s [tromi schopnosťami](../../../BOSSES.md). Z [tréningovej porady K1.6.1](../../K1_6_1_KEEPER.md) preberá myšlienku osobnej účasti. Poradie, obmedzenie akcií a [hodnoty](PROGRESS.md) sú nové návrhy. Po druhej kuchynke má hráč dostať priestor vydýchnuť si. Návrh preto začína na 152 HP, o 8 nižšie ako SAS. [Cieľovú obťažnosť](../../BALANS_2.0.md#bossovia) ešte treba overiť.

### Ako odovzdať ťah

1. Začať cez `start(life)`. Ďalej preberať `after` vrátane `swapped` a `discussionBonus`. Pri liečení zachovať `openingLife`. Pred každou akciou načítať `intent(state, effects)`. Fázu určuje `before` pri avíze. Pri najviac 76 HP stúpne sila o 2. Zmena fázy nemení dohodnuté poradie.
2. Z bežných pravidiel zistiť, ktoré karty a ulti možno práve teraz zaplatiť a použiť na platný cieľ. Ich vlastníkov poslať ako pozície 0–2 do `allowed(state, candidates)`. Duplicitné pozície sa počítajú raz. Pri Povinnej účasti majú prednosť dostupní hrdinovia bez účasti. Ak takí chýbajú, platí celý dostupný výber. Po dobere, zmene ceny, energie alebo nabitia zoznam prepočítať. Ukončenie ťahu je vždy dovolené.
3. Pri potvrdení karty alebo ulti najskôr zavolať `speak(state, owner, candidates)` s možnosťami pred zaplatením. Vrátený stav obsahuje aktualizované `spoke`. Doň doplniť skutočné HP, štíty a účinky po akcii. Pasívna schopnosť, jednotlivé zásahy jednej karty ani horenie sa samostatne nepočítajú. Pri zrušení voľby ponechať pôvodný stav.
4. Pri Tichom súhlase pole `needed` udáva počet chýbajúcich hlasov. `upcoming` ukazuje poradie, ktoré by platilo pri okamžitom ukončení ťahu. Hlasujú aspoň dvaja rôzni hrdinovia, pri jedinom živom stačí on. Ak chýba hlas, `swapped` je pravda a Zamietnutá námietka príde pred Povinnou účasťou. Inak je prvá Povinná účasť. Výsledok sa uzavrie pri odpovedi bossa. Ani pád hlasujúceho pri zásahu ho už nezmení. Náhľad uvádza názvy len po najbližšie hlasovanie. Sila a ciele ďalších útokov sa určia až pri ich avíze.
5. Tichý súhlas a Zamietnutá námietka mieria na živého s najviac HP pri avíze. Pri zhode rozhodne skoršia pozícia. Platné presmerovanie zmení príjemcu. Povinná účasť zasiahne všetkých živých. `force` je sila po oslabení. V `forces` má každý účastník porady odpočet 5 ešte pred štítom. Po každom ťahu sa účasť vymaže.
6. `resolve(state, effects)` používa [spoločný výpočet](turn.mjs) pre oheň, štíty, odraz a koniec súboja. Pri Zamietnutej námietke `missingShield` ukazuje chýbajúcu ochranu aktuálneho cieľa. Úplný blok vynuluje bonus tohto útoku, inak sa zvýši o 3 najviac na 6. Iné útoky tento bonus nepoužijú ani nezmenia. `interrupted` hlási zabránenie zmene poradia alebo úplný blok Zamietnutej námietky. Pri Povinnej účasti a ukončenom boji je `null`. Po konci boja sa celý program a bonus vymažú.

### Rozdanie 4 · Tri energie a dva rôzne programy

V oboch prípadoch začína tím s 48, 32 a 28 HP. Karty z [kampane](../../../v2/live/combat.mjs) spotrebujú tri zo štyroch energií. Odpoveď siedmeho bossa počíta výhradne návrh.

| Zahrané karty | Hlasy | HP bossa | Strata HP tímu | Nasleduje |
|---|---:|---:|---:|---|
| Absolútna hodnota → Súčet hodnôt | 1 | 134 | 14 | Zamietnutá námietka |
| Validácia dát → Súčet hodnôt | 2 | 142 | 6 | Povinná účasť |

Príklad druhého riadka z koreňa repozitára cez `node --input-type=module`. Vstupy zachytávajú vlastníkov dostupných kariet pred oboma akciami, štít za 8 a zásah za 10.

```js
import {start, speak, resolve, intent} from './docs/simulations/b4/meeting.mjs'
let s = start([48, 32, 28])
s = speak(s, 0, [0, 1, 1, 2, 2])
s = speak(s, 1, [1, 1, 2, 2])
const r = resolve({...s, boss: 142, sh: [8, 0, 0]})
console.log(r.after.boss, r.loss[0], intent(r.after).name) // 142 6 Povinná účasť
```

### Rozdanie 2 · Posledná energia na porade

Záložná kópia a Chybná formula dajú tímu po 5 štítu a znížia priamu silu z 11 na 8. Aegis a Ember už dostali slovo. Sily sú 3, 8 a 3. Chronos by stratil 3 HP. Ak využije poslednú energiu na Absolútnu hodnotu, sily klesnú na 3, 3 a 3. Štíty pokryjú všetky zásahy.

### Skúšky Meeting Puppeteer

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 121 zo 121, z toho Meeting 18, SAS 18, Query 17, Dashboard 15, Inbox 15, Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane oboch hrateľných bossov, odmien, obnovy a ukladania. |

[Testy](meeting.test.mjs) prešli 124 kombinácií živých, už zapojených a práve dostupných hrdinov. Ak bola dostupná aspoň jedna akcia, zostala aj po obmedzení. Pre štyri cykly existuje 16 sledov hlasovania a 16 sledov úplných alebo čiastočných blokov Zamietnutej námietky. Všetkých 256 kombinácií pokrylo 3 072 ťahov. Overené sú aj hranica 77 a 76 HP, presmerovanie, pád hlasujúceho, ulti, smrteľné horenie a remíza pri odraze.

Siedmy súboj v kampani ešte chýba. Skúšky používajú reálne jednotlivé akcie a kontrolované bojové stavy. Neoverujú dostupnosť každej kombinácie v celej kampani, čitateľnosť avíz na telefóne ani úspešnosť ľudí. Pásmo 45–60 % je cieľ na prvý pokus priemerného hráča.

<a id="sas"></a>

## B4.1f · SAS Necromancer · 31. 12. 2026

Východisko na `b4-bosses` je [60c2ede990f09ea94ac49d237f7a359d1fd3b01f](https://github.com/future255-top/office-nightmare/commit/60c2ede990f09ea94ac49d237f7a359d1fd3b01f). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1f-60c2ede9) s overeným rovnakým SHA. Identifikátory všetkých 54 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** [Šieste stretnutie 8A](../../8A_SCENAR_KAMPANE.md#6-the-sas-necromancer) skúša [dlhodobé plánovanie a negatívne účinky](../../BALANS_2.0.md#bossovia). [Námet](../../../BOSSES.md) obsahuje päť schopností. [Model](sas.mjs) navrhuje ich poradie, trvanie, spojenie a číselné hodnoty. [Sily útokov a fázy](PROGRESS.md).

### B4.1f.1 · Názvy schopností · 31. 12. 2026

Pred premenovaním vznikla [overená záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1f-names-ec4cb580) z [ec4cb58](https://github.com/future255-top/office-nightmare/commit/ec4cb580aa2c1093b95ab3485f9dca62c433bc78). Päť slovenských názvov v tabuľke nižšie používa bežné pojmy z práce s dátami. Interné kľúče ostávajú pôvodné. Pri prevzatí použiť názvy z `sas.cycle` aj v avízach.

Porovnanie s predchádzajúcim modelom pokrylo 60 ťahov vrátane 12 upozornení na záverečný útok. Pri oboch fázach, troch cieľoch presmerovania a štíte 0 alebo 8 v druhom ťahu boli po zjednotení názvov výsledky `intent` aj `resolve` zhodné. Znova prešlo 103 testov B4, 36 testov B1 a B2 aj kampaň s Q0.1 a Q0.2.

### Ako odovzdať ťah

1. Začať cez `start(life)` a po každej odpovedi prevziať `after`. Všetky pozície označujú miesta 0–2 v zostave. Hodnota `null` znamená, že účinok nemá nositeľa. Pri liečení zachovať `openingLife` z avíza. Fázu určí `before`. Pokles na 80 HP alebo nižšie posilní až nové avízo. Existujúce účinky a poradie pretrvajú.
2. Pred akciou volať `intent(state, effects)`. Pri samostatnom útoku rozhodujú najvyššie HP pri avíze a pri zhode skoršie miesto. Výnimkou je vopred určený cieľ útoku Celkový súčet. `primary` je príjemca samostatného útoku po presmerovaní. `target` zahŕňa aj hrdinu zasiahnutého opakovaným výpočtom. `spread` označuje plošný útok. `force` je priama sila, `forces` obsahuje aj poškodenie z opakovaného výpočtu. Po zmene stavu náhľad prepočítať.
3. Pred zaplatením každej akcie zistiť `cost(state, {owner, cost, ultimate})`. Volajúci dodá pozíciu vlastníka, cenu pred príplatkom a pri ulti príznak `ultimate: true`. Výstup je konečná cena pre model SAS. Dostupnú energiu kontroluje a odpočítava volajúci. Zdraženie platí aj pre kartu, ktorá po zaplatení sama odstráni účinok.
4. Ak karta umožní odstránenie jedného účinku, pokračovať so stavom z `cleanse(state, owner, effect)`. Vybrať práve jeden aktívny účinok nositeľa z `macro`, `overflow`, `merged`. Odstránenie nevráti zaplatenú energiu. Cieľ útoku Celkový súčet ani privolaný prisluhovač nie sú odstrániteľné týmto spôsobom.
5. Hráč si vyberá z `playerTargets`. Pre každý okamžitý zásah zavolať `applyHit(state, {target, amount})` a prevziať `after`. Cieľ `boss` má vlastný štít, ktorý pri oprávnenom zásahu možno obísť cez `bypass: true`. Ciele `batch1` a `batch2` majú samostatné HP. Platí `blocked + lost + excess = amount`. Nadbytok sa neprenáša.
6. Po kartách volať `resolve(state, effects)`. [Spoločný výpočet](turn.mjs) prijíma záverečnú dávku ohňa cez `tick`, pri oslabení `weakPower` 3 alebo 4, presmerovanie `redirect`, odozvu na úplný blok `perBlock` a strop odrazu `reflectCap`. Model počíta najviac jednu odozvu na každého úplne chráneného hrdinu. Po výhre, prehre aj remíze zaniknú všetky účinky, ciele aj prisluhovači.

### Trvanie účinkov v jednom cykle

| Ťah | Pravidlo pre nasledujúci stav |
|---|---|
| 1 · Opakovaný výpočet | Ak priamy zásah zraní hrdinu a ten prežije, nesie `macro`. V ťahoch 2 a 3 dostane po 3 body navyše aj pri presmerovaní hlavného útoku. Oslabenie znižuje iba priamu silu. |
| 2 · Chýbajúca hodnota | Plošný útok. Kandidátom na `overflow` je hrdina s účinkom `macro`, pri jeho neprítomnosti živý s najviac HP pri avíze. Štít najprv kryje priamy útok, potom opakované poškodenie. Iba zranenie z priamej časti môže zdražiť každú bežnú kartu tohto hrdinu v ťahu 3 o jednu energiu. |
| 3 · Spojenie tabuliek | Ak oba účinky zostali na tom istom hrdinovi a prežije odpoveď, zmenia sa na značku `merged`. Chýbajúci účinok zabráni spojeniu. Opakované poškodenie aj príplatok vždy vypršia. |
| 4 · Obnovené záznamy | Po plošnom zásahu sa objaví jeden prisluhovač. Ak nositeľ značky prežije, objaví sa druhý a cieľom sa stane označený. Inak rozhodujú najvyššie zostávajúce HP. Značka vyprší. Výstup `warning` oznámi cieľ a silu nasledujúceho útoku vrátane prípadnej zmeny fázy. |
| 5 · Celkový súčet | Liečenie cieľ nezmení. Presmerovanie je možné. Každý živý prisluhovač pridáva 6 aj pri poslednom 1 HP. Pri jeho zničení bonus okamžite zmizne. Po útoku zvyšní prisluhovači aj uložený cieľ zaniknú. Začne nový cyklus. |

V ťahoch 1–3 `interrupted` vyjadruje, či sa zabránilo príslušnému účinku. Môže sa tak stať aj pádom nositeľa. Samotný útok prebehne. V ostatných ťahoch a pri ukončenom boji je hodnota `null`.

### Rovnaká obrana v prvom alebo druhom ťahu

Z [kampane](../../../v2/live/combat.mjs) pochádza sila Validácie dát a Absolútnej hodnoty v rozdaní 4. V kontrolovanom pokuse má tím 48, 32 a 28 HP. Na prvé miesto príde raz štít 8. Po druhom útoku má v oboch prípadoch tím 34, 26 a 22 HP, po štvrtom 14, 21 a 17 HP. V piatom ťahu zničí útok za 8 prvého prisluhovača.

| Štít 8 | Príplatok v 3. ťahu | Prisluhovači pred zásahom | Cieľ a sila útoku Celkový súčet po zásahu | HP tímu na konci cyklu |
|---|---|---:|---|---|
| V 1. ťahu | +1 na karty prvého hrdinu | 2 | prvý hrdina, 22 | 0, 21, 17 |
| V 2. ťahu | žiadny | 1 | druhý hrdina, 16 | 14, 5, 17 |

Pri neskoršom štíte prežili všetci traja, hoci spolu mali o 2 HP menej. Pri ďalšom meraní preto sledovať aj počet preživších. Príklad druhého riadka z koreňa repozitára cez `node --input-type=module`.

```js
import {start, applyHit, resolve} from './docs/simulations/b4/sas.mjs'
let s = start([48, 32, 28])
for (let turn = 1; turn <= 4; turn++) {
  s = resolve(turn === 2 ? {...s, sh: [8, 0, 0]} : s).after
}
const r = resolve(applyHit(s, {target: 'batch1', amount: 8}).after)
console.log(r.strike.force, r.after.life) // 16 [14, 5, 17]
```

### Skúšky SAS Necromancera

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 103 zo 103, z toho SAS 18, Query 17, Dashboard 15, Inbox 15, Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane oboch hrateľných bossov, odmien, obnovy a ukladania. |

[Testy](sas.test.mjs) prešli 3 456 kombinácií HP nositeľa, štítu, fázy a oslabenia pri útoku Chýbajúca hodnota. Pre všetkých 49 dvojíc HP prisluhovačov skontrolovali 294 avíz a 1 330 zásahov do prípustných cieľov. Samostatne overili dva cykly, pád nositeľa, zmenu fázy, vypršanie, očistenie aj smrteľný odraz.

Šiesty súboj ešte v kampani chýba. Načasovanie kariet v príklade je pevne zadané. Skutočnú dostupnosť kariet, súbeh zliav, účinky úrovne III, fragmentu SAS a úspešnosť ľudí treba ešte overiť. Pásmo 40–55 % je cieľ pre prvý pokus priemerného hráča.

<a id="query"></a>

## B4.1e · Query Architect · 31. 12. 2026

Východisko na `b4-bosses` je [d576bfb5c1760e1116588cb986c491748b9d29a7](https://github.com/future255-top/office-nightmare/commit/d576bfb5c1760e1116588cb986c491748b9d29a7). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1e-d576bfb5) s overeným rovnakým SHA. Identifikátory všetkých 52 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** [Piate stretnutie 8A](../../8A_SCENAR_KAMPANE.md#5-the-query-architect) skúša [prerušenie schopností a návratu zdravia](../../BALANS_2.0.md#bossovia). [Námet](../../../BOSSES.md) určuje tri schopnosti. Ich poradie, hodnoty, načasovanie odobratia karty a podmienky prerušenia sú súčasťou [návrhu modelu](query.mjs). Hranica druhej fázy je polovica zo 156 HP pri novom avíze. [Sily útokov a obrana](PROGRESS.md).

### Ako odovzdať ťah

1. Pri prvom avíze nastaviť `turn: 1`, `before: 156`, `boss: 156` a trojicu HP v `life`. Pri ďalších vychádzať z `after`. Počas ťahu zachovať pôvodné HP bossa v `before` a pri liečení hrdinov aj ich `openingLife`. Do `boss`, `life` a `sh` patria aktuálne hodnoty po kartách. [Spoločný výpočet](turn.mjs) vyhodnotí až záverečné horenie, bloky, odrazy a koniec boja.
2. `intent(state, effects)` vráti náhľad. Pri INNER JOIN vyberie dvoch živých s najviac HP pri avíze, pri zhode skoršie miesto. Oslabenie odpočíta raz zo spoločnej sily. Väčšiu polovicu pri nepárnom súčte dostane prvý cieľ. Druhá časť pri jednom živom zaniká. `force` je sila na prvý cieľ, `forces` udáva presné podiely podľa pozícií. Každý štít kryje iba svoj podiel. Presmerovanie platí len pre DELETE a ROLLBACK, ktoré inak mieria na prvého podľa rovnakého pravidla.
3. Pri DELETE rozhoduje skutočný blok na príjemcovi zásahu. Aspoň 8 bodov zabráni odobratiu karty. Pri slabšom bloku a pokračujúcom boji prejde do nasledujúceho ťahu `after.pendingDelete: true`, aj keď sa zmení fáza.
4. Pred prvou akciou zavolať `opening(state, hand)` s pôvodným poradím najviac piatich jedinečných ID. Legálnosť kariet a živých vlastníkov kontroluje simulátor. Hrať z `kept`. ID v `removed` odložiť mimo doberania do konca tohto ťahu, potom kartu presunúť do odkladu. Pri prázdnej alebo jedinej karte je `removed` vždy `null`. Neodoberá sa ďalšia karta pri dobere ani pri opakovanom náhľade z pôvodnej ruky. Príznak zanikne vo výsledku ťahu.
5. Pri ROLLBACK poslať do náhľadu aj do `resolve(state, effects)` zoznam `effects.actionLoss`. Za každú kartu alebo ulti pridať rozdiel HP bossa pred a po akcii vrátane nuly. Všetky okamžité zásahy jednej akcie tvoria jednu položku. Súčet musí byť `before − boss`. Dve susedné kladné položky natrvalo prerušia liečenie pre tento ťah. Môže ich zahrať aj ten istý hrdina. Pri ďalšom avíze začať s prázdnym zoznamom.
6. `strike.heal` je avizovaná obnova. `healed` je skutočná obnova až po odpovedi a odraze. Pri neprerušenom ROLLBACK v pokračujúcom boji platí `healed = min(healCap, before − boss)` pre HP po kartách. Takto sa nevráti strata zo záverečného horenia ani odrazu a výsledok neprekročí HP pri avíze. `after.before` už zahŕňa obnovu. Pri konci boja sa ruší liečenie aj odobratie karty. Výsledok `interrupted` je vtedy `null`, rovnako ako pri INNER JOIN.

### Rozdanie 4 · Rovnaké tri karty za štyri energie

Pri avíze ROLLBACK má boss 100 HP. Obe poradia dajú príjemcovi štít 8 proti útoku za 12. Tím stratí 4 HP. Súčet hodnôt zasiahne za 10 a pridá 1 z ozveny. Obe časti sa počítajú do tej istej akcie.

| Poradie | Straty HP po akciách | Liečenie | HP bossa po odpovedi |
|---|---|---:|---:|
| Absolútna hodnota → Validácia dát → Súčet hodnôt | 8, 0, 11 | 10 | 91 |
| Validácia dát → Absolútna hodnota → Súčet hodnôt | 0, 8, 11 | 0 | 81 |

Príklad druhého riadka z koreňa repozitára cez `node --input-type=module`.

```js
import {resolve} from './docs/simulations/b4/query.mjs'
const s = {turn: 3, before: 100, boss: 81, life: [48, 32, 28], sh: [8, 0, 0]}
const r = resolve(s, {actionLoss: [0, 8, 11]})
console.log(r.interrupted, r.healed, r.after.boss, r.loss[0]) // true 0 81 4
```

### Rozdanie 229 · Vplyv DELETE na ďalší ťah

Po DELETE nasleduje kontrolované rozdanie `['g', 'w', 'a', 'v', 'u']`. Hráč skúsi Absolútnu hodnotu a potom Súčet hodnôt, ak je ešte dostupný. Boss začína so 100 HP.

| Blok pri DELETE | Odobratá karta | Straty HP po akciách | Liečenie | HP bossa po ROLLBACK |
|---:|---|---|---:|---:|
| 7 | Súčet hodnôt | 8 | 8 | 100 |
| 8 | žiadna | 8, 10 | 0 | 82 |

### Skúšky Query Architecta

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 85 z 85, z toho Query 17, Dashboard 15, Inbox 15, Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane oboch hrateľných bossov, odmien, obnovy a ukladania. |

[Testy](query.test.mjs) preverili 12 246 dvojíc `1 ≤ boss ≤ before ≤ 156` s jednou akciou a ďalších 11 935 prípadov s dvoma nadväzujúcimi stratami HP. To je 24 181 kontrol obnovy. Samostatne prešli dva cykly, všetky neprázdne kombinácie živých miest pri INNER JOIN, zmena fázy, odraz, smrteľné horenie, prehra a remíza.

Z [kampane](../../../v2/live/combat.mjs) pochádzajú rozdania a výsledky jednotlivých kariet. Piaty súboj v nej ešte chýba. Bloky 7 a 8 sú kontrolované vstupy. Zapojenie odloženej karty do miešania, dostupnosť prerušení v rôznych zostavách a náročnosť pre hráčov treba ešte overiť. Pásmo 45–60 % je cieľ pre prvý pokus priemerného hráča.

<a id="dashboard"></a>

## B4.1d · Dashboard Colossus · 31. 12. 2026

Východisko na `b4-bosses` je [bc02a1593b8798e0ec7171a99826128ac722905f](https://github.com/future255-top/office-nightmare/commit/bc02a1593b8798e0ec7171a99826128ac722905f). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1d-bc02a159) s overeným rovnakým SHA. Identifikátory 50 súborov pracovnej kópie zodpovedali tomuto commitu.

**Pracovný návrh.** [Model](dashboard.mjs) rieši [výber cieľov a obnovu](../../BALANS_2.0.md#bossovia) v štvrtom stretnutí [8A](../../8A_SCENAR_KAMPANE.md#4-the-dashboard-colossus). Z [námetu Power BI](../../../BOSSES.md) preberá Filter, DAX a vypnutie brány pri 40 % HP. Dva ochranné dátové kryštály patria do súboja. Ich zničenie nemení počítadlo záchran.

### Ako odovzdať ťah

1. `start(life)` vráti 150 HP, dva kryštály po 8 HP a štít 4. Hrdinovia si zachovajú poradie miest 0–2. `intent(state, effects)` rozlíši povolené ciele hráča v `playerTargets` od obetí útoku bossa v `target`. Pri zhode HP rozhodne skoršie miesto. Po liečení zachovať `openingLife`.
2. Pre každý okamžitý zásah zavolať `applyHit(state, {target, amount})` a pokračovať s jeho `after`. Vstupom je sila pred štítom. `boss` prijíma úder cez aktuálny štít, `filter` a `dax` priamo do svojich HP. Pri okamžitom účinku obchádzajúcom štít bossa použiť `bypass: true`. Koncová dávka ohňa patrí iba do `effects.tick`.
3. Výstup odlišuje zablokovanú silu `blocked`, skutočnú stratu HP cieľa `lost` a nadbytok `excess`. Nadbytok sa neprenáša. Rozbitie kryštálu zníži strop štítu o 2 a zruší jeho bonus už v aktuálnom avíze. Minutý štít sa pri rozbití nedoplní. Pred ďalším zásahom prepočítať platné ciele. Hráč môže doraziť bossa aj bez rozbitia kryštálov.
4. `resolve(state, effects)` po kartách použije [spoločný výpočet](turn.mjs) vrátane horenia, štítov, odrazu a výsledku boja. `wardAtImpact` je zvyšok štítu po zásahoch pred obnovou. Porážka bossa rozbije zvyšné kryštály. Pri akomkoľvek konci boja sa ruší oprava aj účinok na ďalší ťah.
5. Vo fáze I pri treťom útoku stačí jeden funkčný kryštál. Opraví sa najviac jeden, s nižšími HP, pri zhode Filter. Obnova platí aj pre kryštál na nule. Pri dvoch plných sa neopravuje nič, energetický účinok ostáva. Pri dvoch rozbitých sa ruší oprava aj energetický účinok. `restored` uvedie cieľ a počet obnovených HP. Nový štít je vždy 2 za každý funkčný kryštál, bez sčítania so starým.
6. Ak má Colossus pri avíze najviac 60 HP, ďalšie opravy sa zastavia. Posilnenie o 3 platí od nového avíza. Prechod počas ťahu neruší ohlásenú opravu. Pri treťom útoku s funkčným kryštálom model odovzdá vo fáze I `next.energyPenalty = 1`, vo fáze II `next.blockFirstCombo = true`. Volajúci odpočíta jednu energiu alebo potlačí prvý bonus kombinácie v nasledujúcom ťahu. Samostatný účinok karty zostáva. Nevyužitý blok potom vyprší.

### Rozdanie 4 · Rovnaké karty, odlišné ciele

Z kampane pochádza sila Absolútnej hodnoty a Súčtu hodnôt v rozdaní 4. Tím s HP 48, 32 a 28 použije oba útoky v prvom ťahu. Ďalšie dva ťahy vynechá, aby bolo vidieť vplyv prvého výberu na celý cyklus. Tabuľka uvádza stav po tretej odpovedi bossa.

| Cieľ za 8 → cieľ za 10 | HP Colossa | Strata HP tímu | Štít do 4. ťahu | Zníženie energie |
|---|---:|---:|---:|---:|
| Colossus → Colossus | 136 | 64 | 4 | 1 |
| Filter → Colossus | 142 | 58 | 4 | 1 |
| DAX → Colossus | 142 | 55 | 4 | 1 |
| Filter → DAX | 150 | 49 | 0 | 0 |

Príklad posledného riadka z koreňa repozitára cez `node --input-type=module`.

```js
import {start, applyHit, resolve} from './docs/simulations/b4/dashboard.mjs'
let s = start([48, 32, 28])
s = applyHit(s, {target: 'filter', amount: 8}).after
s = applyHit(s, {target: 'dax', amount: 10}).after
for (let i = 0; i < 3; i++) s = resolve(s).after
console.log(s.boss, s.life, s.ward) // 150 [13, 25, 21] 0
```

### Skúšky Dashboardu

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 68 z 68, z toho Dashboard 15, Inbox 15, Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane remíz, obnovy a ukladania. |

[Testy](dashboard.test.mjs) prešli 81 dvojíc HP kryštálov a všetky prípustné zostatky štítu. Pre tri útoky pri 61 a 60 HP to bolo 2 214 stavov. Ďalších 12 684 kontrol na bossovi so 6 HP a kryštáloch overilo, že pri sile 1 až 12 vždy platí `blocked + lost + excess = amount`. Pokryté sú aj dva cykly, pád spojenca, presmerovanie, smrteľné horenie a remíza pri odraze.

V kampani štvrtý súboj ešte chýba. Overené sú výstupy modelu pre ďalší ťah. Zapojenie účinkov do energie a kombinácií, interaktívny výber cieľa, viacnásobné kúzla a úspešnosť ľudí zostávajú otvorené. Pásmo 50–65 % je cieľ. Tieto skúšky neurčujú optimálnu stratégiu.

<a id="inbox"></a>

## B4.1c · Inbox Overlord · 31. 12. 2026

Východiskom je [974359599d7e4a42eada83c5de300cb88bbc5983](https://github.com/future255-top/office-nightmare/commit/974359599d7e4a42eada83c5de300cb88bbc5983) na `b4-bosses`. Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1c-97435959) s rovnakým SHA. Overených bolo všetkých 48 súborov pracovnej kópie.

**Pracovný návrh.** [Tretie stretnutie 8A](../../8A_SCENAR_KAMPANE.md#3-the-inbox-overlord) skúša [správu ruky](../../BALANS_2.0.md#bossovia). [Model](inbox.mjs) používa 144 HP, polovicu pri 72 HP a [tri avíza](PROGRESS.md). V porovnaní s Keeperom pridáva 8 HP. Hlavná voľba spočíva v tom, ktoré karty si hráč ponechá na obranu a útok. Každú hodnotu treba ešte preveriť v spoločnom simulátore.

### Ako odovzdať ruku

1. Pri novom avíze dodať `turn`, `before`, `boss`, `life` a prípadne `openingLife` ako pri [Keeperovi](#keeper). Fázu určí `before`. Z minulého výsledku preniesť `after.spam`. Prechod do druhej fázy už odoslanú jednu správu nezdvojnásobí. Zablokovanie zásahu nezastaví odoslanie. Po konci boja sa prenáša nula.
2. Simulátor rozdá najviac päť dostupných bežných kariet. `openingHand` je nemenná snímka pred prvou akciou. Každá položka má jedinečné reťazcové `id` a index živého vlastníka `owner` od 0 do 2. Jeden vlastník má najviac tri karty. Platnosť ID voči balíku kontroluje volajúci. Spam zaberá jedno alebo dve miesta navyše v limite sedem.
3. `intent(state).hand` vráti povolené ID v `eligible` a najvyšší počet odhodení v `maxDiscard`. Pred hraním možno raz vybrať `effects.discard`, aj prázdny zoznam. Za odhodenie sa neplatí energia, nepridá sa náboj a nenastane účinok karty. V neprázdnej ruke musí ostať aspoň jedna bežná karta.
4. Pri plošnom útoku každá odhodená karta odstráni jeden spam. Pri Hlásení o incidente možno odhodiť jednu kartu označeného hrdinu. Označenie sa po výbere nemení. Pri úplne prázdnej ruke sa vyberie živý hrdina s najviac HP. Presmerovanie mení príjemcu zásahu, označenie ostáva pôvodné.
5. Po potvrdení výberu volajúci presunie `hand.discarded` do odkladu presne raz. Hrať možno z `hand.kept` a následných doberov. `drawSlots` udáva voľné miesta ihneď po výbere. Ďalšie dobery rešpektujú `cardLimit = 7 − remainingSpam`. Spam sa nedá zahrať, vymeniť ani zamiešať do balíka.
6. Pre ďalšie náhľady a `resolve(state, effects)` zachovať pôvodnú snímku a potvrdenú voľbu. Aktualizovať HP, štíty a účinky po kartách. Výpočet ruku nemení. Po plošnom zásahu zvyšný spam vyprší. Vstupy pre oslabenie, horenie a odraz sú rovnaké ako pri Keeperovi.

### Príklad obrany

Pri kontrolovanom rozdaní 2 má tím 48, 32 a 28 HP. Na ruke je päť kariet a dva spamy. V tomto príklade sa hrá iba Záložná kópia, ak zostala v ruke. Kampaň poskytla rozdanie a hodnotu štítu 5 pre každého. Útok počíta výhradne návrh Inboxu.

| Odhodené karty | Spam | Sila na hrdinu | Štít na hrdinu | Strata HP tímu |
|---|---:|---:|---:|---:|
| Žiadna | 2 | 14 | 5 | 27 |
| Záložná kópia | 1 | 11 | 0 | 33 |
| Prehriatie | 1 | 11 | 5 | 18 |
| Prehriatie a Požičaný čas | 0 | 8 | 5 | 9 |

Posledný riadok možno zopakovať z koreňa repozitára cez `node --input-type=module`.

```js
import {intent, resolve} from './docs/simulations/b4/inbox.mjs'
const openingHand = [{id:'g', owner:0}, {id:'h', owner:2}, {id:'r', owner:1},
                     {id:'w', owner:2}, {id:'a', owner:1}]
const state = {turn:2, before:72, boss:72, life:[48,32,28], spam:2, openingHand}
const effects = {discard:['h', 'r']}
const {hand} = intent(state, effects)
console.log(hand.kept, hand.drawSlots) // ['g', 'w', 'a'], 4
const result = resolve({...state, sh:[5,5,5]}, effects)
console.log(result.loss, result.after.spam) // [3, 3, 3], 0
```

### Skúšky Inboxu

| Príkaz z koreňa v Node.js 24.24.0 | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 53 z 53, z toho Inbox 15, Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane obnovy a ukladania. |

[Testy](inbox.test.mjs) prešli všetkých 126 výberov piatich z deviatich kariet základnej trojice pri plných HP. Pre každú ruku sa overilo 6 volieb pri jednom spame v každej fáze a 16 volieb pri dvoch spamoch v druhej fáze. Spolu 3 528 prípadov. Ďalších 846 prípadov pokrylo obe fázy Hlásenia o incidente a všetky prípustné voľby odhodenia.

Pri troch živých hrdinoch a nezmenenej fáze je súčet ohlásených zásahov za cyklus bez oslabenia 51–65 vo fáze I a 58–81 vo fáze II. V kontrolovanom prípade so silou 81 tím skutočne stratil 77 HP, pretože zásah presiahol zvyšné HP cieľa o 4. Ďalšie skúšky overili krátku ruku, remízu, smrteľné horenie a zachovanie vstupu.

V kampani zatiaľ tretí súboj chýba. Skúšky nekontrolovali plnú integráciu s doberaním, ostatné zostavy ani dosiahnutie cieľovej úspešnosti 60–70 %. Výsledky popisujú matematiku návrhu. Živý balans ostáva bez zmeny.

<a id="keeper"></a>

## B4.1b · Deadline Keeper · 31. 12. 2026

Vetva `b4-bosses` začínala na [3148fcb40d68dfe9d84a1827ecf1f52d6ceed0fb](https://github.com/future255-top/office-nightmare/commit/3148fcb40d68dfe9d84a1827ecf1f52d6ceed0fb). Pred zásahom vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1b-3148fcb4) s overeným rovnakým SHA. Identifikátory všetkých 45 súborov pracovnej kópie zodpovedali tomuto commitu.

### Ako odovzdať ťah

[Keeper](keeper.mjs) používa rovnaké volania ako [Hydra](#hydra). Oba modely zdieľajú [výpočet zásahu](turn.mjs) mimo kampane. Nečítajú balík, uloženia ani výsledky enginu.

| Údaj | Kedy ho dodať |
|---|---|
| `turn`, `life`, `boss`, `before` | V každom aktívnom ťahu. `before` sú HP Keepera pri avíze, `boss` po kartách pred dávkou ohňa. Fázu určuje výlučne `before`. |
| `openingLife` | Ak sa HP hrdinov po avíze zmenili, zachovať hodnoty zo začiatku ťahu. Pri zhode rozhodne poradie miest 0–2. |
| `e`, `prev` | Pri Nadčase dodať zostatok energie po všetkých platbách a vráteniach. Pre jeden cieľ z viacerých živých treba aj `prev` z `after` po Tlaku. Pamätá si skutočného príjemcu vrátane presmerovania. |
| `effects.lastActor` | Pri Časovej pečiatke po každej karte alebo ulti aktualizovať index používateľa. Bez akcie vynechať alebo použiť `null`. V novom ťahu začať odznova. |
| `effects.weakPower` | Pri `weak: true` sa odpočíta 3, pri vylepšenej karte dodať 4. Štíty, dávku ohňa, presmerovanie a reakcie odovzdať ako pri Hydre. |

`strike.signer` označuje držiteľa, `strike.forces` silu na jednotlivé miesta už s bonusom. `strike.spread` označuje Nadčas pri nulovej energii aj pri jedinom preživšom. Smrteľné horenie vráti `strike: null`. Ďalšie avízo vzniká iba pri `outcome: 'active'`. Následné liečenie, nové štíty, energiu a účinky hrdinov doplní volajúci.

### Rozdanie 5 · Vplyv poradia kariet

Kontrolovaný vstup do súboja s Keeperom má HP 38, 25 a 16 v poradí Aegis, Chronos, Ember. Po dvoch ťahoch bez kariet má tím 23, 16 a 16 HP. V treťom ťahu dostane Chronos Validáciu dát a použije Absolútnu hodnotu II. Po posledných dvoch kartách má Keeper 119 HP. Chronos úplne blokuje zásah, Tepelná poistka vráti 4 body.

| Posledné dve karty | Časová pečiatka | HP tímu po zásahu | HP Keepera |
|---|---|---|---|
| Úder štítom → Tepelná poistka | Ember | 15, 16, 0 | 115 |
| Tepelná poistka → Úder štítom | Aegis | 7, 16, 8 | 115 |

Príklad možno spustiť z koreňa repozitára cez `node --input-type=module`.

```js
import {resolve} from './docs/simulations/b4/keeper.mjs'
const state = {turn: 3, before: 136, boss: 119, life: [23, 16, 16], sh: [0, 8, 0]}
for (const lastActor of [2, 0]) {
  const {after} = resolve(state, {lastActor, perBlock: 4})
  console.log(after.life, after.boss)
}
```

### Skúšky Keepera

[Testy](keeper.test.mjs) porovnávajú výsledok s [kampaňou](../../../v2/live/combat.mjs) cez `context`, `a.intent`, `action(ctx, s, 'end')` a oddelené `a.resolve` pred liečením. Referenciou je [profil K1.6.1](../k161-keeper.mjs). Príkazy prebehli v Node.js 24.24.0 z koreňa pracovnej kópie.

| Príkaz | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 38 z 38, z toho Keeper 19 a Hydra 19 |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 |
| `node v2/campaign/test.mjs` | Prešli kampaň, Q0.1 a Q0.2 vrátane remíz, obnovy a ukladania. |

- Pri každom počte HP od 1 do 136 prebehlo porovnanie Tlaku, oboch variantov Nadčasu a Časovej pečiatky. Spolu 544 prípadov. Pri 69 HP ešte platí fáza I. Nové avízo pri 68 HP pridá 3 každému zásahu. Zmena HP počas ťahu neprepíše už ohlásenú fázu.
- Skúšky pokrývajú aj dva cykly, zhodu HP, pád spojenca, jediného preživšieho, presmerovanie, pôžičku, minutie poslednej energie cez ulti, presun pečiatky, úplný blok a smrteľné horenie. Rozdanie 47 prešlo cez výhru aj remízu s odlišnými zostavami.
- V kontrolovaných stavoch sa nenašiel rozdiel voči kampani. 544 prípadov overuje výpočty útokov. Úspešnosť hráčov sa nemerala a cieľ 70–80 % zostáva otvorený. Integrácia B3, obrazovky, telefón a nasadenie neboli súčasťou skúšok.

<a id="hydra"></a>

## B4.1a · Excel Hydra · 31. 12. 2026

### Východisko a záloha

Vetva `b4-bosses` vychádzala z [91f8ebcf00ca43c865e09c9a90f6bd6455235013](https://github.com/future255-top/office-nightmare/commit/91f8ebcf00ca43c865e09c9a90f6bd6455235013). Pred úpravami vznikla [záloha](https://github.com/future255-top/office-nightmare/tree/backup/b4-before-b4-1a-91f8ebcf) s overeným rovnakým SHA. V adresári B4 bol iba [README](README.md). Pracovná kópia obsahovala 38 modulov potrebných na kontrolu a zadanie. Obsah súborov sa overil podľa identifikátorov Git blob z tohto commitu.

### Vstup a výstup

[Model](hydra.mjs) nepoužíva engine ani B3. Pri volaní `intent(state, effects)` a `resolve(state, effects)` sa vstupy nemenia. Príklad možno spustiť z koreňa repozitára cez `node --input-type=module`.

```js
import {intent, resolve} from './docs/simulations/b4/hydra.mjs'

const state = {turn: 3, before: 39, boss: 26, ward: 0, life: [27, 24, 20]}
const effects = {tick: 5}
const plan = intent(state, effects)     // Ochrana dát
const result = resolve(state, effects) // 39 − (26 − 5) = 18
// result.interrupted === true, result.after.boss === 21, result.after.ward === 0
```

| Vstup | Význam |
|---|---|
| `turn`, `boss`, `life` | Ťahy od 1, aktuálne HP Hydry 0–80 a HP troch hrdinov v poradí zostavy. Pri páde ostane na mieste nula. |
| `before`, `ward` | HP Hydry pri avíze sú potrebné na vyhodnotenie ochrany. Štít je aktuálny zostatok po kartách, predvolene 0. |
| `openingLife`, `sh`, `weak` | Pri zmene HP po avíze pridať pôvodné HP na zachovanie cieľa. Inak postačí `life`. Ak štíty hrdinov chýbajú, model použije tri nuly. Oslabenie znižuje útok o 3 a pretrvá cez ochranu. |
| `effects.redirect`, `effects.tick` | Voliteľný index živého ochrancu 0–2 pre jediný cieľ a sila jednej aktuálnej dávky ohňa vrátane už určeného bonusu. Horenie obchádza štít. |
| `effects.perBlock`, `effects.reflectCap` | Poškodenie za úplný blok a strop odrazu polovice súčtu pohltených bodov zaokrúhlenej nadol. Napríklad `{perBlock: 4, reflectCap: 8}` pri oboch účinkoch. Bez zadania sú číselné účinky nulové. |

`intent` vracia fázu, názov, ciele, silu, rozpis podľa miest a príznak ochrany. Po konci boja vracia `null`. V `resolve` odlišuj `strike` od avíza, pretože horenie môže akciu zrušiť. `interrupted` je pravdivé pri prerušení, nepravdivé pri obnove a `null` mimo vyhodnotenej ochrany. `blocked` a `loss` odlišujú pohltenie a skutočnú stratu HP. Výsledok `outcome` je `active`, `win`, `loss` alebo `draw`.

Pri `active` slúži `after` ako základ ďalšieho ťahu. Volajúci doplní liečenie, nové štíty a účinky hrdinov. Napríklad `fullBlocks` môže použiť na vyhodnotenie Pamäti kryštálu. Správa kariet, dávok ohňa, pasívok a ulti ostáva mimo modelu.

### Overenie

Príkazy prebehli z koreňa pracovnej kópie v Node.js 24.24.0.

| Príkaz | Výsledok |
|---|---|
| `node --test docs/simulations/b4/*.test.mjs` | 19 z 19 prešlo, nič nevynechané |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36 z 36 prešlo, nič nevynechané |
| `node v2/campaign/test.mjs` | Prešli kampaň aj Q0.1 a Q0.2 vrátane 7 trás, 108 variantov prvej odmeny a tímu, oboch súbojov, remíz, obnovenia a ukladania. |

[Testy](hydra.test.mjs) používajú [kampaň](../../../v2/live/combat.mjs) cez `context`, `a.intent` a `action(ctx, s, 'end')`. Skutočný štít sa číta z `after.ward`. Na kópii stavu sa cez `a.resolve` overuje aj prerušenie, ktoré ďalšie avízo vynuluje.

- Dva cykly a siedmy ťah bez kariet overili aj zmenu cieľa. Pri 43 008 kladných trojiciach HP (48 × 32 × 28) sa porovnávali avíza. Pád, zhoda HP a posledný preživší sa skúšali aj v nadväzujúcich ťahoch.
- Pri ochrane sa porovnalo 12 960 pripravených stavov. Všetky dvojice 1 ≤ aktuálne HP ≤ počiatočné HP ≤ 80 sa kombinovali so štítom 0 alebo 4 a dávkou 0 alebo 5. Niektoré kombinácie sú čisto hraničné vstupy.
- V rozdaniach 5 a 2 bez horenia a 1 a 16 s horením sa po dvoch prázdnych ťahoch stratilo 17 alebo 18 HP. Pri 17 vznikol štít 11, pri 18 ostal na nule. V rozdaní 9 tím zablokoval všetky tri zásahy po 5 a vrátil Hydre 12 bodov.
- Rozdanie 120 potvrdilo pokles 39 → 21. V rozdaní 13 po pôžičke pridal Chronos poslednou energiou ďalší bod, teda 39 → 20. V oboch prípadoch ostalo avízo ochrany aktívne a výsledný štít nulový.

**Záver.** V porovnaných výpočtoch sa odchýlka od kampane neobjavila. [Zobrazenie](../../../v2/live/display.mjs) pri avíze ochrany vypisuje pevné „Štít 11“ aj pri splnení prahu. Ide o zistenie z kódu a číselného testu podľa [auditu](../../AUDIT_21.md). V tomto podbloku sa neskúšalo vykreslenie, telefón, integrácia B3 ani úspešnosť hráčov. Pásmo 95–100 % zostáva cieľom.
