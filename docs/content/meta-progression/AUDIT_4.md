# MP38–MP52 · Opakovaný integračný audit

Podkladom je 269 overených súborov podľa [pins4.json](pins4.json). Spustenie popisuje [TEST_REPORT_4.md](TEST_REPORT_4.md). Príklady s testami z MP3 používať cez run4.sh s presmerovaním na MP4. Závažnosť označuje následok pri nechránenej integrácii. Známe hranice vývoja sú samostatne označené. V overených priebehoch po opravách neostal otvorený potvrdený P0.

## P0 · Pokračovanie a strata postupu

| Stav a vlastník | Reprodukcia | Očakávanie a zistenie | Opatrenie |
|---|---|---|---|
| Nové, opravené · ON/1 | rewards4.test.mjs, through(1, 'Elixir', 2, true), Keeper s náhradníkom | Po druhej odmene povoliť uloženie oživenej Ember. HP je kladné, príznak down ostáva do výberu Inboxu. Pôvodný validátor zápis blokoval. | V path4 porovnať celú projekciu s Inbox.inboxHealth. Ostatné formáty stále vyžadujú down pri nulovom HP. |
| Nové, opravené · ON/1 | guard4.test.mjs, seed 47, Pracovný deň, prvá odmena v, návrat previous | Návrat má zachovať potvrdenú odmenu. Starší bod mohol ukázať ponuku so spotrebovaným nárokom. | safe4 posunie bezpečný bod za potvrdenie, preview odmietne starší počet nárokov a záchran. |
| Znovu overené · ON/1 a KS | devices3.test.mjs zmeniť previous pri zhodných potvrdeniach, audit3.test.mjs uložiť III po výhre 7 a zopakovať clear s iným tímom | Staré riziká prepisu, zablokovania špecializácie a konfliktu po návrate sa nezopakovali. | Ponechať kontrolu všetkých bodov, hranicu 7 pre kampaň a filtrovanie už potvrdenej kapitoly. |

## P1 · Výsledok a odmena

| Stav a vlastník | Reprodukcia | Očakávanie a zistenie | Opatrenie |
|---|---|---|---|
| Nové, opravené · ON/1 | rewards4.test.mjs, ten istý príkaz pre v v tíme 1 a d v tíme 0. guard4.test.mjs, v novej zálohe zmeniť iba intent prvej odmeny na a a znovu ju zabaliť | Odlišná voľba s rovnakým ID nesmie byť úspešné opakovanie. Predtým sa nekontrolovala zhoda parametrov a potvrdenia s prehratým postupom. | Presný intent, jedinečný claim, kontrola REWARD_CONFLICT aj na čistom zariadení. |
| Nové, opravené · ON/1 | guard4.test.mjs, po výmene slotu 3 použiť previous alebo po zahratí d bez výmeny použiť opening | Hráč má práve jednu voľbu. Starší bod znovu sprístupnil päť kariet. | Zafixovať výmenu alebo ponechanie, zamietnuť starší pokus. Pri zmene výučby nepovoliť presun kurzora späť. |
| Pretrváva v rozsahu verzie · Path | client3.test.mjs a helpers4.mjs, seed 47, po Hydre v prize1 porovnať P.teams pre Elixir a Oracle | Pre Elixir štyri zostavy. Pri ostatných šiestich prvých záchranách iba pôvodný tím. Výber všetkých piatich postáv sa rozširuje až pred Inboxom. | Zobrazovať iba možnosti enginu. Ďalšie mechaniky zachránených postáv doplní vlastník klienta. |
| Čiastočne vyriešené, ďalší boj neimplementovaný · Path | schema4.test.mjs, po druhej odmene potvrdiť prvú legálnu zostavu, skontrolovať P.steps.at(-1) | Pôvodné done už umožní výber a uložené inboxOpening. Posledným krokom je vstup s prvým rozdaním. | Hlavný agent nadviaže na P.inboxEntry, bez ďalšieho miešania a bez novej odmeny. |
| Chýba rozhranie · klient | slots4.test.mjs, dokončiť Hydru v troch slotoch a prečítať profil | Potvrdený clear dá jeden ACH-01. Samotná hranica kapitoly nedokladá počet ulti ani celkové čerpanie energie. | Na klientovi dodať úplný výsledok battle s identitou pokusu, časovým sledom a štatistikami. Nezdvojiť clear. |
| Pretrváva · D5 a KS33 | V .inputs/mp4 spustiť `B4_MODELS=docs/simulations/b4/v21 node docs/simulations/b8-campaign/b10-run.mjs steady 40000 50003-elixir` | Pri 15. bossovi má štvrtý pokus limit, piaty výhru. KS vie pokračovať cez loss. Limit nepatrí do štatistiky prehier. | Zachovať osobitný čítač. Pridať dôvod opakovania limit do rozhrania príbehu. Nové meranie má 1 limit z 5 817 pokusov. |
| Pretrváva rozdiel ID · klient a BD | critical3.test.mjs a routes3.mjs, steady 40001 elixir, kapitoly 10 a 11 | KPI s Aurorou je kapitola 10 a model 11, Archivár kapitola 11 a model 10. Dosadenie kapitoly ako modelu zamení aktérov. | Použiť mapu a modelBoss, vyžadovať aj stabilný identifikátor bossa. |
| Znovu overené · profil | audit3.test.mjs, prejsť až po END-6 iba s potvrdeniami kapitol | Profil pozná všetkých 15 porazených bossov bez vymyslených metrík. | Zachovať clear aj kontrolu jeho identity v bridge3. |

