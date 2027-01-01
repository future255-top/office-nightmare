# MP38–MP52 · Opakovaný audit

Predmetom je B11.6a, BD29 a KS33 podľa pins4.json. Pôvodný audit ostáva historickým záznamom.

| Závažnosť a stav | Vlastník, reprodukcia a vstup | Očakávanie, pozorovanie a postup |
|---|---|---|
| P2 vyriešené s podmienkou | BD29, audit4.test.mjs, interné recepty 1–85 | Aktér musí dokončiť platný recept. confirmedLiveFrame už dodáva aj rewardCombo pre 56–85. Zapnúť liveEvents, samotný starý confirmedFrame ich nedáva. |
| P1 čiastočne vyriešené | Path, po druhej odmene na rozdaní 47 | Predtým koniec v done. Nová kampaň dovolí výber a uloží inboxOpening. Boj po prvom avíze ešte nie je implementovaný. |
| P1 pretrváva v rozsahu verzie | Path.teams po Hydre, Oracle oproti Elixir | Tím s prvým zachráneným pred Keeperom je dostupný iba pre Elixir. V teste používať zoznam enginu. Ďalšie zostavy má doplniť hlavná vetva. |
| P2 chýbajúce rozhranie | D5, výsledok Architekta steady 40001 elixir z MP29 | Kód campaign15 a KS story-flow ostali podľa porovnania Git nezmenené. Verejný výsledok naďalej neobsahuje časovú následnosť protokolov. Zachovať požiadavku na potvrdený sled a dostupnosť postáv. Nový klient po Architekta nedosahuje. |
| P1 pretrvávajúca medzera | D5, steady 50003 elixir, štvrtý pokus 15. bossa z MP29 | Limit evidovať samostatne. Ide o historickú reprodukciu. Z počtu starších behov neodvodzovať novú úspešnosť. |
