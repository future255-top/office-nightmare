# Prenos uloženia z v21

Skontrolované priamo vo v2/campaign/path.mjs a v2/live/combat.mjs na a4e38006. Použi inspectV21(Path, storage) v [legacy.mjs](legacy.mjs). Funkcia sprístupní originálny Path.readSave iba nad kópiami troch povolených kľúčov v pamäti. Pôvodný localStorage nepíše. Nepripája staršiu vetvu v14.

| Poradie | Kľúč | Použitie |
|---|---|---|
| 1 | office-nightmares:21:campaign | Primárna pozícia po validácii |
| 2 | office-nightmares:21:campaign:backup | Zrkadlo, keď primárna pozícia zlyhala |
| 3 | office-nightmares:21:campaign:safe | Bezpečný štart alebo potvrdená odmena. Pri novšej kampani alebo neskoršej fáze toho istého behu rozhoduje Path.readSave |

## Prenositeľné údaje

- Výsledný objekt v21-review obsahuje pôvodný validovaný source v21, phase, route a rescued prevedené na stabilné ID, prípadne party z Path.partyFor. V pôvodnej kópii zachovaj campaignNo aj jeho neprítomnosť, seen, branch, introduced, elapsed, retry, claims, pool a celé run. Staršie remízy a avízo Keepera opravuje pôvodný Path v pamäti.
- Uprostred súboja použiteľného v21 prenášaj cez v21Battle celý objekt vrátane run.s, run.entry, run.seed a aktuálneho run.s.rng. Pred ďalšou akciou vyžaduj v21Check(Path), zhodu zostavy, kapitoly, poradia, záchran a HP. Kartové kľúče sú citlivé na veľkosť písmen. Pôvodný Path.equipment pracuje s aktívnymi kartami a nárokmi II alebo NEW, bezpečný je iba jednoznačný prevod cez B2. Nikdy znovu nevykonaj commitReward pre potvrdený nárok.
- Fázy 01, 02, 03a, hydra, 03b, free1, map, 03c, prize1, 04a, keeper, 04b, free2, prize2, done sú fázy klienta v21. Stav pred voľbou trasy ešte nemá sedem ID, nemožno ho vložiť do fresh. done znamená koniec testovacej zostavy po druhej odmene.

## Čo sa nesmie doplniť odhadom

elapsed je čas scény. Chýbajú celkový čas kampane, stabilné ID behu ON/1, tri pozície, minulé zmluvy a ich minimum, kompletná rezerva a jej vybavenie, história potvrdených aktivácií kombinácií, dialógov, dokumentov a úspechov. Počet záchran neznamená automaticky živú sadu kariet. Zo záverečného HP nemožno odvodiť poradie akcií. Staré údaje nevkladaj priamo do importInto.

## Bezpečný postup hostiteľa

1. Zachovaj pôvodné tri kópie, spusti čítanie a nechaj dostupný návrat do v21. Pri zlyhaní všetkých kópií ukonči prenos bez zápisu.
2. Ulož výsledok ako oddelený návrh v21-review. Kým nie je známa politika pre chýbajúce údaje, pokračovanie ponúkaj cez pôvodný Path. Nevytváraj úspechy ani odomknutie Archívu.
3. Po doplnení rozhrania klienta vytvor nový jedinečný beh v prázdnom slote. Získaj potvrdenú zmluvu pre nový úsek, skutočný stav hrdinov, kariet, príbehu a vstupný bod. Historické minimum a čas označ ako neznáme v migračnom zázname, neudeľuj spätne úspechy za obťažnosť. Pri neúplných vstupoch neprenášaj do ON/1.
4. Najskôr porovnaj pokračovanie na oddelenej kópii s v21. Až po zhode vykonaj jediný atómový zápis a over načítanie. Za beh v21 nevydávaj druhú odmenu. Automatický úplný prevod všetkých starších hier zostáva závislý na rozhodnutí hlavného agenta.

Testy overili čítanie troch originálnych kľúčov postupne po poškodení, odmietnutie verzie 22 a rovnaké pokračovanie na Hydre po karte a konci ťahu. Samostatný test po strate potvrdenia kontroluje jedno odpočítanie energie. Kompletný prechod Keeperom po migrácii nebol meraný.
