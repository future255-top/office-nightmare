# B4.1 · Model bossov pre vedľajší chat

Pracuj na GitHube v `future255-top/office-nightmare` na vetve [`b4-bosses`](https://github.com/future255-top/office-nightmare/tree/b4-bosses). Pridelený rozsah je [B4.1](../../../BACKLOG.md#b4). Prvý podblok je **B4.1a · Excel Hydra**. Pripravená vetva sama osebe neznamená hotový model.

## Kto kam zapisuje

| Zodpovedá | Vetva | Rozsah |
|---|---|---|
| Vedľajší chat | `b4-bosses` | Iba nové a existujúce súbory v `docs/simulations/b4/`. Modely, testy a záznamy o vlastných podblokoch. |
| Hlavný chat | `v2-3d` | B3.1 a B3.2, koreňové dokumenty, prevzatie otestovaných zmien B4.1 a neskôr porovnanie B4.2. Do odovzdania necháva tento adresár vedľajšiemu chatu. |

Každý chat pracuje vo vlastnej pracovnej kópii. Jeden zapisujúci chat na vetvu. Záloha je samostatný odkaz na pôvodný commit. Nemeň cudzie vetvy, `main`, klienta, živý balans ani nasadenie. Nevytváraj automatizácie. Súkromné médiá, mená ľudí, prístupové údaje a uložené pozície hráča nepatria na GitHub.

## Podklady iba na čítanie

- [Pravidlá](../../../AGENTS.md), [stav](../../../CURRENT_STATE.md), [postup](../../../PROGRESS.md), [checkpointy](../../../PROGRESS_2.0.md), [plán](../../../ROADMAP.md), [roadmapa 2.0](../../../ROADMAP_2.0.md) a [backlog](../../../BACKLOG.md#b4).
- [Bojové úlohy a poradie](../../BALANS_2.0.md#bossovia), [scenár 8A](../../8A_SCENAR_KAMPANE.md), [bossovia](../../../BOSSES.md) a [audit v21](../../AUDIT_21.md).
- Porovnávaj s [pravidlami kampane](../../../v2/live/combat.mjs) cez `context`, `intent` a skutočný výsledok ťahu. Samotné pôvodné predvolené hodnoty v [aréne](../k14-arena.mjs) a [tréningu](../k15-rules.mjs) môžu byť iné. Keeper používa [profil K1.6.1](../k161-keeper.mjs).

## Poradie a preberacie skúšky

1. **B4.1a · Excel Hydra.** Vytvor `hydra.mjs` a `hydra.test.mjs` v tomto priečinku. Zostav samostatný deterministický model troch avíz a ich výsledkov pre Hydru s 80 HP. Pracuj s dodaným stavom, bez závislosti od rozpracovaného B3 a bez zmeny vstupu. Over dva cykly, výber živého cieľa aj pri zhode HP, plošný zásah, ochranu a hranicu prerušenia pri 17 a 18 bodoch. Over, že porazená Hydra nevykoná ďalší útok. Pri porovnaní s kampaňou kontroluj aj cieľ, silu zásahu a skutočný štít. Model nesmie iba preposlať volanie tomu istému enginu, s ktorým ho porovnáva test.
2. **B4.1b · Deadline Keeper.** Samostatne over 136 HP, nové avízo pri 69 a 68 HP, bonus +3, Nadčas s 1 a 0 energie a zmenu držiteľa Posledného podpisu. Skontroluj aj pád spojenca. Zachovaj rovnaký spôsob odovzdania vstupov a výsledkov ako pri Hydre.
3. **Ďalší bossovia.** Pokračuj po jednom podľa poradia 8A. Každý potrebuje HP, cyklus, avízo, cieľ, fázu, spôsob obrany alebo prerušenia a testy hraničných stavov. Čísla bossov 3 až 10 označ ako pracovné návrhy. Cieľová úspešnosť nie je nameraný výsledok.

V jednom behu urob iba najbližší nedokončený podblok. Výstup má umožniť spoločnú simuláciu bez prepisovania hrdinov, kariet, odmien či uložení. Ak chýba mechanika iného bloku, zapíš potrebný vstup a príklad do odovzdania. Do súborov iného bloku nezasahuj.

## Cyklus jedného podbloku

1. Cez GitHub konektor načítaj aktuálny koniec `b4-bosses` a posledné miestne záznamy v tomto priečinku. Over aj prípadnú prerušenú prácu. Pred úpravou vytvor a over zálohu daného SHA. Zdroje stiahni z jedného SHA. Ak pracuješ s lokálnou kópiou, over jej súlad s GitHubom.
2. Po implementácii spusti z koreňa repozitára `node --test docs/simulations/b4/*.test.mjs`, `node --test docs/simulations/b[12]-*.test.mjs` a `node v2/campaign/test.mjs`. Uveď skutočné výsledky, rozdiely oproti kampani a neoverené miesta. Zdieľané závislosti nemeň.
3. Pri prvom podbloku vytvor a potom aktualizuj **v tomto adresári** `PROGRESS.md` (stav a ďalší krok), `PROGRESS_2.0.md` (vstupy, záloha a testy), `BACKLOG.md` (rozpracované a zostávajúce úlohy) a `CHANGELOG.md` (zmeny). Koreňové súbory aktualizuje hlavný chat pri integrácii.
4. Ulož jeden otestovaný commit. Pred posunom skontroluj, že každý zmenený súbor je pod `docs/simulations/b4/` a že rodič je stále aktuálny koniec `b4-bosses`. Použi bezpečný posun bez force s očakávaným SHA. Pri súbehu načítaj nový stav a znova over zmeny. Potvrď výsledné SHA na GitHube.
5. Odošli používateľovi odkaz na commit, vykonané skúšky a ďalší krok. Bez samostatného zlúčenia alebo nasadenia.

## Prevzatie hlavným chatom

Pri prevzatí porovnaj oba konce vetiev od spoločného predka. Ak už vedľajší chat na dohodnutom podbloku skončil, over zoznam súborov, rozdiely pravidiel a testy na spojenej pracovnej kópii. Pri odchýlke mimo vyhradeného adresára ju najprv vyrieš bez prepisovania cudzej práce. Do spoločnej histórie zapíš prevzaté SHA, merania a otvorené úlohy. B4.1 uzavri až po kontrole všetkých desiatich modelov. B4.2 nadväzuje na B3 a B4.1.
