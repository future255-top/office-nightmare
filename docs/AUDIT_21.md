# Kontrola Office Nightmares 21.0 · 31. 12. 2026

[Hydra B8](#prevzatie-b8-pre-hydru) · [Dávky D1 až D3](#prevzatie-dávok-b8) · [Využitie kariet a ulti](#prevzatie-b82b) · [Prevzatie B5](#prevzatie-b5) · [Výmeny B7.1d](#b71d--výmeny-proti-keeperovi) · [Elixir B7.1e](#b71e--elixir-proti-keeperovi) · [Opakovanie B7.1f](#b71f--opakovanie-keepera) · [Vstup B7.2a](#b72a--vstup-do-tretieho-boja) · [Cyklus B7.2b](#b72b--prvý-cyklus-inbox-overlorda) · [Hex a Aurora B7.2c1](#b72c1--hex-a-aurora) · [Volt, Nexus a Nox B7.2c2](#b72c2--volt-nexus-a-nox) · [Celý súboj B7.2d](#b72d--celý-súboj-s-inbox-overlordom) · [Opakovanie B7.2e](#b72e--opakovanie-inboxu) · [Návrat B7.2e1](#b72e1--návrat-z-menu-a-výziev) · [B7.2f](#b72f--výhra-nad-inboxom) · [B7.2g](#b72g--prvá-kuchynka) · [B7.3a](#b73a--vstup-do-štvrtého-boja) · [B7.3b](#b73b--cielenie-na-kryštály-a-bossa) · [B7.3c](#b73c--prvý-cyklus-útokov) · [B7.3d](#b73d--celý-súboj-s-dashboard-colossom) · [B7.3e](#b73e--opakovanie-štvrtého-boja) · [B7.3f](#b73f--výhra-nad-dashboard-colossom) · [B7.4a](#b74a--vstup-do-piateho-boja) · [B7.4b](#b74b--karty-proti-query-architectovi) · [B7.4c](#b74c--prvý-cyklus-query-architecta) · [B7.4d](#b74d--celý-súboj-s-query-architectom) · [B7.4e](#b74e--opakovanie-piateho-boja) · [B7.4f](#b74f--výhra-nad-query-architectom) · [B7.5a](#b75a--vstup-do-šiesteho-boja) · [B7.5b](#b75b--karty-proti-sas-necromancerovi) · [B7.5c](#b75c--prvý-cyklus-sas-necromancera) · [B7.5d](#b75d--celý-súboj-so-sas-necromancerom) · [B7.5e](#b75e--opakovanie-šiesteho-boja) · [B7.5f](#b75f--výhra-nad-sas-necromancerom) · [B7.5g](#b75g--druhá-kuchynka) · [B7.6a](#b76a--vstup-do-siedmeho-boja) · [B7.5e1](#b75e1--náhľad-a-potvrdenie-ťahu-proti-sas-necromancerovi) · [B7.6b](#b76b--karty-proti-meeting-puppeteerovi) · [B7.6c](#b76c--prvý-cyklus-meeting-puppeteera) · [B7.6d](#b76d--celý-súboj-s-meeting-puppeteerom) · [B7.6e](#b76e--opakovanie-siedmeho-boja) · [B7.6f](#b76f--výhra-nad-meeting-puppeteerom) · [B7.7a](#b77a--vstup-do-ôsmeho-boja) · [B7.7b](#b77b--karty-proti-grand-auditorovi) · [B7.7c](#b77c--prvý-cyklus-grand-auditora) · [B7.7d](#b77d--celý-súboj-s-grand-auditorom) · [B7.7e](#b77e--opakovanie-ôsmeho-boja) · [B7.7f](#b77f--výhra-nad-grand-auditorom) · [B7.8a](#b78a--vstup-do-deviateho-boja) · [B7.8b](#b78b--karty-proti-hallucination-engine) · [B7.8c](#b78c--prvý-cyklus-ilúzií) · [B7.8d](#b78d--celý-súboj-s-hallucination-engine) · [B7.8e](#b78e--opakovanie-deviateho-boja) · [B7.8f](#b78f--výhra-nad-hallucination-engine) · [B7.8g](#b78g--tretia-kuchynka) · [B7.9a](#b79a--vstup-do-finále) · [B7.9b](#b79b--karty-proti-corporate-nightmare) · [B7.9c](#b79c--prvý-cyklus-finále) · [B7.9d](#b79d--celý-súboj-s-corporate-nightmare) · [B7.9e](#b79e--opakovanie-finále) · [B7.9f](#b79f--výhra-vo-finále-a-uzavretie-kampane) · [Ďalší krok B8.1](../BACKLOG.md#b8) · [Pravidlá kvality](KVALITA_2.0.md) · [Model kampane](BALANS_2.0.md)

**Východisko 8A.2** na [commite 6297b616](https://github.com/future255-top/office-nightmare/commit/6297b61626fb090c7675cff431c49808d0b7bfbe). Posúdená nasadená [v21.0](PWA_V21.md), obsah filmov, sedem záchran a sedem máp. Ručné hranie v Chrome na oddelenej kópii nasadenia zahŕňalo Hydru, Volt, odmenu a úvod Keepera. Závery o ďalších vetvách a hraničných stavoch vychádzajú aj z kódu a simulácií. Čitateľnosť na telefóne je odhad zo škálovania. Reálny Android, dlhé hranie, úplné offline uloženie a posluch na zariadení ešte čakajú na overenie.

## Q0.1 · Obaja sú vyradení

**P0 vo vydaní 21.0. Opravené vo vývojovej vetve.** Keeper v 9. ťahu má 4 HP. Jediná živá Aegis má 1 HP a štít 9. Útok za 19 ju vyradí, odraz za 4 vyradí Keepera. [Uloženie](../v2/campaign/path.mjs) ponechá fázu `keeper` a `ready` prijme nulové zdravie celej zostavy. [Ovládač boja](../v2/live/campaign-controller.mjs) vyhodnocuje víťazstvo podľa zdravia bossa a v tomto stave neponúkne opakovanie. Zablokovanie vyplýva z kombinácie simulovaného stavu a logiky obrazovky.

**Dohoda.** Jednotne vyhodnotiť remízu, žiadna odmena ani ďalšia záchrana. Sprístupniť návrat k vstupu do boja aj zo starého chybného uloženia. Zachovať zostavu, odmenu z Hydry, rozdané karty, zdravie na vstupe a kampaň. Nezapisovať chybný koniec do oboch záloh. Zopakovať s oboma bossmi a po zavretí aplikácie. Overiť aj normálnu výhru, prehru, horenie a odraz.

<details>
<summary>Reprodukcia chyby pri rozdaní 47</summary>

Spustiť v koreňovom priečinku uvedeného commitu cez Node.js 24 ako modul zo štandardného vstupu (`node --input-type=module`). Používajú sa bežné platné akcie, cieľ 0 je Aegis. V chybných pravidlách je výsledkom `keeper [ 0, 0, 0 ] 0 true`. Po oprave musí byť hráč schopný znova nastúpiť do boja bez straty kampane.

```js
import * as p from './v2/campaign/path.mjs'
import { action, context } from './v2/live/combat.mjs'
import { hydraSteps } from './v2/live/replay.mjs'
import assert from 'node:assert/strict'

let st = p.next(p.next(p.choose(p.next(p.fresh()), 'Elixir', 47)))
function play(steps) {
  const run = structuredClone(st.run), ctx = context(run)
  for (const key of steps) {
    run.s = action(ctx, run.s, key, 0).after
    st = p.saveTurn(st, run)
  }
}
play(hydraSteps)
while (st.phase !== 'prize1') st = p.next(st)
st = p.next(p.commitReward(st, 0, { key: 'a', kind: 'II' }))
play('h d w end p g a end h w v end u a d end h g end d a u end p h w end d g v end !0 d'.split(' '))
const s = st.run.s
assert.deepEqual([s.turn, s.life, s.sh, s.boss], [9, [1, 0, 0], [9, 0, 0], 4])
play(['end'])
console.log(st.phase, st.run.s.life, st.run.s.boss, p.ready(st))
```

</details>

### Kontrola opravy Q0.1

Skript vyššie teraz na `v2-3d` vypíše `keeper [ 31, 27, 23 ] 136 true`. Konečný stav 0/0 zostáva viditeľný do opakovania, uloženie už obsahuje platný vstup do boja. Zostáva jedna záchrana aj jedna odmena. Žiadny nový film ani druhá odmena sa nespustia.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| [Pravidlá kampane](../v2/campaign/test.mjs) · `node v2/campaign/test.mjs` | Rozdanie 47 cez platné ťahy. Kontrolované konce proti obom bossom vrátane odrazu, horenia a bežnej prehry. Obnova z formátov 14 a 21, aj zo záložnej kópie. Všetkých 108 možností zostavy a odmeny sa obnovilo z údajov o tíme. |
| [Dotykový test](../v2/campaign/test-draw-browser.cjs) · `node v2/campaign/test-draw-browser.cjs dist` | Chromium 158, Keeper 844 × 390, Hydra 800 × 360 s obmedzeným pohybom, Keeper 740 × 360 s náhradným vykresľovaním bez Canvasu. Opakovanie z bojiska aj menu, obnovenie stránky počas poslednej akcie a návrat zo starého uloženia. |
| [Offline kontrola](../v2/campaign/test-worker.cjs) · `node v2/campaign/test-worker.cjs dist` | Lokálna zostava, 178 súborov, výpadok úložiska pri ukladaní filmov a čítanie častí videa. |
| Porovnanie 500 rozdaní nižšie | S Absolútnou hodnotou II znovu vyšlo 397 výhier. V 68 z jej 103 prehier pomohla zmena na Validáciu dát II. |

Pre skúšky s `dist` treba lokálnu zostavu so súkromnými podkladmi. Dotykový test používa Playwright a izolovaný profil, voliteľne `CHROMIUM_EXECUTABLE`. Pri Hydre vznikla remíza z pripravenej hraničnej situácie. Tieto skúšky nepokrývajú fyzický telefón.

### Kontrola Q0.2

**Pred opravou** už prvá zahraná karta prepísala obe kópie vstupnej pozície. Ak boli obe poškodené, bez staršieho uloženia sa kampaň nedala obnoviť. Stav `prize1` so zapísanou prvou odmenou prešiel overením, hoci ďalšie potvrdenie už nebolo prípustné.

**Po oprave** má prednosť platné priebežné uloženie. Pri jeho poškodení sa použije zrkadlová kópia alebo bezpečná pozícia. Ak jedna z kópií zaostala pri potvrdení, uprednostní sa novšia fáza tej istej kampane. Pri novej hre rozhodne číslo kampane. Obnova po strate oboch priebežných kópií počas boja znamená návrat na začiatok konkrétneho súboja.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| [Testy ukladania](../v2/campaign/test-saves.mjs) cez `node v2/campaign/test.mjs` | Prvá karta, prehra, odraz, horenie, opakovanie, obnova poškodenej pozície, staršie formáty 14 a 21, obe odmeny, zlyhanie každého zápisu a nová hra. Pri vynútenom oživení sa po obnove zachovalo 32, 16 a 15 HP bez druhého presunu zdravia. |
| [Dotyková skúška](../v2/campaign/test-saves-browser.cjs) cez `node v2/campaign/test-saves-browser.cjs dist` | Chromium 158, 844 × 390. Pri oboch odmenách simulované vyčerpanie úložiska. Výber aj tlačidlo zostali dostupné. Nové potvrdenie uložilo jednu odmenu a odstránilo upozornenie. Overený aj zastaraný výber a návrat pred Keepera po poškodení oboch priebežných kópií. |
| Regresie Q0.1 | Zopakované dotykové skúšky oboch bossov, vykresľovanie bez Canvasu, lokálny balík so 178 súbormi a 500 porovnávacích rozdaní bez zmeny výsledkov. |

Všetky tri pozície sú lokálne v tom istom úložisku prehliadača. Úplné vymazanie dát stránky odstráni aj bezpečnú pozíciu. Výpadky sa simulovali v izolovanom profile. Fyzický Android zostáva na overenie.

### Kontrola Q0.3

**Pred opravou** tímové karty bez cieľa vracali po výbere iba prázdny cieľ a nebolo ich možné vykonať. Počas animácie sa ignoroval aj dotyk na `Ukončiť ťah`, hoci tlačidlo zostávalo viditeľné. Chyba bola v spracovaní vstupu, nie v pravidlách kariet ani v živom balanse.

**Po oprave** sa karta s cieľom `team` vykoná priamo po výbere. Ak práve beží kúzlo, čaká v jedinom slote spolu s ostatnými voľbami a po skončení sa vykoná raz. `Ukončiť ťah` sa počas animácie zaradí do toho istého slotu. Opakovaný dotyk túto čakajúcu akciu zruší. Pauza, návrat a dotykové obnovenie nemenia zaplatenú akciu.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| [Vstupné testy](../v2/tests/live-input.test.js) · `node --test v2/tests/live-input.test.js` | 10/10. Výber počas animácie, zmena a zrušenie čakajúcej karty, tímová karta, tímová karta za animáciou, koniec ťahu, opakovaný dotyk, prstový posun, syntetický klik a vykresľovací buffer. |
| Živé regresie | 25/25 testov z `live-input`, `live-tempo`, `live-ulti` a `live-start`. Syntax `input.mjs` a `campaign-controller.mjs` prešla kontrolou. |
| [Regresia kampane](../v2/campaign/test.mjs) | PASS. 10 profilov, 16 živých kariet, 7 trás, 108 možností prvej odmeny a zostavy, oba súboje, druhá odmena a Q0.1–Q0.2. |

Táto kontrola nepredstavuje overenie fyzického Androidu ani zmenu nasadenej 21.0. Matematický model kariet a bossov sa týmto krokom nemení.

## Kontrola B2.3

**Oprava záverov B1.1 a B2.1.** Pred opravou na [170ff6e](https://github.com/future255-top/office-nightmare/commit/170ff6e7453dc597c9989d90d4de41fd1a2cf75d) prešlo všetkých 13 testov B1/B2. Test HP porovnával polia v rôznom poradí hrdinov. Test kariet porovnával názvy a čísla so staršími návrhmi bez neskorších úprav v [bojových pravidlách](../v2/live/combat.mjs). Historické výsledky nižšie dokumentujú iba vtedy vykonané skúšky.

| Kontrola | Výsledok po oprave |
|---|---|
| [Zdravie](simulations/b1-heroes.test.mjs) | V úvodnom rozdaní aj v štyroch zostavách sa maximá podľa identity zhodujú. Aegis 48, Chronos 32, Ember 28, Elixir 34. |
| [Trasy](simulations/b1-routes.test.mjs) | Pred opravou pri dvojitej Elixir namiesto Nox vzniklo 8 trojíc s rovnakou postavou dvakrát. Všetkých 7 základných trás prešlo. Duplicita, chýbajúca položka aj cudzí hrdina sú odmietnutí. |
| [Profily a výmeny](simulations/b2-cards.test.mjs) | 40/40 zhodných kľúčov, vlastníkov, názvov, cien, zaradení, hodnôt a popisov I/II. Predtým sa líšilo šesť hrateľných kariet a cena Veštby. Pri 16 hrateľných kartách sa kontroluje ID aj cieľ podľa `goal` vo všetkých prípustných slotoch. |
| [Účinky](simulations/b2-combat.test.mjs) | Obe úrovne 16 kariet v konkrétnych situáciách. Zahŕňa splatenie dlhu, prerušenie ozveny, vlastný štít, Nadčas po minutí energie, limit ohňa, výber živého cieľa aj liečenie bez spotreby horenia. II dodatočných kariet sa skúša cez `trialII`. |
| [Šesť výstupov](simulations/b2-card-audit.test.mjs) | Pre všetkých 120 záznamov sa preveruje simulácia, profil, záchrana, náhľad, odmena a archív. Skúška s úmyselne chybnými dátami zachytila chýbajúcu úroveň, presnú duplicitu aj nezmenený prechod I → II alebo II → III. |
| `node --test docs/simulations/b[12]-*.test.mjs` | 36/36. |
| `node v2/campaign/test.mjs` | Prešlo 7 trás, 108 variantov prvej odmeny a zostavy, druhá odmena, rozdanie 47, remízy a bezpečná obnova vrátane starých pozícií. |
| `node --test v2/tests/*.test.js` | 198/198. |

Overené v Node.js 24.24.0. Testy používajú aj modul `@napi-rs/canvas` z existujúcich podkladov kampane. Pracovné návrhy III a 24 rezervných kariet nemajú potvrdený balans. Tento krok nemení klienta ani nasadenie a nezahŕňa skúšku na telefóne.

## Kontrola B2.2 · audit duplicít a spoločný read model

[Audit](simulations/b2-card-audit.mjs) prechádza všetkých 40 kariet a úrovne I–III. Presná signatúra nákladu, cieľa, efektu, trvania, hodnoty a textu nenašla duplicitu. Kontroluje aj neúplné záznamy a kartu bez taktickej zmeny medzi úrovňami. `cardRecord` a `viewModels` odvodzujú simuláciu, náhľad, odmenu a archív z jedného zdroja.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| `node --test docs/simulations/b2-card-audit.test.mjs` | 3/3. Bez neúplných kariet, duplicít a prázdnych volieb; zhodný read model pre všetky pohľady. |
| Cielené testy B1/B2 | 13/13 PASS. |
| [Regresia kampane](../v2/campaign/test.mjs) | PASS. |
| Kompletné `v2` testy | 198/198 PASS. |

Read model zatiaľ nie je zapojený do klienta. Rezervné hodnoty a úrovne III zostávajú `provisional`; nasadená 21.0 a `main` sa nemenili.

## Kontrola B2.1 · katalóg kariet I–III

[Katalóg](simulations/b2-cards.mjs) drží 40 kariet mimo klienta: 30 základných a 10 dodatočných. Každá karta má náklad, cieľ, efekt, trvanie, pravidlo výmeny a úrovne I, II a III. Dodatočná karta môže nahradiť jednu kartu rovnakého hrdinu po odmene; všetky výmeny zachovávajú veľkosť balíka.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| `node --test docs/simulations/b2-cards.test.mjs` | 4/4. Počet kariet, desať hrdinov, polia I–III, pravidlá výmeny a šestnásť živých hodnôt I/II. |
| Cielené testy B1 + B2 | 10/10. Katalóg hrdinov, trasy, odomykanie a karty. |
| [Regresia kampane](../v2/campaign/test.mjs) | PASS. 10 profilov, 16 živých kariet, 7 trás, 108 možností prvej odmeny a zostavy, oba bossovia a Q0.1–Q0.2. |
| Kompletné `v2` testy | 198/198 PASS. |

Neskoršia [kontrola B2.3](#kontrola-b23) odhalila odlišnosti od aktuálnych pravidiel. Pôvodný test porovnával iba údaje K2.1 až K2.4. Klient, uloženia, nasadená 21.0 a `main` zostali bez zmien.

## Kontrola B1.2 · sedem trás a prípustné zostavy

[Model trás](simulations/b1-routes.mjs) vytvára sedem možných poradí prvej záchrany bez importu hráčskej dostupnosti. Každá trasa začína zvoleným hrdinom, obsahuje všetkých sedem rezerv práve raz a zvyšuje dostupný roster z troch na štyri a po siedmich záchranách na desať. Pre každý krok sa enumerujú iba jedinečné trojice z dostupných hrdinov s kladným maximálnym zdravím.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| `node --test docs/simulations/b1-routes.test.mjs` | 3/3. Sedem prvých volieb, sedem jedinečných poradí, rast rosteru 3 → 4 → 10 a všetky zdravím prípustné trojice. |
| [Regresia kampane](../v2/campaign/test.mjs) | PASS. 10 profilov, 16 živých kariet, 7 trás, 108 možností prvej odmeny a zostavy, oba bossovia a Q0.1–Q0.2. |

Model zostáva iba v simulátore. Neprenáša hypotetické zdravie rezerv do `v2/live`, nemení uloženia, nasadenú 21.0 ani `main`.

## Kontrola B1.1 · katalóg hrdinov

Pôvodný [test](simulations/b1-heroes.test.mjs) porovnával štyri maximá bez správneho priradenia k menám. [B2.3](#kontrola-b23) opravil prehodené HP prvých dvoch hrdinov. Šesť rezerv má pracovné hodnoty bez prenosu do klienta.

| Kontrola | Výsledok na vývojovej vetve |
|---|---|
| `node --test docs/simulations/b1-heroes.test.mjs` | 3/3. Jedinečné identity, zdravie prvých štyroch, poradie záchran a pracovný stav rezerv. |
| `node v2/campaign/test.mjs` | PASS. 10 profilov, 16 živých kariet, 7 trás, 108 variantov prvej odmeny a zostavy, oba bossovia a Q0.1–Q0.2. |

B1.1 nemení `v2/live`, `v2/campaign`, nasadenú 21.0 ani živý balans. Ďalší krok B1.2 preverí trasy a zdravím prípustné zostavy na tomto katalógu.

## Východiskové hodnotenie

Subjektívny prísny audit pri porovnaní s prológom č. 1. Skóre je orientačné. Každý nový výstup posúdiť podľa [kritérií prijatia](KVALITA_2.0.md#kritériá-prijatia).

| Oblasť | Hodnotenie z 10 |
|---|---:|
| Prológ č. 1 | 9,5 |
| Menu a predstavenie Hydry | 8,5 |
| Prológ č. 2, následky po Hydre a bojové mechaniky | 8 |
| Bojisko, animácie a kúzla | 6,5 |
| Odmeny a zostava | 6 |
| Predstavenie Keepera, zvuková kontinuita a odhad čitateľnosti na mobile | 5 |
| Zrozumiteľnosť mechaník | 4,5 |
| Útek po Keeperovi, oslobodenia a vizuálna kontinuita | 4 |

Celkový dojem bol približne 6/10. Zachovať silné scény a hrateľné jadro. Výtvarné aj časové chyby s orientačnými časmi sú v [rozpise pre Keepera](KVALITA_2.0.md#q10-deadline-keeper).

## Pozorovania pri hraní

| Oblasť | Zistenie | Rieši |
|---|---|---|
| Ovládanie | Ukončiť ťah svieti aj v čase, keď prebiehajúci efekt blokuje vstup. Ruka sa po každej karte preskupí. | Q0, Q6 |
| Voľba | Výber Volt viedol do zálohy. Iba prvá záchrana Elixir sprístupní zmenu tímu pred Keeperom. Pri ostatných je Elixir druhá a vydanie sa po druhej odmene končí. | B1, Q4 |
| Hydra | Útok za 13 a štít 5 potrebujú vysvetlenie, že chýba 8. Pri Ochrane dát pokles 39 → 21 dosiahol potrebných 18, no avízo ďalej ukazovalo štít 11. | Q6, Q7 |
| Tepelná poistka | Pri plnom bloku všetkých troch cez ulti Aegis bol výsledok 62 → 59 → 39. Oddeliť útok 3, odplatu 3 × 4 a odraz 8. Výpočet sedí. | Q6 |
| Keeper | Pri 1 energii avizoval 9 na Chronosa. Validácia dát na Chronosa minula poslednú energiu a zmenila útok na 5 každému. Vysvetlenie po ťuknutí ostalo všeobecné. | Q6, Q7 |
| Odmeny | Aegis mala 27/48 a po výhre 38 HP bez vysvetlenia. Pri výmene za Časovú ozvenu chýbalo porovnanie s odchádzajúcim Súčtom hodnôt. Obmedzenie odmeny na pokračujúcich účastníkov fungovalo. | Q8 |
| Zostava | Elixir vie nahradiť aj Chronosa. Pri úteku sa v každom prípade ukáže pôvodná trojica. Doplniť vizuálne prepojenie. | Q4, Q10 |
| Vykreslenie | Zelený kruh Hydry je viditeľný. Hlásená porucha kreslenia Keepera sa pri tomto pokuse nezopakovala. Stále patrí do mobilnej kontroly. | Q5, Q13 |
| Čas | Bez preskakovania a načítavania bolo prvé rozhodnutie asi po 5 min 57 s, prvý boj po 8 min 4 s. Po Hydre asi 73 s do profilu, po Keeperovi asi 80 s. | Q3, Q4, Q8 |
| Zvuk | Priemerná hlasitosť filmov v LUFS bola pri 01 −16,9, pri 03a −17,1, 03b −21,8, 03c −22,5, 04a −20,6 a 04b −20,2. S predvolenými hlasitosťami vychádza rozdiel priemerov 03a a boja približne 10 LU. | Q12 |
| Mobil a offline | Pri 800 × 360 môže mať malý text karty asi 5–6 CSS px. Hra zaberá približne 167 MiB, filmy z toho 125 MiB. Čakanie na celú offline prípravu môže spomaliť vstup do boja. | Q2, Q13 |

## Keeper · porovnanie stratégií

Po 500 výhrach nad Hydrou bez pádu hrdinu sa proti Keeperovi použila pôvodná trojica a jej skutočné zdravie po obnove. Všetky vylepšenia sa porovnávajú na rovnakom vstupnom stave v rámci každého rozdania. Simulátor vyberá vždy jednu kartu podľa odhadu účinku alebo plánuje celý ťah. Ide o vlastnosti týchto stratégií, nie predpoveď úspešnosti ľudí.

| Variant | Výhry z 500 | Podiel |
|---|---:|---:|
| Kontrola bez vylepšenia | 291 | 58,2 % |
| Požičaný čas II | 332 | 66,4 % |
| Tepelná poistka II | 352 | 70,4 % |
| Prehriatie II | 358 | 71,6 % |
| Záložná kópia II | 358 | 71,6 % |
| Chybná formula II | 363 | 72,6 % |
| Úder štítom II | 370 | 74,0 % |
| Súčet hodnôt II | 381 | 76,2 % |
| Validácia dát II | 391 | 78,2 % |
| Absolútna hodnota II | 397 | 79,4 % |
| Absolútna hodnota II s modelovým plným zdravím | 484 | 96,8 % |
| Absolútna hodnota II s plánovaním celého ťahu | 500 | 100 % |

Zo 103 prehier s Absolútnou hodnotou II zostali Keeperovi v 26 prípadoch najviac 2 HP, v 49 najviac 5 a v 78 najviac 10. Ide o kumulatívne počty. Validácia dát II zmenila 68 pôvodných prehier na výhry, opačná voľba otočila 74 prehier s Validáciou. V 99 zo 103 prehier existovalo aspoň jedno úspešné alternatívne vylepšenie. To je spätný výber z deviatich možností, nie úspešnosť jedného opakovania.

<details>
<summary>Reprodukcia porovnania na rozdaniach 1 až 500</summary>

Rovnaké prostredie ako pri Q0.1. Výsledky `a v g h w d u p r` zodpovedajú Absolútnej hodnote, Validácii dát, Záložnej kópii, Prehriatiu, Chybnej formule, Úderu štítom, Súčtu hodnôt, Tepelnej poistke a Požičanému času. Kontrola bez odmeny a plné zdravie sú umelé porovnávacie podmienky. Test nepoužíva profil hráča.

```js
import * as p from './v2/campaign/path.mjs'
import { context, over, usable } from './v2/live/combat.mjs'
import { policy } from './docs/simulations/k16-run.mjs'
import { keeperSeed } from './docs/simulations/k16-match.mjs'
import assert from 'node:assert/strict'

function play(run, plan = false) {
  const c = context(run), s = run.s, a = { ...c.a, cast: c.cast }
  while (!over(s)) {
    assert(s.turn <= 40)
    while (!over(s) && s.e) {
      const row = plan ? c.pick(c.plans(s), '6').seq : policy(a, s, 'greedy')
      if (!row.length) break
      for (const [k, i] of row) {
        assert(usable(c, s, k))
        c.cast(s, k, i)
      }
      if (plan) break
    }
    if (!over(s)) c.advance(s, [])
  }
  assert(s.boss || s.life.some(Boolean))
  return s.boss
}

const wins = {}, left = [0, 0, 0]
let shield = 0, any = 0, reverse = 0
for (let seed = 1; seed <= 500; seed++) {
  let st = p.next(p.next(p.choose(p.next(p.fresh()), 'Elixir', seed)))
  const hydra = structuredClone(st.run)
  assert.equal(play(hydra), 0)
  assert(hydra.s.life.every(Boolean))
  st = p.saveTurn(st, hydra)
  while (st.phase !== 'prize1') st = p.next(st)
  const keeper = key => p.next(p.commitReward(st, 0, { kind: 'II', key })).run
  const base = keeper('a'), result = {}
  function trial(name, r, plan = false) {
    const hp = play(r, plan)
    wins[name] = (wins[name] ?? 0) + Number(hp === 0)
    return hp
  }
  for (const k of 'avghwdupr') {
    const r = keeper(k)
    assert.equal(r.prize, '+' + k)
    assert.deepEqual(r.s, base.s)
    result[k] = trial(k, r)
  }
  const control = structuredClone(base), full = structuredClone(base)
  control.prize = ''
  full.s = { ...context(full).a.begin(1, keeperSeed(full.seed), full.max), loan: 0 }
  full.entry = structuredClone(full.s)
  trial('noUpgrade', control)
  trial('fullHP', full)
  trial('plan', base, true)
  if (result.a) {
    shield += Number(!result.v)
    any += Number(Object.values(result).includes(0))
    for (const [i, cap] of [2, 5, 10].entries()) left[i] += Number(result.a <= cap)
  } else if (result.v) reverse++
}
console.log({ wins, left, shield, any, reverse })
```

</details>

## Kontrolné rozdania B4.2

[Spustiteľný výpočet](simulations/b4-controls.mjs) · [Sedem testov](simulations/b4-controls.test.mjs) · [Pravidlá bossov](BALANS_2.0.md#bossovia)

Z koreňa repozitára spusti `node docs/simulations/b4-controls.mjs` a `node --test docs/simulations/b4-controls.test.mjs`. Výpočet vytvorí iba syntetické pokusy v pamäti. Každú voľbu vyhodnotí kampaň cez `action`. Funkcia `keeperControls(seed)` vráti aj postupnosť ťahov Hydry. Funkcia `fight(run, strategy)` zaznamená dvojice kľúč karty a pozícia cieľa vrátane ukončenia ťahu. Pre variant `plan` treba použiť stratégiu `plan`, pre ostatné sa predvolí `greedy`.

**Podmienky.** Rozdania 1 až 500, prvá voľba Elixir, do druhého boja ide pôvodná trojica. Všetkých 500 súbojov s Hydrou skončilo výhrou bez pádu. Pri inom rozsahu sa výpočet zastaví, ak táto podmienka neplatí. Každé rozdanie má deväť skutočne dostupných vylepšení II, tri umelé kontroly a jeden pokus s plánovaním celého ťahu. Spolu 6 500 pokusov s Keeperom, žiadna remíza. Zhoduje sa prvá ruka, zvyšok balíka aj stav generátora. Ďalšie ťahy sa môžu líšiť podľa akcií a vyradení.

**Zdravie a odmena.** V oboch riadkoch vyberá stratégia po jednej karte. V zátvorke sú výhry so všetkými tromi hrdinami nažive. Každá bunka má 500 pokusov.

| Vstup do boja | Bez odmeny | Absolútna hodnota II |
|---|---:|---:|
| Skutočné zdravie po obnove | 291 (53) | 397 (146) |
| Plné zdravie | 442 (188) | 484 (318) |

Plné zdravie a vynechanie odmeny slúžia len na porovnanie. Po zmene HP sa nanovo vyhodnotí aj prvé avízo, predchádzajúci cieľ, držiteľ Podpisu a súčet zdravia. V staršej ukážke sa menila len hodnota zdravia. Opravená ukážka aj spustiteľný výpočet zachovali všetkých 12 pôvodných výsledkov. Prvý cieľ sa v tejto vzorke nezmenil ani raz.

Pri bežnej obnove zlepšila Absolútna hodnota II podiel výhier oproti vynechaniu odmeny o 21,2 percentuálneho bodu. Pri plnom zdraví bol rozdiel 8,4 bodu. S rovnakou kartou, bežnou obnovou a plánovaním celého ťahu vyšla výhra 500-krát, z toho 413-krát bez pádu. Plánovač mení aj výber a ciele kariet. Jeho výsledok sám osebe neizoluje poradie ani prínos náhľadu pre hráča.

**Dve opakovateľné situácie.** V oboch prípadoch ide o pôvodnú zostavu Aegis, Chronos, Ember s Absolútnou hodnotou II. Presné vstupné kroky sú v testoch.

- **Rozdanie 4, šiesty ťah.** Keeper má 42 HP. Chybná formula → Záložná kópia a opačné poradie minú rovnaké 3 energie a dajú každému štít 5. Posledný používateľ preberie Podpis. Pri poslednej Aegis sú zásahy 16/8/8 a tím prežije s 1/10/8 HP. Pri poslednej Ember sú zásahy 8/8/16 a tím ostane na 9/10/0 HP. Pri rovnakom ďalšom spôsobe výberu kariet prvá vetva v deviatom ťahu vyhrá, druhá prehrá s 11 HP bossa.
- **Rozdanie 13, piaty ťah.** Zostáva 1 energia. Ukončenie ťahu zasiahne Chronosa za 9. Validácia dát na Chronosa dá štít 8 a minie poslednú energiu. Nadčas sa zmení na zásah za 5 každému. Obe predpovede pravidiel sa zhodujú so zásahom. Keeper má už 59 HP, no jeho silnejšia fáza sa prejaví až pri ďalšom avíze.

**B4.2 overený.** V opakovanom výpočte vyšla pri Absolútnej hodnote II rovnaká bilancia 397/500 výhier a 146/500 bez pádu. Pri plánovaní celého ťahu to bolo 500/500 a 413/500. Zrozumiteľnosť grafického náhľadu pre ľudí treba overiť pri hraní. Hodnoty 80 a 136 HP ostávajú bez zmeny.

## Porovnanie ťahov s modelmi

[Záznam a kontrola](simulations/b4-turns.mjs) · [Testy](simulations/b4-turns.test.mjs) · [Vetva pred prevzatím](https://github.com/future255-top/office-nightmare/commit/c8d3ea23554b27ec34ac08c2b5ae8fc9f5ad6325) · [B4.1](https://github.com/future255-top/office-nightmare/commit/4e36872aa58b55672e8992879be9c630c03a64ab) · [Odovzdanie](simulations/b4/ODOVZDANIE.md)

**B4.2 · zopakované po spojení modelov.** Každé rozdanie vzniká v pamäti. Pri avíze sa zachová pôvodné zdravie a po každej karte alebo ulti sa zaznamená používateľ, skutočná schopnosť po výmene a prípadný príjemca. Nezávislý model dostáva bojové hodnoty a účinky hrdinov. Cieľ bossa, držiteľa Podpisu, fázu a silu musí určiť sám. Stav po zásahu porovnávame pred liečením a novými štítmi ďalšieho ťahu. Prehratie rovnakých akcií musí viesť aj k rovnakému konečnému stavu kampane.

| Vzorka | Súboje | Ťahy | Porovnané stavy | Ukončenia ťahu |
|---|---:|---:|---:|---:|
| Hydra, rozdania 1 až 500 | 500 | 2 838 | 9 853 | 2 471 |
| Keeper, 13 kontrol na každé rozdanie | 6 500 | 58 636 | 215 906 | 55 026 |
| Keeper, ďalšie zostavy, výmeny a zranenia | 236 | 2 310 | 8 243 | 2 216 |
| Keeper, cielené varianty rozdaní 4, 13, 6 a 47 | 6 | 54 | 193 | 53 |
| **Spolu** | **7 242** | **63 838** | **234 195** | **59 766** |

**Výsledok.** Bez rozdielu v porovnaných údajoch. Pri 4 072 posledných akciách hráča sa boj skončil bez ďalšieho avíza. Z 59 766 ukončení ťahu zrušilo horenie 1 492 odpovedí. Overené boli aj rozpis škody podľa cieľa, blok, strata HP, prerušenie ochrany, ozvena, odraz, zostatok štítu a remíza pri rozdaní 47. Doplnková vzorka používa rozdania 1, 2, 13, 47, 1027 a 1028, po vynechaní opakovaných základných vylepšení. Niektoré kontroly cielene menia vstupné HP alebo vynechávajú odmenu. Počty opisujú skúšky pravidiel, úspešnosť ľudí sa tým nemeria.

- **Rozdanie 1 s Elixir namiesto Chronosa a Validáciou dát II.** V desiatom ťahu mal tím pri avíze 6/5/3 HP. Po liečení 8/10/5 HP. Tlak zostal na Aegis. Zmena cieľa na aktuálne najzdravšiu Elixir by bola chybou.
- **Rozdanie 13 s rovnakou výmenou hrdinu a odmenou.** V druhom ťahu mal Keeper pred ukončením 128 HP. Horenie ubralo 5. Štíty pohltili trikrát 5, ozvena ubrala 12 a odraz 7. Výsledok bol 104 HP a nulová strata tímu.
- **Kontrola citlivosti.** Testy odhalili všetkých šesť zámerných odchýlok v skúšobných výpočtoch. Menili cieľ po liečení, štít po prerušení, smrteľné horenie, ozvenu, presmerovanie a okamih zosilnenia. Pri chybe výpis ukáže variant, rozdanie, tím, odmenu, ťah a konkrétnu akciu alebo koniec ťahu.

### Zopakovanie skúšky

Z koreňa `v2-3d` spusti v Bash nasledujúce príkazy. Porovnanie kampane používa predvolene [rozhranie v21](simulations/b4/v21/labels.mjs) aj bez premennej. V avíze a zásahu preloží Trojité hodnotenie na Trojitý výdych a Časovú pečiatku na Posledný podpis. [Príbehové modely](simulations/b4/PROGRESS.md#nazvy) si zachovávajú schválené názvy.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b4/*.test.mjs
node docs/simulations/b4-turns.mjs "$B4_MODELS" 500
node docs/simulations/b4/check-heroes.mjs docs/simulations
node --test docs/simulations/b4-bridge.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Porovnanie oboch modelov je povinné aj pri spustení bez premennej. Chýbajúci modul spôsobí chybu. Súbor `b4-turns.test.mjs` zahŕňa sedem skúšok vrátane kontroly šiestich zámerných odchýlok. Pre bossov 3 až 10 zatiaľ chýbajú živé súboje na porovnanie.

### Spoločný koniec ťahu B3 a B4

[Schopnosti tímu](simulations/b3-abilities.mjs) · [Desať integračných testov](simulations/b4-bridge.test.mjs) · [Nezávislá kontrola](simulations/b4/check-heroes.mjs)

`resolveBossTurn` vyberie z radu jednu dávku a prípadný bonus Ember. B4 dostane HP pred horením, štíty a limit odrazu. Jeden výpočet v B4 uplatní oheň, zásah, blok, ozvenu a odraz. Pri odstránení štítu Auditorom nevznikne blok. Colossus obnovuje ochranu až po odraze. Iba pri pokračovaní B3 pripraví ďalší ťah vrátane liečenia, energie a nových štítov. Pri remíze sa ťah nezmení. Samostatný `endTurn` slúži na nezávislú skúšku z pôvodného stavu.

- Kontrola odovzdania s jednou dávkou aj nový test s druhou dávkou v rade prešli na rovnakých 59 040 kombináciách. Desať bossov × 120 trojíc × šesť poradí × sedem skupín živých dáva 50 400 základov. Ďalších 8 640 variantov má aktívnu ulti Aegis. Ide o umelé úvodné situácie. Neskoršie cykly a dostupnosť zostáv naprieč kampaňou preverí B7.
- Pri Nadčase podľa rozdania 13 zostáva Keeperovi 128 − 5 − 12 − 7 = 104 HP. B3 už po výpočte B4 nestrháva škodu. Pri smrteľnom horení sa útok zruší. Pri poslednej živej Aegis s 1 HP a štítom 8 proti Keeperovi so 4 HP útok za 19 a odraz za 4 ukončia boj remízou.

### Kontrola vstupov B5

Na oddelenej kópii s [B5.2b](https://github.com/future255-top/office-nightmare/commit/93282fbaaa1b352c9a946df391c0a7b7a1e7d2dc) prešlo 56 testov tretieho chatu. Po doplnení kuchynky v [B5.2c](https://github.com/future255-top/office-nightmare/commit/e6ee967dafd9ebadd690c18e89c21928abb34978) ich prešlo 66. S oboma verziami sme dostali rovnaké výsledky pri nasledujúcej kontrole pred Keeperom. B5 zatiaľ zostáva na vlastnej vetve.

1. Na Hydre použiť [`afterHydra`](simulations/b4-controls.mjs) s `firstTwo` pre rozdania 1001 až 2000. Pri 200 víťazstvách otestovať každú zo siedmich záchran. Zahrnúť aj 51 výhier bez pádu.
2. V režime `choice` pre každú platnú zostavu porovnať kľúče možností B5 s [`rewardEntries`](simulations/b4-returns.mjs). Po potvrdení každej odmeny porovnať HP a stropy so vstupom kampane. Zhoda pri 13 563 vylepšeniach a 12 069 výmenách.
3. V režime `points` uschovať oba body a potvrdiť zostavu bez nákupu. Pri všetkých 1 635 vstupoch z 1 400 kombinácií výhry a záchrany sedeli HP aj stropy. Opätovné potvrdenie a opakovaný zápis výhry nezmenili stav. Záchrany s rovnakou zostavou sú v tejto kontrole započítané osobitne. Ide o kontrolu účtovania. Výhodnosť šetrenia treba merať v ďalších bojoch.

## Prevzatie B5

**31. 12. 2026.** [Odovzdanie](simulations/b5/ODOVZDANIE.md) · [Podrobné merania](simulations/b5/PROGRESS_2.0.md) · [Otvorené otázky](simulations/b5/BACKLOG.md) · [Kontrola B5 a B7](simulations/b7-economy.test.mjs)

Od spoločného predka [d365c74](https://github.com/future255-top/office-nightmare/commit/d365c747c221d41ff3040b954d80713728a5298f) pokračovalo na `v2-3d` 20 commitov po [dbc4f0c](https://github.com/future255-top/office-nightmare/commit/dbc4f0c94fd0acf4a00387e9eb05553406b15918). Na `b5-economy` vzniklo deväť commitov po [0a6d8b6](https://github.com/future255-top/office-nightmare/commit/0a6d8b6a5dc18d58e76e0544c98098ed5e418301). V každom boli zmeny iba v `docs/simulations/b5/`. Pribudlo 21 súborov. Na vývojovej vetve sa tento priečinok od rozdelenia nezmenil. [Záloha](https://github.com/future255-top/office-nightmare/tree/backup/v2-before-b5-integration-dbc4f0c) zachováva stav pred prevzatím.

### Čo odhalila integrácia

B5 kontroloval členov tímu pri odchode z Medzičasu, ale poradie až pri spustení súboja. Pri rozdaní 47 sa dala potvrdiť zostava Chronos, Aegis, Ember. Medzičas označil odmenu za využitú a následne `beginAttempt` odmietol vstup. Test najprv zlyhal na prehodení Ember a Chronosa. [Príprava zostavy](simulations/b5/returns.mjs) aj [opakovanie](simulations/b5/retry.mjs) teraz používajú rovnakú kontrolu poradia v21.

- Zdravá trojica so zachránenou Elixir má vo v21 štyri povolené poradia. Zvyšných 20 z 24 sa zamietne už pri náhľade a tiež pri potvrdení, bez platby. Plný model povoľuje všetkých 24.
- Pri rozdaní 1028 s Oracle zostane po zamietnutí Chronosovi 17 HP a tímu 2 body. Až povolený návrat dvoch hrdinov zníži HP na 9. Druhé potvrdenie už platbu nezopakuje.
- Na rozdaniach 47, 1027 a 1028 sme pre všetkých sedem možností záchrany spojili výsledok Hydry z B7 s odmenou B5. Pri 391 voľbách vrátane 184 výmen sa zhodujú HP, stropy, presuny, cieľ, náhoda a karty v ruke aj balíku. Pri porovnaní sa páruje pôvodná pozícia karty s aktívnym ID a úrovňou.

### Výsledky regresií B5

| Kontrola | Výsledok |
|---|---|
| Pôvodný [0a6d8b6](https://github.com/future255-top/office-nightmare/commit/0a6d8b6a5dc18d58e76e0544c98098ed5e418301) | 98/98 B5, 189/189 so skoršími testami B1–B4, všetky tri kontroly kampane |
| Prevzaté B5.1 | 1 080 výmen, z toho 900 prípustných a 180 zamietnutých pre stratu posledného útoku |
| Prevzaté B5.2 | 590 overení obnovy HP, 2 520 prípadov zostáv v kuchynke |
| Prevzaté B5.3 | 567 porovnaní po zmene voľby, 391 návratov ku Keeperovi, 360 výberov porazeného bossa |
| `v2-3d` po oprave | 428/428 vrátane 98 testov B5 a troch nových spoločných testov, 198/198 testov hry a tri kontroly kampane |
| B4 a B7 | Bez rozdielu oproti kontrole pred opravou v 63 838 ťahoch B4, 59 040 skúškach B3/B4, 1 600 súbojoch s Hydrou a 36 580 vstupoch ku Keeperovi |

**Kontrola B6 na oddelených kópiách.** S [B6.1d](https://github.com/future255-top/office-nightmare/commit/d07141c87ffd488126b2740b971e322c408a155c) prešlo 472/472 testov. Po doplnení Dashboardu v [B6.1e](https://github.com/future255-top/office-nightmare/commit/ff018451ce691db1eac26e290ba2de8a77fd2ca3) prešlo 484/484 vrátane 56 testov B6. Doplnková skúška prešla cez prehru s Keeperom, výber Hydry, obnovu z JSON a opakovanie v 391 prípadoch. V 227 z nich bol zaplatený núdzový návrat. Prvý ťah aj ekonomika ostali zachované, opakovaná výhra nad Hydrou nedala druhý fragment a po prehre s Keeperom ostal slot zamknutý. Skúška prevádzala číslo kampane na reťazec a číslo bossa na ID cez poradie B6. Spoločný trvalý zápis a skutočné plnenie výziev ostávajú otvorené. Kód B6 ostáva na vlastnej vetve.

### Zopakovanie kontroly B5

Na pôvodnom SHA použite postup v [odovzdaní](simulations/b5/ODOVZDANIE.md#kontrola-pred-prevzatím). Na integrovanej vetve spustite z koreňa v Bash s Node.js 24.24.0 nasledujúce kontroly.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b5/*.test.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
node docs/simulations/b4-turns.mjs docs/simulations/b4/v21 500
node docs/simulations/b4/check-heroes.mjs docs/simulations
node docs/simulations/b7-hydra-check.mjs
node docs/simulations/b7-keeper-check.mjs
```

## B7.1a · Prehratie Hydry

[Simulátor](simulations/b7-hydra.mjs) · [Porovnanie s kampaňou](simulations/b7-hydra-check.mjs) · [Testy](simulations/b7-hydra.test.mjs) · [Pravidlá](BALANS_2.0.md#b71a)

**31. 12. 2026.** Z pôvodnej arény používame východiskové poradie kariet a miešanie. Výpočet kariet, schopností a odpovede bossa prebieha v B2 až B4. Do simulátora vstúpi verzia pravidiel, číslo rozdania, identifikátor prvej záchrany a postupnosť akcií. Overovací program prehrá tie isté rozhodnutia v pravidlách kampane. Neposiela simulátoru predpoveď, výsledok, ruku ani priebežný stav hráča.

| Rozdania a výber akcií | Súboje | Ťahy | Rozhodnutia vrátane ukončení | Ukončenia ťahu | Výhry | Z nich bez pádu |
|---|---:|---:|---:|---:|---:|---:|
| 1–500 · hodnotenie po jednej karte | 500 | 2 838 | 9 486 | 2 471 | 500 | 500 |
| 1001–2000 · najviac dve akcie za ťah | 1 000 | 14 087 | 42 109 | 13 972 | 200 | 51 |
| 2001–2100 · plánovanie celého ťahu | 100 | 477 | 1 792 | 401 | 100 | 100 |
| **Spolu** | **1 600** | **17 402** | **53 387** | **16 844** | **800** | **651** |

**Výsledok.** Na týchto vstupoch sa zhodujú overené údaje pri prvom rozdaní aj po každej akcii. Kontrola sleduje HP, štíty, horenie, energiu a dlh, nabitie a použitie ulti, balík, ruku, odhodené karty, stav generátora, avízo pred rozhodnutím a odpoveď bossa. Pri poslednom zásahu ponechá v21 na zobrazenie aj pohltený štít. Pre porovnanie s B3 odpočítavame zdokumentovaný blok od tohto zobrazenia iba pri konečnom zásahu. Počty výhier sú dôsledkom rôznych stratégií na odlišných vzorkách. Nepoužívať ich ako odhad úspešnosti ľudí.

- **Rozdanie 104.** Pred poslednou kartou Súčet hodnôt mala Hydra 10 HP a v rade bola dávka 4. Priamy zásah spôsobil 10. Simulátor pôvodne nechal oheň v rade, kampaň ho spotrebovala. Na prvých 500 rozdaniach sa konečný rad líšil sedemkrát. B3 teraz spotrebuje dávky pri odpálení aj po smrteľnom priamom zásahu tej istej karty. Ďalší útok ani ukončenie ťahu sa nespustí.
- **Rozdanie 47.** Všetkých sedem volieb prvej záchrany má rovnakú počiatočnú ruku `w u p g r` a rovnaký výsledok pri rovnakej postupnosti. Zvolená záchrana sa prenesie do výsledku. Rozdania 1027 a 1028 pri obmedzení na dve akcie končia s HP 4/0/7 a 0/2/0 ešte pred obnovou.
- **Skúška citlivosti.** Test zachytil samostatne zmenené poradie balíka, zdravie bossa aj energetický dlh už pri prvej narušenej akcii.

### Zopakovanie B7.1a

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-hydra.test.mjs
node docs/simulations/b7-hydra-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b4/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

### Predbežný súbeh s B5 a B6

V dočasnej kópii pripojené len priečinky [B5.3b](https://github.com/future255-top/office-nightmare/commit/47c95d806fe1daee72264b4abf62e0c1050fdebc) a [B6.1a](https://github.com/future255-top/office-nightmare/commit/95b1cb7ddeb2660ba6ae1881d867edf9ba13d439) z uvedených commitov. Toto bola samostatná kontrola ich rozhraní. Žiadny z priečinkov sa v tomto kroku nezlúčil. Skúška s týmito vetvami nie je súčasťou príkazu pre samostatný simulátor.

1. Pre rozdania 1–500 a 1001–2000 sa z údajov v21 vytvorí syntetický vstup B5 cez `beginAttempt`. Ruka, balík, HP a stav generátora sa porovnajú s otvorením B7. Voľby záchrany rotujú podľa zvyšku čísla rozdania po delení siedmimi.
2. Pri 800 prehrách v druhej skupine sa cez `stepAttempt` po obnove z JSON potvrdí `loss` a `retry`. Vstupná pozícia aj ekonomika sa zachovali. Opakovanie s hodnotením po jednej karte uspelo pri týchto 800 rozdaniach.
3. Z B7 sa po výhre použijú HP pred liečením a zvolená záchrana. Preveria sa oba režimy B5, jedna voľba alebo dva body. V B6 sa potvrdí prvá výhra nad `hydra` až po prijatí výsledku v B5. Vzorka má jednu kampaň s číslom 1 a samostatným identifikátorom `campaign-1`. Náhľad a prehra sú bez fragmentu. Pri opakovaní už potvrdenej udalosti zostáva jediný fragment aj jediná odmena. Vo všetkých 3 000 variantoch zodpovedali HP obnove polovice chýbajúceho zdravia.
4. Pri začlenení treba zopakovať testy s finálnymi vetvami, zjednotiť identifikátory kampane a overiť spoločnú obnovu pri prerušení zápisu. V tejto skúške sa používali samostatné stavy v pamäti.

## B7.1b · Vstup ku Keeperovi

[Simulátor](simulations/b7-keeper-entry.mjs) · [Porovnanie s kampaňou](simulations/b7-keeper-check.mjs) · [Testy](simulations/b7-keeper-entry.test.mjs) · [Príklad](BALANS_2.0.md#b71b)

**31. 12. 2026.** Z rovnakého rozdania a rozhodnutí proti Hydre sme cez B7 aj cez kampaň v21 samostatne pripravili druhý boj. Pri 800 prehrách simulátor vstup zamietol. Po víťazstve sme pre každú skúšanú záchranu porovnali poradie všetkých povolených zostáv a volieb odmeny, HP vrátane rezervy, stropy zranených, presuny HP, úroveň a umiestnenie kariet, ruku, balík, stav generátora a prvý ohlásený útok. Pri každej voľbe sme pôvodný vstup preverili aj proti opakovaniu v21 z uloženého začiatku a zo staršej zostavy bez neho.

| Vzorka Hydry | Výhry | Výhry so skúšanými záchranami | Zostavy | Karta II | Výmena | Vstupy |
|---|---:|---:|---:|---:|---:|---:|
| 1–500 · jedna záchrana na rozdanie, postupne všetkých sedem | 500 | 500 | 716 | 5 796 | 5 152 | 10 948 |
| 1001–2000 · najviac dve akcie za ťah, všetkých sedem záchran po výhre | 200 | 1 400 | 1 635 | 13 563 | 12 069 | 25 632 |
| **Spolu** | **700** | **1 900** | **2 351** | **19 359** | **17 221** | **36 580** |

**Všetkých 36 580 vstupov sa zhodovalo.** Každý riadok ráta alternatívy po rovnakej výhre samostatne. Výsledok overuje prípravu boja. O obťažnosti Keepera ešte nevypovedá. Kontrola zachytila aj úmyselne pozmenený strop HP, poradie balíka, úroveň karty a cieľ.

- **47.** Pri rozhodnutiach z `hydraSteps` a Absolútnej hodnote II má pôvodná trojica 31/27/23 HP. Stratégia `greedy` vedie pri rovnakom čísle k inému zdraviu. V oboch prípadoch ostáva ruka `v d h r w` a zvyšok `p u a g`. Aegis má v katalógu poradie `v d g`, pri miešaní sa používa `v g d`. Výmena mení len obsah jednej pozície.
- **1027.** Po páde Chronosa ho Elixir musí nahradiť. Tím s 26/34/18 HP nič neprenáša. Keeper cieli na Elixir.
- **1028.** Padli Aegis aj Ember. Bez hrateľnej náhrady dá Chronos zo 17 HP dvakrát po 4 HP, tím má 24/9/14 pri stropoch 36/32/21. S Elixir sa vracia iba jeden vyradený hrdina. Chronos aj Elixir prispejú po 2 HP. Podľa miesta náhrady vznikne 32/15/14 alebo 24/15/32.

### Zopakovanie B7.1b

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-keeper-entry.test.mjs
node docs/simulations/b7-keeper-check.mjs
node docs/simulations/b7-hydra-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b4/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

**Súbeh na oddelenej kópii.** S [B5.3b](https://github.com/future255-top/office-nightmare/commit/47c95d806fe1daee72264b4abf62e0c1050fdebc) a [B6.1b](https://github.com/future255-top/office-nightmare/commit/af3d7be80cb89c99003a28dbbd4117d077fb7965) prešlo 435/435 testov. Na záťažovej vzorke sme porovnali 25 632 možností jednej odmeny B5 so začiatkom B7 vrátane ID a úrovne každej karty podľa pôvodnej pozície. Samostatne overených 1 635 možností odloženia dvoch bodov v B5. V 1 400 prípadoch B6 po obnove odmietol druhý fragment za Hydru aj jeho vybavenie pred porážkou Keepera. Tieto doplnkové kontroly využívajú kópie z uvedených commitov. Centrálna vetva ešte neobsahuje B5 ani B6 ako spoločnú kampaň.

## B7.1c · Keeper s pôvodnou trojicou

[Prehratie boja](simulations/b7-keeper.mjs) · [Porovnanie s v21](simulations/b7-keeper-fight-check.mjs) · [Testy](simulations/b7-keeper.test.mjs) · [Pravidlá](BALANS_2.0.md#b71c)

**31. 12. 2026.** Po víťazstve nad Hydrou odohrá pôvodná trojica deväť alternatív druhého súboja. V každej sa jedna iná základná karta zmení na II. B7 vychádza z rozhodnutí v oboch bojoch a voľby odmeny. Kampaň nezávisle poskytne referenčný priebeh. Porovnávame avíza pred každou akciou, stav po nej, zásah, obranu a výsledok. Na strane B7 pre porovnanie s v21 používame pôvodné názvy. Príbehovým názvom tretieho útoku ostáva Časová pečiatka.

| Výber akcií na Hydre | Výhry nad Hydrou | Boje s Keeperom | Ťahy | Rozhodnutia vrátane ukončení | Výhry nad Keeperom | Prehry |
|---|---:|---:|---:|---:|---:|---:|
| 1–500 · priebežný výber, záchrana Elixir | 500 | 4 500 | 40 985 | 147 517 | 3 302 | 1 198 |
| 1001–2000 · najviac dve akcie za ťah, záchrana Oracle | 200 | 1 800 | 12 271 | 44 595 | 44 | 1 756 |
| **Spolu** | **700** | **6 300** | **53 256** | **192 112** | **3 346** | **2 954** |

Všetkých 6 300 priebehov sa zhodovalo. V dávke nevznikla remíza. Samostatný príklad 47 nižšie používa inú postupnosť akcií. V oboch vzorkách vyberá proti Keeperovi akcie stratégia `greedy`. Na záťažovej trase zostáva Oracle v rezerve. Z 1 000 pokusov prešlo cez Hydru 200. Pri 51 víťazstvách bez pádu hrdinu získala trojica proti Keeperovi 28 výhier zo 459 bojov, pri jednom páde 10 zo 603 a pri dvoch 6 zo 738. V 79 z 82 rozdaní s dvoma pádmi stratégia neuspela so žiadnou z deviatich kariet II. Rozdielne vstupné HP, výber ťahov a rozdania neumožňujú oddeliť samotný vplyv zranení. V B8 a B9 porovnať rovnaké vstupy s inými stratégiami, výmenami a náhradou. Čísla neurčujú úspešnosť ľudí.

### Samostatné kontrolné príklady

- **47 · remíza.** Po `hydraSteps` a Absolútnej hodnote II prehráme `beforeKeeperDraw` a posledné ukončenie. V deviatom ťahu má Keeper 4 HP. Aegis je posledná živá s 1 HP a štítom 9. Zásah za 19 ju vyradí a odraz 4 vyradí Keepera. Zostáva výsledok `draw` bez ďalšieho rozdania. Opakovanie z pôvodného záznamu zachová rovnaký vstup.
- **4 · poradie kariet.** V šiestom ťahu po Chybnej formule a Záložnej kópii dostane silnejší úder Aegis a tím pri ďalších rozhodnutiach kontrolnej stratégie vyhrá. Opačné poradie označí Ember a vedie k prehre.
- **13 · Nadčas.** Pri jednom bode energie dostane Chronos zásah 9. Pri minutí posledného bodu mieri avízo na všetkých troch za 5.
- **1 · hranica fázy.** Pri poklese z 83 na 68 HP sa aktuálne avízo nezmení. Silnejšia fáza začne až v ďalšom ťahu.
- **5 · spoločné účinky.** Horenie 5, ozvena 12 z troch úplných blokov a odraz 8 znížia Keeperovi zdravie zo 101 na 76 HP. Žiaden účinok neprebehne dvakrát.

### Zopakovanie B7.1c

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-keeper.test.mjs
node docs/simulations/b7-keeper-fight-check.mjs
node docs/simulations/b7-hydra-check.mjs
node docs/simulations/b7-keeper-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Po vyčlenení spoločného výpočtu sme porovnali celé výsledky `replayHydra` s [pôvodnou verziou](https://github.com/future255-top/office-nightmare/commit/a65e3b56d7ea44b828d424f3fe2a6764419ac0b7) na rovnakých rozhodnutiach pre tri vzorky B7.1a. Zhodných 1 600 súbojov a 53 387 rozhodnutí. Výsledky 36 580 vstupov B7.1b sa nezmenili. S oddelenou kópiou [B6.1e](https://github.com/future255-top/office-nightmare/commit/ff018451ce691db1eac26e290ba2de8a77fd2ca3) prešlo 495 testov. B7.1 ostáva otvorený pre výmeny, Elixir a nadväzujúce opakovanie.

## B7.1d · Výmeny proti Keeperovi

[Pravidlá výmen](BALANS_2.0.md#b71d) · [Párová kontrola](simulations/b7-keeper-swaps-check.mjs) · [Hraničné prípady](simulations/b7-keeper-swaps.test.mjs)

**31. 12. 2026.** Z rovnakých víťazstiev nad Hydrou ako v [B7.1c](#b71c--keeper-s-pôvodnou-trojicou) sme pre pôvodnú trojicu skúsili všetkých osem legálnych výmen. Kampaň pracuje s pozíciou, B7 s aktívnou kartou. Overili sme aj poradie po ďalších miešaniach, odhodené karty, vyradenie vlastníka, avíza pred každou akciou a odpoveď bossa. Pri každej výmene sa celý priebeh zhodoval s v21.

| Trasa na Hydre | Výhry nad Hydrou | Boje s Keeperom | Ťahy | Rozhodnutia | Výhry | Prehry |
|---|---:|---:|---:|---:|---:|---:|
| 1–500 · Elixir v rezerve | 500 | 4 000 | 36 135 | 129 869 | 2 685 | 1 315 |
| 1001–2000 · Oracle, najviac dve akcie za ťah na Hydre | 200 | 1 600 | 11 150 | 40 436 | 59 | 1 541 |
| **Spolu** | **700** | **5 600** | **47 285** | **170 305** | **2 744** | **2 856** |

### Rovnaké miesto v balíku

Prvých 500 rozdaní s celou trojicou. Na každom mieste porovnávame výmenu za novú kartu I s vylepšením pôvodnej na II. Obe alternatívy majú rovnaké zdravie, úvodné rozloženie a stratégiu `greedy`. Posledné dva stĺpce zachytávajú prípady, v ktorých uspela len jedna z dvojice možností.

| Pôvodná karta | Nová karta | Výhry II | Výhry po výmene | Iba výmena | Iba II |
|---|---|---:|---:|---:|---:|
| Validácia dát | Zastupovanie | 391 | 404 | 56 | 43 |
| Záložná kópia | Zastupovanie | 358 | 436 | 119 | 41 |
| Absolútna hodnota | Časová ozvena | 397 | 177 | 27 | 247 |
| Požičaný čas | Časová ozvena | 332 | 348 | 103 | 87 |
| Súčet hodnôt | Časová ozvena | 381 | 285 | 35 | 131 |
| Chybná formula | Krycí oheň | 363 | 337 | 68 | 94 |
| Prehriatie | Krycí oheň | 358 | 369 | 92 | 81 |
| Tepelná poistka | Krycí oheň | 352 | 329 | 62 | 85 |

Zo 17 možností (9 vylepšení a 8 výmen) mala stratégia aspoň jednu výhru na každom z 500 rozdaní. Na štyroch uspela iba s výmenou, na troch iba s vylepšením. Prínos Časovej ozveny závisí aj od toho, o ktorú kartu hráč príde. V B9 zopakovať porovnanie s iným výberom ťahov a na nezávislých rozdaniach.

**Záťažová vzorka.** S dvoma vyradenými po Hydre neuspela stratégia na 79 z 82 rozdaní so žiadnou kartou II. Výmena pomohla v desiatich z nich. V 69 prípadoch neuspela ani jedna zo 17 volieb. Na rozdaní 1028 vyhralo iba Zastupovanie namiesto Validácie dát. Z počiatočných 24/9/14 HP zostalo po deviatich ťahoch 5/1/0. Táto vzorka zámerne obmedzuje hranie na Hydre. Ďalšie skúšky majú porovnať záchranu Elixir a iné rozhodnutia pred posúdením obtiažnosti.

### Kontrolné príklady výmen

- **1 · Zastupovanie.** Po troch vynechaných ťahoch mieri Tlak termínu na Chronosa. Zastupovanie z pozície Validácie dát presmeruje útok na Aegis. Tá so štítom 11 stratí 4 HP a Nadčas zohľadní skutočnú príjemkyňu.
- **4 · Časová ozvena.** Výmena za Súčet hodnôt. Úder štítom bez ochrany prispeje 4, s ochranou najviac 5. Po vloženej podpornej karte sa bonus vynuluje.
- **13 · Krycí oheň.** Výmena za Tepelnú poistku. Po vynechaní prvého ťahu zahraj Záložnú kópiu, Úder štítom a Krycí oheň na Chronosa. Zaplatením poslednej energie sa Nadčas rozšíri na celú trojicu. Štíty sú 5/9/5. Pri Krycom ohni na začiatku rovnakého ťahu sú 5/5/5.

### Zopakovanie B7.1d

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-keeper{,-swaps}.test.mjs
node docs/simulations/b7-keeper-swaps-check.mjs
node docs/simulations/b7-keeper-fight-check.mjs
node docs/simulations/b7-keeper-check.mjs
node docs/simulations/b7-hydra-check.mjs
node docs/simulations/b8-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Dva behy výmen vrátili rovnaký výsledok. Výstupy B7.1a až B7.1c aj všetkých 636 záznamov Hydry z B8 sa zhodujú so [vstupným commitom](https://github.com/future255-top/office-nightmare/commit/47585eb3701aa9f4c60a5b02537614f8f98918bd). Pri skúške kompatibility na dočasnej kópii s [B6.1k](https://github.com/future255-top/office-nightmare/commit/b58c1e2e4bb2570afefdd4c413fd74ba6c14d1eb) a [D1](https://github.com/future255-top/office-nightmare/commit/d6a0e11bb53d41c97a7b7f53f50db5bbb7c87e87) prešlo 626/626 testov so skupinou `b{4,5,6,8,8-batches}`. Zmeny z týchto vetiev sa nepreberajú.

## B7.1e · Elixir proti Keeperovi

[Pravidlá](BALANS_2.0.md#b71e) · [Meranie](simulations/b7-keeper-elixir-check.mjs) · [Hraničné prípady](simulations/b7-keeper-elixir.test.mjs) · [Ďalší krok](../BACKLOG.md#b7)

**31. 12. 2026.** Simulátor prehral 21 365 bojov s Elixir, spolu 227 995 ťahov a 777 345 rozhodnutí vrátane ukončení ťahu. Všetky sa zhodujú s v21. Zo záznamu rozhodnutí B7 samostatne vytvorí zostavu, odmenu, zdravie, balík a každú odpoveď bossa. Porovnanie sleduje aj poradie hrdinov, vlastníka akcie, avízo a čakajúci cieľ pasívnej schopnosti počas aktívneho boja. Prehratie starších verzií má pôvodné obmedzenia.

### Keď Hydru prežili všetci traja

Rozdania 1 až 500. Stratégia `greedy` hrá oba boje. Záchrana Elixir sprístupní po Hydre tri výmeny člena tímu. Nová hrdinka ešte nemá nárok na odmenu. Pre každú zostavu sa porovnáva výsledok so základnou trojicou pri rovnakom rozdaní a presne tej istej odmene. Príslušná odmena sa musí dať uplatniť v oboch tímoch.

| Koho nahradila Elixir | Odmien na rozdanie | Párov | Výhry pôvodnej trojice | Výhry s Elixir | Vyhrala iba pôvodná | Vyhrala iba zostava s Elixir |
|---|---:|---:|---:|---:|---:|---:|
| Aegis | 12 | 6 000 | 4 028 (67,1 %) | 1 949 (32,5 %) | 2 652 | 573 |
| Chronosa | 11 | 5 500 | 4 067 (73,9 %) | 4 877 (88,7 %) | 401 | 1 211 |
| Ember | 11 | 5 500 | 3 879 (70,5 %) | 4 652 (84,6 %) | 464 | 1 237 |

Pri výmene Aegis ubudlo 2 079 výhier. V každom riadku sú odlišné prípustné odmeny. Jedna odmena pôvodnej trojice sa môže objaviť vo viacerých riadkoch. Všetkých 500 rozdaní dovoľovalo aspoň jednu výhru pôvodnej trojice aj aspoň jednu výhru s Elixir, ak odmenu vyberieme spätne podľa výsledku.

### Po obmedzenej hre na Hydre

Na rozdaniach 1001 až 2000 vykonal postup `firstTwo` najviac dve akcie za ťah na Hydre. Ku Keeperovi sa dostalo 200 víťazných tímov. Na Keeperovi sa vždy použil postup `greedy`. Stĺpce s výhrami rátajú rozdanie raz, ak uspela ľubovoľná povolená voľba. Pri dvoch pádoch môže Elixir nahradiť jedného z dvoch vyradených. Posledný stĺpec už ráta jednotlivé boje so všetkými legálnymi voľbami.

| Vyradení na Hydre | Rozdaní | Obe možnosti vyhrali | Iba pôvodná trojica | Iba s Elixir | Ani jedna | Výhry s Elixir / boje |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 51 | 26 | 0 | 25 | 0 | 643 / 1 734 |
| 1 | 67 | 19 | 4 | 35 | 9 | 258 / 761 |
| 2 | 82 | 13 | 0 | 68 | 1 | 394 / 1 870 |

Pri páde a záchrane Elixir v21 vyžaduje náhradu. Pôvodnú trojicu preto porovnávame cez záchranu Oracle ako v [B7.1d](#b71d--výmeny-proti-keeperovi). Priebeh Hydry je zhodný. Elixir zníži počet núdzových návratov o jeden. Spolu s tým sa menia prenášané HP, karty, počet volieb aj možné ciele bossa.

**Pri dvoch pádoch mala pôvodná trojica výhru v 13/82 rozdaniach a zostavy s Elixir v 81/82.** V 68 zo 69 pôvodne neúspešných rozdaní sa našla aspoň jedna výhra. Pri jednotlivých bojoch s Elixir to bolo iba 394/1 870 (21,1 %). Hráč si odmenu volí vopred. Odhad náročnosti v [B9](../BACKLOG.md#b9) musí sledovať aj takýto výber, cenu návratu a ďalšie stratégie na nových rozdaniach.

### Kontrolné situácie

- **1987.** Po páde Aegis a Ember neuspela jednoduchá stratégia ani raz. Plánovanie celého ťahu cez `plan` vyhralo s Elixir na prvom mieste a odmenou `+a` v 8. ťahu s 0/9/3 HP. Na treťom mieste s `+v` vyhralo v 10. ťahu so 4/0/8 HP. Obe postupnosti prešli porovnaním s v21.
- **1209, 1232, 1593 a 1842.** Po jednom páde uspela pri `greedy` len pôvodná trojica. Pri plánovaní celého ťahu sme v každom našli aj výhru s Elixir. Tieto dodatočné skúšky nevstupujú do tabuliek.
- **47.** Overených všetkých 34 kombinácií s Elixir, prenos prebytku liečenia do štítu, sérum s ohňom aj bez ohňa a výber pri rovnakých HP. Pri výmene `r` za `B` mal Chronos na začiatku štvrtého ťahu 18 HP. Po liečení prežil zásah za 18 s dvoma HP.
- **1028.** Delená dávka na Chronosa zmenila zdravie 24/15/32 na 26/20/34. Po sére a protiútoku mal tím 26/22/19. Druhá dávka pridala 1 HP iba Aegis ako prvej liečenej v poradí.

V oboch vzorkách pribudlo priamym liečením 962 781 HP a pasívnou schopnosťou 125 849 HP. V 15 579 bojoch aspoň jeden hrdina prežil zásah, ktorého strata po odpočítaní štítu dosiahla alebo prekročila jeho HP zo začiatku ťahu. Ide o miestnu kontrolu pri rovnakom zásahu a štíte. Z nej nemožno určiť, koľko celých súbojov by tím prehral bez liečenia.

### Zopakovanie B7.1e

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-keeper{,-swaps,-elixir}.test.mjs
node docs/simulations/b7-keeper-elixir-check.mjs
node docs/simulations/b7-keeper-swaps-check.mjs
node docs/simulations/b7-keeper-fight-check.mjs
node docs/simulations/b7-keeper-check.mjs
node docs/simulations/b7-hydra-check.mjs
node docs/simulations/b8-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Meranie Elixir možno rozdeliť argumentmi `normal` a `stress`. Obe časti sa pri opakovaní v jednom behu zhodovali. Cielené testy Keepera 35/35, simulátor 494/494, hra 198/198, kampaň vrátane Q0.1 a Q0.2 bez chyby. V samostatnej kópii s [B6.1m](https://github.com/future255-top/office-nightmare/commit/d5aac395261a53e5604eb3657e7668d9c26d5cec) a [D2](https://github.com/future255-top/office-nightmare/commit/4aceeaff2cf716304cc968afeb54f6e488f7c1e4) prešlo 676/676 testov vrátane spoločného základu. Vedľajšie vetvy ostávajú oddelené.

## B7.1f · Opakovanie Keepera

[Simulátor](simulations/b7-keeper-retry.mjs) · [Pravidlá záznamu](BALANS_2.0.md#b71f) · [Porovnanie s v21](simulations/b7-keeper-retry-check.mjs) · [Cielené testy](simulations/b7-keeper-retry.test.mjs)

Po víťazstve nad Hydrou sa hráč môže v simulátore vrátiť ku Keeperovi s rovnakou odmenou alebo zmeniť kartu či zostavu. Pri zmene sa náklady na návrat vyradených členov prepočítajú zo stavu po Hydre. Pri opakovaní sa znovu nestrhnú. Náhľad nič nepotvrdí. Až víťazstvo nad Keeperom zapíše druhú výhru, zotavenie a druhú záchranu. Druhá odmena zostáva na výber.

### Ako sme porovnali pokusy

Použili sme rozdania 47, 1027 a 1028, sedem možností prvej záchrany a všetky prípustné zostavy v21. Na Hydre sme použili stratégiu `greedy` pre 47 a `firstTwo` pre zvyšné dve rozdania. Prvú prehru s Keeperom sme dosiahli ukončovaním ťahov bez útoku. Ďalší pokus použil `greedy`. Záznam pre B7 obsahoval rozhodnutia, všetky stavy vypočítal simulátor.

| Skúška | Počet | Kontrola |
|---|---:|---|
| Opakovanie bez zmeny | 391 | Obnova cez `retryRun` vo v21, rovnaké zdravie, odmena, poradie kariet a avízo. |
| Opätovný výber po prehre | 567 | Z prvej ponuky každej povolenej zostavy na každú platnú voľbu vrátane pôvodnej. Náhľad sa zhodoval s potvrdením. |
| Z toho iná zostava | 176 | Prepočet nákladov, pozícií a cieľa útoku. |
| Z toho výmena karty | 267 | Nové kúzlo zostalo na pôvodnom mieste v balíku. Táto skupina sa prekrýva so zmenami zostavy. |
| Akcie v 958 ďalších pokusoch | 29 856 | Zhoda úvodnej ruky, avíz, ťahov, výsledku a stavu po každej akcii. |

**Hranica porovnania.** v21 neponúka revíziu odmeny po prehre. Referenčný boj sme preto začali novým výberom odmeny a zostavy po tej istej výhre nad Hydrou. Zo 958 ďalších pokusov bolo 405 výhier a 553 prehier. Pri všetkých výhrach sme navyše porovnali zotavenie spoločných hrdinov podľa ID po potvrdení druhej odmeny vo v21. B5 počíta zotavenie už pri výhre. Vynútené prehry, výber rozdaní a opakované voľby vylučujú odhad hráčskej úspešnosti.

- **Remíza 47** sa overuje osobitne. Pred poslednou odpoveďou má Keeper 4 HP a tím 1/0/0. Po súčasnom vyradení sa otvorí presne jeden ďalší pokus. Zostáva jedna výhra nad Hydrou a jedna uplatnená odmena. Prehratie po prerušení tesne pred odpoveďou dá totožný výsledok.
- **Rozdanie 1028.** Po Hydre zostalo 0/2/0 HP. Presun Elixir z prvého na tretie miesto zmení vstup z 32/15/14 na 24/15/32 HP. S výmenou `g → A` sa podarilo vyhrať s 21/0/9 HP. Opakovaná zmena späť vráti pôvodný vstup bez ďalšieho liečenia alebo platby.
- Záznam odmietne pokyn z iného pokusu, opakovanú dávku akcií, nedostupnú odmenu, vnútené HP aj ďalší pokyn po výhre. Staršie kontroly B7.1b až B7.1e vrátili po zdieľaní úvodného rozdania rovnaké výstupy ako pred zmenou.

### Zopakovanie B7.1f

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-keeper-retry.test.mjs
node docs/simulations/b7-keeper-retry-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
```

B7.1 je uzavreté pre dva súboje v21. Na obe víťazstvá nadväzuje [B7.2a](#b72a--vstup-do-tretieho-boja). Bez zásahu do hráčskej verzie a živého balansu.

## B7.2a · Vstup do tretieho boja

[Prechod po Keeperovi](simulations/b7-inbox-entry.mjs) · [Pravidlá záznamu](BALANS_2.0.md#b72a) · [Kontrola](simulations/b7-inbox-entry-check.mjs) · [Testy](simulations/b7-inbox-entry.test.mjs)

Simulátor prehrá obe víťazstvá a pred bojom s Inbox Overlordom ponúkne druhú odmenu. Hráč si vyberá trojicu spomedzi piatich odomknutých hrdinov. Kartu dostane len účastník boja s Keeperom, ktorý pokračuje. Pri dvoch vyradených ostáva jediná možná trojica a šesť poradí. Keďže je vždy k dispozícii náhrada, náklady na núdzový návrat sú v tomto kroku nulové.

### Rozsah kontroly

Kampaň v21 poskytla priebeh Hydry a Keepera pre rozdania 47, 1027, 1028 a sedem prvých záchran. Na Hydre sme použili `greedy` pre 47, pre ostatné dve rozdania `firstTwo`. Keeper používal `greedy`. Z 391 kombinácií zostavy a odmeny sme ďalej použili 139 výhier. V 15 prípadoch ostali nažive traja, v 90 dvaja a v 34 iba jeden hrdina.

v21 končí po druhej odmene. Pri treťom bossovi sme preto kontrolovali model. Očakávané zdravie sme samostatne vypočítali z pôvodnej zaplatenej zostavy a konečných HP proti Keeperovi. Karty sme zostavili z katalógu B2 a oboch volieb. Poradie deviatich pozícií pre každé rozdanie je pevne zaznamenané v kontrole.

| Skúška | Počet | Čo sme overili |
|---|---:|---|
| Prípustné trojice naprieč výhrami | 544 | Obe záchrany, povinný odpočinok, zachovanie staršieho zranenia aj jeho stropu HP. |
| Poradia trojíc | 3 264 | Všetkých šesť poradí a jeden náhľad na každé poradie. |
| Voľby druhej odmeny | 25 422 | 14 028 vylepšení na II a 11 394 výmen. Každá voľba zahŕňa prvú ruku, zvyšok balíka, vlastníkov kariet, cieľ a avízo. |
| Z toho vylepšenia predtým vymenenej karty | 798 | Zachovanie pozície pôvodnej karty a účinnej úrovne II. |
| Z toho prípady rovnosti najvyšších HP | 1 344 | Pri zhode je cieľom hrdina na skoršom mieste v trojici. |
| Obnovy z rozhodnutí | 544 | Rovnaký výsledok po načítaní JSON, jeden prípad za každú prípustnú trojicu danej výhry. |

**Príklad 1028.** Po víťazstve s 21/0/9 HP odpočíva Chronos. Aegis môže vylepšiť kartu získanú výmenou `g → A`. Do ďalšieho boja vstúpi Aegis s 35/48 HP, Ember so 14/21 HP a Oracle s 30/30 HP. Ember bola pri Keeperovi v zálohe, Oracle bola práve zachránená. Ani jedna z nich v tejto trojici nemá nárok na druhú odmenu. V kontrolnom ťahu bez obrany zasiahli Duplicitné správy Aegis za 15 HP a do druhého ťahu prešla jedna správa.

### Zopakovanie B7.2a

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox-entry.test.mjs
node docs/simulations/b7-inbox-entry-check.mjs
node --test docs/simulations/b7-*.test.mjs
```

Počty opisujú vstupy do boja. Hrateľnosť a obťažnosť tretieho bossa ostávajú neoverené. Na vstup nadväzuje [kontrola prvých troch útokov](#b72b--prvý-cyklus-inbox-overlorda).

## B7.2b · Prvý cyklus Inbox Overlorda

[Simulátor](simulations/b7-inbox.mjs) · [Rozhranie a limity](BALANS_2.0.md#b72b) · [Cielené testy](simulations/b7-inbox.test.mjs) · [Porovnanie odhadzovania](simulations/b7-inbox-check.mjs)

**Kontrola z rozhodnutí v kampani.** Pre rozdanie 47 na každej zo siedmich trás bojovala s Keeperom pôvodná trojica s kartou Záložná kópia II. Po výhre sme vyskúšali všetkých desať prípustných trojíc na trase, šesť poradí každej a prvú platnú voľbu každého druhu odmeny. Z týchto 840 vstupov sme rozvetvili všetky prípustné rozhodnutia o odhodení bez hrania kariet a ulti. Kontrola odvodila cieľ z pôvodnej ruky a HP. Samostatne počítala straty, liečenie Aurory na začiatku tretieho ťahu, poradie kariet a stav generátora po vyradení hrdinu a miešaní.

| Skúška | Počet | Význam |
|---|---:|---|
| Odpovede bossa | 21 924 | Spoločný začiatok viacerých pokračovaní sa kontroluje raz. |
| Dokončené trojice útokov | 16 044 | Iba rozhodnutia o odhadzovaní na jednom rozdaní. |
| Z nich s vyradením aspoň jedného člena | 10 836 | Bez aktivovanej obrany. Táto vzorka nemeria obťažnosť. |
| Obnovenia zo záznamu rozhodnutí | 140 | Jedno poradie každej trojice pre oba druhy odmeny na všetkých trasách. |

**Príklad 1028.** Po víťazstve z [B7.2a](#b72a--vstup-do-tretieho-boja) končí prvý zásah na 20/14/30 HP. V oboch postupoch dostala Aegis v treťom ťahu Validáciu dát za 8 štítu a ostala cieľom útoku.

| Postup | Zásah na každého v 2. ťahu | Sila 3. útoku pred štítom | HP po 3. útoku |
|---|---:|---:|---|
| Ponechať všetky karty | 10 | 20 | 0 / 4 / 20 |
| Odhodiť `v` v 2. a `d` v 3. ťahu | 7 | 15 | 6 / 7 / 23 |

Karta `v` sa do tretieho ťahu vrátila pri miešaní. Ruka pred rozhodnutím bola v oboch prípadoch rovnaká. V ďalšej skúške použila Oracle ulti v 2. ťahu. Po úplnom bloku Aegis získala v ďalšom ťahu štít 1. Zastupovanie II pridalo 13 a prevzalo zásah 15 namiesto Oracle. Aegis stratila práve 1 HP.

**Hranice skúšky.** Cielené testy používajú aj osobitne pripravené stavy pre hranicu 72 HP, dve správy, plnú ruku, remízu a koniec boja. Neklasifikujú ich ako prirodzené priechody z kampane. Jeden spoločný výpočet B3 a B4 vyrieši horenie, bloky, Tepelnú poistku a odraz. Pri nasledujúcom ťahu sa neprenáša starý cieľ ani kapacita znížená spamom. B7.2 ostáva otvorené pre ďalšie karty, celý boj, kuchynku a pokračovanie kampane.

### Zopakovanie B7.2b

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox.test.mjs
node docs/simulations/b7-inbox-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Prešlo 16/16 cielených testov zahrnutých v 573/573 spoločných testoch simulátora, 198/198 testov hry, tri kontroly kampane aj tri audity B8. V izolovanej kópii s [B6.1s](https://github.com/future255-top/office-nightmare/commit/c2edbd9b199063761b349611ae4727d8d94a12f0) prešlo 813/813 testov. Ide o skúšku kompatibility. B6 sa touto zmenou nepreberá.

## B7.2c1 · Hex a Aurora

[Pravidlá kariet](BALANS_2.0.md#b72c1) · [Kontrola](simulations/b7-inbox-hex-aurora.test.mjs) · [Simulátor](simulations/b7-inbox.mjs)

Na rozdaní 47 sme prehrali Hydru a Keepera zvlášť po záchrane Hex a po záchrane Aurory. Do tretieho boja sme vzali každú zo šiestich možných trojíc obsahujúcich príslušnú hrdinku, v každom zo šiestich poradí. Pre každé poradie sme zvolili prvé dostupné vylepšenie II a samostatne prvú dostupnú výmenu. Vzniklo 144 vstupov.

Pri každom z troch avíz sme prepočítali prvé zahranie každej novej karty v ruke, s každým živým cieľom pri Slnečnom kotúči. Vyskúšali sme ponechanie ruky aj každé povolené odhodenie. Ďalšie avízo pri porovnaní začínalo zo spoločného pokračovania bez hrania kariet. Kontrola samostatne odvodila očakávané zdravie, štíty, platbu, nabitie, cieľ, silu útoku a konečné HP pri zásahu.

| Hrdinka | Prvá karta | Druhá karta | Tretia karta | Spolu |
|---|---:|---:|---:|---:|
| Hex | Zápis do knihy 348 | Pečať 360 | Putá 324 | 1 032 |
| Aurora | Slnečný kotúč 1 044 | Úsvit 354 | Svetelné krídla 318 | 1 716 |

Spolu prešlo **2 748 zahraní**, z toho 1 788 po odhodení. Počty opisujú jednotlivé voľby. Vzorka nepokrýva všetky postupnosti kariet ani obťažnosť.

- Pri Pečati a Chybnej formule II klesla sila plošného zásahu z 10 na 6 v oboch poradiach. Po odhodení spamu klesla zo 7 na 3. Tretie avízo už oslabenie neobsahovalo.
- Pri Svetelných krídlach s Elixir ostal tím po zásahu na 15/28/21 HP. Na začiatku tretieho ťahu dostala Aurora od Elixir 1 HP a Aegis od Aurory 2 HP. Nové avízo použilo 16/28/23 HP.
- Overili sme aj 19 obnovení po častiach dvoch záznamov, starší formát B7.2b a kontrolované stavy so štítom bossa. Inbox bežne štít nemá. Tieto stavy slúžia len na overenie prieniku a vypršania kliatby.

### Zopakovanie B7.2c1

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox-hex-aurora.test.mjs
node docs/simulations/b7-inbox-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Prešlo 12/12 cielených testov zahrnutých v 585/585 testoch simulátora, 198/198 testov hry, tri kontroly kampane a tri audity B8. V izolovanej kópii s [B6.1v](https://github.com/future255-top/office-nightmare/commit/fdf38c3baf5e957371dd07e3469c2ae17b30d82d) a [B8.2c T2](https://github.com/future255-top/office-nightmare/commit/fa82537dc2f5f5d307737ba24d1b44ae4a78523f) prešlo 888/888 testov. Vedľajšie vetvy ostávajú samostatné.

## B7.2c2 · Volt, Nexus a Nox

[Pravidlá kariet](BALANS_2.0.md#b72c2) · [Testy](simulations/b7-inbox-volt-nexus-nox.test.mjs) · [Spoločný výpočet bloku](simulations/b4/turn.mjs)

Na rozdaní 47 sme pre každú z troch trás zahrali Hydru a Keepera s pôvodnou trojicou. Po Keeperovi sme vybrali každú zo šiestich dostupných trojíc obsahujúcich príslušnú hrdinku. Vyskúšali sme všetkých šesť poradí a po jednej dostupnej odmene oboch druhov (II aj NEW). To dáva 216 vstupov do boja.

Pri každom z troch avíz sme zo stavu bez predchádzajúcich zahraní vyskúšali ponechanie ruky aj každé povolené odhodenie. Pre každú zostávajúcu kartu skúmanej hrdinky sme preverili prípustné ciele. Po prvej karte sme zo zmeneného stavu preverili aj každú ďalšiu dostupnú kartu tej istej hrdinky.

| Prvé zahrania | Karta 1 | Karta 2 | Karta 3 | Spolu |
|---|---:|---:|---:|---:|
| Volt | Výboj 348 | Reťazový blesk 360 | Hromozvod 972 | 1 680 |
| Nexus | Spojenie 1 020 | Sieť 352 | Pulz 324 | 1 696 |
| Nox | Obsidián 348 | Dve dýky 360 | Úkryt 972 | 1 680 |

Kontrola porovnala životy, štíty, poškodenie, náboj, energiu, ruku, odklad, avízo a následky zásahu. Prešlo 5 056 prvých zahraní a 5 136 pokračovaní druhou kartou. Z týchto 10 192 kontrol bolo 6 136 po odhodení. Skúška meria priebeh jednej až dvoch kariet. Nie je vzorkou úspešnosti v celom súboji.

**Kontrolná situácia s tromi úplnými blokmi.** Rozdanie 47, prvá záchrana Volt, po Hydre vylepšenie Záložnej kópie. Po Keeperovi zostava Volt, Ember, Aegis a Tepelná poistka II. V prvom ťahu zahrať Záložnú kópiu a Prehriatie. V druhom odhodiť Chybnú formulu a zahrať Tepelnú poistku, Hromozvod na Volt a ulti Aegis.

- Zo 144 HP zostane Inboxu po prvom horení 139. Priamy zásah Poistky a druhé horenie odoberú po 5. Všetci traja pohltia po 7 bodov. Poistka vráti 12, Aegis 8 a Hromozvod 3 iba za Volt. Výsledok je 106 HP a na ďalšom ťahu má z tímu štít 1 iba Aegis.
- Pri ponechaní spamu útok zosilnie na 10. Celý zásah zablokuje iba Volt. Poistka preto vráti 4, Aegis 8 a Hromozvod 3. Pri čiastočnom bloku Volt sa jej protiútok nespustí ani vtedy, keď ďalší dvaja zablokujú všetko.
- Štít bossa a zásah ukončujúci boj overujú osobitné umelo pripravené stavy. Inbox v tomto modeli sám štít nezískava. Pri smrti z horenia sa nevykoná útok ani protiútoky.

V štyroch postupoch sme po každom rozhodnutí obnovili záznam a prehrali zvyšok. Skúšky starých verzií oddelili odhodenie a povolenú ulti od nepovoleného zahrania novej karty. Po tretej odpovedi sa stále nedá pokračovať.

### Zopakovanie B7.2c2

Z koreňa cez `node --test docs/simulations/b7-inbox-volt-nexus-nox.test.mjs`. Všetkých 14 cielených skúšok patrí do 624/624 spoločných testov. Vo v21 prešlo 198/198 testov hry a tri kontroly kampane. Samostatne prešlo 63 838 porovnaní ťahov s v21, 59 040 kontrol s B3, 16 044 variantov odhadzovania a štyri audity B8. V izolovanej kópii s [B6.2a](https://github.com/future255-top/office-nightmare/commit/208693d3be2e938b7ce13520654031745554e7a8) prešlo 923/923 testov a po výmene za [B6.2b](https://github.com/future255-top/office-nightmare/commit/08976b5a7778f52cc21ed02ee2b50261e2c42d1d) prešlo 940/940. B6 sa tým nepreberá.

## B7.2d · Celý súboj s Inbox Overlordom

[Pravidlá](BALANS_2.0.md#b72d) · [Výpočet](simulations/b7-inbox.mjs) · [Cielené testy](simulations/b7-inbox-fight.test.mjs) · [Kontrolný výpočet](simulations/b7-inbox-fight-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox-fight.test.mjs
node docs/simulations/b7-inbox-fight-check.mjs
node docs/simulations/b7-inbox-check.mjs
node v2/campaign/test.mjs
```

**Podmienky merania.** Rozdanie 47, sedem možností prvej záchrany, na každej trase desať trojíc v poradí katalógu. Po Keeperovi bolo spolu 336 možností II a 336 výmen NEW. Pri každej sme vyskúšali odhodiť najviac 0, 1 alebo 2 oprávnené karty sprava. Nasledovala prvá dostupná ulti, potom prvá hrateľná karta. Rôzne limity môžu viesť k rovnakému priebehu. Výsledky vypovedajú o pravidlách pri týchto voľbách. Na odhad obťažnosti treba viaceré rozdania a stratégie.

| Kontrola | Výsledok |
|---|---|
| 2 016 behov, 88 180 rozhodnutí | 343 výhier, 1 673 prehier, najdlhší boj dosiahol 28. ťah |
| 20 008 ukončení ťahu | 19 968 útokov a 40 výhier horením pred útokom. Jeden útok skončil výhrou vďaka protiútoku Hromozvodu za 3. |
| Od štvrtého ťahu | 13 960 ukončení, z toho 173 pri úvodných 72 HP a 145 pri 73 HP |
| Prenos spamu | 623 odpovedí v druhej fáze s jednou prenesenou správou. Pri dvoch správach zostala celá ruka 496-krát, jedna karta sa odhodila 580-krát a dve 630-krát. |
| Vyradenie od štvrtého ťahu | 5 089 vyradení hrdinu, 2 938 miešaní po vyradení, 4 243 útokov s poškodením aspoň jedného hrdinu obmedzeným zostávajúcim zdravím |
| Obnovenie | 210 úplných záznamov v dávke. Samostatne 108 miest prerušenia dvoch súbojov vrátane začiatku a konca. |

**Rovnaký začiatok 13. ťahu.** Na trase Elixir s pôvodnou trojicou má Aegis 1 HP, Inbox 6 HP a horenie za 4. Ďalší zásah má silu 17. Všetky štyri vetvy pochádzajú z rovnakých rozhodnutí bez ručnej úpravy HP.

| Voľba | Výsledok |
|---|---|
| Ukončiť ťah | Prehra. Inboxu ostanú 2 HP. |
| Ulti Aegis a koniec ťahu | Remíza. Štít blokuje 8, odraz za 4 vyradí aj bossa. |
| Úder štítom a koniec ťahu | Výhra. Posledné 2 HP odoberie horenie pred útokom. |
| Validácia dát na Aegis a Úder štítom | Výhra kartou ešte pred horením. |

**Regresie.** Prešlo 7/7 cielených testov v rámci 631/631 testov simulátora a 198/198 testov hry. Pôvodný cyklus má naďalej 16 044 variantov a 21 924 odpovedí. Prešli štyri audity B8 aj kampaň s Q0.1 a Q0.2.

**Oddelená skúška s [B6.2c](https://github.com/future255-top/office-nightmare/commit/659e68a3156978cf81acf04fa566bb645617c5f6).** Prešlo 955/955 testov. Do skúšobného vyhodnotenia výziev sme poslali výsledky ukončení ťahov a prípadnú víťaznú akciu s testovacími identifikátormi bez aktívnych fragmentov. Každý beh začínal samostatne. V 343 víťazných behoch vznikol po jednom fragmente. Súhlasilo aj samostatné vyhodnotenie výziev Čisté vlákno (292), Všetky prílohy (6) a Incident uzavretý (84). Výzvy sa môžu prekrývať. Náhľad, prehra a opakované potvrdenie nepridali fragment. Opakované vyzdvihnutie odmeny bolo zamietnuté. V štyroch osobitných zakončeniach vyššie získali fragment iba dve výhry. B6 sa tým nepreberá. Spoločné ukladanie ešte čaká na overenie.

## B7.2e · Opakovanie Inboxu

[Pravidlá](BALANS_2.0.md#b72e) · [Výpočet](simulations/b7-inbox-retry.mjs) · [Testy opakovania](simulations/b7-inbox-retry.test.mjs) · [Záver 13. ťahu](simulations/b7-inbox-fight.test.mjs) · [Porovnanie so vstupom po Keeperovi](simulations/b7-inbox-retry-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox-{fight,retry}.test.mjs
node docs/simulations/b7-inbox-retry-check.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage,8-ulti-timing}/*.test.mjs
node --test v2/tests/*.test.js
node v2/campaign/test.mjs
```

**Podmienky.** Na rozdaní 47 sme prešli všetkých sedem prvých záchran a navyše prípad dvoch vyradených po Keeperovi. Na rozdaniach 1027 a 1028 sme pridali po jednom prípade s povinným oddychom. Pre každé poradie trojice sme najprv hrali z iného usporiadania až po prehru ukončovaním ťahov. Z toho istého záznamu sme samostatne preverili opakovanie a všetky prípustné druhé odmeny pre nové poradie. Výsledok po načítaní z JSON sme porovnali s priamou voľbou po Keeperovi cez B7.2a. Ide o kontrolu pravidiel pri pevných rozhodnutiach. Obťažnosť ostáva otvorená.

| Skúška | Výsledok |
|---|---|
| 474 opakovaní po prehre | 420 bez povinného oddychu, 48 s jedným odpočívajúcim a 6 s dvoma. Pri každom opakovaní sa zhodoval celý vstup aj evidencia kampane. |
| 4 368 náhľadov a potvrdení | 2 232 vylepšení II a 2 136 výmen NEW. Zhodovali sa obe odmeny, zdravie, zranenia, poradie kariet, ich vlastníci a avízo. V 3 357 prípadoch sa zmenila pozícia prvého cieľa. |
| 13. ťah na rozdaní 47 | Prehra čaká na voľbu. Dve po sebe idúce remízy otvoria postupne druhý a tretí pokus. Remíza po zmene zostavy zachová túto zmenu. Výhra kartou aj horením uzavrie boj bez tretej odmeny. |
| Prerušenie a návrat | 11 miest prerušenia pri desiatich akciách opakovaného pokusu vrátane odhodenia a ulti. Simulátor odmietol nesprávny pokus, duplicitnú dávku, dodaný výsledok aj neoprávnenú kartu. |

**Regresie.** Prešlo 15/15 cielených testov vrátane ôsmich nových, spolu 639/639 v simulátore, 198/198 v hre, tri kontroly kampane vrátane Q0.1 a Q0.2 a štyri audity B8. Ostalo 25 422 overených vstupov do Inboxu, 16 044 variantov prvého cyklu a 2 016 celých súbojov s 88 180 rozhodnutiami. Testy boli spustené v Node.js. Hrateľná verzia, grafika ani profil hráča sa nemenili.

**Oddelená skúška s [B6.2h](https://github.com/future255-top/office-nightmare/commit/8d0faa3fce510219755581b86d094739b16b3699).** V samostatnej kópii s priečinkom B6 prešlo 1 012/1 012 testov vrátane uvedených 639. Pre skúšku výziev sme použili štyri postupné pokusy s oddelenými testovacími identifikátormi bez aktívnych fragmentov. Po prehre prešla zostava Oracle, Ember a Elixir na Aegis, Chronosa a Ember. Nasledovala remíza, prehra a po opakovaní výhra kartou v 13. ťahu. Do B6 sme pri každom pokuse poslali odpovede bossa a prípadnú víťaznú akciu. Len posledný pokus získal fragment Inboxu a splnil Čisté vlákno. Náhľad ani opakované potvrdenie nový fragment nepripísali. Kroky z iného pokusu B6 odmietol. Spoločné uloženie a prevzatie B6 ostávajú otvorené.

## B7.2e1 · Návrat z menu a výziev

[Pravidlá](BALANS_2.0.md#b72e1) · [Testy](simulations/b7-inbox-visits.test.mjs) · [Porovnanie s priamym vstupom](simulations/b7-inbox-visits-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox-{fight,retry,visits}.test.mjs
node docs/simulations/b7-inbox-visits-check.mjs
node docs/simulations/b7-inbox-retry-check.mjs
```

Na rozdaniach 47, 1027 a 1028 a siedmich trasách sme z 391 súbojov s Keeperom získali 139 výhier. Po 15 výhrach nebol vyradený nikto, po 90 jeden hrdina a po 34 dvaja. Proti Inboxu sme s prvou dostupnou trojicou ukončovali ťahy bez hrania kariet, aby vznikla prehra. V každom prípade sme prešli cez menu späť k pokusu, otvorili výzvy, vybrali Hydru alebo Keepera a vrátili sa k prehratému pokusu. Každý krok sme obnovili zo záznamu rozhodnutí v JSON.

| Kontrola po návrate | Výsledok |
|---|---|
| 139 opakovaní | Zhodný začiatok boja, zdravie, zranenia aj dve získané odmeny. |
| 544 zostáv v obrátenom poradí miest | Všetkých 4 237 ponúk sa zhodovalo s priamou voľbou po Keeperovi. |
| Prvá II a prvá dostupná výmena NEW pre každú zostavu | Pri 544 vylepšeniach a 497 výmenách sa zhodoval náhľad, potvrdenie aj prvá odpoveď bossa po ukončení ťahu. V 868 prípadoch sa zmenila pozícia prvého cieľa. |

Na rozdaní 1028 po výmene Aegis za Elixir a zmene poradia prešiel prvý útok z Aegis na Oracle. Zranená Ember zostala na 14 HP zo zníženého maxima 21. Pokyn na opakovanie vystavený pred odchodom už po návrate neplatil. Neporazený Inbox sa medzi výzvami neobjavil.

Samostatne sme zopakovali kontrolu B7.2e so 474 opakovaniami a 4 368 zmenami bez návštevy menu. Vzorky sa prekrývajú. Výsledky preto nesčítavame a nevyvodzujeme z nich obťažnosť. Pri výbere výzvy sa overil odovzdávaný údaj, samotné plnenie výziev a spoločné uloženie s B6 zostávajú samostatnou úlohou.

## B7.2f · Výhra nad Inboxom

[Pravidlá](BALANS_2.0.md#b72f)

[Testy](simulations/b7-inbox-win.test.mjs) · [Dávka](simulations/b7-inbox-win-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-inbox-{fight,retry,visits,win}.test.mjs
node docs/simulations/b7-inbox-win-check.mjs
```

Z 2 016 behov kontrolnej dávky na rozdaní 47 sa pri každej výhre porovnali HP s výpočtom zo skutočného konca boja. Bez vyradenia skončilo 33 výhier, s jedným vyradením 149 a s dvoma 161. Zhodovali sa aj rezervy, tretia záchrana, odmeny, body a účastníci. Rovnaké priebehy sa môžu opakovať.

Pri výhre v 13. ťahu prešla Aegis z 1 na 25 HP, Chronos a Ember z nuly na 16 a 14 HP so zranením. Skontrolovali sme výhru kartou aj horením a postup cez výzvy, výmenu trojice, remízu, prehru a úspešné opakovanie. Záznam bez výhry ani dodané zdravie simulátor neprijal.

Na siedmich trasách prešlo 343 kontrol víťazstiev. Prešlo 24/24 cielených skúšok, spolu 648/648 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.2g · Prvá kuchynka

[Pravidlá](BALANS_2.0.md#b72g)

[Testy](simulations/b7-kitchen.test.mjs) · [Kontrola](simulations/b7-kitchen-check.mjs)

```sh
node --test docs/simulations/b7-{inbox-win,kitchen}.test.mjs docs/simulations/b5/kitchen.test.mjs
node docs/simulations/b7-kitchen-check.mjs
```

Po každom z 343 víťazných behov na rozdaní 47 sme prešli všetkých 20 trojíc v jednom poradí. Ponuku kariet sme odvodili z preživších, vybranej zostavy a predošlého balíka. Každý náhľad sme porovnali s potvrdením, skontrolovali sme zdravie, minulé odmeny aj výsledný balík.

| Výber zostavy | Počet |
|---|---:|
| Vyradený člen vyžaduje oddych | 4 066 |
| Bez vyradeného člena, žiadna oprávnená karta | 343 |
| Dostupný oddych aj vylepšenie | 2 451 |

Z 8 289 možností vylepšenia pripadlo 687 na skôr vymenené karty. Zo záznamov sme obnovili 686 rozhodnutí, jedno liečenie a jedno vylepšenie pri každej výhre. Všetky zostavy dostali rovnakú váhu. Frekvenciu výberov hráčov treba zmerať samostatne.

Overili sme 6 860 možností oddychu a 8 289 možností vylepšenia. Prešlo 20/20 cielených testov, celkovo 654/654 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.3a · Vstup do štvrtého boja

[Pravidlá](BALANS_2.0.md#b73a)

[Cielené testy](simulations/b7-dashboard-entry.test.mjs) · [Dávka vstupov](simulations/b7-dashboard-entry-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-{inbox-entry,kitchen,dashboard-entry}.test.mjs docs/simulations/b4/dashboard.test.mjs
node docs/simulations/b7-dashboard-entry-check.mjs
node docs/simulations/b7-kitchen-check.mjs
```

Porovnali sme 11 víťazných priebehov cez Inbox na siedmich trasách a rozdaniach 47, 1027 a 1028. Po každom sme preverili 20 trojíc vo všetkých šiestich poradiach. Pre každú prípustnú voľbu v kuchynke sme odvodili balík z pôvodných kariet a odmien, skontrolovali ruku, zdravie, zranenia, štít, oba kryštály a cieľ. Prvú odpoveď bez hrania kariet vypočítal `resolveBossTurn` raz.

| Kontrola | Výsledok |
|---|---|
| 1 320 poradí trojice | 1 320 vstupov po oddychu a 1 002 po vylepšení |
| Vybavená vymenená karta | 642 vstupov |
| Prvý cieľ | 800 prvá pozícia, 774 druhá a 748 tretia. V 78 prípadoch rozhodlo poradie pri rovnakých HP. |
| Obnova | 275 záznamov sa po načítaní zhodovalo s priamym vstupom. |

Na rozdaní 47 mala zostava Aegis, Elixir a Hex po oddychu 48, 34 a 29 HP. Prvý útok zasiahol Aegis. Po vylepšení karty mala Aegis 25 HP, takže pri rovnakej ruke útok zasiahol Elixir. Na rozdaní 1028 sa Chronos vrátil so 16 HP a stropom 24. Aegis si zachovala výmenu po Hydre a v kuchynke ju vylepšila na II.

Na samostatnom vstupe sme cez B4 overili zásah do štítu a zničenie kryštálov. Zničenie Filtra znížilo avízo z 20 na 14. Test použil priamo model zásahu. Hranie kariet proti kryštálom ani celý štvrtý boj zatiaľ nie sú súčasťou simulácie kampane.

Po zjednotení rozdávania sme opäť overili 25 422 vstupov do Inboxu, 474 opakovaní a 4 368 zmien, 139 opakovaní po návrate z menu alebo výziev a 15 149 potvrdení kuchynky. Vetva [B6.2h](https://github.com/future255-top/office-nightmare/commit/8d0faa3fce510219755581b86d094739b16b3699) sa overovala osobitne bez zlúčenia.

Overili sme 2 322 vstupov do boja a 275 obnovení z rozhodnutí. Prešlo 35/35 cielených testov, celkovo 660/660 testov simulátora, 198/198 testov hry a tri kontroly kampane. V oddelenej kópii s B6.2h prešlo 1 033/1 033 testov vrátane tých istých 660.

## B7.3b · Cielenie na kryštály a bossa

[Pravidlá](BALANS_2.0.md#b73b)

[Cielené testy](simulations/b7-dashboard.test.mjs) · [Dávka](simulations/b7-dashboard-targets-check.mjs)

```sh
node --test docs/simulations/b7-dashboard.test.mjs
node docs/simulations/b7-dashboard-targets-check.mjs
node docs/simulations/b7-inbox-win-check.mjs
```

Na 2 322 vstupoch z B7.3a sme preverili 27 rôznych kariet v prvej ruke. Z 13 878 cielených útokov rozbilo 2 424 kryštál. V 1 504 zásahoch zostal prebytok. Pri údere za 10 na bossa štít pohltí 4 a zvyšných 6 zníži HP. Filter rovnaký útok zničí a 2 body prepadnú. Zopakovali sme aj 343 kontrol víťazstiev Inboxu po zjednotení kódu kariet.

Prešlo 26 794 skúšok zahrania karty, 665/665 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.3c · Prvý cyklus útokov

[Pravidlá](BALANS_2.0.md#b73c)

[Testy cyklu](simulations/b7-dashboard-cycle.test.mjs) · [Dávka](simulations/b7-dashboard-cycle-check.mjs)

```sh
node --test docs/simulations/b7-dashboard-cycle.test.mjs
node docs/simulations/b7-dashboard-cycle-check.mjs
```

Na každom z 2 322 vstupov sa prvá dostupná ulti a prvá hrateľná karta riadili tromi poradiami cieľov. Jedna stratégia útočila priamo na bossa. Ďalšie dve zvolili najprv Filter alebo DAX, potom zvyšný kryštál a bossa. Pri 89 186 rozhodnutiach sa obnova prerušila 3 566-krát, zrážka energie nastala 3 400-krát a skutočná oprava 1 078-krát.

Na rozdaní 47 po zničení Filtra a DAX ostalo Aegis, Chronosovi a Ember 13, 25 a 21 HP. Po zničení iba Filtra sa obnovil na 8 HP. Skontrolovali sme aj čiastočnú opravu, obnovenie po každom rozhodnutí a obranu kartou Záložná kópia II za 6 bodov.

V 6 966 behoch prešlo 20 898 odpovedí. Prešlo 670/670 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.3b1 · Náhľad cieľov

[Výpočet](simulations/b7-dashboard-preview.mjs) · [Testy](simulations/b7-dashboard-preview.test.mjs) · [Kontrola](simulations/b7-dashboard-preview-check.mjs)

`dashboardTargets(state,key)` vráti možnosti priameho útoku len na živé ciele a len pri dostupnej karte alebo útočnej ulti. `previewDashboard(state,move)` overí konkrétnu voľbu vrátane podpory. Náhľad ukáže zásahy, zostávajúce HP, štíty, energiu, náplň, oheň a nové avízo. Potvrdenie musí znova vyhodnotiť rozhodnutie nad aktuálnym stavom.

Na 2 322 vstupoch z B7.3a sme oddelene od výpočtu B4 odvodili z údajov B2 poškodenie a štít po prvej útočnej karte. Z 13 typov kariet vyšlo 4 626 možností na každý cieľ. Zhodovali sa aj jednotlivé zásahy, pasívne poškodenie a ukončenie reťaze po zničení kryštálu. V 2 424 prípadoch sa kryštál rozbil. Z toho v 2 240 prípadoch zostala ďalšia dostupná útočná karta a pokus zasiahnuť rozbitý cieľ bol vždy odmietnutý. Vzorka sa prekrýva s B7.3b.

Všetkých 13 878 náhľadov súhlasilo s potvrdením aj kontrolným výpočtom. Prešlo 674/674 testov simulátora, 198/198 testov hry a tri kontroly kampane. Výsledky sa týkajú simulátora. Hrateľná verzia ostáva bez zmien.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-dashboard-preview.test.mjs
node docs/simulations/b7-dashboard-preview-check.mjs
```

## B7.3c1 · Predpoveď odpovede bossa

[Výpočet](simulations/b7-dashboard-forecast.mjs) · [Testy](simulations/b7-dashboard-forecast.test.mjs) · [Kontrola](simulations/b7-dashboard-forecast-check.mjs)

V prvom cykle Dashboard Colossa vyhodnotí `forecastDashboard(state,move)` jednu konkrétnu akciu a ukončenie ťahu. Bez akcie vyhodnotí iba odpoveď bossa. `compareDashboardTargets(state,key)` porovná každú dostupnú voľbu s okamžitým ukončením ťahu. Rozdiel HP sa počíta po liečení, kladné číslo znamená výhodu pre tím. Na úvodnej ruke v teste spôsobí útok `a` bossovi 6 škody alebo rozbitím Filtra ušetrí Aegis 6 HP. Budúca ruka a údaje balíčka zostávajú skryté.

Na 2 322 vstupoch a troch poradiach cieľov sme pred poslednou akciou predpovedali odpoveď. Samostatný výpočet zo stavu pred útokom overil ciele, horenie, blok, odrazy a stratu HP. Výsledok po uzdravení, oprave a zaplatení dlhu sme porovnali so skutočným ukončením ťahu v B7. Zo všetkých odpovedí bolo 6 966 plošných, pri 15 083 pomohol štít a pri 5 406 nasledovalo liečenie. Kryštál sa opravil 1 078-krát a obnova sa prerušila 3 566-krát. Kategórie sa prekrývajú.

Ide o rovnaké postupy ako v B7.3c. Samostatné testy s pripravenými hraničnými stavmi overili aj porážku, smrteľný zásah, smrteľné horenie a hranicu fázy pri 60 HP. Z týchto skúšok sa nedá určiť úspešnosť stratégií v celom boji.

V 6 966 behoch sa všetkých 20 898 predpovedí zhodovalo s odpoveďou bossa. Prešlo 679/679 testov simulátora, 198/198 testov hry a tri kontroly kampane. Výsledky sa týkajú simulátora. Hrateľná verzia ostáva bez zmien.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-dashboard-forecast.test.mjs
node docs/simulations/b7-dashboard-forecast-check.mjs
```

## B7.3d · Celý súboj s Dashboard Colossom

[Pravidlá](BALANS_2.0.md#b73d)

[Hraničné testy](simulations/b7-dashboard-fight.test.mjs) · [Tri koncovky](simulations/b7-dashboard-fixture.mjs) · [Dávka](simulations/b7-dashboard-fight-check.mjs)

```sh
node --test docs/simulations/b7-dashboard-fight.test.mjs
node docs/simulations/b7-dashboard-fight-check.mjs
node docs/simulations/b7-inbox-fight-check.mjs
```

Na každom z 2 322 vstupov sa použila prvá dostupná ulti, inak prvá hrateľná karta. Menilo sa iba poradie cieľov. Vstupy zdieľajú 11 priechodov a tri rozdania. Výsledky preto opisujú správanie tejto voľby kariet a na odhad obťažnosti pre hráčov treba ďalšie stratégie a nezávislé rozdania.

| Poradie útokov | Výhry | Prehry | Remízy |
|---|---:|---:|---:|
| Iba boss | 29 | 2 293 | 0 |
| Filter → DAX → boss | 832 | 1 490 | 0 |
| DAX → Filter → boss | 858 | 1 464 | 0 |

Zo 402 351 rozhodnutí bolo 99 582 ukončení ťahu. Do druhej fázy prešlo 3 988 súbojov. Z 569 blokov zasiahlo 524 Úder štítom, 8 Súčet hodnôt a po jednom Pulz a Putá. Ďalších 35 vypršalo. Víťazstvá ukončila akcia hráča 1 665-krát, dávka ohňa 48-krát a protiútok 6-krát. Prehratie 75 záznamov po prevode cez JSON zachovalo konečný stav. Kontrolná dávka Inboxu zachovala 343 výhier a 1 673 prehier.

**Samostatný test rozdania 47.** Na začiatku 11. ťahu má boss 23 HP, Aegis 3, Chronos 0 a Ember 5. Validácia dát na Aegis, Úder štítom a ulti Ember ukončia boj horením pred útokom bossa. Okamžité ukončenie ťahu znamená prehru. Pri tretej postupnosti v 12. ťahu padne posledná Aegis a jej odraz dorazí bossa. Pre túto remízu sa overilo obnovenie po každom rozhodnutí. Tieto tri pokračovania sú mimo tabuľky.

Na hranici fázy sa overil pokles zo 61 na 55 HP aj začiatok pri 60 HP. Samostatné testy kontrolujú deväť podmienených bonusov, zachovanie pasívok a expiráciu bloku. Pri chránenom Údere štítom v druhej fáze sa overila zhoda náhľadu s potvrdením na všetkých troch cieľoch. Náhľad nevyčerpá blok. V tomto kroku sa predpoveď B7.3c1 overovala do tretieho ťahu. [B7.3d1](#b73d1--náhľad-do-konca-súboja) pokrýva aj zvyšok boja.

Prešlo 6 966 celých súbojov, 690/690 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.3d1 · Náhľad do konca súboja

[Výpočet](simulations/b7-dashboard-forecast.mjs) · [Testy](simulations/b7-dashboard-forecast.test.mjs) · [Kontrola](simulations/b7-dashboard-forecast-check.mjs)

Na každom ťahu až po výsledok možno porovnať okamžitý koniec ťahu s jednou zvolenou akciou. Simulátor používa prechod `stepDashboardFight` z B7.3d. Doterajšie formáty záznamov a ich hranice zostávajú v platnosti.

- `previewDashboard` rozlišuje čakanie na prvý bonus kombinácie od skutočného potlačenia bonusu konkrétnej karty. V 534 prípadoch sa bonus potlačil a v 35 prípadoch obmedzenie na konci ťahu vypršalo.
- `forecastDashboard` oddelí terajší útok od ďalšieho avíza. Napríklad pri zásahu zo 61 na 55 HP sa ohlásená sila nezmení. Až ďalšie avízo používa druhú fázu. Po skončení boja už ďalšie avízo ani cena ďalšieho ťahu neexistujú.
- Na rozdaní 47 viedli rôzne rozhodnutia od toho istého jedenásteho ťahu k výhre horením, prehre útokom a remíze po odraze škody. Táto samostatná skúška dopĺňa dávku s pevným výberom kariet.

V rovnakej vzorke ako v B7.3d sme skontrolovali aj 17 909 odpovedí v druhej fáze. Zásah, odraz a škodu sme prepočítali oddelene. Avízo a stav tímu po liečení sme porovnali so skutočným krokom simulátora. Zo 6 966 súbojov ukončila akcia hráča 1 665 súbojov pred odpoveďou, horenie 48, odraz alebo protiútok 6 a útok bossa 5 247. Počty sa týkajú troch pevných poradí cieľov na 2 322 vstupoch. Slúžia na kontrolu správnosti. Obťažnosť pre hráčov sa bude hodnotiť samostatne.

V 6 966 súbojoch sa zhodovalo všetkých 99 582 odpovedí aj 1 665 ukončení pred odpoveďou. Prešlo 693/693 testov simulátora, 198/198 testov hry a tri kontroly kampane. Výsledky sa týkajú simulátora. Hrateľná verzia ostáva bez zmien.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-dashboard-forecast.test.mjs
node docs/simulations/b7-dashboard-forecast-check.mjs --whole
```

## B7.3e · Opakovanie štvrtého boja

[Pravidlá](BALANS_2.0.md#b73e)

[Testy](simulations/b7-dashboard-retry.test.mjs) · [Dávka](simulations/b7-dashboard-retry-check.mjs)

```sh
node --test docs/simulations/b7-{dashboard-retry,inbox-retry,inbox-visits,inbox-win}.test.mjs
node docs/simulations/b7-dashboard-retry-check.mjs
```

Na každom vstupe sme končili ťahy bez hrania kariet až do prehry. Po opakovaní sa zhodovala celá prvá ruka, zvyšný balík, poradie hrdinov, zdravie, kryštály, zdroj náhody aj evidencia odmien. V dávke bolo 1 320 oddychov a 1 002 vylepšení. V 193 prípadoch sme prešli cez menu a v 194 cez výber výzvy (65 Hydra, 65 Keeper, 64 Inbox).

Na rozdaní 47 sme osobitne preverili remízu, dve zmeny zostavy, výmenu vylepšenia, obnovenie druhej fázy, zákaz premeny oddychu na kartu aj opačne a odmietnutie duplicitných či podvrhnutých príkazov.

Zhodovalo sa 2 322 opakovaní. Prešlo 698/698 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.3f · Výhra nad Dashboard Colossom

[Pravidlá](BALANS_2.0.md#b73f)

[Testy](simulations/b7-dashboard-win.test.mjs) · [Dávka](simulations/b7-dashboard-win-check.mjs)

```sh
node --test docs/simulations/b7-{dashboard,inbox}-win.test.mjs
node docs/simulations/b7-dashboard-win-check.mjs
```

Dávka znovu prešla 6 966 bojov B7.3d. Pri 1 719 výhrach sme po prevode cez JSON nezávisle prepočítali obnovené HP, zranenia aj očakávanú evidenciu odmien. Všetci traja prežili 530-krát, dvaja 436-krát a jeden 753-krát. Obnovilo sa spolu 79 312 HP. Z výhier nasledovalo 823 po oddychu a 896 po vylepšení v kuchynke. Ide o prekrývajúce sa voľby na rovnakých rozdaniach.

Na rozdaní 47 sa Aegis zotavila z 3 na 26 HP a Ember z 5 na 17 HP. Chronos po vyradení získal 16 HP s dočasným stropom 24. Pri prvej záchrane Elixir sa pridala Aurora s 34 HP. Overená je aj sekvencia prehra, výber výzvy, zmena tímu, remíza a výhra. Neplatný výsledok, opakovaný príkaz ani podvrhnuté HP neprešli.

Overených 1 719 výhier na siedmich trasách. Prešlo 702/702 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4a · Vstup do piateho boja

[Pravidlá](BALANS_2.0.md#b74a)

[Testy](simulations/b7-query-entry.test.mjs) · [Dávka](simulations/b7-query-entry-check.mjs)

```sh
node --test docs/simulations/b7-query-entry.test.mjs
node docs/simulations/b7-query-entry-check.mjs
```

Z 11 dohraných kampaní na siedmich trasách a rozdaniach 47, 1027 a 1028 sme preverili 205 trojíc vo všetkých šiestich poradiach. Z 1 230 usporiadaní bolo 264 bez pokračujúceho účastníka výhry a teda bez odmeny. Pri ostatných sme vyskúšali všetky ponuky, spolu 2 928 vylepšení II a 2 712 výmen. Počty sú z kontrolnej vzorky, frekvenciu rozhodnutí hráčov treba zmerať samostatne.

Skontrolovali sme záznamy odmien, pozície kariet, prvú ruku, zostávajúci balík, avízo a okamžitú odpoveď B4 pri ukončení ťahu bez akcie. V 456 vstupoch sa zhodovala aspoň jedna dvojica HP. Po načítaní 205 záznamov cez JSON sa zhodoval celý vstup. Na rozdaní 47 pri zostave Aegis, Ember a Aurora s 26, 17 a 34 HP mieril útok na Auroru a Aegis po 11 bodov.

Overených 5 904 vstupov do piateho boja. Prešlo 707/707 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4b · Karty proti Query Architectovi

[Pravidlá](BALANS_2.0.md#b74b)

[Hraničné skúšky](simulations/b7-query-cards.test.mjs) · [Dávka](simulations/b7-query-cards-check.mjs)

```sh
node --test docs/simulations/b7-query-cards.test.mjs
node docs/simulations/b7-query-cards-check.mjs
```

K 5 904 vstupom z B7.4a pribudlo sedem skutočných výhier so získanou výmenou rezervy a jeden alternatívny výber po výhre s Hex. Všetkých 40 kľúčov sa dalo zahrať. Skontrolovali sme energiu vrátane pôžičky, celistvosť deviatich kariet, nemennosť vstupu a stratu HP. Pri hre Dve cesty sme overili všetky štyri možnosti vrátenia.

Na rozdaní 47 pri výmene Zápisu do knihy za Dodatok nemá zostava Chronos, Ember a Hex zdroj kliatby. Dodatok je vtedy nehrateľný. Vzorka obsahuje tento prípad cielene, neslúži na meranie jeho frekvencie.

Na 5 912 vstupoch prešlo 41 774 skúšok zahrania. Prešlo 715/715 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4c · Prvý cyklus Query Architecta

[Pravidlá](BALANS_2.0.md#b74c)

[Hraničné skúšky](simulations/b7-query-cycle.test.mjs) · [Dávka](simulations/b7-query-cycle-check.mjs)

```sh
node --test docs/simulations/b7-query-cycle.test.mjs
node docs/simulations/b7-query-cycle-check.mjs
```

Na každom z 5 912 vstupov sme využili prvú dostupnú ulti a inak vybrali hrateľnú kartu od začiatku alebo od konca ruky. V 137 503 rozhodnutiach sa overovalo aj zachovanie všetkých kariet živých hrdinov. DELETE odložil kartu 7 957-krát a obrana ho zastavila 3 867-krát. ROLLBACK sa prerušil 3 566-krát. V 5 488 prípadoch sa obnovilo spolu 41 775 HP. Pri zvyšných neprerušených odpovediach nebola strata HP na obnovenie.

Na rozdaní 47 odložená Validácia dát v treťom ťahu chýbala a vo štvrtom sa znovu objavila. Osobitne sa overili dodatočné doberania Oracle, rozdiel medzi blokom 7 a 8 a postupnosti strát HP `[5,5]` a `[5,0,5]`. V druhom prípade liečenie vrátilo 10 HP a dávka ohňa za 5 zostala započítaná.

Prešlo 35 472 odpovedí v 11 824 cykloch, 721/721 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4d · Celý súboj s Query Architectom

[Pravidlá](BALANS_2.0.md#b74d)

[Hraničné skúšky](simulations/b7-query-fight.test.mjs) · [Tri koncovky](simulations/b7-query-endings.mjs) · [Dávka](simulations/b7-query-fight-check.mjs)

```sh
node --test docs/simulations/b7-query-fight.test.mjs
node docs/simulations/b7-query-fight-check.mjs
```

Porovnávali sme rovnakých 5 912 vstupov. Obe stratégie použijú prvú dostupnú ulti a inak zvolia prvú hrateľnú kartu v určenom smere. Výsledky pochádzajú z troch rozdaní so zdieľanými vstupmi. Na odhad obťažnosti treba samostatné stratégie B8 a ďalšie rozdania.

| Poradie čítania ruky | Výhry | Prehry | Remízy |
|---|---:|---:|---:|
| Od začiatku | 853 | 5 059 | 0 |
| Od konca | 898 | 5 014 | 0 |

Zo 655 438 rozhodnutí bolo 163 810 ukončení ťahu. Druhú fázu zažilo 9 230 tímov. Zo všetkých výhier ukončila akcia hráča 1 674, horenie 73 a protiútok 4. Opätovné prehratie 122 vybraných záznamov po prevode cez JSON zachovalo výsledok aj celý konečný stav.

Medián bol 12 ťahov, 90. percentil 23 a 367 bojov trvalo viac ako 30 ťahov. Najdlhší zaznamenaný boj vyhrali Aegis, Elixir a Nexus v 55. ťahu na rozdaní 47 s prvou záchranou Nexus, voľbou Validácie dát II a hraním od konca ruky.

**Samostatný test mimo dávky.** Na rozdaní 47 s Prehriatím II má Aegis v 19. ťahu 1 HP a boss 19 HP. Pri okamžitom ukončení ťahu tím prehrá. Ulti, Úder štítom a Validácia dát odrazia 6 bodov, po čom ďalšia Validácia a Úder štítom ukončia boj výhrou. Pri odložení ulti na ďalší ťah podľa uloženého postupu zomrú obaja po odraze za 8. Remízu sme obnovili pri každom možnom prerušení záznamu.

Prešlo 11 824 celých bojov, 726/726 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4e · Opakovanie piateho boja

[Pravidlá](BALANS_2.0.md#b74e)

Z 5 912 vstupov sme vybrali všetkých 264 bez odmeny, každý desiaty vstup zo základnej dávky a osem doplnkových variantov. Po odpočítaní prekryvov išlo o 32 vylepšení II, 541 výmen a 264 prázdnych volieb. Pri 105 návratoch sme skontrolovali aj výber výzvy a menu. Porovnal sa celý úvodný stav a evidencia kampane.

Na rozdaní 47 prešla aj postupnosť remíza, prehra a opakovanie. Zmena na tri náhrady a návrat k pôvodnej trojici zachovali staršie odmeny aj kuchynku. Preverili sme tiež neplatné identifikátory a duplicitné akcie.

```sh
node --test docs/simulations/b7-query-retry.test.mjs
node docs/simulations/b7-query-retry-check.mjs
```

Zhodovalo sa 837 opakovaní. Prešlo 731/731 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4f · Výhra nad Query Architectom

[Pravidlá](BALANS_2.0.md#b74f)

Z 11 824 bojov B7.4d sme skontrolovali všetkých 1 751 víťazstiev. Po obnovení z JSON sa zhodovala evidencia, záchrana aj nezávislý prepočet 79 232 doplnených HP. Celá trojica prežila 452-krát, dvaja 287-krát a jediný hrdina 1 012-krát. Výhre predchádzalo 801 vylepšení II, 949 výmen a jeden vstup bez nároku na odmenu.

Na rozdaní 47 posledná Aegis získala z 1 HP po obnove 25 HP. Ember a Aurora musia oddychovať. Chronos smie nastúpiť s pretrvávajúcim zranením. Pridala sa Volt s 30 HP. Samostatne sme otestovali návrat z výzvy, zmenu zostavy, remízu a výhru bez opätovného pripísania odmeny.

```sh
node --test docs/simulations/b7-query-win.test.mjs
node docs/simulations/b7-query-win-check.mjs
```

Zhodovalo sa 1 751 výhier na siedmich trasách. Prešlo 735/735 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4d1 · Predpoveď útokov Query Architecta

[Výpočet](simulations/b7-query-forecast.mjs) · [Testy](simulations/b7-query-forecast.test.mjs) · [Kontrola](simulations/b7-query-forecast-check.mjs)

[Spoločný výpočet](simulations/b7-model-forecast.mjs) používa existujúci krok boja aj pre Dashboard Colossa. Pri `forecastQuery(state,move)` je akcia voliteľná. Výstup oddeľuje zásah, následné liečenie a ďalšie avízo. Ukáže veľkosť ďalšej ruky bez odhalenia doberaných kariet. Cenu nasledujúceho ťahu ani avízo po konci súboja neponúka.

V rovnakej vzorke ako pri B7.4d sme skontrolovali straty HP, štíty, horenie a odrazy samostatným výpočtom. Predpoveď po poslednej akcii pred koncom každého ťahu súhlasila aj so stavom po jeho odohraní. V 20 416 prípadoch tím zabránil odobratiu karty, v 30 519 sa ruka zmenšila. Pri ROLLBACK sme zachytili 27 066 liečení a 10 493 prerušení. Na rozdaní 47 od 19. ťahu prešli oddelene výhra, prehra a remíza.

Po vyčlenení spoločného výpočtu sa zhodovalo aj 99 582 odpovedí Dashboard Colossa v 6 966 súbojoch. Na zopakovanie použi `node docs/simulations/b7-dashboard-forecast-check.mjs --whole`.

V 11 824 súbojoch sa zhodovalo všetkých 163 810 odpovedí a 1 674 ukončení pred odpoveďou. Prešlo 739/739 testov simulátora, 198/198 testov hry a tri kontroly kampane. Výsledky sa týkajú simulátora. Hrateľná verzia ostáva bez zmien.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-query-forecast.test.mjs
node docs/simulations/b7-query-forecast-check.mjs
```

## B7.5a · Vstup do šiesteho boja

[Pravidlá](BALANS_2.0.md#b75a)

Na 14 výhrach pokrývajúcich sedem trás a tri rozdania sme skontrolovali 316 trojíc vo všetkých 1 896 poradiach. Prešlo 3 114 vylepšení II, 990 výmen a 840 vstupov bez oprávnenej karty. V 2 040 vstupoch nastúpil zranený hrdina a v 288 sa zhodovali najvyššie HP. Po načítaní 316 záznamov sa zhodoval celý vstup. Vzorka obsahuje aj výhru bez štvrtej odmeny.

Na rozdaní 47 nastúpili Aegis s 25 HP, Chronos so 16 z dočasných 24 HP a Volt s 30 HP. Útok mieril na Volt. Skontrolovali sme výmenu Záložnej kópie II za Zastupovanie a zachovanie pôvodnej pozície v ruke.

```sh
node --test docs/simulations/b7-sas-entry.test.mjs
node docs/simulations/b7-sas-entry-check.mjs
```

Prešlo 4 944 vstupov do šiesteho boja a opätovná kontrola 5 904 vstupov do piateho. Prešlo 743/743 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.4d2 · Porovnanie kariet a ulti

[Výpočet](simulations/b7-query-options.mjs) · [Testy](simulations/b7-query-options.test.mjs) · [Kontrola](simulations/b7-query-options-check.mjs)

Funkcia `queryMoves(state)` vráti prípustné rozhodnutia pred ukončením ťahu. Výber používa rovnaké pravidlá ako kontrolné stratégie. `compareQuery(state)` porovná zdravie po liečení, skutočný rozdiel v zdraví bossa, počet kariet a energiu na nasledujúci ťah. Ak sa niektorá možnosť skončí výhrou, prehrou alebo remízou, rozdiel ďalšieho rozdania nemá hodnotu. Predpoveď posudzuje jedinú ďalšiu akciu. Aj keď každá jednotlivá akcia vedie po ukončení ťahu k prehre, kombinácia viacerých kariet môže stále vyhrať.

Na rozdaní 47 pri DELETE ochráni Validácia dát na Aurore 8 HP aj jednu kartu. Rovnaká karta na inom členovi tímu odobratiu nezabráni. Pri ROLLBACK môže druhý zásah za 5 HP znížiť výsledné zdravie bossa o 10 HP oproti ukončeniu ťahu, pretože preruší aj obnovu predchádzajúcich 5 HP.

Na 5 912 vstupoch sme v prvých troch rukách porovnávali každú voľbu zvlášť. Medzi rukami sme ťah ukončili bez zahrania karty. V 1 794 rukách sme dostupné voľby navyše porovnali so samostatným skúšaním príkazov priamo v boji. V dávke bolo 39 typov kariet. Dodatok vyžaduje aktívnu kliatbu a má vlastný test po zahraní prvej karty. Overenie všetkých 40 kariet používa `node docs/simulations/b7-query-cards-check.mjs`.

V 17 736 rukách sa zhodovalo 120 470 možností vrátane 3 109 prípadov s väčšou ďalšou rukou. Prešlo 747/747 testov simulátora, 198/198 testov hry a tri kontroly kampane. Výsledky sa týkajú simulátora. Hrateľná verzia ostáva bez zmien.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-query-options.test.mjs
node docs/simulations/b7-query-options-check.mjs
```

## B7.4e1 · Potvrdenie voľby v aktuálnom pokuse

[Výpočet](simulations/b7-query-turn.mjs) · [Testy](simulations/b7-query-turn.test.mjs) · [Kontrola](simulations/b7-query-turn-check.mjs)

Funkcia `queryTurn(record)` obnoví pokus z formátu B7.4e. V aktívnom boji poskytne porovnanie možností a údaj `cursor` s identifikátorom pokusu a doterajšími rozhodnutiami. Pri prehre, návšteve menu či výziev a po víťazstve nie je možné potvrdiť kartu. Remíza začína ďalší pokus s prázdnou históriou akcií.

Funkcia `confirmQueryMove(record,cursor,move)` overí jednu voľbu a vráti nový záznam. Pri potvrdení karty sa zahrá len karta. Na ukončenie ťahu je potrebné samostatné rozhodnutie `['end']`. Hra nepreberá vypočítané HP ani cenu z náhľadu. Jedna dávka aj viac dávok s rovnakou postupnosťou rozhodnutí majú rovnaký výsledok.

Kontrola obsahovala všetkých 14 výherných priechodov pre vstup do šiesteho boja, prehru, návrat z menu a výziev po prehre, remízu s následnou výhrou aj výmenu celej zostavy. Pri každej akcii sme obnovili stav z JSON a overili, že druhé potvrdenie voči aktualizovanému záznamu neprejde. Všetkých 16 víťazných záznamov zachovalo vyhodnotenie výhry a odmeny. Ide o postupné spracovanie v simulátore. Súbežný zápis z dvoch zariadení ani dotykové ovládanie neboli predmetom testu.

V 18 záznamoch prešlo 1 748 akcií vrátane 17 ulti a 423 ukončení ťahu. Všetkých 1 748 duplicitných potvrdení sa odmietlo. Prešlo 751/751 testov simulátora, 198/198 testov hry a tri kontroly kampane. Výsledky sa týkajú simulátora. Hrateľná verzia ostáva bez zmien.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-query-turn.test.mjs
node docs/simulations/b7-query-turn-check.mjs
```

## B7.5b · Karty proti SAS Necromancerovi

[Pravidlá](BALANS_2.0.md#b75b)

Na 4 944 vstupoch sme skontrolovali všetkých 24 720 cien. Pri 12 916 zahraniach označeným hrdinom sa zhodovala vyššia platba aj nabitie. Pri skúšaní oboch cieľov zanikol záznam v 14 424 prípadoch. V 12 192 z nich sme namerali aj poškodenie nad zostávajúce HP. Neprešlo na susedný cieľ ani na bossa.

Označenie v treťom ťahu a dvojica záznamov v piatom ťahu boli pre tieto hraničné skúšky nastavené priamo. Pri dvoch záznamoch klesla sila avizovaného útoku po jednotlivých zničeniach z 28 na 22 a 16. Testy zahŕňajú aj zľavu, poslednú energiu, reťazový útok Volt, ulti, neplatný cieľ a prehratie zo záznamu.

Samostatne prešli aj štyri súbežne pridané testy B7.4e1 mimo uvedenej sady 753 testov.

```sh
node --test docs/simulations/b7-sas-cards.test.mjs
node docs/simulations/b7-sas-cards-check.mjs
```

Na 4 944 úvodných rukách prešlo 36 940 skúšok zahrania karty a 22 604 samostatných skúšok cielenia. Prešlo 753/753 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.5c · Prvý cyklus SAS Necromancera

[Pravidlá](BALANS_2.0.md#b75c)

Každý zo 4 944 vstupov sme prehrali dvakrát. Oba postupy uprednostnia prvú dostupnú ulti a potom prvú hrateľnú kartu v ruke. Jeden mieri priamo na bossa, druhý prednostne na prvý živý záznam. Účinky vznikli hraním, bez prednastavených stavov. Skontrolovali sme 203 304 akcií vrátane ukončení ťahu, balíky živých hrdinov a zhodu avíza s odpoveďou po zahraných kartách.

Makro vzniklo 8 666-krát, prirážka 5 140-krát a spojenie 4 772-krát. Z 9 888 avíz bolo 4 650 s dvojicou záznamov. Hráči zničili 4 139 záznamov. Do druhej fázy patrilo 526 odpovedí bossa.

Po piatom ťahu malo družstvo pri prednostnom ničení záznamov v 2 672 dvojiciach vyšší súčet HP, v 2 272 rovnaký a v žiadnej nižší. Boss mal v 4 345 dvojiciach viac HP než pri priamom útoku. Ide o párové porovnanie dvoch pevných postupov na rovnakých vstupoch, časť zostáv zdieľa predchádzajúcu kampaň. Úspešnosť v celom súboji zatiaľ nepoznáme.

Na rozdaní 47 bez zahrania kariet prežila Elixir štvrtý útok so 4 HP a ostala cieľom za 28. Po zničení jedného záznamu klesla sila na 22. V zostave s Volt na rovnakom mieste Volt padla a útok za 22 mieril na Chronosa.

```sh
node --test docs/simulations/b7-sas-cycle.test.mjs
node docs/simulations/b7-sas-cycle-check.mjs
```

Prešlo 9 888 cyklov, 49 440 odpovedí bossa a 195 obnovení z JSON. Prešlo 764/764 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.5d · Celý súboj so SAS Necromancerom

[Pravidlá](BALANS_2.0.md#b75d)

[Tri koncovky](simulations/b7-sas-endings.mjs) · [Testy](simulations/b7-sas-fight.test.mjs) · [Porovnanie](simulations/b7-sas-fight-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-sas-fight.test.mjs
node docs/simulations/b7-sas-fight-check.mjs
```

Dva postupy na 4 944 rovnakých vstupoch použili prvú dostupnú ulti, inak prvú hrateľnú kartu. Líšilo sa poradie cieľov. Tieto zdieľané vstupy z troch rozdaní slúžia na kontrolu mechaník. Obťažnosť pre hráčov sa bude posudzovať v B8 a B9.

| Cieľ útoku | Výhry | Prehry | Remízy |
|---|---:|---:|---:|
| Iba boss | 2 138 | 2 806 | 0 |
| Najskôr obnovený záznam | 2 070 | 2 874 | 0 |

Z 556 874 rozhodnutí bolo 133 696 ukončení ťahu. Druhú fázu zažilo 9 559 tímov. Po 21 769 prechodoch do ďalšieho cyklu neostali staré označenia. Akcia hráča rozhodla o 3 999 výhrach, horenie o 131 a protiútok o 78. Medián bol 13 ťahov, maximum 46.

Samostatná skúška na rozdaní 47 vedie cez 22 celých ťahov. Pri prechode z 85 na 76 HP ostane ohlásený útok v prvej fáze. V 23. ťahu má Aegis 1 HP a boss 6 HP. Po štíte ho dorazí Úderom štítom. Okamžitý koniec ťahu vedie k prehre. Pri štíte a ulti pohltí 15 z 18 bodov poškodenia a odrazí 7, čo vyradí obe strany. Po priamom víťazstve môže v zázname ostať nepoužitá karta, ďalšia akcia je zakázaná. Remízový záznam sa zhodoval po obnovení na všetkých 91 pozíciách vrátane začiatku.

V 9 888 súbojoch prešlo 133 696 odpovedí bossa a 102 obnovení z JSON. Prešlo 768/768 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.5e · Opakovanie šiesteho boja

[Pravidlá](BALANS_2.0.md#b75e)

[Testy](simulations/b7-sas-retry.test.mjs) · [Dávka](simulations/b7-sas-retry-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-sas-retry.test.mjs
node docs/simulations/b7-sas-retry-check.mjs
node docs/simulations/b7-query-retry-check.mjs
```

Na každom zo 14 priechodov sme vybrali jednu zostavu s odmenou a jednu bez nej. Na vyvolanie prehry sme iba ukončovali ťahy. Po výbere jedného z piatich porazených bossov a návrate cez menu sa všetkých 28 opakovaní zhodovalo s pôvodným začiatkom.

Pri 172 výberoch tímu sme porovnali 357 ponúk s priamym vstupom po rovnakej piatej výhre. Všetkých 94 vylepšení, 35 výmen a 78 volieb bez odmeny malo rovnaký náhľad a potvrdenú prvú ruku ako priamy vstup. V 102 prípadoch vznikol alebo zanikol nárok na odmenu. Nezmenili sa staršie výhry ani zdravie. Opätovná kontrola 837 opakovaní Query Architecta prešla. Pri výzvach sme preverili výber a návrat, samotné vyhodnotenie výziev ostáva v B6.

Na 14 priechodoch sa zhodovalo 28 opakovaní a 207 rozhodnutí po zmene zostavy. Prešlo 773/773 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.5f · Výhra nad SAS Necromancerom

[Pravidlá](BALANS_2.0.md#b75f)

[Testy](simulations/b7-sas-win.test.mjs) · [Kontrola každej výhry](simulations/b7-sas-win-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-sas-win.test.mjs
node docs/simulations/b7-sas-win-check.mjs
```

Z dávky B7.5d sme prehrali každý víťazný záznam po uložení do JSON. Pre všetky tri miesta sme osobitne prepočítali obnovu podľa základného maxima a skontrolovali aj zdravie ostatných hrdinov. V 1 437 výhrach prežili všetci, v 1 465 dvaja a v 1 306 jediný hrdina. V 3 491 prípadoch predchádzalo výhre vylepšenie, v 562 výmena a v 155 vstup bez nároku na piatu odmenu.

Pri rozdaní 47 sa Aegis zotavila z 1 na 25 HP. Oracle a Elixir boli vyradené a obnovili sa na 15 a 17 HP. Nexus pribudla s 32 HP. Výmena všetkých troch hrdinov po prehre, návšteva výzvy a následná remíza zachovali rovnaký výsledok ako pri priamom víťazstve s konečnou zostavou. Predčasné vyplatenie, vložené HP a duplicitné udalosti kontrola odmietla.

Vyhodnotili sme 4 208 výhier na siedmich trasách. Prešlo 777/777 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.5g · Druhá kuchynka

[Pravidlá](BALANS_2.0.md#b75g)

[Testy](simulations/b7-second-kitchen.test.mjs) · [Porovnanie možností](simulations/b7-second-kitchen-check.mjs)

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b7-kitchen.test.mjs docs/simulations/b7-second-kitchen.test.mjs
node docs/simulations/b7-second-kitchen-check.mjs
node docs/simulations/b7-kitchen-check.mjs
```

Z výhier v B7.5d sme pre každý zo 14 priechodov vybrali prvú výhru pre každú dosiahnutú kombináciu druhu piatej odmeny a počtu vyradených. Vzniklo 83 výhier, z nich 17 nadviazalo na vylepšenie v prvej kuchynke. Pri každej sme nezávisle zostavili všetkých 84 trojíc. Pri 4 186 zostavách bol jedinou voľbou oddych.

Všetkých 6 972 oddychov obnovilo deväť postáv. Pri 8 380 vylepšeniach vrátane 614 kariet získaných výmenou sme overili presne jednu zmenu v balíčku bez dodatočného liečenia. Náhľad súhlasil s potvrdením. História oboch zastávok, skoršie odmeny a poradie tímu zostali zachované. Prešlo tiež 164 obnovení z JSON.

Samostatná kontrola prvej kuchynky na 343 výhrach pokryla 6 860 zostáv, 8 289 možností vylepšenia a 686 obnovení. V oddelenej kópii s [B6.2h](https://github.com/future255-top/office-nightmare/commit/8d0faa3fce510219755581b86d094739b16b3699) prešlo 1 155/1 155 spoločných testov. Prevzatie B6 zostáva otvorené. Ani jedna z týchto dávok nehodnotí obťažnosť pre hráčov.

Na 83 výhrach sme preverili 6 972 zostáv a 8 380 vylepšení. Prešlo 782/782 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6a · Vstup do siedmeho boja

[Pravidlá](BALANS_2.0.md#b76a)

[Testy](simulations/b7-meeting-entry.test.mjs) · [Dávka](simulations/b7-meeting-entry-check.mjs)

Na 15 skutočných výhrach sme preverili všetkých 84 trojíc v dvoch poradiach, 2 520 oddychov a 3 256 vylepšení. Z predchádzajúcich rozhodnutí sme nezávisle zostavili balík a skontrolovali prvú ruku na rozdaniach 47, 1027 a 1028. V 1 808 vstupoch bojoval zranený hrdina a v 446 prípadoch rozhodlo o prvom cieli poradie pri zhode HP.

Pri Aegis, Nexus a Volt na rozdaní 47 ostáva ruka rovnaká. Po oddychu vedie Aegis so 48 HP. Pri vylepšení Validácie dát má Aegis 25 HP a cieľom sa stáva Nexus s 32 HP.

Kontrolu zopakuje `node docs/simulations/b7-meeting-entry-check.mjs` pri `B4_MODELS=docs/simulations/b4/v21`.

Overili sme 5 776 vstupov na 15 priechodoch vrátane 93 obnovení z JSON. Prešlo 785/785 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.5e1 · Náhľad a potvrdenie ťahu proti SAS Necromancerovi

Simulátor porovná ukončenie ťahu s jednotlivými kartami a ulti, zohľadní prirážku a oddelí ciele obnovených záznamov. Potvrdenie kontroluje pokus aj predošlé akcie.

`compareSas` porovná aktuálny koniec ťahu s jednou ďalšou akciou a odpoveďou. `sasTurn` a `confirmSasMove` v [module šiesteho boja](simulations/b7-sas-turn.mjs) vychádzajú zo záznamu B7.5e. Zobrazené HP zohľadňujú aj liečenie. Hráč sa nedozvie poradie budúcich kariet. Potvrdenie pridá len zvolenú akciu, koniec ťahu treba potvrdiť zvlášť. Pri výbere každého dvanásteho vstupu zo 4 944 sme kontrolovali 8 522 rozhodnutí, z nich 748 pod prirážkou. Z 2 805 možností útoku na záznam by ho 1 960 zničilo. Výhru, prehru aj remízu sme znovu prehrali po jednej akcii.

Na 412 vstupoch prešlo 39 194 porovnaní vrátane 1 236 možností ulti a 267 samostatných potvrdení. Prešlo 789/789 testov simulátora, 198/198 testov hry a tri kontroly kampane.

    node docs/simulations/b7-sas-turn-check.mjs
    node --test docs/simulations/b7-sas-turn.test.mjs

## B7.6b · Karty proti Meeting Puppeteerovi

[Pravidlá](BALANS_2.0.md#b76b)

[Testy](simulations/b7-meeting-cards.test.mjs) · [Dávka](simulations/b7-meeting-cards-check.mjs)

Na rozdaní 47 dali dve karty Aegis jeden hlas. Séria zásahov Volt pridala druhý. Pri ochrane Volt kartou Nexus sa započítala Nexus. Dávka `node docs/simulations/b7-meeting-cards-check.mjs` preverila úvodné ruky a osobitne rovnaké ruky v pripravenej situácii s jedným aktívnym hrdinom. Kontroly Query po oddelení spoločných volieb prešli pre 41 774 zahraní a 120 470 možností.

Na 5 776 vstupoch prešlo 43 766 úvodných akcií. V skúške účasti prešlo 19 748 a správne sa zamietlo 24 018 volieb. Prešlo 793/793 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6c · Prvý cyklus Meeting Puppeteera

[Pravidlá](BALANS_2.0.md#b76c)

Na 15 kampaniach sme zakaždým odohrali prvý cyklus podľa poradia ruky aj s vynechaným hlasovaním. Z 89 272 akcií bolo 10 711 ulti. Poradie sa zmenilo 8 784-krát. Prednosť ďalšieho účastníka obmedzila ponuku v 15 086 rozhodnutiach. Pri 31 878 zásahoch sme overili úľavu 5 bodov. Kontrolovali sme aj ukončenie tretieho ťahu a zákaz ďalšej akcie v staršom formáte.

Druhá vzorka so všetkými šiestimi poradiami každej trojice prešla na 11 kampaniach a troch rozdaniach. Z 11 196 vstupov išlo 5 544 cez oddych a 5 652 cez vylepšenie. Kontrola zahŕňala 3 132 vstupov so zranením a 241 obnovení. Vzorky sa môžu prekrývať.

    node docs/simulations/b7-meeting-orders-check.mjs
    node docs/simulations/b7-meeting-agenda-check.mjs
    node --test docs/simulations/b7-meeting-agenda.test.mjs

Na 5 776 vstupoch prešlo 11 552 prvých cyklov a 34 656 odpovedí. Prešlo 798/798 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6d · Celý súboj s Meeting Puppeteerom

[Pravidlá](BALANS_2.0.md#b76d)

Z každého piateho vstupu B7.6a sme odohrali dva boje. Obe stratégie uprednostnia prvú dostupnú ulti a inak zvolia prvú alebo poslednú dostupnú kartu. Z 1 156 párov získala prvá stratégia 541 a druhá 515 výhier. Ostatné výsledky boli prehry. Ide o kontrolné postupy na zdieľaných trasách, úspešnosť ľudských hráčov zatiaľ nepoznáme.

V 29 120 odpovediach sme overili 8 437 návratov k hlasovaniu. Do druhej fázy postúpilo 2 240 bojov. Pri 389 úplných blokoch námietky sa vynuloval bonus. Na 50 záznamoch sme porovnali celý výsledok po obnove.

Osobitný test na rozdaní 47 dosiahol v 15. ťahu 11 HP Aegis a 1 HP bossa. Priamy zásah vyhrá, ukončenie prehrá a ulti s následným odrazom spôsobí remízu.

    node --test docs/simulations/b7-meeting-fight.test.mjs
    node docs/simulations/b7-meeting-fight-check.mjs

Prešlo 2 312 bojov a 121 789 akcií na siedmich trasách. Prešlo 802/802 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6c1 · Sila útokov a ochrana tímu

Na 5 776 vstupoch prešlo 11 552 prvých cyklov. Pri voľbe prvej alebo poslednej dostupnej karty sa poradie útokov obrátilo 3 008-krát.

[Testy](simulations/b7-meeting-cycle.test.mjs) · [Dávka](simulations/b7-meeting-cycle-check.mjs)

`node docs/simulations/b7-meeting-cycle-check.mjs` pri oboch poradiach uprednostní ulti. Pri každej odpovedi samostatne prepočíta cieľ podľa úvodných HP, silu, blok, stratu HP a bonus námietky. Kontroluje aj stav balíčka, energiu a 60 obnovení z rozhodnutí.

V 34 656 odpovediach prišlo 8 544 bežných poradí a 29 398 znížení sily za účasť. Z 11 552 námietok bolo úplne zablokovaných 864. Na rozdaní 47 chýbali po ochrane Aegis a Volt proti sile 16 presne 2 body štítu. Ochrana Nexus doplnila blok, zabránila bonusu a Aegis začala ďalší ťah s jedným bodom štítu.

Prešlo 804/804 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6e · Opakovanie siedmeho boja

[Pravidlá](BALANS_2.0.md#b76e)

Z každého deviateho vstupu sme ukončovali ťahy bez hry až do prehry. Overili sme 273 návratov po oddychu a 369 po vylepšení. Vzorka obsahovala 53 návštev menu a po 9 výberov každej zo šiestich výziev. Zhodovali sa všetky úvodné ruky, HP, ekonomika a avíza. Samostatne sme prehrali výhru, prehru, remízu a výhru po opakovaní. Na 296 krokoch bolo ponúknutých 1 463 možností okrem konca ťahu. Výsledok po jednej akcii sa zhodoval s prehratím celej postupnosti.

Dva súbežne doplnené testy B7.6c1 prešli samostatne nad rámec sady 807 testov.

    node docs/simulations/b7-meeting-turn-check.mjs
    node docs/simulations/b7-meeting-retry-check.mjs
    node --test docs/simulations/b7-meeting-retry.test.mjs

Prešlo 642 opakovaní a 296 samostatných potvrdení. Všetkých 296 opakovaných potvrdení bolo odmietnutých. Prešlo 807/807 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6d1 · Tri konce v šestnástom ťahu

Na 15 trasách prešlo 11 552 súbojov a 604 164 krokov. V samostatnej skúške sa tá istá uložená pozícia skončila výhrou, prehrou alebo remízou podľa ďalšieho rozhodnutia.

[Rozdanie 47](simulations/b7-meeting-turn16.mjs) · [Testy](simulations/b7-meeting-turn16.test.mjs) · [Dávka](simulations/b7-meeting-paths-check.mjs)

Po oddychu nastúpili Chronos, Elixir a Aegis. V 16. ťahu zostala Aegis so 6 HP proti 8 HP bossa. Štít a útok ukončili boj výhrou ešte pred odpoveďou. Pri ukončení ťahu tím prehral. Po útoku mal boss 2 HP. Ulti Aegis zachytila 8 zo 16 bodov a vrátila 4. Aegis aj boss padli. Náhľad správne predpovedal remízu a nezmenil stav.

`node docs/simulations/b7-meeting-paths-check.mjs` overí dva pevné spôsoby hrania s prednosťou ulti na 5 776 vstupoch. Prvá dostupná karta priniesla 2 752 výhier a 3 024 prehier. Posledná dostupná priniesla 2 625 výhier a 3 151 prehier. Remíza v tejto dávke nenastala. Rozdiely nehodnotia obťažnosť pre hráča.

V 144 300 odpovediach bolo 1 254 začiatkov ťahu presne na 76 HP, 748 vynulovaní kladného bonusu a 3 379 úspešných hlasovaní posledného hrdinu. Druhú fázu zažilo 11 188 tímov. Medián bol 12 ťahov, maximum 36. Po načítaní sa zhodlo 119 koncových stavov.

Prešlo 812/812 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6f · Výhra nad Meeting Puppeteerom

[Pravidlá](BALANS_2.0.md#b76f)

Na všetkých výhrach z B7.6d sme nezávisle prepočítali 41 563 obnovených HP. Celá trojica prežila 434-krát, dvaja hrdinovia 324-krát a jediný 298-krát. Pred 508 výhrami tím v kuchynke oddychoval a pred 548 vylepšil kartu. Predchádzajúce nákupy ani dve rozhodnutia v kuchynkách sa nezmenili.

Po každej výhre sme preverili dve zostavy. Pri úplnom vystriedaní tímu nevznikol nárok na kartu. V prvej dostupnej zostave s novým hrdinom a prvým preživším sme preverili všetkých 5 244 ponúk. V 34 prípadoch už pokračujúci účastníci mali doplnkovú kartu a všetky tri karty na II. Potvrdenie bez nákupu prešlo bez zmeny histórie. Počet sa vzťahuje na tento výber zostáv.

Na rozdaní 47 sa Aegis zotavila z 11 na 30 HP, Aurora a Volt odišli na lavičku a Nox nastúpila s 27 HP. Overili sme aj odmietnutie druhej odmeny, podvrhnutého zdravia a záchrany po prehre.

    node --test docs/simulations/b7-meeting-win.test.mjs
    node docs/simulations/b7-meeting-win-check.mjs

Na siedmich trasách prešlo všetkých 1 056 výhier a kontrola 5 244 možností odmeny. Prešlo 816/816 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.6e1 · Návrat k pôvodnej zostave

V 30 scenároch po dvoch prehrách sa pôvodný tím vrátil s rovnakými HP a kartami. Prešlo všetkých 60 kontrol zmien zostavy aj návraty zo šiestich výziev.

[Testy](simulations/b7-meeting-revision.test.mjs) · [Dávka](simulations/b7-meeting-revision-check.mjs)

`node docs/simulations/b7-meeting-revision-check.mjs` na každej z 15 ciest overí oddych aj vylepšenie. Po prehre nasleduje návšteva výzvy, návrat, zmena tímu, druhá prehra a obnova pôvodného tímu. Každá zo šiestich výziev prišla na rad päťkrát. V deviatich scenároch sa pri zmene tímu zmenila aj vylepšená karta. Každý náhľad sa zhodoval s nasledujúcim bojom. Počas návratu sa obnovili pôvodné karty, HP, zranenia aj účtovanie.

B5 uchováva HP pred úhradou pre pôvodnú trojicu. Po oddychu nastupujú náhradníci už vyliečení. Pri porovnaní s čerstvým výberom preto dávka samostatne kontroluje `transfer.before` pre prichádzajúcich náhradníkov. Na rozdaní 47 mala Aurora pred oddychom 17 HP a pri neskoršom príchode z lavičky 34 HP.

Ďalší test spája dve odlišné remízy odrazom, prehru, návštevu šiestej výzvy, zmenu zostavy a výhru. Zo štvorice pokusov sa do vyhodnotenia posunie len posledný. Staré potvrdenie ani príkaz pridaný za koniec pokusu neprejdú.

V samostatnej kópii so súbormi [B6](https://github.com/future255-top/office-nightmare/tree/8d0faa3fce510219755581b86d094739b16b3699/docs/simulations/b6) prešlo 1 192 z 1 192 testov vrátane spoločných kontrol. Vetva B6 ostáva oddelená.

Prešlo 819/819 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7a · Vstup do ôsmeho boja

[Pravidlá](BALANS_2.0.md#b77a)

Na 16 výhrach a troch rozdaniach sme preverili 2 640 usporiadaní zostáv, 3 622 vylepšení II, 3 604 výmen a 1 246 vstupov bez oprávnenej karty. Pri týchto vstupoch sme našli 126 výskytov pokračujúceho hrdinu so všetkými tromi kartami na II vrátane doplnkovej. V 386 vstupoch bol zranený hrdina. Po načítaní 31 záznamov sa zhodoval celý vstup.

Pri rozdaní 47 nastúpili Aegis s 30 HP, Nox s 27 HP a Chronos s 32 HP. Prvý útok za 16 mieril na Chronosa. Výmena karty nemení jej fyzickú pozíciu.

    node docs/simulations/b7-auditor-entry-check.mjs
    node --test docs/simulations/b7-auditor-entry.test.mjs

Prešlo 8 472 vstupov do ôsmeho boja na siedmich trasách. Prešlo 823/823 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7b · Karty proti Grand Auditorovi

[Pravidlá](BALANS_2.0.md#b77b)

Preverili sme všetky použiteľné akcie na úvodných rukách zo vzorky B7.7a. Obsahovala 34 rôznych kariet, 31 580 volieb s druhým parametrom, 4 697 zahraní vymenených kariet a 7 061 zahraní na úrovni II. Kontrolovali sme vlastníka, históriu, počet rôznych schopností a nemennosť pôvodnej ruky. Osobitne sme nastavili plné nabitie na kontrolu jediného zápisu ulti. Testy odmietli podvrhnuté zistenia a nedostupné akcie.

    node docs/simulations/b7-auditor-cards-check.mjs
    node --test docs/simulations/b7-auditor-cards.test.mjs

Prešlo 62 816 zahraní kariet na 8 472 úvodných rukách. Prešlo 827/827 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7a1 · Komu patrí siedma odmena

Náhľad pred ôsmym bojom rozlíši oprávneného víťaza, plne vylepšeného hrdinu, náhradníka a práve zachráneného hrdinu.

[Náhľad](simulations/b7-auditor-review.mjs) · [Testy](simulations/b7-auditor-review.test.mjs) · [Dávka](simulations/b7-auditor-review-check.mjs)

`prepareAuditor(meeting).review(team)` zobrazí HP, limit, presuny HP, vybavené karty a ponuky pre každého člena pred potvrdením. Ruka a poradie doberania ostávajú skryté. Pri potvrdení sa ponuka znova overí.

`node docs/simulations/b7-auditor-review-check.mjs` porovnal 2 640 náhľadov s 8 472 vstupmi. Odmena bola povinná v 1 394 zostavách. V 1 120 prípadoch nebol v zostave žiaden účastník predošlej výhry a v 126 mali všetci pokračujúci hrdinovia vyčerpané vylepšenia. Zhodovali sa aj životy a limity pri 196 výskytoch zraneného hrdinu.

Prešlo 829/829 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7c · Prvý cyklus Grand Auditora

[Pravidlá](BALANS_2.0.md#b77c)

Dva pevné postupy na 8 472 vstupoch zahŕňali 205 223 akcií vrátane ukončení ťahu. Samostatný prepočet našiel 1 560 opakovaní. Tím splnil podmienku troch schopností 8 915-krát. Štíty sa skutočne zmenšili v 3 451 útokoch celkom o 41 309 bodov. Zosilnená správa prišla 1 551-krát.

Na rozdaní 47 po zahraní `a` v prvom ťahu a vynechaní druhého sa pri poradí `a`, `Nox-0`, `Nox-2` zvýšila sila správy na 22. Presun `a` na koniec znížil silu na 18 pri rovnakej energii a rovnakých HP bossa.

    node docs/simulations/b7-auditor-cycle-check.mjs
    node --test docs/simulations/b7-auditor-cycle.test.mjs

Prešlo 16 944 prvých cyklov a 50 832 odpovedí bossa. Prešlo 833/833 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7b1 · Pamäť posledných dvoch schopností

Pri každej dostupnej akcii simulátor ukáže, či zopakuje jednu z posledných dvoch schopností, či pribudne zistenie a koľko rôznych schopností ešte chýba.

[Náhľad](simulations/b7-auditor-history.mjs) · [Testy](simulations/b7-auditor-history.test.mjs) · [Dávka](simulations/b7-auditor-history-check.mjs)

`inspectHand` prepočíta legálne voľby z aktuálnej ruky a energie. `inspectAbility` oddelí opakovanie od prírastku zistení. Schopnosť z predošlého ťahu môže byť prvou rôznou schopnosťou v tomto ťahu. Po dosiahnutí limitu troch zistení sa ďalšie opakovanie stále rozpozná. Pri rozhodujúcom údere už náhľad nehlási čakajúci útok. Výstup neobsahuje poradie ďalšieho rozdania.

`node docs/simulations/b7-auditor-history-check.mjs` preveril na 446 rukách s pripravenou dvojicou kľúčov a nabitou ulti 13 974 možností. Z toho bolo 4 014 možností ulti, 4 092 opakovaní a 1 364 opakovaní pri plnom limite. Ide o cielenú kontrolu hraníc, skutočný priebeh boja má vlastný záznam.

Prešlo 836/836 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7d · Celý súboj s Grand Auditorom

[Pravidlá](BALANS_2.0.md#b77d)

Z každého štvrtého vstupu B7.7a sme prehrali dve taktiky. Obe používajú prvú dostupnú ulti, inak prvú alebo poslednú dostupnú kartu. Z 2 118 párov získala prvá 175 výhier (8,3 %) a druhá 82 (3,9 %). Ostatné výsledky boli prehry. Vzorka obsahuje príbuzné vstupy, taktiky cielene nepredchádzajú opakovaniam. Obťažnosť ostáva na posúdenie v B8.5.

V 38 896 odpovediach bolo 8 301 opakovaní. Do druhej fázy sa dostalo 3 484 bojov. Presnú hranicu 84 HP sme overili pri 308 odpovediach, limit troch zistení pri 713. Osobitne sme na rozdaní 47 dosiahli v 21. ťahu 1 HP Aegis a 8 HP bossa. Priamy zásah po dvoch štítoch vyhrá, okamžitý koniec prehrá a štít s ulti odrazí 8 bodov pri remíze.

Samostatne prešli aj tri súbežne pridané testy pamäte B7.7b1 nad rámec sady 837 testov.

    node docs/simulations/b7-auditor-fight-check.mjs
    node --test docs/simulations/b7-auditor-fight.test.mjs

Prešlo 4 236 súbojov, 158 404 akcií a 64 obnovení na siedmich trasách. Prešlo 837/837 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7e · Opakovanie ôsmeho boja

[Pravidlá](BALANS_2.0.md#b77e)

Z každého trinásteho vstupu sme ukončovali ťahy bez hry až do prehry. Overili sme 285 opakovaní po vylepšení, 270 po výmene a 97 po prázdnej voľbe vrátane 54 návštev menu a 55 výberov výziev. Zhodoval sa celý úvodný stav a ekonomika.

Výhru, prehru, remízu a výhru po opakovaní sme prehrali aj po jednotlivých akciách. V 411 krokoch bolo ponúknutých 1 942 možností okrem ukončenia ťahu. Samostatný test po dvoch prehrách obnovil zostavu, vrátil pôvodnú odmenu a skontroloval celý balík.

    node docs/simulations/b7-auditor-turn-check.mjs
    node docs/simulations/b7-auditor-retry-check.mjs
    node --test docs/simulations/b7-auditor-retry.test.mjs

Prešlo 652 opakovaní a 411 samostatných potvrdení. Všetkých 411 duplicitných potvrdení bolo odmietnutých. Prešlo 844/844 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7c1 · Poradie kariet v prvom cykle

Simulátor porovná poradia dvoch alebo troch zvolených akcií pri rovnakých cieľoch. Na rozdaní 47 rozhoduje neskorší útok Chronosa o prežití Aegis.

[Porovnanie](simulations/b7-auditor-orders.mjs) · [Testy](simulations/b7-auditor-orders.test.mjs) · [Dávka](simulations/b7-auditor-orders-check.mjs)

`compareAuditorOrders` preverí každú platbu aj cieľ v príslušnom poradí. Výsledkom sú dokončené postupy a počet nedostupných poradí. Budúca ruka ostáva skrytá. Záznam rozhodnutí sa nemení.

Na rozdaní 47 po prvej Absolútnej hodnote a dvoch ukončeniach ťahu znamená jej okamžité zopakovanie silu správy 22 a pád Aegis. Ak najprv zahrá Nox dve iné schopnosti, sila klesne na 18. Aegis ostanú 4 HP pri rovnakej energii a rovnakom poškodení bossa.

`node docs/simulations/b7-auditor-orders-check.mjs` preveril 1 107 ťahov z 369 vstupov. Z prvých ponúknutých akcií vzniklo 5 258 dokončiteľných a 384 nedostupných poradí. V 60 ťahoch sa medzi poradiami líšili výsledné HP tímu. V tejto vzorke sa sila útoku ani počet preživších nezmenili. Hraničný príklad z rozdania 47 je osobitný test.

Prešlo 848/848 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7f · Výhra nad Grand Auditorom

[Pravidlá](BALANS_2.0.md#b77f)

Pred opravou spoločný výber po ôsmej výhre skončil chybou „Neplatný počet záchran“. Po oprave sme pri všetkých výhrach na siedmich trasách skontrolovali desať hrdinov, 12 250 obnovených HP a históriu kariet. Celá trojica prežila 23-krát, dvaja 62-krát a jeden 172-krát. Pred 177 výhrami bolo vylepšenie, pred 31 výmena a pred 49 prázdna voľba.

V každom prípade sme overili plne vystriedanú zostavu bez nákupu a prvú možnú trojicu s prvým preživším. Z týchto trojíc malo 220 aspoň jednu možnosť odmeny. Každú možnosť sme potvrdili oddelene a skontrolovali číslo odmeny 8, vlastníka, predošlé výhry a číslo ďalšieho pokusu 9. Skúška končí pred modelom deviateho bossa. Samostatný test s pripraveným výsledkom deviateho boja otvoril tretiu kuchynku so 120 trojicami. Samotný deviaty boj ešte nebol prehratý.

Samostatne prešli aj štyri súbežne pridané testy poradia kariet B7.7c1 nad rámec sady 848 testov.

    node --test docs/simulations/b7-auditor-win.test.mjs
    node docs/simulations/b7-auditor-win-check.mjs

Prešlo všetkých 257 výhier zo vzorky B7.7d a 1 044 samostatných potvrdení odmeny. Prešlo 848/848 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7d1 · Dôsledky poradia v celom súboji

V 29 z 1 683 skúmaných ťahov sa pri rovnakých zvolených akciách zmenil počet preživších podľa poradia. Náhľad rozlišuje blok, odobratý štít a odraz.

[Postupy](simulations/b7-auditor-orders.mjs) · [Testy](simulations/b7-auditor-sequence.test.mjs) · [Dávka](simulations/b7-auditor-sequence-check.mjs)

`previewAuditorSequence` ukáže dôsledok ukončenia ťahu po nula až troch rôznych akciách z aktuálnej ruky alebo ulti. `compareAuditorFightOrders` porovná úplné poradia vo všetkých fázach. Ak karta ukončí boj skôr, samostatne možno skúsiť kratší postup. Staršie `compareAuditorOrders` zachováva hranicu prvého cyklu aj pôvodné výstupné polia.

V 21. ťahu na rozdaní 47 má Aegis 1 HP a boss 8 HP. Po `g` a ulti sa odrazí 7, boss prežije s 1 HP. Pri `v` na Aegis a ulti sa odrazí 8 a nastane remíza. Samotné `d` vyhrá bez ďalšej odpovede.

`node docs/simulations/b7-auditor-sequence-check.mjs` preveril 8 662 možností na 181 súbojoch zo siedmich trás. Z 1 683 ťahov prebehlo 343 v druhej fáze. Poradie zmenilo silu útoku v 185 a HP tímu v 126 ťahoch. Pri pôvodnom poradí štíty pohltili 8 863 bodov a boss odobral ďalších 646. Výber prvých najviac troch akcií s prednosťou ulti skončil 7 výhrami a 174 prehrami. Dávka slúži na kontrolu správnosti náhľadov. Na hodnotenie obťažnosti treba samostatné stratégie B8.

Prešlo 855/855 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.7e1 · Náhľad po obnovení pokusu

Porovnanie poradí vychádza z aktuálneho pokusu a umožní potvrdiť vždy len jednu akciu. Po opakovaní nemožno použiť potvrdenie zo starého pokusu.

[Náhľad](simulations/b7-auditor-turn.mjs) · [Testy](simulations/b7-auditor-plan.test.mjs) · [Dávka](simulations/b7-auditor-plan-check.mjs)

`auditorPlan(record,moves)` načíta zaplatený pokus, zobrazí históriu, výsledok okamžitého ukončenia ťahu a pokiaľ sú vybrané akcie, aj ich uskutočniteľné poradia. Náhľad nevytvára udalosti v kampani. `confirmAuditorMove` overí aktuálny pokus a postupnosť akcií. Po potvrdení treba ďalšie poradie odvodiť z novej pozície. Pri prehre, výzve a čakajúcej výhre nie je dostupné potvrdenie. Remíza začína s čistou históriou.

`node docs/simulations/b7-auditor-plan-check.mjs` preveril výhru, remízu, prehru a následnú výhru po návrate zo siedmej výzvy. V 411 krokoch sa s pôvodným náhľadom zhodlo 1 942 dostupných volieb. Všetkých 411 duplicitných potvrdení bolo zamietnutých. Po obnovení sa zhodoval úplný priebeh každého zo štyroch záznamov. Opakovaná kontrola prvého cyklu po rozšírení na celý súboj potvrdila rovnakých 5 258 dokončených poradí.

V samostatnej kópii so súbormi [B6](https://github.com/future255-top/office-nightmare/tree/8d0faa3fce510219755581b86d094739b16b3699/docs/simulations/b6) prešlo všetkých 1 231 testov vrátane spoločných kontrol. Vetva B6 ostáva oddelená.

Prešlo 858/858 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8a · Vstup do deviateho boja

[Pravidlá](BALANS_2.0.md#b78a)

Na 17 výhrach sme preverili 2 200 usporiadaní zostáv, 1 970 vylepšení II, 1 728 výmen a 1 358 vstupov bez oprávnenej karty. V 1 900 vstupoch bol zranený hrdina. Všetkých 26 obnovení zachovalo aj rozloženie kópie. Pri rozdaní 47 nastúpili Aegis s 25 HP, Nox s 27 HP a Chronos s 32 HP. Správne označenie tretej pozície znížilo útok na Chronosa z 21 na 16. Tri súbežne pridané testy plánovania auditu prešli aj samostatne.

    node docs/simulations/b7-hallucination-entry-check.mjs
    node --test docs/simulations/b7-hallucination-entry.test.mjs

Prešlo 5 056 vstupov na siedmich trasách. Prešlo 859/859 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8b · Karty proti Hallucination Engine

[Pravidlá](BALANS_2.0.md#b78b)

Pri 37 rôznych kartách sme preverili 15 294 výberov cieľa alebo parametra, 3 200 použití vymenených kariet a 4 647 kariet na II. Boss si zapamätal útok v 12 478 prípadoch. Pripravené stavy preverili odolnosť, príplatok, zľavu a ulti pred prvou kartou. Záznam B7.8b ešte neumožňuje ukončiť ťah.

    node docs/simulations/b7-hallucination-cards-check.mjs
    node --test docs/simulations/b7-hallucination-cards.test.mjs

V 5 056 rukách prešlo 35 330 samostatných zahraní. Prešlo 866/866 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8c · Prvý cyklus ilúzií

[Pravidlá](BALANS_2.0.md#b78c)

Pri prvom poradí sme vyriešili 5 056 odrazov, pri opačnom sme rovnaký počet vynechali. Sú to kontroly pravidiel s rôznym poradím kariet. Zo 125 421 rozhodnutí sme overili aj prenos 15 627 naučených kľúčov, zaplatenie príplatku v 10 112 ťahoch a rovnaký počet nových odrazov. Kontrola celého cyklu odhalila a následne overila opravu chýbajúceho importu v testovacej voľbe cieľa.

    node docs/simulations/b7-hallucination-cards-check.mjs
    node docs/simulations/b7-hallucination-cycle-check.mjs
    node --test docs/simulations/b7-hallucination-cycle.test.mjs

Prešlo 10 112 cyklov a 30 336 odpovedí bossa. Prešlo 870/870 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8d · Celý súboj s Hallucination Engine

[Pravidlá](BALANS_2.0.md#b78d)

Z každého štvrtého vstupu na siedmich trasách vznikli dva behy s rovnakou politikou výberu kariet. Pri vyriešení všetkých odrazov prišlo 121 výhier a 1 143 prehier, pri vynechaní 13 výhier a 1 251 prehier. Ide o jednoduchý automat a závislé vzorky. Výsledok neurčuje obtiažnosť pre hráčov. Bez ladenia.

Z 24 728 odpovedí prišlo 148 presne na hranici 88 HP. V osobitnom zázname na začiatku rozhodovania v 13. ťahu mala Aegis 7 HP a boss 11 HP. Po vyriešení odrazu priniesol koniec ťahu prehru, `d` a ulti remízu, `A`, `d` a ulti výhru.

    node --test docs/simulations/b7-hallucination-fight.test.mjs
    node docs/simulations/b7-hallucination-fight-check.mjs

Prešlo 2 528 súbojov, 1 785 dvojitých odrazov a 38 obnovení. Prešlo 873/873 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8e · Opakovanie deviateho boja

[Pravidlá](BALANS_2.0.md#b78e)

Každý 37. vstup sme nechali prehrať s vynechanou hádankou. Zopakovali sme 51 vylepšení, 51 výmen a 35 štartov bez oprávnenej karty. Pri 11 návratoch z menu a 12 návratoch cez výzvy sa zachovala ekonomika a pôvodný vstup vrátane odrazu. Osobitne prešla remíza, zmena trojice, návrat k pôvodnej odmene a odmietnutie dvojitého potvrdenia.

    node --test docs/simulations/b7-hallucination-retry.test.mjs
    node docs/simulations/b7-hallucination-retry-check.mjs

Prešlo 137 opakovaní po prehre vrátane návštev každej z ôsmich výziev. Prešlo 877/877 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8f · Výhra nad Hallucination Engine

[Pravidlá](BALANS_2.0.md#b78f)

V 125 víťazných pokusoch padli dvaja hrdinovia, v ôsmich jeden a v jednom prežili všetci traja. Tímom sa spolu obnovilo 6 621 HP. Výsledky pochádzajú z jednoduchej stratégie B7.8d. Pomer padlých zaznamenať pre neskoršie porovnanie B8.5.

V samostatnom zázname po výhre odrazom sa Aegis zotavila zo 7 na 28 HP. Nexus a Chronos získali po 16 HP so zranením. Remíza ani opakované potvrdenie nepriniesli druhú odmenu.

    node --test docs/simulations/b7-hallucination-win.test.mjs
    node docs/simulations/b7-hallucination-win-check.mjs

Prešlo všetkých 134 víťazných záznamov zo siedmich trás. Prešlo 880/880 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.8g · Tretia kuchynka

[Pravidlá](BALANS_2.0.md#b78g)

V 13 kampaniach sme vybrali 31 výhier podľa druhu ôsmej odmeny a počtu preživších. V každej sme prešli všetkých 120 trojíc. Pri 3 047 zostavách bol k dispozícii iba oddych. Z 1 559 vylepšení sa 315 týkalo doplnkových kariet. V 18 prípadoch už skoršia kuchynka zapísala vylepšenie. Náhľad a potvrdenie sa zhodovali. Po oprave kontroly poradia polí prešlo aj obnovenie záznamov oboch druhov voľby.

    node docs/simulations/b7-third-kitchen-check.mjs
    node --test docs/simulations/b7-third-kitchen.test.mjs

V 3 720 zostavách sme overili 3 720 oddychov, 1 559 vylepšení a 57 obnovení. Prešlo 885/885 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9a · Vstup do finále

[Pravidlá](BALANS_2.0.md#b79a)

V 14 priebehoch bolo 3 360 štartov po oddychu a 1 382 po vylepšení. V 630 štartoch pretrvávalo zranenie. V 484 prípadoch mali viacerí hrdinovia najvyššie HP. Pri rozdaní 47 nastupuje Aegis po oddychu s 48 HP. Po vylepšení má 28 HP a cieľom je Oracle s 30 HP.

    node --test docs/simulations/b7-corporate-entry.test.mjs
    node docs/simulations/b7-corporate-entry-check.mjs

Na siedmich trasách sme preverili 4 742 štartov a 78 obnovení. Prešlo 888/888 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9b · Karty proti Corporate Nightmare

[Pravidlá](BALANS_2.0.md#b79b)

Pri 34 rôznych kartách sme preverili 15 791 zadaných cieľov alebo parametrov, 2 591 výmen a 4 685 vylepšených kariet. V 23 355 prípadoch sa zmenila zapamätaná pozícia. Zmena poradia Volt a Oracle zmenila cieľ pri rovnakom zdraví, štítoch a zostatku energie.

    node --test docs/simulations/b7-corporate-cards.test.mjs
    node docs/simulations/b7-corporate-cards-check.mjs

V 4 742 rukách sme preverili 34 141 zahraní. Prešlo 892/892 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9a1 · Oddych alebo vylepšenie pred finále

Náhľad tretej kuchynky ukáže obnovu HP, limity, vylepšenú kartu a prvý cieľ Ľudskej chyby. Voľba zmenila prvý cieľ v 477 z 3 600 skúmaných zostáv vrátane opačného poradia.

[Náhľad](simulations/b7-corporate-kitchen.mjs) · [Testy](simulations/b7-corporate-kitchen.test.mjs) · [Dávka](simulations/b7-corporate-kitchen-check.mjs)

`finalKitchen(log).compare(team)` porovná dostupné možnosti ešte pred rozdaním. Nezverejní budúcu ruku ani nevytvorí pokus. Pri rovnakom tíme Aegis, Nox a Hex na rozdaní 47 je po oddychu prvým cieľom Aegis so 48 HP. Pri vylepšení má Aegis 28 HP a cieľom je Hex s 29 HP.

`node docs/simulations/b7-corporate-kitchen-check.mjs` preveril 4 982 vstupov z 15 vyhraných kampaní po deviaty boj vrátane dodatočného rozdania 1027. Z 3 600 výberov bol 2 954-krát možný iba oddych. V 630 vstupoch zostalo zranenie a v 350 prípadoch sa vylepšila doplnková karta. Počty sú vlastnosti testovacej vzorky.

Prešlo 174/174 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9c · Prvý cyklus finále

[Pravidlá](BALANS_2.0.md#b79c)

Dve jednoduché poradia výberu kariet nechali pri Prepočte rizika 63 útokov na jedného a 9 421 plošných útokov. Protokol bol prerušený 2 748-krát, z toho 273-krát presne pri strate 18 HP. V 6 736 prípadoch vznikol štít. Výber vždy míňal dostupné karty, preto pomer útokov nemožno preniesť na hráčov.

    node docs/simulations/b7-corporate-cycle-check.mjs
    node --test docs/simulations/b7-corporate-cycle.test.mjs

V 9 484 cykloch sme preverili 28 452 odpovedí bossa. Prešlo 899/899 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9b1 · Koho si boss zapamätá

Pri Ľudskej chybe náhľad oddeľuje autora poslednej akcie, zapísaného hrdinu a skutočný cieľ útoku. Po presmerovaní môže Aegis prevziať zásah za iného hrdinu.

[Voľby](simulations/b7-corporate-signature.mjs) · [Testy](simulations/b7-corporate-signature.test.mjs) · [Dávka](simulations/b7-corporate-signature-check.mjs)

`signatureChoices` vyhodnocuje aktuálne avízo pri každej dostupnej karte a ulti. Nevykonáva odpoveď bossa. Na rozdaní 47 po presmerovaní Aegis ochráni Volt štítom Oracle. Boss si zapíše Volt, cieli na Aegis s 11 bodmi štítu a Oracle má 6 bodov štítu. Pri smrteľnom zásahu už nezobrazuje cieľ.

`node docs/simulations/b7-corporate-signature-check.mjs` preveril 45 449 možností zo 4 742 úvodných pozícií vrátane 11 308 možností po presmerovaní. Cieľ sa oproti aktuálnemu avízu zmenil 23 355-krát a 8 166-krát sa líšil od zapísaného hrdinu. Kontrolovalo sa aj zachovanie pôvodného stavu.

Prešlo 181/181 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9d · Celý súboj s Corporate Nightmare

[Pravidlá](BALANS_2.0.md#b79d)

Každý štvrtý vstup sme prehrali dvakrát s rovnakou politikou kariet. Pri spoločnej obrane prišlo 196 výhier, pri voľbe hrdinu s najvyššími HP 201 z 1 186 behov. V každej skupine sa dvere otvorili 951-krát. Ide o kontrolu mechaniky, nie o odhad úspešnosti ľudí. Pri 374 odpovediach mal boss na začiatku presne 96 HP.

V osobitnom priebehu mali Aegis aj boss v 29. ťahu po 7 HP. Koniec ťahu znamenal prehru, ulti a `d` remízu, `v` na seba, `d` a ulti výhru. Samostatne prešli aj tri doplnené testy B7.9b1.

    node docs/simulations/b7-corporate-fight-check.mjs
    node --test docs/simulations/b7-corporate-fight.test.mjs

V 2 372 súbojoch sme overili 1 902 prechodov do druhej fázy a 36 obnovení. Prešlo 904/904 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9c1 · Posledná energia a Ochranný protokol

Simulátor ukáže, kedy sa po zahraní ďalšej akcie zmení útok na plošný. V prvom cykle preverí aj prerušenie protokolu jednou alebo dvoma viditeľnými akciami.

[Rozhodnutia](simulations/b7-corporate-tactics.mjs) · [Testy](simulations/b7-corporate-tactics.test.mjs) · [Dávka](simulations/b7-corporate-tactics-check.mjs)

`compareRisk` porovná ukončenie ťahu s každou dostupnou akciou. `protocolOptions` oddelí prerušenie od výhry, započíta jednu dávku horenia a nevyužíva skryté karty z budúceho doberania. Keď stačí okamžité ukončenie, ďalšie akcie už nehľadá.

Na rozdaní 47 po presmerovaní na Aegis, útoku Volt a ukončení prvého ťahu nasledujú `d` a `Volt-1`. Pri ponechaní jednej energie stratí Volt 14 HP. Po štíte na Aegis stratia Oracle a Volt po 8 HP a ďalší bonus KPI stúpne na 2. V nasledujúcom ťahu dokáže Volt prerušiť protokol pomocou ulti alebo dvojice `Volt-0` a `Volt-1` v oboch poradiach.

`node docs/simulations/b7-corporate-tactics-check.mjs` preveril 5 461 volieb pri Prepočte rizika, vrátane 1 056 prechodov na plošný útok. Pri 250 protokoloch preveril 14 834 postupov. V 38 prípadoch stačila jediná akcia, v 115 bola potrebná dvojica a v 97 sa prerušenie v danom rozsahu nenašlo.

Prešlo 189/189 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9e · Opakovanie finále

[Pravidlá](BALANS_2.0.md#b79e)

Každý 39. vstup sme prehrali bez zásahov. Zopakovali sme 86 štartov s oddychom a 36 s vylepšením. Prešlo desať návratov z menu aj jedenásť návratov cez výber výzvy vrátane všetkých deviatich predošlých bossov. Preverili sme navigáciu B5. Plnenie úloh B6 má vlastnú vetvu. Samostatne prešli aj tri doplnené testy B7.9c1.

    node docs/simulations/b7-corporate-retry-check.mjs
    node --test docs/simulations/b7-corporate-retry.test.mjs

Všetkých 122 opakovaní obnovilo pôvodnú zostavu a rozdelenie kariet. Prešlo 913/913 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9f · Výhra vo finále a uzavretie kampane

[Pravidlá](BALANS_2.0.md#b79f)

Z párov B7.9d sme znova prehrali každý víťazný záznam od Hydry. Pri prvej záchrane Elixir bolo 191 výhier, Oracle 20, Hex 27, Aurora 61, Volt 41, Nexus 25 a Nox 32. Vstupy sú zastúpené nerovnomerne, preto počty neurčujú poradie trás. Po oddychu prišlo 358 výhier, po vylepšení 39. V 364 prípadoch ostal stáť jeden hrdina a v 33 dvaja. Vplyv stratégie a odmien patrí do B8.

Každý priebeh zachoval desať výhier, sedem rôznych záchran a tri kuchynky. Pokračovanie a druhú odmenu finále odmietlo. Osobitne sme overili zmenu zostavy po prehre, návrat k pôvodnej trojici, remízu a odmietnutie dodaných HP či neúplnej histórie.

    node --test docs/simulations/b7-corporate-win.test.mjs
    node docs/simulations/b7-corporate-win-check.mjs

Overili sme 397 víťazstiev zo všetkých siedmich trás, bez ďalšej odmeny po desiatom boji. Prešlo 920/920 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9d1 · Poradie obrany pri Druhých dverách

Náhľad porovná obranu tímom a jednotlivými hrdinami, aj keď kartu či ulti zahráme pred výberom obrany alebo po ňom.

[Voľby](simulations/b7-corporate-door.mjs) · [Testy](simulations/b7-corporate-door.test.mjs) · [Dávka](simulations/b7-corporate-door-check.mjs) · [Priebeh](simulations/b7-corporate-door-fixture.mjs)

`doorPlans` rozlíši zvoleného obrancu a skutočný cieľ, vypíše štíty, zablokované poškodenie a životy po údere. Pri smrteľnej karte alebo dohorení už nežiada zbytočný výber. V kontrolnom šiestom ťahu prežije Aegis s 3 HP, keď najprv prevezme obranu a potom jej Nox dá Úkryt. Opačné poradie ju nechá s 0 HP.

Z každej trinástej štartovej možnosti vznikla vzorka 365 pokusov. Pri rovnakom postupe sme sa 292-krát dostali k dverám a overili 11 277 vetiev. Z 5 205 dvojíc s rovnakou akciou a obranou malo 19 rozdielne HP, z toho tri aj rozdielny počet padlých. Ďalších 76 vetiev z kontrolného boja je mimo vzorky. Frekvencie platia iba pre túto stratégiu.

Prešlo 202/202 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B7.9e1 · Náhľad finále po obnovení pokusu

Po obnovení pokusu vychádza náhľad z potvrdených krokov. Zohľadní aj ďalšie cykly po Druhých dverách a po zmene zostavy ponúkne akcie nového tímu.

[Náhľad](simulations/b7-corporate-plan.mjs) · [Testy](simulations/b7-corporate-plan.test.mjs) · [Celý priebeh](simulations/b7-corporate-plan-check.mjs)

`corporatePlan(record)` prehrá históriu pokusu raz. Doplní porovnanie kariet o aktuálny cieľ, riziko pri poslednej energii, prerušenie protokolu alebo možnosti obrany pri dverách. Výpočet rizika a protokolu už pokrýva aj ďalšie cykly oboch fáz. `confirmCorporateMove` stále prijme iba jeden krok. Po ňom treba vyhodnotiť aktuálny stav znova. Pri prehre, výzve a uzatváraní výhry je náhľad bez dostupných akcií.

Na rozdaní 47 sme prešli spoločnú cestu po 29. ťah a všetky tri konce. V 126 krokoch sa náhľad zhodoval s `corporateTurn` a opakované potvrdenie bolo vždy odmietnuté. Jednotlivé kroky aj hromadné prehratie vrátili rovnakú históriu pokusov. Po výhre súhlasili aj záverečné HP pred obnovou. Overili sme aj zmenu zostavy, návrat z deviatej výzvy a obe poradia Úkrytu. Opakovanie merania z B7.9c1 zachovalo výsledok v 250 prvých cykloch.

V samostatnej kópii s 44 súbormi simulátora z [B6](https://github.com/future255-top/office-nightmare/tree/8d0faa3fce510219755581b86d094739b16b3699/docs/simulations/b6) prešlo 1 299 z 1 299 testov vrátane spoločného základu. Vetva B6 zostala samostatná. Prevzatie fragmentov a overenie spoločného zápisu ešte čakajú na odovzdanie.

Prešlo 926/926 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.1d · Rovnaké rozdanie pred Keeperom

Z jedného víťazstva nad Hydrou vzniknú iba povolené zostavy a odmeny. Každá výmena má na porovnanie vylepšenie pôvodnej karty na rovnakom mieste.

[Vstupy](simulations/b8-paired/entries.mjs) · [Testy](simulations/b8-paired/entries.test.mjs)

`keeperEntries` prehrá rozhodnutia proti Hydre cez B7. Zoskupí povolené odmeny podľa tímu a skontroluje pre každý variant poradie piatich kariet v ruke aj štyroch zostávajúcich miest. Porovnanie používa poradie v balíčku v21 vrátane odlišného poradia kariet Aegis. Pri rovnakej zostave musia súhlasiť aj HP a ich stropy.

Na rozdaní 47 po záchrane Elixir prešli štyri trojice, 51 kombinácií s odmenou a 24 dvojíc výmena proti II. Obmedzeným postupom na 1027 a 1028 zostali spolu tri povolené zostavy. Pri prehre na 1001 nevznikol žiadny vstup. Táto príprava pre B8 pokrýva prechod v21 bez fragmentov, kým B6 pokračuje samostatne.

Prešlo 98/98 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.1e · Šesť stratégií proti Keeperovi

Šesť stratégií z Hydry vie hrať proti Keeperovi vrátane výmen a Elixir. Kontrola zopakuje záznam od začiatku Hydry v kóde v21.

[Súboj](simulations/b8-paired/fight.mjs) · [Testy](simulations/b8-paired/fight.test.mjs) · [Kontrola v21](simulations/b8-paired/live-check.mjs) · [Testy kontroly](simulations/b8-paired/live-check.test.mjs)

`keeperFight` poskytne stratégii aktuálne karty, hrdinov, energiu, účinky a avízo. Náhľady povoľujú len hranie v aktuálnom ťahu. Poradie balíčka, odhad ďalšieho rozdania cez generátor a skutočná odpoveď bossa sú nedostupné. Skúsený a expert zachovávajú pôvodný spôsob hľadania až po vyčerpanie možností. Expert zohľadňuje budúce dávky a dlh, no ani on nepreskočí dostupnú akciu len preto, aby zadržal poslednú energiu pri Nadčase. Toto obmedzenie patrí do hodnotenia B8.5.

Na rozdaní 47 prešlo 48 priebehov šiestich stratégií pri štyroch zostavách a dvoch odmenách. Nezávislá skúška `verifyLive` pokryla všetkých 51 možností na 47, ďalších 11 a 23 pri zraneniach na 1027 a 1028, aj sedem chybných záznamov. Kontroluje skutočné príkazy, ciele, náklady, priebeh, HP a výsledok v21. Dosiahnutie limitu krokov alebo ťahov ponechá prehrateľný začiatok v kategórii `incomplete`.

Prešlo 93/93 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.1f · Prvý pokus proti Keeperovi

V 1 800 prvých pokusoch s pôvodnou trojicou a Absolútnou hodnotou II vyhral expert 259 z 300, skúsený 236 a priemerný 67. V21 potvrdila 61 459 rozhodnutí proti Keeperovi.

[Meranie](simulations/b8-paired/sample.mjs) · [Testy](simulations/b8-paired/sample.test.mjs) · [Výsledky a 15 dvojíc](simulations/b8-paired/strategies.json)

Príkaz `node docs/simulations/b8-paired/sample.mjs --records` vypíše vstupy, verzie, rozhodnutia aj súhrny. Rovnaké čísla rozdaní ako pri Hydre. V každom rozdaní odohrá Hydru raz stratégia `average`, zachráni Elixir a ponechá trojicu Aegis, Chronos, Ember s Absolútnou hodnotou II. Každý štýl teda dostane tie isté HP aj karty. Meranie izoluje rozhodovanie proti Keeperovi bez opakovaní a fragmentov. Nepredstavuje úspešnosť skutočných hráčov ani celých kampaní.

| Štýl | Výhry 1–100 | Výhry 10 001–10 200 | Výhry s celou trojicou z 300 | Použitie ulti z 300 |
|---|---:|---:|---:|---:|
| Začiatočník | 22 | 24 | 0 | 31 |
| Útočník | 6 | 12 | 0 | 300 |
| Obranca | 72 | 115 | 20 | 300 |
| Priemerný | 28 | 39 | 2 | 300 |
| Skúsený | 83 | 153 | 67 | 300 |
| Expert | 91 | 168 | 83 | 300 |

V prvej vzorke sa nezávislé sčítanie zhodlo na všetkých šiestich počtoch výhier a 20 710 krokoch. V druhej bolo 40 749 krokov. Bez remízy či nedokončeného boja. Z 300 dvojíc skúsený a expert vyhrali obaja 227-krát, len expert 32-krát, len skúsený deväťkrát a ani jeden 32-krát. Dĺžku a HP porovnávame len pri spoločných výhrach.

**Rozdanie 10 pre B8.5.** V piatom ťahu minie expert poslednú energiu na Chybnú formulu. Nadčas sa zmení z 0/0/12 na 5/5/5. Prehrá v šiestom ťahu a Keeperovi zostane 1 HP. Pri ukončení ťahu namiesto kroku 22 a pokračovaní s tým istým expertom vyhrá v siedmom ťahu s 1 HP Chronosa. Obe vetvy overila v21. Alternatíva je iba kontrolný príklad mimo výsledkov.

Prešlo 96/96 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.1g · Experimentátor a striedanie Elixir

Pri vopred určenej rotácii mala Elixir 125 výhier z 300. Pôvodný tím s rovnakou odmenou vyhral 71-krát. Obe strany ovládala priemerná stratégia.

[Rotácia](simulations/b8-paired/rotation.mjs) · [Testy](simulations/b8-paired/rotation.test.mjs) · [Plán a výsledky](simulations/b8-paired/rotation.json)

`node docs/simulations/b8-paired/rotation.mjs --records` preverí po jednej výhre nad Hydrou päť možností. Experimentátor pred rozdaním strieda, koho nahradí Elixir. V boji používa stratégiu `average`. Pri každej výmene je pôvodný tím porovnávaný s tou istou odmenou. Ak odchádza Chronos, v oboch tímoch použijeme Validáciu dát II, inak Absolútnu hodnotu II. Preto má kontrolná skupina iný počet výhier ako pri pevnej odmene v B8.1f. HP aj obnova sa riadia pravidlami hry.

**Hlavný výsledok.** Každé miesto sa v rotácii vystriedalo stokrát. V prvej vzorke vyhrala Elixir 50 proti 28, v druhej 75 proti 43. Oba tímy vyhrali 35-krát, iba Elixir 90-krát a iba pôvodný tím 36-krát. Obe zostavy prehrali 139-krát. Pri spoločných výhrach spotreboval tím s Elixir spolu o 122 ťahov viac.

**Samostatné porovnanie miest.** Pre každý z rovnakých 300 vstupov meriame aj ostatné možnosti. Tieto počty sa k rotácii nepripočítavajú. V21 potvrdila 56 921 krokov z 1 500 bojov vrátane kontrol.

| Kto ostal v rezerve | Výhry pôvodného tímu | Výhry s Elixir | Iba pôvodná trojica | Iba s Elixir |
|---|---:|---:|---:|---:|
| Aegis | 67 | 31 | 59 | 23 |
| Chronos | 97 | 168 | 45 | 116 |
| Ember | 67 | 193 | 23 | 149 |

Na rozdaní 47 vyhralo len striedanie Chronosa. V sedemnástom ťahu zostalo Elixir 7 HP. Poradie v súhrne preto nepredpovedá výsledok konkrétneho boja. Striedanie je zatiaľ zmerané iba na prechode z Hydry na Keepera.

Prešlo 98/98 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2d · Vplyv odmeny na súboj s Keeperom

Pri pôvodnej trojici a priemernej stratégii malo Zastupovanie namiesto Záložnej kópie 245 výhier z 300. Záložná kópia II ich mala 62. Výsledok platí pre túto zostavu a spôsob hrania.

[Meranie](simulations/b8-paired/rewards.mjs) · [Test](simulations/b8-paired/rewards.test.mjs) · [Výsledky vrátane zmien po jednotlivých rozdaniach](simulations/b8-paired/rewards.json)

`node docs/simulations/b8-paired/rewards.mjs --records` preverí 17 možností na každom z 300 rozdaní. Pôvodná trojica, `average` v oboch bojoch, záchrana Elixir. V rámci jednej dvojice ostáva rovnaké zdravie, poradie kariet a miesto v sade. Zmení sa iba voľba medzi vylepšením II a výmenou. Výhry odrážajú aj to, ako stratégia kartu používa.

| Pôvodná karta | Výhry II | Náhrada | Výhry po výmene | Výhry získané výmenou | Výhry stratené výmenou |
|---|---:|---|---:|---:|---:|
| Validácia dát | 97 | Zastupovanie | 184 | 100 | 13 |
| Úder štítom | 72 | výmena nedostupná | — | — | — |
| Záložná kópia | 62 | Zastupovanie | 245 | 188 | 5 |
| Absolútna hodnota | 67 | Časová ozvena | 19 | 10 | 58 |
| Požičaný čas | 39 | Časová ozvena | 28 | 22 | 33 |
| Súčet hodnôt | 76 | Časová ozvena | 26 | 10 | 60 |
| Chybná formula | 63 | Krycí oheň | 45 | 26 | 44 |
| Prehriatie | 34 | Krycí oheň | 55 | 36 | 15 |
| Tepelná poistka | 47 | Krycí oheň | 60 | 44 | 31 |

Na rozdaniach 34, 78, 10 132, 10 141 a 10 192 vyhrala Záložná kópia II a jej náhrada prehrala. Pri 15 rozdaniach stratégia prehrala so všetkými 17 odmenami. Iná stratégia či zostava môže uspieť. Na diskusiu B8.5 ostáva synergia Zastupovania s cielením Keepera.

V21 preverila 167 727 krokov v 5 100 bojoch. Výsledky 1 700 bojov prvej vzorky potvrdilo aj samostatné sčítanie. Kontrolné vstupy s rovnakou odmenou sa opakujú medzi B8.1f, B8.1g a B8.2d. Počty týchto meraní preto nesčítavať ako unikátne boje.

Prešlo 941/941 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2e · Načasovanie ulti proti Keeperovi

V 2 100 prvých pokusoch bolo 1 831 použití ulti. Pri rovnakých rozhodnutiach by druhá ulti bola dostupná v 1 800 bojoch, z toho v 1 797 ešte pred posledným ťahom.

[Meranie](simulations/b8-paired/timing.mjs) · [Testy](simulations/b8-paired/timing.test.mjs) · [Výsledky po zostavách a stratégiách](simulations/b8-paired/timing.json)

`node docs/simulations/b8-paired/timing.mjs --records` obnoví obe vzorky, preverí zhodu so súhrnmi B8.1f a B8.1g a vypíše jednotlivé rozhodujúce okamihy. Na každom rozdaní meriame šesť štýlov v pôvodnom tíme a jednu vopred určenú voľbu experimentátora. Kontrolné zostavy ani odmeny B8.2d sa nepripočítavajú. Týchto sedem priebehov slúži na meranie príležitostí. Pri porovnávaní výhier experimentátora je potrebná párová kontrola B8.1g.

| Rozdania | Boje | Kroky | Použitá prvá ulti | Možná druhá | Pred posledným ťahom |
|---|---:|---:|---:|---:|---:|
| 1–100 | 700 | 24 749 | 608 | 600 | 599 |
| 10 001–10 200 | 1 400 | 48 890 | 1 223 | 1 200 | 1 198 |

Prvú príležitosť mali všetci pred posledným ťahom. Začiatočník ju v 269 bojoch nevyužil a v 31 použil ulti až v poslednom ťahu. Ďalších šesť štýlov ju použilo vždy. Zo všetkých použití mal Chronos 1 146, Aegis 244, Ember 441 a Elixir žiadne. Pri Elixir ide o 300 bojov experimentátora. Z tejto vzorky sa nedá určiť, či je jej ulti slabá.

Po prvej ulti počítame platby za bežné karty do šiestich bodov. Až pri ďalšom skutočnom rozhodnutí skúšame, či je na druhú ulti dosť energie a je k dispozícii živý hrdina. Na rozdaní 47 u experta nastalo dobitie v treťom a príležitosť vo štvrtom ťahu. Iba na rozdaniach 5, 10 072 a 10 108 u útočníka prišla prvá možnosť druhej ulti až v poslednom ťahu. Druhú ulti sme nezahrali. Jej vplyv na výhry je otvorený pre B8.5.

Samostatná kontrola cez v21 potvrdila počty použití, dobití a príležitostí pri 73 639 rozhodnutiach. V oddelenej kópii prešlo aj 1 317 z 1 317 testov spolu s [B6.2h](https://github.com/future255-top/office-nightmare/tree/8d0faa3fce510219755581b86d094739b16b3699/docs/simulations/b6). Prevzatie B6 aj spoločné uloženie fragmentov zostávajú otvorené.

Prešlo 944/944 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2f · Opakovanie Keepera a zranenia

Zo 233 prehier pomohla zmena taktiky na obrancu 147-krát, Elixir namiesto Ember 149-krát a Zastupovanie namiesto Záložnej kópie 188-krát. Rovnaké kroky zopakovali prehru vo všetkých prípadoch.

[Meranie a tabuľky](simulations/b8-paired/RETRY.md) · [Druhé pokusy](simulations/b8-paired/retry.json) · [Zranenia](simulations/b8-paired/retry-injuries.json)

Každá zmena vychádza z rovnakej prvej prehry, vždy na samostatnej vetve. Overená je obnova cez B5 a B7. Zmenu odmeny po prehre sme v jadre v21 kontrolovali novým výberom po pôvodnej výhre nad Hydrou. Hrateľné vydanie túto revíziu ešte neponúka.

V samostatnej záťažovej vzorke 1 000 rozdaní postúpilo po obmedzenej hre 200 tímov. Pri rovnakom tíme, odmene a poradí kariet bolo po bežnej Hydre 59 výhier nad Keeperom a po obmedzenej 17. Všetkých 82 dvojíc s dvoma padlými vyžadovalo presun štyroch HP. Meranie zahŕňa rozdiely v HP aj zraneniach.

Prešlo 106/106 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.1h · Sedem trás bez voliteľného zbierania

Na rozdaní 47 prešlo sedem kontrolných histórií cez desať bossov s povolenými opakovaniami. Pri Elixir sa všetkých 56 vetiev od Inboxu po finále zhodlo s prehratím potvrdených krokov cez B7.

[Výpočet](simulations/b8-campaign/measure.mjs) · [Ťahy](simulations/b8-campaign/play.mjs) · [Prenos](simulations/b8-campaign/paths.mjs) · [Kontroly](simulations/b8-campaign/play.test.mjs)

`node docs/simulations/b8-campaign/measure.mjs 0 1` vytvorí prvý vstup. Argumenty sú počiatočný index od nuly, počet a krok. Rozdania 1–50 a 10 001–10 050 sú prekrížené so siedmimi prvými záchranami. Každý vstup má samostatný výsledok. Kód `measure(seed,rescue,{trace:true})` vráti aj príkazy konkrétnych vetiev a záznam kontrolného postupu.

Každý zo siedmich štýlov začína vlastnou Hydrou. Pri prvom neúspechu sa táto cesta zastaví. Osobitne ide priemerný hráč s najviac tromi pokusmi na Keepera a šiestimi na neskoršie súboje. Po prehre môže zmeniť taktiku alebo zostavu. Ak nepostúpi, ďalším bossom nepriradíme fiktívny výsledok. Z jeho potvrdených vstupov meriame aj šesť štýlov pri rovnakom tíme a siedmu alternatívu s iným poradím hrdinov podľa záchran. Pri nej osobitne značíme aj zmenu odmeny.

Prvé dva boje používajú doterajšie stratégie. Od Inboxu začiatočník volí prvú akciu, útočník okamžité poškodenie a obranca záchranu HP. Priemerný kombinuje obe hľadiská. Skúsený a expert preveria aj nasledujúcu akciu pri dvoch alebo troch kandidátoch. Expert hodnotí budúce dávky a dlh. Ide o obmedzené modely, bez nahliadnutia do budúcej ruky. Pri výbere tímu používame pevné priority vrátane Zastupovania zo skúšok Keepera. Tieto merania nie sú nezávislým potvrdením voľby odmeny. Zatiaľ bez fragmentov a bez návštev výziev.

Prešlo 109/109 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2g · Čas od odomknutia k použitiu

V siedmich priechodoch rozdaním 47 mala posledná posila k dispozícii tri kapitoly. Zasiahla vždy iba do tretieho pokusu proti Auditorovi.

[Mapa pre všetkých desať bossov](simulations/b8-campaign/ODOMYKANIE.md) · [Sedem trás](simulations/b8-campaign/unlocks.json)

V samostatnej kópii pripravil podagent kontrolu 70 zastávok, 97 pokusov a 4 456 rozhodnutí. Zopakoval som výpočet v hlavnej vetve. Pri 27 zo 49 záchran sa zahrala karta zachráneného hrdinu a pri 10 aj jeho ulti. Výber obrany dverí prichádza až vo finále. Na rozdaní 47 neboli potrebné výzvy ani účinky fragmentov. Ich dostupnosť je v mape oddelená od skutočného použitia.

Prešlo 112/112 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2h · Dve vzorky celej kampane

Bez prehry dokončil obranca 214 zo 700 ciest, priemerná taktika 3. S povolenými opakovaniami a zmenami prešlo 470 kontrolných ciest bez fragmentov.

[Metóda, počty a obmedzenia](simulations/b8-campaign/KAMPAN.md) · [Register 700 vstupov](simulations/b8-campaign/index.json)

Porovnanie od Inboxu zahŕňa 36 687 pokusov. Z 31 496 použití ulti vyšlo 31 108 príležitostí na ďalšie použitie pred posledným ťahom pri nezmenenom poradí akcií. Limit sa nemenil. Vlastné priechody s prvou prehrou ako koncom a kontrolné cesty s opakovaniami sú dve ďalšie, prekrývajúce sa merania.

Prešlo 115/115 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2i · Kuchynky a porovnanie odmien

V 323 porovnaniach hlavného tímu v kuchynke vylepšenie II oproti oddychu získalo 16 a stratilo 77 výhier. V tímoch s posilou bolo v 332 pároch 55 získaných a 11 stratených výhier.

[Metóda a príklady](simulations/b8-campaign/ODMENY.md) · [Výsledky po kartách](simulations/b8-campaign/rewards.json)

Na 507 dosiahnutých zastávkach v dvoch vzorkách zahral podagent 4 696 súbojov, ďalších 454 je kontrola na 47. Výstup som zopakoval so zhodným výsledkom. Po siedmej výhre chýbali v 2 450 zo 7 284 zostáv účastníci výhry a v 147 ďalších sa minuli oprávnené karty I. Bez prepisovania režimu `choice` sa nedá zvoliť III. Páry ukazujú účinok voľby na najbližší súboj.

Prešlo 119/119 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B6 · Prevzatie fragmentov a výziev

Druhý agent odovzdal v simulátore 10 fragmentov, 30 výziev a 176 kombinácií výbavy vrátane prázdnej. Hlavná vetva prešla spoločnou kontrolou.

[Odovzdanie B6](simulations/b6/ODOVZDANIE.md) · [Podmienky a odmeny](simulations/b6/VYZVY.md) · [Druhá vetva](https://github.com/future255-top/office-nightmare/commit/1581ec78833e22f66df165733fe71ea377cb4526)

V porovnaní od spoločného predka `0bfa7186` je presne 70 nových súborov, výlučne v `docs/simulations/b6/`. Pri prevzatí zostáva východisková verzia spoločného README aj novšie závislosti hlavnej vetvy. Spojenie zachováva oba rodičovské commity. Prehral som 29 výsledkov B7 bez výbavy a návrat cez B5. Záťažové sekvencie B6 sú syntetické. Pripravená je samostatná kontrola skutočných rozhodnutí v B8, vrátane vplyvu odmien a prenosu stavu. Klient ani balans sa nezmenili.

Prešlo 1390/1390 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2j · Ciele útokov a reakcie na avíza

Na 70 vstupoch proti Dashboardu vyhral priemerný hráč pri útoku na bossa 7-krát a pri uprednostnení kryštálov 70-krát v oboch poradiach.

[Päť taktických porovnaní](simulations/b8-campaign/TAKTIKY.md) · [Výsledky](simulations/b8-campaign/tactics.json)

Podagent pripravil 3 686 porovnávaných a 110 prípravných bojov. V hlavnej kópii som ich zopakoval so zhodným výstupom. Výhry proti SAS záviseli od štýlu aj cieľa. Pri Query klesli výhry z 56 na 49 pri uprednostnení dvojíc. V 46 pároch proti Auditorovi zranenie zhoršilo priebeh, obe možnosti skončili prehrou. Zmeny cieľov sú iba voľby modelovaných hráčov.

Prešlo 124/124 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2k · Spoločná obnova a získavanie výziev

Na 700 kontrolných trasách vzniklo pri 10 401 pokusoch 6 411 prvých výhier a 8 911 splnení. Bez vybavenia fragmentov sa pri bežnom postupe splnilo 28 druhov výziev z 30.

[Spoločný záznam](simulations/b8-campaign/ledger.mjs) · [Obnova](simulations/b8-campaign/checkpoint.mjs) · [Výsledky](simulations/b8-campaign/challenges.json)

Prehratie 119 260 krokov (odpoveď bossa alebo priame dorazenie) cez `projectAttempt` druhého agenta sa zhoduje s nezávislým prevodom hlavného agenta. B7 overí pohyby a lístok B5. B6 pri Auditorovi používa stále ID hrdinu aj v pamäti schopností. Obnova z jedného súboru v simulátore kontroluje predchádzajúci záznam a identitu behu. Nepodarený zápis, návrat ku staršej revízii, zamenený priechod a duplicitné prevzatie nemenia poslednú dobrú kópiu. Na opakovanie použi `node docs/simulations/b8-campaign/challenge-study.mjs /tmp/office-goals 0 1` a potom bez posledných dvoch čísel. Platí nastavenie `B4_MODELS=docs/simulations/b4/v21`.

Prirodzene sa neobjavili Bez nadčasov a Mimo poradia. Zhodné kľúče sa objavili iba šesťkrát. Cielené varianty oddeliť od bežného postupu. Získané fragmenty sa v tejto dávke nevybavili, prevzaté odmeny nezmenili zdravie ani ekonomiku.

Prešlo 129/129 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2l · Účinky výbavy a odmien

Na 507 príbehových vstupoch a 38 návratoch prešlo 27 315 bojov s nulou až tromi fragmentmi. K nim pribudlo 3 480 pokusov s alternatívou výzvy a cielené skúšky zriedkavých odmien.

[Rozdelenie výsledkov](simulations/b8-campaign/FRAGMENTY.md) · [Dávky a súbeh](simulations/b8-campaign/slots.json)

Porovnanie pokrýva 10 fragmentov a spolu s cielenými overeniami 30 druhov odmien. Priemerná taktika s jedným vybaveným fragmentom získala 91 a stratila 161 výhier oproti tým istým vstupom bez výbavy. Rôzne taktiky môžu využiť výbavu inak. Zmena výhry je oddelená od samotného spustenia bonusu. Podagent nezávisle odhalil chybu v počítaní Dvoch ciest. Regresia prešla po oprave, zopakované dávky sú zhodné. Prvé dva boje sú bez vybavenia, výber sa sprístupní po Keeperovi.

Prešlo 1406/1406 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8.2m · Prenos účinkov do ďalších súbojov

Na 8 400 priechodoch so 69 662 bojmi dokončil obranca bez prehry 214 zo 700 ciest bez výbavy a 357 s tromi vybranými fragmentmi. Priemerná taktika dokončila 3 a 10.

[Štyri priority výbavy a tri spôsoby hrania](simulations/b8-campaign/PRENOS.md) · [Dve vzorky](simulations/b8-campaign/routes.json)

Model vyhodnotil poškodenie a obnovu v skutočnom poradí, vrátane striedania, kuchyniek a prehier. V samostatnej kontrole 1 400 ciest bez výbavy sa všetkých 8 471 pokusov zhodlo s B7 podľa výsledku, ťahov a HP trojice. Význam výbavy závisí od zvolenej taktiky aj od toho, ktorá trojica sa dostane k ďalšiemu bossovi.

Prešlo 138/138 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## B8 · Výsledky celej kampane

Porovnanie B8.1 a meranie B8.2 sú uzavreté v simulátore. Bez opakovania vyhral obranca 214 zo 700 ciest, s tromi vybranými fragmentmi 357. Ďalším krokom je spoločná diskusia B8.5.

[Podklady na diskusiu](simulations/b8-campaign/DISKUSIA.md) · [Dve vzorky](simulations/b8-campaign/KAMPAN.md) · [Prenos účinkov](simulations/b8-campaign/PRENOS.md)

Na siedmich trasách sme odlíšili prvé pokusy, opakovania a voľby pri rovnakom začiatku. Druhý agent dodal B6. Podagent skontroloval odomykanie, odmeny, osobitné taktiky a výbavu. Hlavná vetva overila odovzdané výsledky, prenos zdravia a spätné prehratie. Kontrola B8 neprináša zmenu pravidiel. Do B9 prejdeme až po výbere variantov v B8.5. Platí limit jednej ulti. Hodnoty od tretieho bossa sú stále pracovné.

Prešlo 1409/1409 testov simulátora, 198/198 testov hry a tri kontroly kampane.

## Prevzatie B8 pre Hydru

[Odovzdanie](simulations/b8/ODOVZDANIE.md) · [Šesť stratégií a 15 dvojíc](simulations/b8/PROGRESS_2.0.md) · [Kontrola cez v21](simulations/b8-audit.mjs) · [Otvorené otázky](../BACKLOG.md#b8)

**Rozsah.** Od spoločného predka [a65e3b5](https://github.com/future255-top/office-nightmare/commit/a65e3b56d7ea44b828d424f3fe2a6764419ac0b7) má `b8-strategies` štyri vlastné commity po [56dd36a](https://github.com/future255-top/office-nightmare/commit/56dd36a0f23e9bcee6ee21e90a7c2085ab19c5d8). Každý mení iba `docs/simulations/b8/`. K pôvodnému README pribudlo 15 súborov vrátane odovzdania v poslednom commite. Na `v2-3d` pribudol [16af736](https://github.com/future255-top/office-nightmare/commit/16af736a7671e11752a680f3ab910cb8aacd8bc6) so spoločným výpočtom pre Hydru a Keepera. [Záloha pred prevzatím](https://github.com/future255-top/office-nightmare/tree/backup/v2-before-b8-hydra-16af736a) ukazuje na tento stav. Pri prevzatí zostáva strom B8 presne podľa odovzdania. Jeho miestne poznámky opisujú stav pred prevzatím.

**Nezávislá skúška.** Zo záznamov sme pre každú stratégiu založili nový súboj cez `dealt` vo [v21](../v2/live/combat.mjs). Každé rozhodnutie vrátane cieľa spracovala `action`. Kontrolovali sme prvú ruku, výsledok, počet ťahov, HP každého hrdinu pred obnovou a HP bossa. Na výpočet rozdielov v pároch sme použili tieto stavy v21. Náhľady stratégií neukončujú ťah. Pri prehratí ho rieši B7 cez B3 a B4 raz.

| Vstup s prvou záchranou Elixir | Boje | Rozhodnutia | Použitie |
|---|---:|---:|---|
| 1, 7, 47, 104, 1027, 1028 | 36 | 889 | Kontroly mimo výsledkov |
| 1 až 100 | 600 | 13 301 | Porovnanie šiestich stratégií |

Všetkých 636 záznamov sa zhodlo. Vo výsledkovej dávke zvíťazila vždy celá trojica. Expert mal najnižší priemer 4,40 ťahu. Obrancovi zostalo najviac zdravia, priemerne 89,07 zo 108 HP. V 315 z 1 500 porovnaní bola dĺžka rovnaká. V zostávajúcich 1 185 mal rýchlejší tím 371-krát menej HP, 29-krát rovnako a 785-krát viac. Každý boj vstupuje do piatich porovnaní. Výsledky opisujú vybrané algoritmy na Hydre. Ľudskú úspešnosť ani vhodnú náročnosť z nich neurčujeme.

**Opakovanie v Bash a Node.js 24.24.0.** Na odovzdanej vetve aj po spojení spusti prvých sedem príkazov. Podrobný výpis, súhrn a záznamy sa medzi verziami zhodovali po bajtoch. SHA-256 výstupu `run.mjs --records` aj s koncovým odriadkovaním je `6305380472706d179b17ffe48607ce210a17d8685dddd5c998e99fea47bd1575`. Posledné dva príkazy spusti v spoločnej verzii.

```bash
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8/compare.mjs
node docs/simulations/b8/compare.mjs --details
node docs/simulations/b8/run.mjs --records
node --test docs/simulations/b8/*.test.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs
node v2/campaign/test.mjs
node docs/simulations/b8-audit.mjs
node --test v2/tests/*.test.js
```

V oboch verziách prešlo 31/31 skúšok B8 aj tri kontroly kampane vrátane Q0.1 a Q0.2. Spoločná sada mala 459/459 na odovzdanej vetve a 470/470 po pridaní jedenástich testov Keepera. V spoločnej verzii prešlo aj 198/198 testov hry a [kontroly B7](#zopakovanie-b71c). Na oddelenej kópii so súbormi [B6.1j](https://github.com/future255-top/office-nightmare/commit/e3936449b706e20698814ad7ac763c90b24f7406) prešlo 592/592 pri rozšírení skupiny na `b{4,5,6,8}`. Tento test neprenáša B6 do vývojovej vetvy.

Pri audite sme navyše jednotlivo zmenili HP, odstránili poslednú akciu, zamenili údaje v páre, pridali kontrolné rozdanie do dávky, obrátili počty HP a zmenili verziu stratégie. Všetkých šesť chybných vstupov kontrola odmietla. Výpisy aj upravené vstupy zostali mimo repozitára.

**Nadväzujúca práca.** [Delenie a obnova dávok](#prevzatie-dávok-b8) prešli samostatným auditom. B8.1 a B8.2 ostávajú otvorené do zapojenia B6 a B7 a overenia zvyšku kampane. Bez zásahu do hry, balansu alebo nasadenia.

## Prevzatie dávok B8

[Odovzdanie D1 až D3](simulations/b8-batches/ODOVZDANIE.md) · [Nezávislá skúška](simulations/b8-batches-audit.mjs) · [Pôvodné B8](#prevzatie-b8-pre-hydru) · [Ďalší krok](simulations/b8-card-usage/README.md)

**31. 12. 2026.** Vetva `b8-batches` obsahuje od spoločného predka [47585eb](https://github.com/future255-top/office-nightmare/commit/47585eb3701aa9f4c60a5b02537614f8f98918bd) tri vlastné commity. Každý z nich menil iba pridelený priečinok. Odovzdanie pridal posledný commit [7ea9e45](https://github.com/future255-top/office-nightmare/commit/7ea9e455009503a9dcae379607b1c98763eb8bde). Na vetve `v2-3d` pribudli medzitým B7.1d a B7.1e po [d34599e](https://github.com/future255-top/office-nightmare/commit/d34599e693950f2c989bd8a5670251fd85a7169d). Vstupný README bol zhodný. Všetkých 14 súborov vrátane miestnych záznamov preberáme bez úprav. Stav prevzatia vedú centrálne dokumenty.

| Kontrola | Odovzdaná vetva | Po spojení s B7.1e |
|---|---:|---:|
| Testy D1 až D3 | 29/29 | 29/29 |
| Spoločný simulátor vrátane dávok | 499/499 | 523/523 |
| Kampaň, Q0.1 a Q0.2 | 3/3 | 3/3 |

Na spoločnej verzii prešlo aj 198/198 testov hry. Na dočasnej kópii so samostatným [B6.1n](https://github.com/future255-top/office-nightmare/commit/61428d2738c2cf967f16a8410db99522b96fd5f6) prešlo 694/694 testov simulátora vrátane spoločného základu. Zmeny druhého chatu zatiaľ ostávajú na jeho vetve.

### Čo sme overili

- **Rozhodnutia.** Na 1–100 sme pôvodný výpočet spustili v obrátenom poradí stratégií. Porovnali sme každé rozhodnutie vrátane cieľa, výsledku a počítadiel plánovania. Všetkých 600 obnovených bojov (13 301 akcií) sa zhodovalo. V kampani v21 sme z rozhodnutí overili aj výsledok a samostatne 36 kontrolných bojov (889 akcií). Expert na rozdaní 47 skončil po šiestich ťahoch s 33/21/17 HP.
- **Prerušenie.** Zo 15 častí sme vopred potvrdili 99–100, 1–7, 43–49 a 64–70 vrátane opakovaného importu. Obnova od konca našla štyri hotové časti a vypočítala zvyšných jedenásť. Pri ďalšom spustení načítala všetkých 15. Dva samostatné procesy zapisujúce do jedného nového dočasného priečinka dosiahli zhodný výstup s jedným potvrdeným súborom na časť. Samotný výpočet môže prebehnúť viackrát.
- **Súhrn.** Rozdelený výpočet, obnova aj priamy B8 vydali rovnaký výstup. Z 1 500 párov malo 315 rovnakú dĺžku. Rýchlejší tím mal 371-krát menej HP, 29-krát rovnako a 785-krát viac. Ďalších 150 syntetických porovnaní s miešaným poradím častí, výhrami, prehrami, remízami a nedokončenými výsledkami sa zhodovalo s pôvodným výpočtom. Umelé výsledky sme vložili len do skúšky súhrnu. D2 ich na disk nedostal.

### Meranie výkonu po prevzatí

Rozdania 10 001–10 200, šesť stratégií, 1 200 súbojov na prechod. Mediány z troch samostatných procesov na režim a veľkosť podľa [postupu merania](simulations/b8-batches/ODOVZDANIE.md#čas-a-pamäť). Vo všetkých 12 prípadoch sa kontrolný súčet súhrnu zhodoval s priamym B8 aj odovzdanou hodnotou.

| Rozdaní v časti | Častí | Nový výpočet | Úplná obnova | Medián špičky RSS pri výpočte / obnove |
|---:|---:|---:|---:|---:|
| 7 | 29 | 5,664 s | 0,327 s | 85,79 / 66,46 MiB |
| 37 | 6 | 5,470 s | 0,333 s | 87,95 / 66,88 MiB |

Pre kontrolné meranie na Hydre ostáva sedem rozdaní v časti. Obnova predpokladá zachovaný dočasný priečinok a rovnaké nastavenie merania. Vykoná kontrolu údajov a prehrá rozhodnutia cez B7. Porovnanie so skutočným rozhodovaním stratégií vykonáva nezávislá skúška na 1–100. Overené na lokálnom súborovom systéme s pevnými odkazmi. Výpadok napájania, sieťový disk a výkon celej kampane ostávajú neoverené. Údaje slúžia len pre simulátor.

### Zopakovanie prevzatia dávok

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-batches/*.test.mjs
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

B8.1 a B8.2 ostávajú otvorené. Na kontrolu dávok nadväzuje [prevzatie B8.2b](#prevzatie-b82b).

## Prevzatie B8.2b

[Odovzdanie U1 až U3](simulations/b8-card-usage/ODOVZDANIE.md) · [Pôvodné zadanie](simulations/b8-card-usage/README.md) · [Nezávislá kontrola vo v21](simulations/b8-card-usage-audit.mjs)

**Rozsah.** [Odovzdaná vetva](https://github.com/future255-top/office-nightmare/commit/dca1567e63925307a20b0157c15f279f4be5dffa) obsahuje tri commity od [spoločného predka](https://github.com/future255-top/office-nightmare/commit/a0f48baa763516c75ac9be8410fc1f252b20d8c7). Pridávajú 11 súborov výhradne do `docs/simulations/b8-card-usage/`. Spolu s nezmeneným zadaním preberáme všetkých 12 súborov. Miestne záznamy opisujú stav pri odovzdaní. Aktuálny stav prevzatia vedie [centrálny backlog](../BACKLOG.md#b8).

**Nezávislá kontrola.** Z každej overenej dávky D2 sme prevzali rozhodnutia šiestich stratégií. Pôvodný bojový systém [v21](../v2/live/combat.mjs) sám rozdal karty a pred každou akciou určil ruku, energiu, náboj, hrateľné karty, možné ciele a dostupné ulti. Tieto údaje sme porovnali so záznamom U1. Pri súčtoch za ťah sme každú dvojicu ťah a karta započítali najviac raz, aj pri troch cieľoch. Skontrolovali sme aj ukončenia ťahov, výsledné HP a možnosti pred dorazením Hydry.

| Rozdania | Boje | Karty | Ulti | Konce ťahov | Rozhodnutia |
|---|---:|---:|---:|---:|---:|
| 1–100 | 600 | 9 858 | 500 | 2 943 | 13 301 |
| 10 001–10 200 | 1 200 | 19 900 | 1 000 | 5 955 | 26 855 |
| Spolu | 1 800 | 29 758 | 1 500 | 8 898 | 40 156 |

Všetky boje skončili výhrou. Kontroly na šiestich osobitne vedených vstupoch majú vlastných 36 bojov a 889 rozhodnutí mimo súčtov. Pri opätovnom spustení nad tými istými dávkami bol výstup zhodný po bajtoch. Samostatne sme porovnali 108 podielov použitia kariet s tabuľkami, údaje ulti, ciele Validácie dát a príklady na rozdaniach 14, 20, 10 001 a 10 039. Kontrola odmietla štyri zámerne pozmenené výsledky vrátane chyby v počte príležitostí.

### Čo z merania vyplýva

- Začiatočník mohol použiť ulti v každom boji. Pri každej dostupnej ulti mal zároveň hrateľnú bežnú kartu, ktorú jeho pravidlo volí ako prvú. Ulti zostala nevyužitá v 100/100 a 200/200 bojoch. Ostatných päť stratégií použilo po jednej ulti v každom boji. Zdieľané nabitie neumožňuje sčítať príležitosti troch hrdinov ako tri samostatné použitia.
- Na prvých 100 rozdaniach sme určili dve karty s najväčším rozdielom v podiele ťahov so zahraním z ťahov s príležitosťou. Pre ďalších 200 rozdaní zostali dvojice stratégií rovnaké. Záložnú kópiu využil obranca v 535/759 a expert v 81/501 príležitostiach. Požičaný čas využil skúsený v 380/515 a priemerný v 161/660. Rozdiely po zaokrúhlení sú 54,3 a 49,4 percentuálneho bodu.
- Jediný boss, jedna zostava a šesť pravidiel výberu nestačia na rozhodnutie o sile kariet, počte ulti ani potrebách skutočných hráčov. [B8.5](BALANS_2.0.md#počet-ulti-v-boji) počká na výsledky celej kampane. B8.1 a B8.2 zostávajú otvorené.

### Zopakovanie prevzatia B8.2b

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-card-usage/*.test.mjs
node docs/simulations/b8-card-usage-audit.mjs
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage}/*.test.mjs
node v2/campaign/test.mjs
node --test v2/tests/*.test.js
```

Na odovzdanej vetve prešlo 542/542 spoločných testov. Po doplnení 7 testov B7.1f a 8 testov B7.2a zo spoločnej vetvy prešlo 557/557. Miestnych 19 testov je zahrnutých v oboch počtoch. V oddelenej kópii s [B6.1p](https://github.com/future255-top/office-nightmare/commit/abf88e09223ed5cad20d7ba44a940eb72c012415) prešlo 754/754 testov. B6 sa tým nepreberá.

## Prevzatie B8.2c

**Načasovanie ulti na Hydre.** [Odovzdanie T1 až T3](simulations/b8-ulti-timing/ODOVZDANIE.md) obsahuje rozdelenia pre všetkých šesť stratégií. Od spoločného predka [5e38a738](https://github.com/future255-top/office-nightmare/commit/5e38a738921820a684f6ee64a78ce2dc7a4945be) po [da8c9b40](https://github.com/future255-top/office-nightmare/commit/da8c9b4065416735f198769f2d1aab3a8c8b7463) pridali tri commity desať súborov výhradne do `docs/simulations/b8-ulti-timing/`. Pôvodné zadanie ostalo zhodné. Kontrola proti [289b0181](https://github.com/future255-top/office-nightmare/commit/289b0181a0b9f158eaa3e916fd8eda91103c9839) potvrdila, že B7.2b ani B7.2c1 do tejto zložky nezasiahli.

[Nezávislá skúška](simulations/b8-ulti-timing-audit.mjs) prehrala 40 156 rozhodnutí z uložených dávok v pôvodnom bojovom systéme v21. Pri každej skutočnej akcii porovnala moment nabitia, prvú možnosť, voľbu hrdinu a odklad. Po prvej ulti sčítala cenu bežných kariet podľa v21. Iba na kópii stavu s plným nábojom overila, či by na začiatku niektorého zo zostávajúcich rozhodnutí mohol aspoň jeden hrdina použiť ulti. Priebeh bojov zostal nezmenený. Rozdelenia, mediány aj počty podľa hrdinu sa zhodujú s T3. Obnova z rovnakých 44 dávok vrátila bajtovo totožný výstup.

| Rozdania | Boje | S prvou ulti | Ďalšie nabitie | Ďalšia možnosť | Až v poslednom ťahu | Z toho až pred víťaznou kartou |
|---|---:|---:|---:|---:|---:|---:|
| 1–100 | 600 | 500 | 482 | 449 | 123 | 56 |
| 10 001–10 200 | 1 200 | 1 000 | 959 | 906 | 207 | 101 |
| Spolu | 1 800 | 1 500 | 1 441 | 1 355 | 330 | 157 |

Z 1 500 použití prvej ulti chýbalo v 59 bojoch ďalšie nabitie. V 64 sa ukazovateľ naplnil až pri poslednej akcii a v 22 po nabití chýbala energia. Iná situácia nastala v 157 bojoch, keď už **pred** poslednou kartou boli splnené obe podmienky. Ak má po vzniku možnosti nasledovať ešte jeden ťah, vyhovelo 1 025 bojov (68,3 %). Pri započítaní posledného ťahu vyhovelo 1 355 bojov (90,3 %). Ide o možnosť pri pôvodných rozhodnutiach. Prínos a výsledok zahrania druhej ulti ostávajú pre [B8.5](BALANS_2.0.md#počet-ulti-v-boji).

Kontrolu možno zopakovať z koreňa na Node.js 24 príkazom `node docs/simulations/b8-ulti-timing-audit.mjs`. Dočasné dávky vzniknú mimo repozitára a po kontrole sa odstránia.

Na zdrojovej vetve prešlo 582/582 testov. Po zapojení do B7.2c1 prešlo 610/610 vrátane 25 testov T1 až T3. Prešlo tiež 198/198 testov hry, štyri audity B8, 16 044 variantov odhadzovania pri Inboxe a tri kontroly kampane vrátane Q0.1 a Q0.2. V oddelenej kópii s [B6.2a](https://github.com/future255-top/office-nightmare/commit/208693d3be2e938b7ce13520654031745554e7a8) prešlo 909/909 testov. B6 sa do spoločnej vetvy zatiaľ nezapojilo.

## Keeperova druhá fáza

[Pravidlá](simulations/k15-rules.mjs) · [Obnovenie](../v2/live/keeper-phase.mjs) · [Skúšky](simulations/b4-phase.test.mjs) · [Dotyková kontrola](../v2/campaign/test-forecast-browser.cjs)

**Pravidlo.** Rozhoduje zdravie pri oznámení útoku na začiatku ťahu. Pokles na 68 zo 136 HP počas ťahu ponechá silu prebiehajúceho útoku. Naďalej záleží na energii, oslabení, poslednom zosielateľovi a štítoch. Nové avízo dostane bonus iba vtedy, keď boj pokračuje.

| Nové avízo bez oslabenia | Začiatok pri 69 HP | Začiatok pri 68 HP |
|---|---:|---:|
| Tlak termínu | 15 | 18 |
| Nadčas pri zostávajúcej energii | 9 | 12 |
| Nadčas pri nulovej energii | 5 každému | 8 každému |
| Posledný podpis | 8 každému, držiteľ spolu 16 | 11 každému, držiteľ spolu 19 |

**Rozdanie 6, piaty ťah.** Pôvodná trojica, odmena Časová ozvena. Keeper začal s 92 HP. Po prvom útoku mu ostalo 82 HP. Ozvena znížila zdravie na 69 a pasívna schopnosť na 68. V oboch spôsoboch vykresľovania bolo pri prvom pokuse upozornenie viditeľné už počas dobiehania počítadla na 69. Po oprave čaká na zobrazených 68 HP. Ťuknutie bez výberu otvorí detail. Pri zvolenej karte alebo ulti nesmie dotyk na texte zasiahnuť bossa pod ním.

**Obnova.** V zdravej pozícii pri nulovej energii zasiahol Nadčas za 5 každého. Pri zámernej zmene uloženého príznaku fázy a základnej sily na hodnoty druhej fázy pôvodný klient účtoval 8. Po odstránení oboch údajov vzniklo `NaN`. Oprava odvodí fázu a silu z HP na začiatku ťahu. Pri chýbajúcom údaji v staršej pozícii pripustí len jednoznačnú možnosť. Inak skúsi ďalšiu uloženú kópiu. Otvorenie menu nič neprepisuje. Výsledkom po Nadčase je 18/12/20 HP v poradí Aegis, Chronos, Ember. V šiestom ťahu avízo ukazuje 11 + 8 na Ember.

**Kontrola.** `node --test docs/simulations/b4-phase.test.mjs` pokrýva šesť prechodov presne na 69 a 68 HP, horenie, ozvenu štítu, odraz, koniec boja, remízu 47, opakovanie, obnovu v14 aj v21 a dotyk nad cieľom. Porovnanie s [pôvodným kódom](https://github.com/future255-top/office-nightmare/commit/065ba81e77d756394eb64812c420ce2eced3eeab) cez `keeperControls` a `fight` overilo 500 rozdaní Hydry a 13 možností pre každé z nich. Pri všetkých 6 500 bojoch s Keeperom sa zhodovala postupnosť 212 296 akcií vrátane cieľov a ukončení ťahu, konečné stavy aj výsledky. Hodnoty útokov a obťažnosť sa nemenili.

## Náhľad zásahu

[Výpočet](../v2/live/forecast.mjs) · [Porovnanie s údermi](simulations/b4-forecast.test.mjs) · [Dotyková skúška](../v2/campaign/test-forecast-browser.cjs)

**Vývojová vetva.** Horné avízo platí pri okamžitom ukončení ťahu. Po ťuknutí na avízo bez vybratej karty sa ukáže strata zdravia po štítoch v poradí postáv na obrazovke. Hodnoty zohľadňujú aj hroziaci pád a platia pred prípadným liečením v ďalšom ťahu. Pri Ochrane dát sa zobrazí chýbajúce poškodenie, prerušenie alebo rozhodujúce horenie. Ak prvá dávka bossa dorazí, k útoku už nedôjde.

**Výber karty alebo ulti.** V detaile pribudol výsledok pre prípad použitia vybranej schopnosti a následného ukončenia ťahu. Výpočet na kópii použije skutočnú kartu v danom mieste balíka aj jej cenu. Ak ešte chýba cieľ, zobrazí sa len údaj spoločný pre všetkých živých kandidátov. Číslo pri šípke je sila pred štítom. Výber ani čítanie informácie neukladá ťah a nemení energiu či poradie kariet.

| Stav | Overený výsledok |
|---|---|
| Keeper, rozdanie 2, piaty ťah, Krycí oheň namiesto Chybnej formuly | Teraz 12 na Chronosa, pri štíte 8 stratí 4 HP. Po minutí poslednej energie 8 na každého. Podľa príjemcu štítu sú straty v poradí Aegis, Chronos, Ember 4/0/8, 8/0/8 alebo 8/0/4. |
| Keeper, rozdanie 1, šiesty ťah, rovnaká výmena | Pôvodný Podpis má Chronos. Po výbere Krycieho ohňa sa ukáže Ember, po prepnutí na Validáciu dát Aegis. Rozhoduje zosielateľ, aj keď štít dostane iný hrdina. |
| Keeper, rozdanie 1, štvrtý ťah, Zastupovanie namiesto Záložnej kópie | Aegis prevezme tlak za 15, zablokuje 12 a stratí 3 HP. |
| Hydra, rozdania 6 a 1 | Pri 17/18 dostane štít 11. Pri 18/18 sa zobrazí „Prerušené“ a nový štít nepribudne. |
| Hydra, rozdania 13 a 20 | V prvom prípade horenie dokončí prerušenie. V druhom je smrteľné už pri prvej dávke vďaka pasívnej schopnosti Ember. |

**Rozsah merania.** Spusti `node --test docs/simulations/b4-forecast.test.mjs`. Rozdania 1, 2, 13, 47, 1027 a 1028 dávajú 6 priechodov Hydrou a 272 vstupov pred Keepera. Posledné dve používajú [záťažové otvorenie](#keeper-po-vyradení-hrdinu). Pre každú zo štyroch zostáv sa zahrnú dostupné odmeny, celkovo 51 rôznych dvojíc zostava a odmena. Na 9 458 stavoch sa overí ukončenie aj každá dostupná nasledujúca akcia vrátane voľby spojenca a ulti. Všetkých 50 830 porovnaní sa zhodovalo s výsledkom kampane vrátane cieľov, sily, blokov a strát HP. Z toho 20 149 porovnaní obsahovalo výber konkrétneho spojenca. Ide o rozhodnutia pozdĺž vybraných priechodov. Všetky možné sledy kariet ani úspešnosť ľudí tým nepokrývame.

**Rozhranie.** `node v2/campaign/test-forecast-browser.cjs dist` používa lokálny zostavený klient. S náhradnou grafikou v Chromium prešlo 8 skúšok pri 844 × 390 na plátne a 740 × 360 s obrázkami. Pri rozdaní 6 sme navyše zopakovali prechod s plnou animáciou v oboch režimoch. Overené sú texty pred výberom, po prepnutí medzi kartami, po potvrdení aj stav pozície. Fyzický telefón, produkčná grafika, čitateľnosť pre nového hráča a úplný náhľad budúcich strát podľa príjemcu ešte čakajú na [Q6.2](../BACKLOG.md#q6). Pri kartách hraných okamžite jedným dotykom sa ovládanie nemení.

## Keeper po vyradení hrdinu

[Výpočet](simulations/b4-returns.mjs) · [Testy](simulations/b4-returns.test.mjs) · [Úlohy B4](../BACKLOG.md#b4) · [Požiadavka na Medzičas](KVALITA_2.0.md#medzičas)

```sh
node docs/simulations/b4-returns.mjs greedy
node docs/simulations/b4-returns.mjs plan
node --test docs/simulations/b4-returns.test.mjs
```

**Vzorka.** Rozdania 1001 až 2000 sú oddelené od základného auditu. Na Hydre stratégia `firstTwo` skúsi najviac dve akcie za ťah. Uprednostní dostupnú ulti, potom berie prvú zaplatiteľnú kartu podľa `policy(..., 'first')`. Hra sama rozhodne, kto prežije. Vzniklo 800 prehier, 0 remíz a 200 výhier, z nich 51 bez pádu, 67 s jedným a 82 s dvoma vyradenými. Na skúšku návratu používame posledných 149 výhier. Tento úmyselne nepriaznivý výber neodhaduje bežnú náročnosť Hydry ani úspešnosť hráčov.

**Porovnanie.** V oboch vetvách sa rovnakými akciami prejde Hydra, záchrana aj výber odmeny v pravidlách v21. Pri Elixir musí hráč využiť náhradníčku. Pri šiestich ostatných záchranách nastupuje pôvodná trojica. Zhoda všetkých 894 vstupov do druhého boja po týchto záchranách bola skontrolovaná na rovnakých rozhodnutiach, do merania sa za šesť trás ráta iba Oracle. Rovnaké sú pozície premiešaných kariet aj stav generátora. Pri zmene zostavy sa prirodzene zmenia samotné karty, zdravie, zranenia aj cena návratu.

### Zostava a cena návratu

Pri jednom páde porovnávame šesť vylepšení II pre dvoch preživších. Pri dvoch pádoch ide o tri vylepšenia pre jediného preživšieho, každé proti obom prípustným zostavám s Elixir. Vždy sa porovnáva rovnaké vylepšenie u rovnakého hrdinu. Dve zostavy používajú ten istý výsledok pôvodnej trojice, preto 28/246 a 56/492 predstavujú rovnaký podiel. Počty párov nie sú počtami nezávislých rozdaní.

| Výber na Keeperovi | Vyradení na Hydre | Pôvodná trojica | Pôvodná bez ceny návratu | S Elixir podľa v21 |
|---|---:|---:|---:|---:|
| Po jednej karte | 1 | 7/402 (1,7 %) | 14/402 (3,5 %) | 137/402 (34,1 %) |
| Po jednej karte | 2 | 3/246 (1,2 %) | 7/246 (2,8 %) | 101/492 (20,5 %) |
| Celý ťah | 1 | 100/402 (24,9 %) | 159/402 (39,6 %) | 345/402 (85,8 %) |
| Celý ťah | 2 | 28/246 (11,4 %) | 56/246 (22,8 %) | 358/492 (72,8 %) |

Iba prostredný variant je umelá kontrola. Prenos stojí 0 namiesto 4 HP za nútený návrat. Obnova, zranenie a strop 75 % zostávajú v platnosti. Prvé avízo sa prepočíta. Pri plánovaní celého ťahu prežila pôvodná trojica po bežnom návrate so všetkými tromi nažive v 0 z 402 a 0 z 246 pokusov s týmito odmenami. S Elixir vyšlo 171 zo 402 a 132 zo 492. Pred zmenou sily Keepera preveriť v B5 pravidlá návratu a v B9 hodnotu ďalších šiestich posíl.

### Výmeny kariet

Každá prípustná výmena sa porovnáva s vylepšením II karty, ktorú nahrádza. Tá istá zostava, rovnaké poradie miest v balíku. Zahrnutí sú aj vracajúci sa bojovníci. Nová posila odmenu za Hydru nedostane. V stĺpcoch sú výhry pred výmenou a po nej.

| Zostava | Vyradení | Párov | Po jednej karte | S plánom celého ťahu |
|---|---:|---:|---:|---:|
| Pôvodná | 1 | 536 | 9 → 23 | 141 → 165 |
| Pôvodná | 2 | 656 | 6 → 10 | 65 → 126 |
| S Elixir | 1 | 359 | 122 → 121 | 303 → 298 |
| S Elixir | 2 | 886 | 169 → 206 | 621 → 622 |

**Záložná kópia II alebo Zastupovanie.** Pri pôvodnej trojici s plánovaním celého ťahu vyšla výhra v 30 zo 149 a v 114 zo 149 prípadov. Výmena otočila 88 prehier na výhry aj 4 výhry na prehry. Na rozdaní 1027 Zastupovanie dá Aegis štít 11 za 1 energiu a prevezme cielený útok. Pri tejto voľbe vyhrá v 11. ťahu, so Záložnou kópiou II prehrá v šiestom. Pri postupe po jednej karte bol pomer výhier len 2 ku 22. Prínos závisí od situácie a stratégie.

**Hranice merania.** Spolu 5 812 simulácií Keepera na každú stratégiu vrátane kontrol. Jedna simulácia sa môže použiť vo viacerých pároch. Pri spätnom výbere z celého súboru prípustných odmien našiel plánovač aspoň jednu výhru v 140 zo 149 rozdaní s pôvodnou trojicou a vo všetkých 149 pri záchrane Elixir. Pri dvoch pádoch sa posudzujú obe možnosti náhrady. V deviatich zvyšných prípadoch sa nenašla výhra ani postupom po jednej karte.

**Dodatočná skúška deviatich rozdaní.** Pri pôvodnej trojici a výmene Záložnej kópie za Zastupovanie stačilo zvoliť inú dvojicu či poradie akcií na úvod a ukončiť prvý ťah. Od druhého ťahu pokračoval rovnaký plánovač. [Test](simulations/b4-returns.test.mjs) prehrá rozdania 1096, 1233, 1377, 1483, 1660, 1769, 1798, 1824 a 1970 cez pravidlá kampane až do 04b. Napríklad v rozdaní 1377 stačil Úder štítom a Prehriatie. Plánovač pôvodne minul aj poslednú energiu na Absolútnu hodnotu. Našli sme tak aspoň jednu výhernú cestu pre každé z týchto 149 rozdaní. Odmenu aj postup sme vyberali spätne. Tieto príklady sa do výsledkov dvoch stratégií nepripočítavajú.

### Zrozumiteľnosť návratu

Na rozdaní 1028 prežije len Chronos s 2 HP. Po obnove má 17 HP. Ak ešte nie je dostupná Elixir, odovzdá 4 HP za Aegis a 4 HP za Ember. Pôvodná zostava vstupuje s 24/9/14 HP. Po záchrane Elixir si hráč vyberá medzi 32/15/14 HP a 24/15/32 HP. V oboch prípadoch zaplatia Chronos a Elixir po 2 HP za jediný návrat.

V lokálnom Chromium 158 pri 844 × 390 boli údaje pred potvrdením aj po opätovnom načítaní správne v piatich voľbách na rozdaniach 1027 a 1028. Bez Elixir sa však zobrazilo len „Zostava pokračuje bez zmeny.“ [Q8.1](../BACKLOG.md#q8) má znázorniť, odkiaľ HP odišli a kto odpočíva. Skúška používala náhradnú grafiku a syntetické stavy v izolovanom prehliadači. Nedokladá výsledný vzhľad na telefóne.

## Odlišná skúška zostáv

Pôvodný audit plánoval celý ťah už pri Hydre. Pri výbere Elixir, 100 rozdaní a všetkých prípustných základných vylepšeniach bez výmen vzniklo 2 700 súbojov s Keeperom. V porovnateľnej podmnožine s Absolútnou hodnotou II vyšli tieto výsledky. Údaje z dvoch experimentov sa nesčítavajú.

| Zostava | Výhry | Výhry bez pádu | Priemer ťahov na pokus |
|---|---:|---:|---:|
| Aegis, Chronos, Ember | 100/100 | 93/100 | 7,76 |
| Elixir, Chronos, Ember | 98/100 | 46/100 | 7,25 |
| Aegis, Chronos, Elixir | 100/100 | 100/100 | 9,13 |

Výmena Aegis môže podstatne zvýšiť počet zranení, výmena Ember predĺžiť boj. V ďalšej simulácii sledovať následky v ďalších kapitolách. V hre pri výmene ukázať stratu ochrany či horenia a získanú liečbu.
