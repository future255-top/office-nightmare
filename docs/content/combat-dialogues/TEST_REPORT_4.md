# BD41 · Regresia nad d8b87ad0

Node 24.24.0, tri obťažnosti. Prešlo **72/72** lokálnych testov a **61/61** pôvodných testov kampane z deviatich súborov `v2/campaign/test-*.mjs`. Podmnožiny po jednotlivých blokoch sa ďalší raz nepočítajú. Súhrny a kontrolné súčty sú v [regression-4.json](regression-4.json), príkazy v [INTEGRATION_4.md](INTEGRATION_4.md).

## Model D5

| Režim | Cesty | Dokončené | Boje | Odvety v nich | Výhry | Prehry | Limit |
|---|---:|---:|---:|---:|---:|---:|---:|
| Home Office | 168 | 168 | 2 562 | 42 | 2 520 | 42 | 0 |
| Pracovný deň | 336 | 336 | 5 817 | 777 | 5 040 | 776 | 1 |
| Nadčasy | 168 | 162 | 3 251 | 791 | 2 454 | 797 | 0 |
| Spolu | 672 | 666 | 11 630 | 1 610 | 10 014 | 1 615 | 1 |

Všetkých 15 bossov v každom režime. Pri opakovaní 11 630 vstupov so sondou sa zhodovala celá pozorovaná stopa každého boja. Každý pôvodný vstup počítame raz podľa režimu, indexu trasy, záchrany a poradového čísla pokusu. Zopakovali sa aj uložené súhrny BD20, BD23 a BD24. Samostatné varianty Inboxu, hľadanie úvodov bez KO a zmeny pozdravu nezväčšujú vzorku.

Na Nadčasoch (+3 % HP, +5 % poškodenie) sa päť ciest zastavilo na Inboxe a 40006/aurora/rotate na Architektovi. V Pracovnom dni sa po limite Elixir 50003 ďalším pokusom pokračovalo. Podrobnosti sú v [FAIRNESS_4.md](FAIRNESS_4.md), [INBOX_4.md](INBOX_4.md) a [INTELIGENCIA_4.md](INTELIGENCIA_4.md).

## Samostatné klientské porovnanie

Skutočné verejné funkcie `v2/live` a `v2/campaign` v Node s pamäťovým úložiskom. Každý pár má rovnaké ťahy s vypnutou a zapnutou vrstvou. Kontrolujeme celý serializovaný priebeh zápisov, avíza a akcie. Osobitne sú zahrnuté životy, energia, poradie kariet, RNG, odmeny a obnovenie. Počty sú za jednu stranu páru.

| Vzorka | Cesty | Páry bojov | Akcie | Ignorované náhľady | Výmeny | Po druhej odmene |
|---|---:|---:|---:|---:|---:|---:|
| BD32, reserve | 216 | 518 | 15 460 | 11 257 | 180 | 214 |
| Nové seedy, salient a osobné ulti | 216 | 519 | 15 528 | 11 357 | 180 | 216 |
| Spolu | 432 | 1 037 | 30 988 | 22 614 | 360 | 430 |

- Nula rozdielov v pároch. Pôvodná vzorka sa navyše zhodovala po bajtoch aj po doplnení meradiel. Dve cesty BD32 dosiahli päť pokusov u Keepera. Všetkých 216 nových ciest overilo aj potvrdený vstup do Inboxu, obnovu rozdania a avízo. Nezapočítava sa ako tretí odohraný súboj.
- Z 565 dokončených postupov malo 298 okamžitý a 267 odložený účinok. Pri 262 sa vykonalo vyhodnotenie, aj keď výsledok mohol byť nulový. Päť aktivácií ID 10 zaniklo pred úderom. Štyri výhry kartou a jedna horením v 21. ťahu Keepera. Zoznam vstupov je vo `validation.expired`. Cielené overenie [85 ID](V3.md) je samostatné.
- V novej vzorke bolo 236 bojov so 7 až 12 ťahmi. Priemery 3,41 bossa a 1,48 tímu, v 213 bojoch sa splnili oba ciele, osem podpichovaní (3,39 %). Zo 65 dlhých malo 64 repliku v druhej polovici, maximálne ticho 16 ťahov. Druhá vzorka má aj osobné ulti, rozdiel od [BD33](TIMING_4.md) nemožno pripísať čisto časovaniu.
- [Obnovenie](extremes-4.json) na pôvodných paketoch, [maratón](marathon-4.json) so zvýšenou poistkou a umelo pripravená remíza sú doplnkové skúšky. Reálna remíza vo vzorkách prirodzene nevznikla.

Výsledky platia pre automatických hráčov, vybrané seedy a prvú záchranu Elixir pri klientských bojoch. Hodnotenie ľudského vnímania férovosti, humoru a ticha ostáva otvorené. Test nezahŕňa spustenie produkčného klienta, vykresľovanie ani systémové prerušenie telefónu.

## BD42 · Kontrola posunu hlavnej vetvy

[Porovnanie s c990a006](compatibility-4.json) opakuje rovnakých 432 ciest. V každej verzii sa oddelene overila bajtová zhoda vypnutej a zapnutej vrstvy. Medzi revíziami sa líšili všetky surové odtlačky. Porovnanie rovnakých trojíc vstupov, herných stavov a účinkov po utriedení kľúčov objektov nenašlo žiadny rozdiel v súbojoch Hydry a Keepera. Overili sme aj zhodu premietnutých udalostí. Pri 216 vstupoch Inboxu vysvetľuje zvyšný rozdiel pridaná položka `battle.tactics`. Po jej oddelení zostalo nula rozdielov. Samostatná kontrola 12 volieb opakovania Hydry použila `confirmRetry`. Modelové meranie na novšej vetve sa neopakovalo.
