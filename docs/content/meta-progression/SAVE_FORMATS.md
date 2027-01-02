# Ukladanie ON/1

[Mapa rozdielov](CONTRACTS_1.md) · [Staršie pozície](MIGRATION_21.md) · [Príklad](example-save.mjs)

## Koreň a revízie

storage.mjs ponúka memory(initial) alebo await indexed(factory, name). Predvolená databáza office-nightmares-meta-ON1 má verziu 1, jediný object store vault a kľúč root. Jedna transakcia readwrite načíta revíziu, overí očakávanú hodnotu a zapíše naraz všetky zmeny. Promise sa dokončí až pri oncomplete. Pri chybe, blokovaní alebo nedostupnosti zachovaj pôvodný stav a nepriznaj trvalé uloženie. Dočasný režim v pamäti je výslovná voľba hostiteľa. Neotváraj starý klientský priestor na zápis.

| Pole | Formát a invariant |
|---|---|
| format | ON/1 |
| revision | Nezáporné bezpečné celé číslo lokálneho úložiska. Každý zápis vrátane doručenia zvýši o jeden. Import nepoužíva revíziu cudzieho zariadenia ako vlastnú |
| slots | Pole dĺžky tri. Index slot − 1. Neobsadené miesto je null |
| profile | Jeden profil 2 podľa PROFILE_SCHEMA.md. Spoločná história pre všetky sloty. Najnižšia zmluva je tu číselný index 0 až 2 |
| archive | null alebo jeden rozbehnutý pokus Archívu v1 mimo kampaní |

Získaj root cez read. Pred publikovaním výsledku používaj change alebo submit s expected z načítaného root. Po STALE znova načítaj aktuálnu verziu. Neopakuj ťah s novým ID. Rovnaké potvrdenie má pri strate odpovede tie isté údaje vrátane ID. Neopakuj vedľajšie efekty pri duplicate. Dve relácie rôznych slotov sa tiež delia o revíziu kvôli spoločnému profilu.

## Kampane

Každý obsadený slot obsahuje current, previous, opening, kitchen, updated, receipts, pending, delivered a offset. Prvé štyri sú samostatné snapshoty. current je povinný. Ostatné sú null do prvého príslušného checkpointu. opening je začiatok aktuálneho boja. kitchen je posledný potvrdený odchod C2. previous je predošlá bezpečná verzia. Po návrate sa previous nastaví na obnovenú pozíciu, aby sa ním nedalo preskočiť dopredu. updated je čas dodaný hostiteľom v milisekundách.

| Snapshot | Význam |
|---|---|
| run | Jedinečné technické ID 1 až 80 písmen ASCII, číslic, spojovníkov alebo podčiarkovníkov |
| chapter | Pozícia 1 až 15 v poradí D4. Pri odmene a v kuchynke číslo práve porazeného bossa. Pri vstupe do nasledujúceho boja ho aktualizuj |
| route, rescued | Sedem ID v poradí B1 po voľbe prvej záchrany a potvrdený prefix. Nový beh sa zakladá až so známou trasou |
| health | Mapa všetkých desiatich B1 ID na hp, down a injured. HP od nuly po maximum B1. Pri nule down. Zamknuté postavy sú evidované bez oprávnenia na vstup |
| team | Tri rôzne odomknuté ID. Pri aktívnom boji vyžaduj povinného hrdinu D4. Rezervy, zranenia a povolenie novej zostavy overuje hostiteľ |
| owned, equipped | Mapa ID na tier I alebo II, pri III aj branch A alebo B. Pre každého odomknutého sú tri aktívne karty. Vybavenie musí patriť postave. Nepridávaj dočasné II medzi trvalé zmeny |
| difficulty, lowest | Home Office, Pracovný deň alebo Nadčasy v tomto poradí. Minimum v snapshote je text. Návrat nesmie zlepšiť historické minimum |
| playedMs | Celkový aktívny čas behu vrátane opakovaní. Neznižuje sa návratom |
| story | phase ako technické ID, seen ako množina ID scén, notes ako množina odomknutých osobných poznámok |
| kitchen | null alebo reťazec C2/1 s príkazmi, revíziou a kontrolným súčtom. Čítať cez K.restore |
| battle | null alebo engine, id pokusu, boss, rng a payload. Obe časti náhody aj celý balík, efekty, avízo a priebeh rozhodnutia ukladá adaptér enginu. Žiadny prepočet v úložisku |
| dialogue | null alebo saved vo formáte bd-sk-2 a last ako posledná vyslovená skupina. Pri obnove over log a poslednú skupinu. História nie je pokyn na opätovné prehratie |
| claims | Už potvrdené stabilné ID nárokov. Identifikujú odmenu pre konkrétny bod kampane aj po návrate. Opätovný pokus nesmie vytvoriť nový nárok za ten istý bod |

## Zápis rozhodnutia

Príkaz má slot, run, id, expected, time, confirmed a kind. ID vytvor pred prvým pokusom mimo vratnej histórie. Druhy open, retry, card, ulti, target, confirm, turn, reward, rescue, conversation, difficulty, enter, leave, scene, result, dialogue, equipment a document sú v autosave.mjs. Druh restore rezervuj pre restorePoint. Iba reward vyžaduje aj claim. Vždy používaj čistú funkciu prechodu, ktorá vráti state a voliteľné events a output. Po odmietnutí sa nepublikuje ani výstup. Receipts je pole id, kind a claim alebo null.

