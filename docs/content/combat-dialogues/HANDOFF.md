# Odovzdanie bojových dialógov · BD1 až BD9

Vetva `content-combat-dialogues` vychádza z [88bcfe0f](https://github.com/future255-top/office-nightmare/commit/88bcfe0fae04208f1e2872b8d876f2eaf83e0cd9). Celá zmena je v `docs/content/combat-dialogues/`. Na prevzatie použi revíziu BD9 obsahujúcu tento dokument. Vetva neobsahuje zapojenie do klienta, úpravu simulátora, zvuk, grafiku ani nasadenie.

## Čo prevziať

| Časť | Súbory a účel |
|---|---|
| BD1 | [PERSONALITIES.md](PERSONALITIES.md) opisuje 15 správcov a 10 hrdinov. [roster.mjs](roster.mjs) určuje ID, fázy a štyri povinné hrdinky. |
| BD2 až BD6 | [bosses.mjs](bosses.mjs), [heroes.mjs](heroes.mjs), [pairs.mjs](pairs.mjs), [story.mjs](story.mjs), [architect.mjs](architect.mjs) a spoločná konštrukcia dát v [lines.mjs](lines.mjs). |
| BD7 | [dialogue.mjs](dialogue.mjs) je jediný potrebný vstupný bod pre klienta. Ponechaj osem modulov spolu a zachovaj relatívne importy. |
| BD8 a BD9 | [catalog.test.mjs](catalog.test.mjs), [selector.test.mjs](selector.test.mjs), [trials.mjs](trials.mjs), [TEST_REPORT.md](TEST_REPORT.md). Testy nepatria do balíka klienta. |
| Dokumentácia | [README.md](README.md), [INTEGRATION.md](INTEGRATION.md), tento dokument a lokálne [PROGRESS.md](PROGRESS.md), [PROGRESS_2.0.md](PROGRESS_2.0.md), [BACKLOG.md](BACKLOG.md), [CHANGELOG.md](CHANGELOG.md). |

Katalóg má 585 základných replík bossov, 270 reakcií kolegov a 58 ďalších viet Architekta. Zvyšných 276 replík tvorí 90 rozhovorov kolegov a 48 výmen pre dvojice Auditor a Hex, KPI a Aurora, Replikátor a Nox, Administrátor a Nexus. Každý z 1 051 záznamov aj každá z 1 189 replík má vlastné ID. Po redakcii majú 3 až 8 slov a najviac 46 znakov.

## Poradie integrácie pre hlavného agenta

1. Porovnaj posledné pravidlá kampane s [D4](../../simulations/b8-campaign/D4.md) a [D5](../../simulations/b8-campaign/D5.md). Over aktuálne ID a presné názvy kombinácií. Vyber jediný zdroj bublín, aby súbežne nebežali staršie reakcie.
2. Pre každý boj vytvor `startDialogue` nad potvrdenou zostavou. Použi oddelený seed. Presné polia, spustiteľný príklad a pravidlá pamäte sú v [INTEGRATION.md](INTEGRATION.md).
3. Po potvrdení kroku prelož účinky do jedného rámca a zavolaj `advance`. V rovnakom zápise zachovaj stav hry aj `save()`. Pri obnove zavolaj `restoreDialogue`. Pri ďalšom pokuse v kampani prenes `history()`.
4. Výstup ukáž postupne nad rečníkmi, bez zablokovania kariet. Potlač prekrývanie s výučbou a scénami. Príbehové informácie musia ostať v scénach aj pri úplne tichom boji. Architekt reaguje na viditeľnú pomoc. Pamäť textu nemení jeho stratégiu ani rozuzlenie.
5. Spusti z koreňa `node --test docs/content/combat-dialogues/*.test.mjs`. Po zapojení porovnaj identický boj so zapnutými a vypnutými bublinami vrátane výsledku, spotreby energie, kariet a poradia náhody. Na telefóne skús aj sedem kariet, dlhú výmenu, výučbu a návrat po prerušení.

## Overené a otvorené

V Node.js 24 prešlo 16 zo 16 testov. Dávka 3 600 syntetických priebehov pokryla 120 zostáv, 1 800 opakovaní a 3 600 obnovení cez JSON. V 1 996 z 2 001 bežných priebehov zazneli tri alebo štyri repliky bossa. Vo všetkých bežných priebehoch reagoval jeden alebo dvaja hrdinovia. Cielené sondy vyvolali každý záznam.

Opravené boli chýbajúce označenie predpovede, potlačenie druhej zmeny fázy Architekta a nepresnosti vo formuláciách. Použi formát `bd-sk-2`. Predchádzajúce pracovné snímky dialógov nemajú migráciu.

Otvorená zostáva väzba na reálne udalosti enginu a vizuálny test. Skontroluj predovšetkým prahy výraznej straty HP, časovanie príbehových schopností a čitateľnosť na telefóne. Pri dlhých bojoch sa limit môže minúť pred poslednou fázou. Pri rýchlom konci môže odstup potlačiť aj vetu pri výhre. Výber nič nedopĺňa spätne. Tieto frekvencie vyhodnoť na skutočných bojoch pred zmenou limitov.
