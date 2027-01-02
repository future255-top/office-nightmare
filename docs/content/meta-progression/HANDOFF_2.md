# Odovzdanie MP13–MP24

[Pracovná vetva](https://github.com/future255-top/office-nightmare/tree/content-meta-progression/docs/content/meta-progression) · [záloha pred MP13](https://github.com/future255-top/office-nightmare/tree/backup/content-meta-progression-before-mp13-2541c130) · [východisko MP12](https://github.com/future255-top/office-nightmare/commit/2541c130fb79179d4c239e8e4032df64c3713be5)

Rozsah je samostatná vrstva ukladania. Všetky zmeny patria výlučne do docs/content/meta-progression/. Žiadna zmena enginu, pravidiel súboja, používateľského rozhrania ani nasadenia. Zdrojové moduly KS9, BD9 a B10 sa načítavajú iba pre skúšky alebo ich poskytne hostiteľ.

## Prevzatie

1. Over rozdiel vetvy proti 2541c130 a [zmluvy modulov](CONTRACTS_1.md). Priprav izolované originály podľa [reprodukcie](TEST_REPORT_2.md). Používaj presné SHA z input-refs.json. Na všetkých troch referenciách netreba nič zapisovať.
2. V oddelenej zostave vytvor koreň cez storage.indexed. Zápis slotu urob cez change a install. Pri výpadku uchovaj posledné potvrdené dáta. Najprv prehraj [ukážku](example-save.mjs) s memory. [Schéma a obnova](SAVE_FORMATS.md) obsahuje rozsahy a význam polí.
3. Vytvor spoločný objekt adaptérov s vlastnosťami z delivery, ks9(K), bd9(B), archiveCodec(verify) a battle. Pre test Hydry a Keepera použi v21Check(Path) a v21Battle. Pre ďalšie kapitoly musí engine dodať vlastnú serializáciu aj kontrolu. Zachovaj celý stav vrátane náhodnosti. Dočasný výber nesmie meniť stav. Platbu, účinok, nový snapshot a čakajúce udalosti priraď tomu istému potvrdeniu.
4. Najskôr zapíš výsledok boja, vyprázdni rad, potom potvrď odmenu, záchranu a vstup C2. Vykonaj skúšku Firewall → Auditor s Hex → tretia kuchynka → KPI s Aurorou. Na KS9 používaj kitchenStep. Nevolaj ďalší spracovateľ difficulty. Pri ručnom návrate zobraz preview, vyžaduj confirm a pri STALE znovu načítaj stav.
5. Dialóg začni cez beginDialogue a podľa potreby volaj advanceDialogue priamo v prechode karty. Pri novej výmene bez inej akcie použi dialogueStep. Zobraz iba výstup úspešného zápisu. Uložený last je história. Nikdy nezmiešaj RNG dialógov s RNG súboja.
6. V samostatnom Archíve vstupuj cez begin. Po každom potvrdení odovzdaj saveArchive skutočný snapshot. Výsledok uzavri raz cez settle. Nezapisuj do kampane ani neprideľuj druhý výsledok cez samostatný commit profilu.
7. Pred prenosom spusti [plán v21](MIGRATION_21.md). Prenos medzi zariadeniami uprednostňuje full. Otestuj aj zatvorenie počas put, odmietnutie kvóty, obnovu po páde a súbeh skutočných kariet prehliadača. [Merania](TEST_REPORT_2.md) sú zo samostatného prostredia.

## Čo musí dodať klient

- Skutočný predvolený stav pred výberom prvej záchrany, prideľovanie jedinečných ID, aktívny čas a obnovu celej scény vrátane časovej pozície. ON/1 ukladá technickú fázu a zoznam scén. Pred voľbou trasy ponechaj pôvodný vstup v21.
- Validátor a serializáciu úplného stavu nového enginu vrátane RNG, balíka, protivníka, pasívnych účinkov, začiatku pokusu, zranení, odmien a aktívnych prirážok. B10 poskytuje súhrn, nie všetky dáta potrebné pre profil. Neodvodzuj chýbajúce negatívne metriky z nulových hodnôt.
- Trvalé ID nároku aj konkrétnu voľbu v ekonomike kampane. Po návrate sa rovnaký claim už nepridelí. Úložisko nevyberá náhradnú kartu. Hostiteľ musí vedieť znova uplatniť pôvodnú výbavu v správnej fáze bez druhého zisku. Pre KS9 dodaj počty víťazstiev všetkých desiatich postáv a salt. Bez týchto údajov nedovoľ vstup po výhrach 9 a 12.
- Ochranu proti výpadku úložiska v produkčnom prostredí, rozhodnutie o dlhodobej kompakcii denníka, riešenie odlišných histórií zariadení a pravidlá pre chýbajúce údaje v21. Automatické zlúčenie nesúvisiacich záloh je zámerne odmietnuté.
- Overiť IndexedDB v prehliadači, na telefóne a v PWA. Žiadne nové vizuály, online služby ani publikovanie.

## Checkpointy

| Blok | Commit |
|---|---|
| MP13 | [2416665e](https://github.com/future255-top/office-nightmare/commit/2416665e9c46d9924c4fd30b10c908bf68a83e3c) |
| MP14 | [9f4b4d52](https://github.com/future255-top/office-nightmare/commit/9f4b4d521c9fb27885d82a6165273fed3c8a30bb) |
| MP15 | [9e8bab79](https://github.com/future255-top/office-nightmare/commit/9e8bab79cdea6c708af253ec3a244f2e1cc23f34) |
| MP16 | [92702714](https://github.com/future255-top/office-nightmare/commit/92702714b5f7874db61ffd4a759b1e6dd6c3c3c8) |
| MP17 | [7db829e6](https://github.com/future255-top/office-nightmare/commit/7db829e6d17b9a976104c95d6e912363cc4307e4) |
| MP18 | [78567b83](https://github.com/future255-top/office-nightmare/commit/78567b8319a4adf1d46c81e9cb1b7b2ecfd5015c) |
| MP19 | [c3695776](https://github.com/future255-top/office-nightmare/commit/c36957768d29aa684983722fcf9cb5dbc6af7971) |
| MP20 | [c773feee](https://github.com/future255-top/office-nightmare/commit/c773feee65781113e7bfd55c6aff85cbba53a9d7) |
| MP21 | [43bc655f](https://github.com/future255-top/office-nightmare/commit/43bc655f21ec93e7741c4165a1519a8d19da5d54) |
| MP22 | [699db09d](https://github.com/future255-top/office-nightmare/commit/699db09d57bdc33926e02328c586574d0ae8e22b) |
| MP23 | [fd0b4029](https://github.com/future255-top/office-nightmare/commit/fd0b4029b043ffa80b6f4c38925c3225119149f2) |

MP24 je záverečné odovzdanie nad týmito blokmi. Obsahuje aj sprísnenie kontroly importu a prenos vymenenej výbavy do KS9. Presný výsledný commit sa overuje podľa špičky odovzdanej vetvy.
