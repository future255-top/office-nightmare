# Odovzdanie č. 5 · Bojové reakcie B03–B06

Samostatná vetva `content-combat-dialogues`. Žiadne zlúčenie, nasadenie ani zmeny enginu, pravidiel, AI, výučby, uloženia či filmov. [Postup integrácie](INTEGRATION_5.md) · [Merania a reprodukcia](TEST_REPORT_5.md) · [Štyri prepisy](TRANSCRIPTS_5.md).

## Stav po blokoch

|Blok|Overený výsledok|
|---|---|
|[BD43](https://github.com/future255-top/office-nightmare/commit/3a9509aef472fa320698cd7c8a8434656f54c514)|Mapa potvrdených údajov, vzorové kroky a obe vetvy kuchynky.|
|[BD44](https://github.com/future255-top/office-nightmare/commit/98caef4c6dc0fd269f6117db476b2dccfc869638)|Potvrdený vstup a posun žurnálu, poradie, fáza a príjemca jednej výmeny.|
|[BD45](https://github.com/future255-top/office-nightmare/commit/a7fa1415c7efe58624e3c927f6f8cd695f4b1763)|Inbox, odhodenie, incident, spam, zatvorenie voľby a zmena cieľa 3a.|
|[BD46](https://github.com/future255-top/office-nightmare/commit/7f137800c5f85527be35d460e66e7b826423b8c4)|Filter, DAX, štít, odraz, mŕtvy cieľ a oddelenie porážky od straty ochrany.|
|[BD47](https://github.com/future255-top/office-nightmare/commit/532f52a0595b2c26ed22213ea9176248c04e5c42)|JOIN, DISTINCT, DELETE, ROLLBACK podľa vlastníkov a skutočných účinkov.|
|[BD48](https://github.com/future255-top/office-nightmare/commit/76c66e8f7ee3175d813f844aad4ddb3454a612d9)|Nositeľ makra, prirážka, záznamy, 6a a spätný zásah.|
|[BD49](https://github.com/future255-top/office-nightmare/commit/0819153a3bd21cce0569ad989115caabdfc83433)|Štyri hlasy, 16 významov a 48 doplnení. Pôvodné ID zostali.|
|[BD50](https://github.com/future255-top/office-nightmare/commit/4fcc5e355a60a4d787886a2d4bf9c756e9983363)|Desať hlasov v troch pozíciách, kontrola oboch účastníkov výmeny.|
|[BD51](https://github.com/future255-top/office-nightmare/commit/d5742b3602f8058ac831ff4b1b3b16dfb4b10da3)|12 ladiacich víťazstiev v troch režimoch, výsledky v tuning5.json.|
|[BD52](https://github.com/future255-top/office-nightmare/commit/694df96798d92d57e98200fbe36c05425e5f6608)|Rozhodovanie KS47, film B+, záchrana, výučba a pauza.|
|[BD53](https://github.com/future255-top/office-nightmare/commit/c8646965abd3c4400ba3310127e680e35565d8df)|487 kontrol obnovy, remíza, pomoc, zmena tímu a návrat z free6.|
|[BD54](https://github.com/future255-top/office-nightmare/commit/0aad79b454c81e3f13d4f8fb5e29b862b41a1a4a)|240 legálnych priebehov, 10 428 krokov, nezávislé prehratie a oba režimy.|
|BD55|Ukážka obnovy uprostred Inboxu, kontrola hraníc KS47 a MP52, regresia a postup bezpečného prevzatia.|

## Čo prevziať

Odporúčam `salient` na obmedzený test. V 182 bežne dlhých bojoch sa boss ozval 3–4 razy v 177 prípadoch (97,3 %). Pri `reserve` to bolo 136 (74,7 %). Priemer tímu v `salient` bol 1,29 vety. Krátke boje nemajú kvótu. Žiadny režim neprekročil štyri vety bossa ani dve tímu. Deväť podpichnutí v 240 bojoch je vhodný východiskový bod, nie záväzná frekvencia.

Hlavný agent môže prevziať skupinu 25 modulov uvedených v integračnom zozname. Začať pri Inboxe v skúšobnej zostave so skutočným zápisom a s vypínačom dialógov. Najprv previazať identitu revízie s MP a kontext rozhodovacieho okna s KS. Overiť úplnú úvodnú výmenu, pozastavenie a jednu odmietnutú kartu. Potom rovnakú hranicu použiť pre Dashboard, Query a SAS. Na prvé dva boje ponechať vstup BD42.

## Riziká podľa priority

|Priorita|Situácia a reprodukcia|Odporúčanie|
|---|---|---|
|P0|Žiadny zistený zásah do výsledku, nárokov, postupu alebo RNG v kontrolnej vzorke.|Ponechať pozorovanie až po zápise.|
|P1|KS47 `openingPacket` akceptuje iba Hydru a Keepera. Pri `inboxOpening` neposkytne bojový paket. MP52 `study4` odvodzuje krok z `run.s` pre prvé dva boje. Po `confirmInbox` tam stále zostáva Keeper.|Na B03–B06 používať `current*`, hostiteľské okno a nepovinnú snímku. Chýbajúcu prioritu alebo revíziu riešiť tichom. Spoločný zápis vyžaduje koordináciu s MP.|
|P1|Po poslednom odraze na trase `real draw` v `test-inbox-path.mjs` pribudne interné `draw`. `currentInbox` už vráti pôvodné rozdanie bez posledného zásahu.|Akceptovať jeden nový začiatok. Nepripisovať zásluhu za poslednú obranu. Ak má mať remíza vlastnú reakciu, jadro musí poskytnúť jej výsledok pred resetom.|
|P2|`last.earned` a `refund` samy nepotvrdia všetky neskoršie následky komba. Avízo a rozdiel cieľa tiež nepreukazujú úmysel AI.|Reagovať len na zistenú zmenu stavu. Pri chýbajúcom dôkaze nekomentovať konkrétny efekt ani budúcu ruku.|
|P2|18 z 182 bežných bojov v `salient` nemalo hlas hrdinu. Vzorka drží rozdanie 47. Pri zmene zostavy alebo aktívnej výučbe môže byť výsledok iný.|V hráčskom teste sledovať najmä Inbox, prestávky a zrozumiteľnosť po zmene fázy. Nepridávať povinný vtip.|
|P2|Úplná validácia žurnálov po každej akcii je pri SAS v dávke pomalá.|Pri zaistení rovnakej dôveryhodnosti využiť už overenú snímku hostiteľa. Výkon na telefóne nebol meraný.|

[Mapa udalostí](EVENTS_5.md) · [Audit hlasov](VOICES_5.md) · [Stopy](routes5.json) · [Kontrolné výsledky](validation5.json) · [Spustiteľný príklad](example5.mjs).