Rozpracovaný výber drž v draft. Zobrazenie cieľov nič nestrháva. Ak potvrdenie cieľa súčasne zahrá kartu, ulož jediný prechod. Samostatný target používaj len pri samostatnom záväznom kroku bez druhej platby. Do stavov vkladaj výlučne úplné JSON dáta. Žiadne funkcie, kruhy, hodnoty undefined alebo DOM objekty.

Všetky výsledky zo simulátora nie sú úplným záznamom hráča. Rámce dokumentované v INTEGRATION.md odovzdáva klient po výpočte. Pred uložením vyžaduj zhodu vstupu s aktuálnym pokusom. Pri doplnení cez adaptér dodaj battle, kitchen, dialogue, archive a pravidlá delivery podľa použitých modulov. Bez príslušného adaptéra sa cudzí snapshot nesmie prijať.

## Doručenie

pending je usporiadané pole položiek seq a event. Prvá má seq = offset + 1. delivered eviduje seq, id a hash už prevzatého obsahu. Jedna úspešná transakcia vloží rozhodnutie aj čakajúce udalosti. Druhá transakcia súčasne upraví profil a posunie offset. deliver(db,slot,run,seq) odmietne preskočenú položku, starú potvrdí bez odmeny. drain vyprázdni rad v poradí. Pri súbehu zopakuj čítanie po STALE. Pred ručným návratom a exportom samostatnej kampane rad vyprázdni. Úplná záloha vie preniesť aj nedoručené udalosti.

Prijímaj iba potvrdené udalosti KS9 cez kitchenStep alebo packetEvents, nikdy obe paralelne. Register C2 obsahuje vlastné poradie príkazov. Pri prechode z úvodu do miestnosti môže adaptér doplniť potvrdené equip na zosúladenie výbavy. Tieto vnútorné príkazy nemajú odmeny. Stav C2 je autorita pre bonus rezervy. Hlavný agent dodá pravdivé wins a salt.

## Obnova

preview(root,slot,target,codecs) vráti cieľ, revíziu a lost. Obsahuje kapitoly, fázy, aktívny boj, rozdiely kariet a záchran, mená ID zasiahnutého zdravia, zmeny tímu a zmluvy, scény, nároky a čas od checkpointu. Hostiteľ vysvetlí stratu priebehu, ponechanie zbierok a že vyplatené nároky nemožno čerpať znova. Až po potvrdení zavolá restorePoint s rovnakým plánom, confirm true, novým id a časom. Pri zmene revízie vyžiada nový náhľad. Do kuchynky sa vracia cez K.previewReturn a K.step. Ak predchádzajúci stav obnoví nižšiu kapitolu, zruš neplatné neskoršie checkpointy. Hostiteľ pri opätovnom prejdení bodu s existujúcim claim preskočí nové udeľovanie a vyrieši návrat pôvodnej lokálnej výbavy podľa ekonomiky klienta.

## Export a import

pack(root,scope,slot) vytvorí JSON s data a check. Data má version 1, scope, revision, rows, profile a archive. Každý riadok má slot, value a historickú stage. Kompatibilná obálka profilu je reťazec s vlastnou verziou 2 a kontrolným súčtom. Vonkajší kontrolný súčet FNV-1a slúži proti náhodnému poškodeniu. Nie je potvrdením pravosti.

| Scope | Prenos |
|---|---|
| slot | Jeden vybraný obsadený slot na pôvodnom čísle bez spoločných zbierok |
| campaigns | Tri pozície vrátane null bez zbierok |
| profile | Samostatný profil bez priebehov |
| full | Tri pozície, profil, rad a rozbehnutý Archív |

unpack vráti pripravenú kópiu. importInto je jediný zapisujúci krok. Kontroly zahŕňajú veľkosť 8 MiB v UTF-8, hĺbku 64, najviac 500 000 uzlov vonkajšieho JSON, zakázané kľúče, verzie, rozsahy a väzby. Pri nepríbuznom profile, inom obsadenom behu alebo konflikte histórie zachovaj originál. Uprednostni full. Pri dvoch samostatných súboroch načítaj najskôr profil. Samotné kampane pripoja chýbajúci run cez attach bez spätných odmien. Ak je v cieli odlišný rozbehnutý Archív, najskôr ho samostatne zálohuj a rozhodni, ktorú verziu ponechať.

## Archív v1

archive-save.mjs uchováva v, attempt, mode, source a snapshot. Free používa setup, special navyše challenge, daily date, version a generator, rush denník z BOSS_RUSH.md. begin a reset menia iba rozbehnutú výzvu. saveArchive vyžaduje rastúcu revíziu, správny kľúč pokusu alebo kola a overovací callback hostiteľa. resume znova zostaví plán. settle vyhodnotí úspech, pri ďalšom kole vyčistí snapshot, po konci zapíše výsledok do profilu a odstráni pokus v jednej transakcii. Nový pokus potrebuje nové ID. Rozbehnutú dennú výzvu dokonči pod pôvodným dňom UTC.
