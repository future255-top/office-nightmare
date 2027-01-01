# MP36 · Integračný audit pripnutých verzií

Rozsah a príkazy sú v HANDOFF_3.md. Stav „otvorené“ znamená rozhranie na dopracovanie pri integrácii. Zistenia platia pre tri SHA v pins3.json. Testy sa nepokúšajú opravovať pripnutý kód. Reprodukcie s očakávaným obmedzením kontrolujú práve jeho existenciu, po zmene dodávateľa treba očakávanie prehodnotiť.

## P0 · Strata dát alebo zablokovanie

V izolovanom behu po opravách neostal potvrdený P0. Stav úložiska na telefóne a pri skutočnom zlyhaní IndexedDB je neoverený.

| Stav a vlastník | Vstup a postup | Očakávanie | Zistenie a oprava |
|---|---|---|---|
| Opravené · ON/1 | devices3.test.mjs, uložiť buy, v kópii vynulovať previous pri rovnakých receipts, obnoviť kontrolný súčet a importovať | Zachovať možnosť obnovy | Pôvodne sa porovnával iba current. Teraz sa pri rovnakej histórii kontroluje aj previous, opening, kitchen, updated a dĺžka frontu. Rozpor zablokuje zápis. |
| Opravené · ON/1 | D5 steady 40001 elixir, po výhre 7 odmena h:B. Overiť III v kampani ešte pred treťou kuchynkou | Uložiť vetvu po siedmej výhre | ON/1 povoľoval III až od kapitoly 9. Hranica 7 zodpovedá mastery.options. C2 smie prijať III prvýkrát pri návšteve po 9. výhre. |
| Opravené · adaptér KS20 | audit3.test.mjs, po návrate potvrdiť už evidovanú kapitolu s iným poradím hrdinov | Nezablokovať pokračovanie ani nezopakovať odmenu | Rovnaký kľúč s odlišným tímom by skončil EVENT_CONFLICT. Most vynechá už potvrdený clear pred zaradením. Kontrola konfliktu nespracovaných udalostí zostáva. |

## P1 · Výsledok alebo odmena

| Stav a vlastník | Vstup a postup | Očakávanie | Zistenie a návrh |
|---|---|---|---|
| Opravené · profil | Spustiť audit3.test.mjs, previesť KS20 po END-6 s výsledkami D5 bez histórie kariet | 15 porazených bossov a príbehové úspechy v Archíve | Samotný attach obnovil hranicu príbehu bez zoznamu bossov. Nový clear kontroluje postup, trasu, zostavu a obťažnosť. Potvrdí len bossa. Plný battle má prednosť. |
| Otvorené · klient v21 a vlastník kampane | client3.test.mjs, seed 47, zvoliť Oracle alebo Hex, vyhrať a zavolať teams. Po druhej odmene skontrolovať phase | Pri budúcej kompletnej integrácii dostupná kampaň po 15. kapitolu | Pre Elixir sú štyri tímy, pre ostatné trasy iba pôvodný. Klient končí v done po druhom bossovi. Doplniť ďalšie zostavy, kapitoly a potvrdenú bojovú udalosť vrátane životov, hraní, ulti, energie a kombinácií. Pripnutá verzia je čiastočná. |
| Otvorené · D5 a hlavný agent | b10-run.mjs steady 40000 50003-elixir, 15. boss, pokus 4 | Rozlíšiť dosiahnutý limit od prehry | Jeden limit z 5 817 pokusov. Ďalší pokus vedie k výhre. KS20 používa pre nový výber signál loss. Do profilu sa prehra nezapočítava. Zaviesť samostatný výsledok limit pre hostiteľa. |
| Otvorené · hlavný agent | V map3.json porovnať kapitoly 10 a 11 s modelBoss a KS20, potom spustiť critical3.test.mjs | KPI s Aurorou pred Archivárom | Pri priamom použití stage ako modelu by sa poradie obrátilo. V zostave sa používa 10 → 11, 11 → 10. Klient má poskytovať aj stabilný identifikátor bossa. |

## P2 · Kontinuita a obnova

| Stav a vlastník | Vstup a postup | Očakávanie | Zistenie a návrh |
|---|---|---|---|
| Otvorené pokrytie · BD18 | audit3.test.mjs, confirmedFrame pre 1 až 85 s reálnym posledným aktérom, napríklad 56 Volt → Chronos | Známa politika reakcie pre každý druh receptu | 1–45 combo, 46–55 triple, 56–85 bez samostatnej reakcie. Odmenové riadky 46–75 majú interný posun +10. Zachovať ho a dohodnúť ticho alebo explicitnú reakciu. Neposielať čísla tabuliek priamo. |
| Otvorené · D5 a KS20 | steady 40001 elixir, audit3.test.mjs, dve fázy podpory vo finálnych pokusoch | Reakcia na prvý oprávnený protokol, žiadna po konci pokusu | Verejný riadok nedáva voľbu podpory ani poradie protokolov. Prvý pokus má smrteľný zásah, druhý prerušenie, pokračujúci zásah a prerušenie. KS prijme len jednu reakciu. Pridať do živého rozhrania poradie, druh, informáciu o pokračovaní, dvojicu, pasívu a nedostupných hrdinov. Zostava získala časovú následnosť iba pozorovaním cez Node Inspector. |
| Opravené · ON/1 a BD18 | bridge3.test.mjs, živý pokus try1 a KS identifikátor run:1:1, hrať u, uložiť a obnoviť | Spoločný zápis bez zmeny RNG | ON/1 používa token bez dvojbodiek. Pri KS/1 most overí samostatný battleId KS podľa behu, kapitoly a pokusu. Stav každej verzie ostáva vo vlastnom formáte. |
| Otvorené · klient | routes3.mjs, riadok s power a vstup do doors | Presný zoznam živých a vyradených | D5 nemá celú zostavu v okamihu aktivácie. V teste sa posiela známy aktér a pri dverách pripravené prázdne unavailable. Hostiteľ musí dodať skutočné hodnoty. |

## P3 · Náklady a overenie prostredia

| Stav a vlastník | Vstup a postup | Očakávanie | Zistenie a návrh |
|---|---|---|---|
| Zmiernené · profil | node longevity3.mjs, 1 080 udalostí | Úsporná záloha bez straty deduplikácie | Export 857 449 B, gzip 14 706 B. Log zostáva celý, náklady obnovy rastú. Komprimovať mimo aktívneho rozhodovania, zachovať limit 8 MiB rozbalených dát a nevyhadzovať staré ID. |
| Neoverené · QA klienta | python3 browser3.py na stroji s Playwright Chromium | Dve relácie, reload, zatvorenie počas zápisu, chybná verzia, kvóta a poškodené údaje | V tomto prostredí návrat 77. Overiť pred nasadením vrátane telefónu. Pamäťové testy prešli. |
