# B6 · Miestny zoznam úloh

- [x] **B6.1a** Evidovať prvé potvrdené výhry v kampani pre 10 bossov. [Overené výsledky](PROGRESS_2.0.md).
- [x] **B6.1b** Po Keeperovi sprístupniť jeden slot pre vlastnený fragment. [Overené](PROGRESS_2.0.md) vrátane dostupnosti Hydry, zmeny pred bojom, duplicít, návratu a obnovy.
- [x] **B6.1c · Hydra a Keeper** [Overené pracovné účinky](effects.test.mjs) vrátane viacerých úplných blokov, horenia, ozveny, odrazu, prechodov do druhej fázy a obnovy. [Pravidlá](../../BALANS_2.0.md#fragmenty-a-výzvy) ostávajú pracovné do meraní obťažnosti.
- [x] **B6.1d · Inbox Overlord** [Overená výmena](inbox.test.mjs) v prvom ťahu vrátane spamu, zľavy Oracle, prázdneho balíka, opakovaného potvrdenia, obnovy a skončenia ťahu. [Vstupy pre B7](PROGRESS_2.0.md) zahŕňajú pôvodné rozdanie aj aktuálne poradie doberania.
- [x] **B6.1e · Dashboard Colossus** [Overený bonus +3](dashboard.test.mjs) k prvému kladnému štítu vrátane tímovej ochrany, pasívnych schopností, nulového prírastku, obnovy a blokov. Pri meraní obťažnosti preveriť vplyv poradia zostavy.
- [x] **B6.1f · Query Architect** [Overený pracovný bonus](query.test.mjs) do 3 HP pri prvom útoku pohltenom štítom aspoň sčasti. Overené aj prelomenie, obídenie, opakované zásahy, ulti Volt a evidencia jednej akcie pri ROLLBACK. Pri meraní obťažnosti preveriť silu a využiteľnosť proti rôznym bossom.
- [ ] **B6.1g · SAS Necromancer** Prvý negatívny účinok na tím skrátiť o jeden ťah. Odlíšiť trvajúce účinky od okamžitých zásahov, určiť poradie pri súbehu a overiť jednoťahové účinky, obnovu aj opakovanie.
- [ ] **B6.1 · ďalšie účinky** Po SAS postupne preveriť zvyšné štyri fragmenty.
- [ ] **B6.1 · otvorené rozhodnutia** Porovnať dva a tri sloty. Určiť, ako využiť fragment Corporate Nightmare po finále.
- [ ] **B6.2** Dopracovať šesť príkladov Hydry a Keepera podľa [pravidiel](../../BALANS_2.0.md#fragmenty-a-výzvy). Ďalších 24 taktických výziev odvodiť z mechaník a príbehu ostatných ôsmich bossov. Tri dobrovoľné výzvy na bossa, splniteľné už pri prvom priechode. Oddeliť výhru, splnenie a jednorazové prevzatie odmeny. Overiť návrat bez posunu kampane a bez opakovania bežných odmien.
- [ ] **Odovzdanie pre B7** Overiť zdroj ID kampane a ukladanie výsledkov v poradí. Po dokončení B6 pripraviť `ODOVZDANIE.md` a porovnanie vetiev pre hlavného agenta.
