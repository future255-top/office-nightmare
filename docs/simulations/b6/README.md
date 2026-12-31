# B6 · Fragmenty moci a dobrovoľné výzvy

Druhý chat preberá B6 po [odovzdaní B4](../b4/ODOVZDANIE.md). Vývoj prebieha na vetve [b6-fragments](https://github.com/future255-top/office-nightmare/tree/b6-fragments). Tento súbor je zadanie. B6 zatiaľ nemá implementáciu v tomto východiskovom bode.

## Správa pre druhý chat

```text
Si druhý vývojový agent Office Nightmares 2.0. B4 je prevzatý.
Tvoja nová úloha je B6 – fragmenty moci 10 bossov a 30 dobrovoľných výziev v simulátore.

Repozitár: future255-top/office-nightmare
Pracovná vetva: b6-fragments
Zapisuj iba do docs/simulations/b6/ na tejto vetve.

Cez GitHub konektor over aktuálne SHA vetvy b6-fragments. Z toho istého SHA načítaj AGENTS.md, PROGRESS.md, ROADMAP.md, BACKLOG.md a najmä docs/simulations/b6/README.md. Riaď sa jeho zadaním. Skontroluj rozpracované zmeny aj miestne záznamy.

Ak B6 ešte nezačal, implementuj iba B6.1a – získanie fragmentu pri prvom víťazstve nad každým bossom v danej kampani. Over, že opakovanie, dvojité potvrdenie, obnovenie ani remíza nepridajú odmenu navyše. Ak už práca začala, pokračuj najbližším nedokončeným podblokom.

Pred úpravami over zálohu aktuálneho SHA na GitHube. Urob jeden malý funkčný krok, spusti cielené testy aj regresie podľa README, aktualizuj štyri miestne záznamy a ulož jeden overený commit. Pred zápisom znova skontroluj SHA, použi bezpečný posun bez force a over výsledok na GitHube.

B4 používaj iba na čítanie. B5 a Medzičas rieši tretí agent. Nemeň hru, živý balans, vizuály, spoločné súbory ani iné vetvy. Nič nezlučuj a nenasadzuj.

Odpovedz stručne po slovensky. Uveď odkaz na commit, testy, otvorené otázky a ďalší krok.
```

## Hranice práce

- Na vlastnej pracovnej kópii zapisuj výhradne do `docs/simulations/b6/`. Vývojová vetva `v2-3d` a koreňové dokumenty patria hlavnému chatu. Vetva `b4-bosses` je odovzdaná. B4 je už súčasťou východiskového commitu B6.
- Tretí chat na `b5-economy` rieši odmeny, zdravie, kuchynku, opakovanie a odchod na výzvy. B6 spracúva účasť vo výzve a jej výsledok. Na testy používaj samostatné syntetické vstupy. B6 musí fungovať bez rozpracovanej vetvy B5. Prípadný chýbajúci vstup pre B7 popíš na príklade.
- Používaj [pravidlá B6](../../BALANS_2.0.md#fragmenty-a-výzvy), [plán](../../../ROADMAP_2.0.md), [stav](../../../CURRENT_STATE.md), [checkpoint](../../../PROGRESS_2.0.md) a [úlohy](../../../BACKLOG.md#b6). Mechaniky čerpaj z [B4](../b4/ODOVZDANIE.md) a názvy z [príbehovej tabuľky](../b4/PROGRESS.md#nazvy). Pri porovnaní s pôvodnou kampaňou používaj výhradne kompatibilné názvy v21. Napríklad v príbehu Keeper používa Časovú pečiatku, v21 používa Posledný podpis.
- Všetky navrhované hodnoty sú pracovné. Hráčske pozície, súkromné médiá, mená ľudí a tajné údaje do repozitára nepatria. Žiadne grafické práce, zmeny klienta, nasadenie, automatizácie ani mazanie vetiev.

## Prvý podblok B6.1a

Vytvor tu `fragments.mjs` a `fragments.test.mjs`. Zo stavu kampane a potvrdeného výsledku boja vypočítaj nový stav a vysvetliteľný výsledok. Vstupy nemeň. Používaj stabilné identifikátory modelov z [auditu](../b4/audit.test.mjs) v poradí `hydra`, `keeper`, `inbox`, `dashboard`, `query`, `sas`, `meeting`, `auditor`, `hallucination`, `corporate`. Neviaž vlastníctvo na zobrazovaný názov, číslo rozdania ani zostavu.

| Skúška | Očakávanie |
|---|---|
| Prvé potvrdené víťazstvo nad Hydrou | Jeden fragment Hydry. Zatiaľ bez účinku v boji. |
| Opakované potvrdenie a návrat k Hydre po inom rozdaní alebo so zmeneným tímom | Žiadny nový fragment. Stav pôvodnej výhry zostáva zachovaný. |
| Náhľad, rozbehnutý boj, prehra a remíza vrátane súčasného vyradenia pri rozdaní 47 | Bez odmeny. Rozhoduje výsledok boja, samotných 0 HP bossa nestačí. |
| Prvá výhra nad Keeperom | Dva rôzne fragmenty vrátane už získaného fragmentu Hydry. |
| Desať výhier nad rôznymi bossmi a opätovný priechod | Desať rôznych vlastníctiev v jednej kampani. Využitie po finále zostáva otvorené. |
| Obnova po prevode do JSON a späť, nová kampaň a oneskorená udalosť zo starej kampane | Bez duplicít, nezávislý nový stav, cudzia udalosť sa odmietne. |
| Neznámy boss, chybné údaje alebo poškodený stav | Bez pripísania odmeny a bez tichého vymazania histórie. |

Over aj nemennosť vstupov a opakovateľnosť výpočtu. Fragmenty eviduj oddelene od príbehových kľúčov, väzení a bodov kariet. Udelenie fragmentu nesmie prideľovať ďalšie HP, záchrany, XP ani body. Pre tento podblok stačí evidencia získania. Nevytváraj ešte sloty, bojové efekty ani výzvy.

## Nadväzujúce podbloky

1. **B6.1b · vybavenie.** Po Keeperovi sprístupni výber jedného z už získaných fragmentov. Skontroluj vlastníctvo, duplicity, návrat, zmenu pred bojom a obnovu. Neskôr porovnaj varianty dvoch a troch slotov bez predčasného rozhodnutia o balanse.
2. **Ďalšie časti B6.1.** Po malých dávkach prever desať účinkov podľa pravidiel B6 vrátane zmyslu finálnej odmeny. Začni Hydrou a Keeperom. Oddeľ spúšťač od vykonania účinku. [Spoločný ťah B3 a B4](../b4-bridge.test.mjs) už účtuje horenie, bloky, ozvenu a odraz. Nespúšťaj poškodenie druhýkrát. Otestuj aj viac zablokovaných zásahov v jednom ťahu.
3. **B6.2 · výzvy.** Najprv dorieš šesť príkladov Hydry a Keepera. Ďalších 24 navrhni podľa konkrétnych mechaník ôsmich bossov. Tri dobrovoľné výzvy na bossa. Pri každej definuj spúšťač, podmienku výhry, remízu, súbeh efektov a spôsob prevzatia odmeny. Samostatne eviduj prvé víťazstvo, splnenie výzvy a prevzatie jej odmeny. Výzvu možno splniť aj pri prvom priechode. Návrat po chýbajúcu výzvu nesmie posunúť hlavnú kampaň ani pripísať bežné odmeny druhýkrát.
4. **Odovzdanie.** Po dokončení B6 priprav miestny `ODOVZDANIE.md` s rozhraním, skúškami, výsledkami, obmedzeniami a pokynmi pre B7. Over rozdiel vetiev, prilož finálne SHA v odpovedi. Začlenenie vykoná hlavný chat.

## Kontrola po každom podbloku

1. Pred zmenami over aktuálne SHA a samostatnú zálohu tohto SHA na GitHube. Ak chýba, vytvor a over nový záložný odkaz, napríklad `backup/b6-before-<podblok>-<krátke-sha>`. Staršie zálohy neprepisuj. Používaj zdroje z jediného SHA a over identifikátory súborov.
2. Z koreňa repozitára spusti v Bash cielené aj spoločné skúšky. Over, že nové testy skutočne prebehli.

```sh
node --test docs/simulations/b6/*.test.mjs
B4_MODELS=docs/simulations/b4/v21 node --test docs/simulations/b[1234]-*.test.mjs docs/simulations/b4/*.test.mjs
node v2/campaign/test.mjs
```

3. Pri prvom kroku založ a potom vždy aktualizuj v tomto priečinku `PROGRESS.md` (stav a ďalší krok), `PROGRESS_2.0.md` (vstupné SHA, záloha, príklady a testy), `BACKLOG.md` a `CHANGELOG.md`. Rozlišuj návrh, implementáciu a overené výsledky.
4. Over rodiča a celý zoznam zmien. Jedným commitom ulož iba otestovaný podblok a jeho záznamy. Pri posune vetvy vyžaduj pôvodné SHA a `force: false`. Ak vetva pokročila, načítaj nový stav a znova ho over. Skontroluj zápis na GitHube. Pri prekážke uveď presný dôvod a neoverené kroky.
