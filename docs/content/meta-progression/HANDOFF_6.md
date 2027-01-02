# MP79 · Odovzdanie pre B11.8g

**Rozhodnutie pre hlavného agenta** — prevziať do izolovanej zostavy adaptér B07, kontrolu prenosov a voliteľný most BD55/KS60. B11.8g ponechať otvorené. Aktívna hra, telefón a trvalé úložisko vyžadujú samostatné overenie. Vetva content-meta-progression. Žiadny zásah do klienta, simulátora alebo pravidiel hry, žiadny merge ani nasadenie.

[Prevzatie a vypnutie](INTEGRATION_6.md) · [Testy a verzie](TEST_REPORT_6.md) · [Výkon](PERFORMANCE_6.md) · [Trasy](trace6.jsonl) · [Ukážka](demo6.mjs) · [Spúšťač](run6.sh)

## Čo bolo overené

| Blok | Výsledok v izolovanej zostave |
|---|---|
| MP67 | [Záloha a rozsah](SCOPE_6.md). Overený MP66 a piny, pôvodný testovací postup obnovený po oprave balenia vstupov. |
| MP68 | Path pripravuje zmeny v súkromnej mape. Celý slot, čas, revízia, nárok aj príslušné udalosti majú jeden trvalý zápis. |
| MP69 | Elixir, 47, tri zmluvy, 116 kontrol po jednotlivých krokoch vrátane vstupov. Prehra, pomoc, zmena tímu, obmeny 7a aj 7b a odložený štít. |
| MP70 | Nox je siedma záchrana v tejto trase. Pri free7 desať hrdinov, zatiaľ štyri vylepšenia. Pád pred aj po zápise. |
| MP71 | Každá z 38 ponúk obstála oddelene. Dvojité kliknutie, rozdielne vetvy, zmena textu a stratená odpoveď po zápise. |
| MP72 | Iba návrat do room2, zrušenie bez zmeny, starý alebo pozmenený náhľad odmietnutý. Potvrdený čas, história minima obťažnosti a objavy ostali. |
| MP73 | Obnova pôvodnej voľby, náhrada pri zostave bez vlastníka, návrat pred výberom náhrady. Tri samostatné priechody s rovnakými aj rôznymi semenami. |
| MP74 | Skutočné BD55 a KS60 po druhú kuchynku, obnova 05b.K2 na druhej vete. Pri B07 ostáva posledný podporovaný denník uložený a reč sa nevydáva. |
| MP75 | Full, profil, tri kampane a slot z MP52, MP66 a B07. Zmenené karty, odmeny aj poškodené konce zamietnuté bez výmeny pôvodného koreňa. |
| MP76 | Pripravená skúška prehliadača. Náhrada v Node prešla. Reálny IndexedDB je **neoverený**. |
| MP77 | Jediná overená revízia môže znova použiť skontrolovaný pohľad. Výsledky 90 párových meraní sa zhodujú. |
| MP78 | 10 000 porúch a 100 konfliktných dvojíc v pamäti. Navyše potvrdená reálna remíza s odrazom Aegis na Nadčasoch vrátane pádu. |
| MP79 | Tri sloty, návrat druhého z meetingDone do room2, nová výhra, reštart a čistý import. Ostala špecializácia III-B karty `a`, jediný doklad stage7, zhodný profil a správne časové prírastky 125, 145 a 30 ms. |

## Priority pred aktiváciou

**P0 · zastaviť pri strate, zámene alebo duplicite.** V overených prípadoch sa po obnove takáto chyba neprejavila. Spustiť demo6 a stress6 aj s cieľovým adaptérom. Po návrate musí druhý slot obsahovať iba štyri aktívne vylepšenia a päť trvalých nárokov. Pri rovnakej výhre sa doplní piate vylepšenie bez ďalšej odmeny. Ostatné sloty iný príkaz nemení. Pri nezhode zachovať obidve kópie, vypnúť zapisovanie a dohľadať prvý odlišný krok.

**P1 · reálny IndexedDB a životný cyklus.** Vlastník je integrátor klienta. Pri spustení browser6.py v tomto prostredí chýba binárka Chromium, návratový kód je 77. Na zariadení treba potvrdiť trvalosť, správanie dvoch kariet, ukončenie procesu a aktualizáciu databázy pri otvorenom spojení. Pri chybe nič neaktivovať. Hostiteľ musí viazať vlastníka hodín, príznak pozadia a potvrdenie návratu na zobrazenú revíziu.

**P2 · obsah B07.** Vlastníci sú BD a KS. Pri meetingOpening hlási KS60 stageOf hodnotu 0, BD55 nepozná vstup pre etapu 7. Na B07 zachovať ticho, kým neexistuje podporovaný kontext. Pri take a následnom páde pred ack sa môže stratiť nevyslovená ponuka. Nevydá sa druhýkrát a nepočíta sa medzi vypočuté. Žiadny z týchto stavov nesmie brániť hre ani udeľovať odmenu.

**P2 · výkon a import.** Prehrávanie príkazov pri importe môže trvať dlhšie než bežná obnova. Opakovať na telefóne a mimo vlákna vstupov. Kontrolný súčet offline balíka slúži proti poškodeniu, negarantuje pôvod textových dát. Pred prijatím externého zdroja potvrdiť obsah proti vlastným katalógom. Zmenšenie histórie, ktoré by zahodilo doklady alebo odomklo odmenu, je neprípustné.

**P3 · reprodukovateľnosť staršej sady.** Opravené vo vlastnom run5.sh. Čistý beh MP66 predtým kvôli chýbajúcemu keeper3.jsonl zastavil client3.test.mjs. Súbor je súčasťou novej dočasnej kópie. Staršie očakávania sa nemenili.

## Nasledujúci krok

Použiť presné korene podľa TEST_REPORT_6.md. Najprv overiť prehliadač, až potom za vypínateľnou voľbou pripojiť trvalé zápisy a čas. Prevziať obsah po moduloch. Starú databázu a zálohu pred B07 uchovať osobitne, pretože MP66 neprehrá novú históriu. Prevzatie, rozhodnutie o uzavretí B11.8g a nasadenie sú na hlavnom agentovi.
