# B8.2c · Kedy možno použiť ulti na Hydre

**Zadanie pre tretí vývojový chat.** Zisti, koľko rozhodnutí uplynie medzi nabitím, prvou príležitosťou a použitím ulti. Zmeraj aj to, v koľkých pôvodných bojoch by po prvej ulti zostal čas a energia na ďalšiu. Výsledky patria do [diskusie B8.5](../../BALANS_2.0.md#počet-ulti-v-boji). Počet ulti ani parametre nabíjania zatiaľ nemeníme.

## Práca na vetve

- Repozitár `future255-top/office-nightmare`, vetva `b8-ulti-timing`. Zmeny iba v `docs/simulations/b8-ulti-timing/`. Hlavný chat rieši B7.2b, druhý chat B6. Tvojím vstupom je prevzaté [B8.2b](../b8-card-usage/ODOVZDANIE.md).
- Cez GitHub konektor over koniec vetvy a prípadnú rozrobenú prácu. Načítaj z jedného SHA [AGENTS.md](../../../AGENTS.md), [PROGRESS.md](../../../PROGRESS.md), [ROADMAP.md](../../../ROADMAP.md), [BACKLOG.md](../../../BACKLOG.md), aktuálne časti CURRENT_STATE.md, ROADMAP_2.0.md a PROGRESS_2.0.md, toto zadanie a miestne záznamy, ak už existujú. Začni T1. Pri ďalšom spustení nadviaž na posledný overený krok.
- Jeden podblok na beh. Pred zmenou vytvor a over zálohu svojho SHA. Pri T1 založ miestne `PROGRESS.md`, `PROGRESS_2.0.md`, `BACKLOG.md` a `CHANGELOG.md`. Pri každom kroku ich doplň spolu s testami a kódom v jednom commite. Over rozsah, použi `expected_sha` a `force=false`. Pri pohybe vetvy znova načítaj stav a otestuj. Over zápis na GitHube.
- Priebežne stručne informuj približne každú minútu. Centrálne dokumenty, ostatné moduly a hráčsky kód iba čítaj. Bez nasadenia, zmeny balansu, zlúčenia, mazania vetiev a automatizácií. Použi len simulované boje. Pracovné dávky ulož do dočasných priečinkov mimo projektu. Do repozitára patria súhrny a reprodukovateľné príklady, žiadne pozície či súkromné údaje.

## T1 · Prvá skutočná príležitosť

Implementuj čistú funkciu pre jeden úplný záznam [Hydry B7](../b7-hydra.mjs). Použi [U1](../b8-card-usage/usage.mjs) na porovnanie možností a [B3](../b3-abilities.mjs) na pravidlá. Odmietni neúplný, poškodený alebo neplatný záznam. Vstupy musia zostať nezmenené.

1. Zaznamenaj prvé dosiahnutie plného náboja **po** akcii, prvú platnú možnosť použiť ulti **pred** rozhodnutím a skutočné použitie. Čísluj akcie od 1 vrátane `end`. Zahrň číslo ťahu, energiu, dostupných hrdinov, zvolenú akciu, vlastníka použitej ulti a výsledok boja. Tri dostupné ulti pri jednom rozhodnutí znamenajú jednu tímovú príležitosť.
2. Rozlíš nenabitie, nabitie bez ďalšej možnosti, nevyužitú príležitosť, okamžité a odložené použitie. Pri prvej príležitosti uveď, či bola dostupná bežná karta. Odklad meraj rozdielom indexov rozhodnutí aj čísel ťahov. Zostávajúce ťahy po použití počítaj ako posledný ťah mínus ťah použitia. Chýbajúci okamih označ `null`.
3. Otestuj koniec boja poslednou kartou, nedostatok energie, vyradeného hrdinu, viac príležitostí v jednom ťahu aj poškodený vstup. Zhodu skontroluj cez prehratie podľa [v21](../../../v2/live/combat.mjs).

**Kontrola na rozdaní 47.** Pre [stratégie B8](../b8/run.mjs) expert aj začiatočník dosiahnu 6/6 po akcii 6 s kartou `a`. Pred rozhodnutím 7 v 2. ťahu majú 2 energie. Expert použije `!2` za Ember a skončí v 6. ťahu po 22 akciách. Začiatočník ulti nepoužije a skončí v 8. ťahu po 30 akciách.

## T2 · Odhad ďalšieho nabitia

Po skutočnom použití ulti spusti na nule samostatné počítadlo mimo bojového stavu. Nikdy nezahraj druhú ulti. Pôvodný záznam, výber stratégie, energia aj výsledok zostávajú rovnaké.

- Pripočítaj len cenu neskorších bežných kariet podľa `cardCost` zo stavu pred zahraním. Cena ulti, `end`, prírastok či pokles zostatku energie, vrátená energia a dlh sa samostatne nepripočítavajú. Over Požičaný čas. Použi `limits.charge` a `limits.cost` z B3.
- Oddelene zaznamenaj dosiahnutie 6/6 a prvé nasledujúce rozhodnutie, pri ktorom by na použitie stačila energia a bol by dostupný aspoň jeden živý oprávnený hrdina proti živej Hydre. Na dočasnej kópii pre kontrolu cez `canUseUltimate` zmeň len náboj a príznak už použitej ulti. Kópiu neposielaj späť do súboja. Nepridávaj rozhodnutie po konci boja. Ak prvá ulti nepadla, ukazovateľ druhej sa neuplatňuje.
- Expert 47 dosiahne odhadovaných 6/6 po akcii 14 s kartou `u` v 4. ťahu. Má len 1 energiu. Prvá ďalšia možnosť by nastala pred akciou 17 s kartou `r` v 5. ťahu so 4 energiami. Otestuj tiež nedosiahnutie limitu, nabitie pri dorazení a prípad bez prvej ulti. Nepredpovedaj výsledok zmeneného boja.

## T3 · Dve vzorky a odovzdanie

- Na Hydre použi pôvodnú zostavu a všetkých šesť stratégií B8. Cez [D1](../b8-batches/batches.mjs) a [D2](../b8-batches/checkpoints.mjs) oddelene spracuj 1–100 a 10 001–10 200 po siedmich rozdaniach. Over obnovu, opačné poradie, chýbajúcu či duplicitnú časť a zhodu so [súčtami U2 a U3](../b8-card-usage/ODOVZDANIE.md). Kontrolné boje nezapočítaj. Referencia má 600 a 1 200 bojov, 13 301 a 26 855 rozhodnutí, 500 a 1 000 skutočných ulti.
- Za každú stratégiu a vzorku uveď počty kategórií T1, rozdelenie podľa hrdinu a ťahu, medián odkladu a zostávajúcich ťahov. V T2 uvádzaj počet dosiahnutí limitu a počet ďalších možností **z bojov so skutočnou prvou ulti**. Pri nulovom menovateli použi `null`. Odhad vypovedá o priestore v pôvodnom boji. Neurčuje, či by hráč druhú ulti použil a ako by sa zmenila výhra.
- Pridaj `ODOVZDANIE.md` s príkazmi, súhrnmi, konkrétnymi príkladmi a obmedzeniami. Uveď aj chýbajúce typy prípadov vo vzorke. Pošli hlavnému chatu finálne overené SHA, výsledky a rozsah zmien. B8.1 a B8.2 ostávajú otvorené. Porovnanie variantov A až E, iné stratégie, zmeny výučby aj balansu počkajú na spoločnú diskusiu po výpočtoch kampane.

## Testy pred každým odovzdaním

Spusť z koreňa svojej vetvy v Bash na Node.js 24.24.0. Základ pred T1 má 557 testov simulátora, navyše pribudnú miestne testy. Každý krok musí obsahovať spustiteľný kód a testy.

```bash
set -e
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-ulti-timing/*.test.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage,8-ulti-timing}/*.test.mjs
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
node docs/simulations/b8-card-usage-audit.mjs
node v2/campaign/test.mjs
```
