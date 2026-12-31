# B5 · Ekonomika Medzičasu

**B5 je prevzatý na `v2-3d`.** [Odovzdanie](ODOVZDANIE.md) · [Výsledky prevzatia](../../AUDIT_21.md#prevzatie-b5) · [Nové zadanie tretieho chatu](../b8/README.md). Nižšie je pôvodné zadanie B5 pre zachovanie histórie.

Tretí chat pripraví samostatný výpočet odmien, návratov a opakovaných pokusov. Prvý krok je **B5.1a**. Čísla sú pracovné varianty na porovnanie. Konečné vyváženie patrí do spoločnej simulácie po overení bossov. Vytvorenie tejto vetvy neuzatvára žiadnu úlohu B5.

## Správa na spustenie tretieho chatu

```text
Si tretí vývojový agent hry Office Nightmares 2.0. Zodpovedáš za B5 – ekonomiku Medzičasu v simulátore.

Repozitár https://github.com/future255-top/office-nightmare
Pracovná vetva b5-economy
Zapisuj výhradne do docs/simulations/b5/ na tejto vetve.

Cez GitHub konektor over aktuálny koniec vetvy. Z rovnakého SHA načítaj AGENTS.md, PROGRESS.md, ROADMAP.md, BACKLOG.md a najmä docs/simulations/b5/README.md. Riaď sa jeho zadaním a skontroluj rozpracované zmeny.

Ak ešte B5 nezačal, implementuj iba B5.1a – pridelenie a šetrenie odmien za prvé víťazstvá. Ak už práca začala, pokračuj najbližším nedokončeným podblokom. Pred úpravami over zálohu. Vytvor funkčný model, otestuj ho a aktualizuj záznamy vo svojom priečinku. Ulož jeden overený commit bez force a over ho na GitHube.

Nemeň hru, živý balans, koreňové dokumenty ani prácu ostatných agentov. Nič nezlučuj a nenasadzuj. Odpovedz po slovensky s odkazom na commit, výsledkami testov, otvorenými otázkami a ďalším krokom.
```

## Rozdelenie práce

| Chat | Vetva | Práca |
|---|---|---|
| Hlavný | `v2-3d` | Kontroly B4.2, spoločné súbory a integrácia po overení. |
| Druhý | `b4-bosses` | Modely bossov v `docs/simulations/b4/`. |
| Tretí | [b5-economy](https://github.com/future255-top/office-nightmare/tree/b5-economy) | Iba `docs/simulations/b5/` vrátane testov a miestnych záznamov. |

Každý chat má vlastnú pracovnú kópiu. Hlavný chat necháva tento adresár tretiemu až do odovzdania. Do súborov iných blokov nezasahuj. Ak chýba vstup, zdokumentuj ho s príkladom. Používaj umelé dáta v pamäti. Nezverejňuj súkromné médiá, skutočné mená, tajné údaje ani hráčske pozície. Nemeň `main`, klienta, nasadenie ani automatizácie.

## Podklady na čítanie

- [Pravidlá](../../../AGENTS.md), [postup](../../../PROGRESS.md), [plán](../../../ROADMAP.md), [úlohy B5](../../../BACKLOG.md#b5), [stav](../../../CURRENT_STATE.md), [checkpointy](../../../PROGRESS_2.0.md) a [roadmapa](../../../ROADMAP_2.0.md).
- [Medzičas](../../BALANS_2.0.md#medzičas), [voľby po prehre](../../BALANS_2.0.md#po-prehre), [kuchynka](../../K2_9_KUCHYNKA.md) a [skúšky návratu pred Keeperom](../../AUDIT_21.md#keeper-po-vyradení-hrdinu).
- Prevezmi identifikátory [hrdinov](../b1-heroes.mjs) a [kariet](../b2-cards.mjs). Použi [zostavy B3](../b3-parties.mjs) a [zranenia K2.9](../k29-injury.mjs). Porovnávaj s [pravidlami kampane](../../../v2/campaign/path.mjs) a [bojom](../../../v2/live/combat.mjs) v rozsahu dvoch hrateľných bossov. Na výpočet nepotrebuješ obsah vetvy druhého chatu.

## Prvý podblok B5.1a

Vytvor v tomto adresári `rewards.mjs` a `rewards.test.mjs`. Z dodaného stavu jednej kampane a udalosti vráť nový stav s výsledkom a dôvodom rozhodnutia. Vstup nemeň. Výpočet musí byť opakovateľný bez grafiky, úložiska a sieťových volaní.

1. Porovnaj dve oddelené pravidlá na rovnakom slede udalostí. Pri bežnej prvej výhre dá pôvodný variant jednu voľbu bez prenosu voľby do ďalšej odmeny. Alternatíva pripíše dva body, ktoré možno šetriť. Pri ďalších ôsmich bossoch označ pokračovanie pravidla v21 ako modelový predpoklad.
2. Prvú výhru eviduj podľa kampane a bossa. Uchovaj pôvod každej odmeny a účastníkov víťazného boja, aby neskôr šlo skontrolovať oprávnenosť. Počítaj iba bežné odmeny. Kuchynku a finále rozlíš samostatne.
3. Over prvú výhru, opakovanie aj s iným rozdaním, dvojité potvrdenie, prehru, remízu, náhľad, obnovu po prevode stavu do JSON a späť, novú kampaň a chybné vstupy. Žiadna z týchto situácií nesmie znova pripísať už získanú odmenu. Over, že nová kampaň začína nezávisle.
4. Výsledok dokáž na konkrétnych príkladoch a porovnaj oba režimy s očakávanými hodnotami nezávisle od kódu modelu.

| Kontrolný príklad | Pôvodný variant | Bodový variant bez míňania |
|---|---|---|
| Prvé víťazstvo nad Hydrou | 1 ponuka na výber | 2 body |
| Ďalšia výhra nad tou istou Hydrou | 0 ďalších ponúk | Stále 2 body |
| Prvá výhra nad Keeperom po Hydre | 1 nová ponuka | Spolu 4 body |
| Bossovia 3, 6, 9 | Kuchynka | Bez bežných bodov |
| Boss 10 | Finále | Bez bežných bodov |
| Prvé výhry 1 až 10 | Celkovo 6 bežných ponúk | 12 bodov za 1, 2, 4, 5, 7 a 8 |

Po B5.1a odovzdaj výsledok. Výdavky, liečenie a návraty majú vlastné skúšky v ďalších podblokoch.

## Nadväzujúce podbloky

- **B5.1b · Nákupy.** Vyskúšaj ceny 1 bod za I → II, 2 za II → III a 2 za novú kartu s výmenou u rovnakého hrdinu. Porovnaj dostupnosť III od Dashboardu. Over nedostatok bodov, strop III, zachovanie veľkosti balíka, zákaz straty posledného útoku výmenou za podporu a varovanie pri strate posledného štítu.
- **B5.1c · Oprávnenosť.** Pri bezprostrednom výbere povoľ iba účastníkov víťazstva, ktorí pokračujú. Čerstvá posila nemá nárok na odmenu za predošlý boj. Pri šetrení porovnaj alternatívy na príklade neskorej záchrany, zmeny zostavy a stavu bez oprávnenej karty. Neuzatváraj otvorené pravidlá bez merania.
- **B5.2 · Zdravie a kuchynka.** Po častiach prever polovicu chýbajúcich HP zaokrúhlenú nahor, limit zranenia 75 %, náhradu, jednorazový prenos 4 HP za nútený návrat a kuchynku namiesto bežnej odmeny. Zopakuj rozdania 1027 a 1028. Pri druhom má Chronos po obnove 17 HP a vstupuje s 9 alebo 15 HP podľa zostavy.
- **B5.3 · Po prehre.** Over rovnaký pokus, Medzičas, zmenu zostavy, výzvy a menu. Z bezpečného stavu pred bojom umožni preveriť posledné vylepšenie do ďalšej výhry. Kontroluj zachovanie bodov, HP, rozdaní a nárokov. Samotné výzvy patria do B6.

## Postup pri každom spustení

1. Over aktuálne SHA vetvy `b5-economy` a miestne záznamy. Skontroluj prerušenú prácu. Pred zásahom vytvor a over samostatnú zálohu daného SHA na GitHube, napríklad `backup/b5-before-<podblok>-<krátke-sha>`. Existujúcu zálohu neprepisuj. Zdroje čítaj z jedného SHA a over kontrolné súčty.
2. Vykonaj iba najbližší nedokončený podblok. Spusti z koreňa repozitára cielené skúšky a regresie.

```sh
node --test docs/simulations/b5/*.test.mjs
node --test docs/simulations/b[1234]-*.test.mjs
node v2/campaign/test.mjs
```

3. Pri prvej implementácii založ a potom po každom podbloku aktualizuj **iba v tomto priečinku** súbory `PROGRESS.md` (stav a ďalší krok), `PROGRESS_2.0.md` (vstupné SHA, záloha, príklady a testy), `BACKLOG.md` (otvorené úlohy) a `CHANGELOG.md` (zmeny). Odlišuj meranie od návrhu. Koreňové záznamy spravuje hlavný chat.
4. V jednom commite zahrň model, testy a záznamy. Over všetky zmenené cesty aj rodiča. Tesne pred zápisom znova skontroluj SHA. Posuň iba `b5-economy` s očakávaným SHA a bez force. Pri súbehu načítaj novú verziu a znova over zmeny. Žiadne vetvy nemaž. Potvrď výsledné SHA a obsah z GitHubu.
5. Odošli odkaz na commit, výsledky skúšok, rozdiely oproti v21, obmedzenia a ďalší krok. Pri prekážke uveď, čo zostalo neoverené. Nezlučuj vetvy. Hlavný chat pri prevzatí skontroluje rozdiel od spoločného predka a spustí testy aj so spoločnými zmenami.
