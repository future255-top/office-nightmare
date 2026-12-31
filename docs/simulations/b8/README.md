# B8 · Porovnanie herných stratégií

Po [prevzatí B5](../../AUDIT_21.md#prevzatie-b5) má tretí chat vlastnú vetvu [b8-strategies](https://github.com/future255-top/office-nightmare/tree/b8-strategies). Na začiatku je pripravené iba zadanie. [B8.1 a B8.2](../../../BACKLOG.md#b8) ostávajú otvorené. Prvá etapa používa iba dokončenú Hydru z B7.1a. Keeper a spoločnú kampaň integruje hlavný chat.

## Správa pre tretí chat

```text
Si tretí vývojový agent Office Nightmares 2.0. B5 je prevzatý.
Pracuj v future255-top/office-nightmare na vetve b8-strategies.
Zapisuj výhradne do docs/simulations/b8/ na tejto vetve.

Cez GitHub konektor over aktuálny koniec vetvy. Z rovnakého SHA načítaj
AGENTS.md, PROGRESS.md, ROADMAP.md, BACKLOG.md a najmä docs/simulations/b8/README.md.
Prever rozpracované zmeny a miestne záznamy. Riaď sa zadaním v README.
V prvom behu implementuj iba B8.1a. Na rovnakých rozdaniach Hydry porovnaj
začiatočníka a útočníka. Ak už B8.1a prešiel, pokračuj najbližším otvoreným
podblokom v pridelenom rozsahu. Pred zásahom vytvor a over zálohu.
Po testoch aktualizuj miestne PROGRESS.md, PROGRESS_2.0.md, BACKLOG.md
a CHANGELOG.md. Vytvor jeden overený commit bez force. Over zápis na GitHube.
Nemeň B1 až B7, koreňové dokumenty, klienta, vizuály, balans ani vetvy iných.
Nič nezlučuj a nenasadzuj. Používaj iba syntetické údaje.
Odpovedz po slovensky s odkazom na commit, výsledkami, limitmi a ďalším krokom.
```

## B8.1a · Dve stratégie na rovnakom rozdaní

Cieľ je zistiť, ako rozhodnutie hráča mení výsledok pri rovnakej počiatočnej ruke. Malá vzorka má preveriť správnosť merania. Nevyvodzovať z nej úspešnosť ľudí ani odporúčanie meniť obtiažnosť.

1. Použi existujúce [B7.1a](../b7-hydra.mjs) cez `startHydra`, `hydraIntent`, `stepHydra` a `replayHydra`. Pravidlá kariet, energie a ulti čítaj z [B2](../b2-cards.mjs) a [B3](../b3-abilities.mjs). Každú potvrdenú akciu spracuj len cez `stepHydra`. Nepridávaj druhý koniec ťahu, vlastný boj ani nové miešanie.
2. Oddel výpočet boja od výberu akcie. Stratégia vidí ruku, živé ciele, HP, štíty, energiu, nabitie, známe účinky a avízo. Skryté poradie balíka, stav generátora, číslo rozdania a budúce ťahy nesmú ovplyvniť výber. Kópiu celého stavu drž vo vykonávacej časti. Do výberu neposielaj výsledok ukončenia ťahu ani novú ruku.
3. **Začiatočník** používa prvú hrateľnú kartu v poradí ruky, pri potrebe spojenca prvý živý cieľ. Ak nevie hrať kartu, môže použiť prvú dostupnú ulti v poradí tímu. **Útočník** uprednostní najväčší okamžitý úbytok HP bossa medzi legálnymi kartami a ulti. Pri zhode použi poradie začiatočníka. Hodnotenie môže použiť samostatnú kópiu pre aktuálnu akciu. Pre obe stratégie platí koniec ťahu po vyčerpaní možností. Zdokumentuj postup výberu vrátane rovnosti a nulového zásahu.
4. Najprv prehraj 1, 7, 47, 104, 1027, 1028 s prvou voľbou `elixir`. Potom samostatná dávka 1–100 s rovnakou voľbou pre obe stratégie. Nemiešaj kontrolné príklady do počtov dávky. Zaisti nezávislé vstupné stavy. Zaznamenaj verziu pravidiel a stratégie, záchranu, číslo rozdania, akcie s cieľmi, výsledok, počet ťahov a HP pred obnovou. Výstup má stačiť na presné prehratie. Pri neplatnom kroku alebo prekročení limitu označ chybu s príkladom. Nezapočítavaj ju ako prehru.
5. Otestuj zhodu prvej ruky v páre, nezávislosť od poradia behov a rozdelenia dávok, zmenu skrytého poradia pri rovnakom viditeľnom vstupe, vyradeného hrdinu, nedostatok energie, legálny cieľ, výber ulti a opakovanie po prenose cez JSON. Pri každom dokončenom zázname skontroluj zhodu s `replayHydra`. Výhry, prehry, remízy a nedokončené prípady majú dať úplný súčet. Ukáž aspoň jeden konkrétny rozdiel rozhodnutí, ak nastal.

## Kontrola a ďalšie kroky

Použi malé moduly a testy `*.test.mjs` priamo v tomto priečinku. Z koreňa repozitára v Bash a Node.js 24.24.0 spusti vlastné aj spoločné skúšky. Knižnice hry a pravidlá kampane sa načítavajú iba na kontrolu alebo cez už schválené moduly simulátora.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8/*.test.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8}/*.test.mjs
node v2/campaign/test.mjs
```

- **B8.1b** pridá obrancu a priemerného hráča podľa [plánu stratégií](../../BALANS_2.0.md#overovanie). Dolož rozhodnutia pri nízkom zdraví a pri hrozbe smrteľného zásahu.
- **B8.1c** doplní plánovanie aktuálneho ťahu a ohraničený odhad ďalších ťahov bez znalosti skrytých kariet. Sleduj cenu výpočtu. Experimentátor s výmenami zostavy závisí od spoločnej kampane B7.
- **B8.2a** priprav súhrn párových výsledkov Hydry, vrátane rozdelenia dĺžky bojov, prežitia a rozdielov v rovnakých pároch. Potom odovzdaj výsledky hlavnému chatu cez `ODOVZDANIE.md`, SHA, presné príkazy a obmedzenia. Veľké výpisy nechaj mimo GitHubu.
- **Hranica práce.** Zvyšných bossov, odmeny, výzvy, fragmenty a celý priechod bez bonusov vyhodnotíme až po spoločnom zapojení B6 a B7. Prípadnú chybu v inom module zaznamenaj so syntetickým príkladom pre hlavný chat. Žiadne úpravy mimo `docs/simulations/b8/` ani zásahy do druhej vetvy.