## P2 · Kontinuita

| Stav a vlastník | Reprodukcia | Očakávanie a zistenie | Opatrenie |
|---|---|---|---|
| Vyriešené po zapnutí · BD29 | audit3.test.mjs a audit4.test.mjs, recept 56 a všetky ID 1–85 | Starý confirmedFrame neodovzdáva 30 odmenových dvojíc. confirmedLiveFrame má pre 56–85 rewardCombo. | Použiť liveEvents a potvrdeného posledného aktéra. Číslo riadka z tabuľky odmien sa posúva o 10. |
| Chýba rozhranie · D5 a KS33 | audit3.test.mjs, steady 40001 elixir, záver dvoch pokusov | Reakcia patrí prvému oprávnenému protokolu. Verejný výsledok nedáva časový sled ani výber podpory. Pozorovanie ukazuje aj smrteľný zásah bez pokračovania. | Dodať poradie, druh, continued, dvojicu a pasívu. Inspector slúži iba v skúške. |
| Chýba rozhranie · D5 | routes3.mjs, prvý riadok s power a prvý s phase3 | Potrebný je úplný zoznam živých pri schopnosti a nedostupných pri dverách. Výstup ho neobsahuje. | Test dodáva iba známeho aktéra a pripravené unavailable bez položiek. Hostiteľ musí dodať skutočné zoznamy. |
| Znovu overené · ON/1 a BD | bridge3.test.mjs a study4.test.mjs, prechod z Hydry na Keepera cez uloženie | Rôzne formáty ID a revízií ostali oddelené. BD pri Keeperovi začína od 1, výučba pokračuje. | Zachovať oddelené identifikátory a potvrdenie kurzora. |
| Hranica doručenia · hostiteľ | study4.test.mjs, zavolať consume pre line, po potvrdení zahodiť výstup a zopakovať ID | Opakovanie už nevydá repliku. Pád pred reálnou prezentáciou môže viesť k nevypočutej replike. | Hostiteľ má prezentovať bezprostredne po potvrdení. Bez potvrdenia prehrávača nemožno dokázať fyzické prehratie. |

## P3 · Náklady a prostredie

| Stav a vlastník | Reprodukcia | Očakávanie a zistenie | Opatrenie |
|---|---|---|---|
| Zmiernené · profil | node bench4.mjs, 40 kampaní, 880 zápisov | Veľkosť úplnej zálohy vzrástla na 676 345 B. Náklady prehratia rastú. Gzip v samostatnom vlákne dal 12 135 B. | Pozri PERFORMANCE_4.md. Zachovať všetky ID a nekomprimovať pri rozhodnutí. |
| Neoverené · QA | python3 browser3.py na izolovanom zariadení s Playwright Chromium | Chýbajúci prehliadač vrátil kód 77. Prešli náhradné testy transakcií. Skutočná kvóta a správanie po zatvorení ostávajú neznáme. | Pred zapnutím v klientovi vyžadovať PASS so skutočným IndexedDB, potom zopakovať na telefóne. |
