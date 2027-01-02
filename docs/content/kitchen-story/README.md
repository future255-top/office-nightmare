# Kuchynka C2 · Office Nightmares 2.0

Aktuálne odovzdanie je v [HANDOFF_6.md](HANDOFF_6.md). [Zapojenie](INTEGRATION_6.md) · [Regresia](TEST_REPORT_6.md) · [Udalosti](EVENTS_6.md). Rozsah po odmenu B07, bez spustenia B08.

Predchádzajúce odovzdanie je v [HANDOFF_5.md](HANDOFF_5.md). Na pripojenie po druhú kuchynku použi [INTEGRATION_5.md](INTEGRATION_5.md). [Regresia KS60](TEST_REPORT_5.md) obsahuje spustenie z čistej kópie a odhady čítania.

Predchádzajúca verzia je v [HANDOFF_4.md](HANDOFF_4.md). Pozri [rozhranie](INTEGRATION_4.md), [prvú návštevu](FIRST_KITCHEN_4.md) a [regresiu](TEST_REPORT_4.md). Plné integračné testy vyžadujú tri referenčné stromy.

Samostatné slovenské scenáre a stavový modul pre štyri prestávky v kampani. Jadro C2 nemá externé závislosti. Obsahuje návrhy réžie, zvuku a pohybu pre budúce spracovanie v klientovi. Zdrojové dáta sú exporty ES modulov.

| Po víťazstve | V miestnosti | Čo sa zmení | Ďalej |
|---|---:|---|---|
| 3 · Inbox | 6 | Káva, úľava a prvá otázka o čase | Dashboard |
| 6 · SAS | 9 | Poruchy, pochybnosti o Architektovi | Meeting |
| 9 · Auditor | 10 | Dva výpisy, rozhodnutie zostať | KPI s Aurorou |
| 12 · Replikátor | 10 | Núdzové svetlo a posledná príprava | Administrátor s Nexus |

## Kde začať

- [Priestor, svetlo a mobilné ovládanie](KITCHEN_DESIGN.md) a [súradnice](room.mjs).
- [Vstupné scény](scenes.mjs) obsahujú 48 replík s réžiou. [Desať osobných príbehov](PERSONAL_STORIES.md) vedie na [40 kapitol](stories.mjs) s 200 replikami.
- [Dobrovoľné otázky](talks.mjs) majú 120 samostatných odpovedí. Na jednej trase sa ponúkne 18 + 27 + 30 + 30 otázok. [Rozhovory pri čakaní](ambient.mjs) tvoria samostatný výber 52 scén, najviac dve za návštevu.
- [Predmety](objects.mjs) majú 60 stavov, každý s reakciou na opakovanie a podmienenou replikou. Dokumenty sa pripájajú cez ID.
- [Modul](kitchen.mjs) a [dohoda s klientom](INTEGRATION.md) opisujú aj ukladanie, návraty a hranicu zodpovednosti kampane.
- [Výsledky](TEST_REPORT.md), [odovzdanie](HANDOFF.md) a [body obnovy](PROGRESS_2.0.md).

## Lokálna kontrola

Z koreňa repozitára v Node.js 24 bez inštalácie balíkov

```sh
cd docs/content/kitchen-story
node --test kitchen.test.mjs
```

## Ďalšia práca

Pracovať po menších overiteľných zmenách. Pred úpravou overiť vetvu, SHA a zálohu. Čítať potrebné časti dokumentácie a zmenené súbory. Neopakovať rozbor nezmeneného kódu. Približne každú minútu stručne oznámiť postup a prekážky. Pri otázke „Stav?“ odpovedať a pokračovať. Počas vývoja cielene testovať, pred odovzdaním vykonať celú regresiu a zhrnúť výsledky. Po bloku aktualizovať miestne záznamy, zapísať commit bez force a overiť rozsah aj obsah na GitHube. Úspora času nesmie oslabiť ochranu dát, kvalitu textov ani testy.

## Rozšírenie KS10–KS20

Druhý balík pokrýva kampaň od potvrdenia prvého cieľa až po titulky a bonusy. Začni v [HANDOFF_2.md](HANDOFF_2.md). K dispozícii sú [príbehová biblia](STORY_BIBLE.md), [presné zapojenie](INTEGRATION_2.md), [rozsah textov](PACE.md) a [spoločné testy](TEST_REPORT_2.md).
## KS21–KS33 · Variant C

[Odovzdanie výučby](HANDOFF_3.md) · [Mapa](LEARNING.md) · [Pripojenie](INTEGRATION_3.md) · [Kontrola tipov](LOADING_AUDIT.md) · [Regresia a čas čítania](TEST_REPORT_3.md)

Obsahové moduly fungujú samostatne. Príručka a denník poskytujú iba odomknuté projekcie. Pri prenose do klienta zachovať povinné oznamy KS20 a odlišovať ich od preskočiteľnej pomoci.
