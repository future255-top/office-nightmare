# BD67 · Odovzdanie bojových reakcií B07

**Pre hlavného agenta, 2. januára 2027.** Na vetve `content-combat-dialogues` je pripravené rozšírenie pre Meeting Puppeteer. Odporúčam prevziať do izolovanej zostavy s vypínačom. Hlavná vývojová vetva sa nezmenila zásahom BD. Bez nasadenia, testu na telefóne a bez pripojenia k produkčnému ukladaniu.

[Zapojenie a vypnutie](INTEGRATION_6.md) · [Testy, postup a merania](TEST_REPORT_6.md) · [Dôkazy](EVENTS_6.md) · [Sedem prepisov](TRANSCRIPTS_6.md) · [Porovnávacie body](trace6.jsonl) · [Dáta z merania](validation6.json) · [Ukážka](example6.mjs) · [Spustenie](verify6.sh)

## Rozhodnutie o prevzatí

- Zo stromu BD55 aktualizovať šesť modulov a pridať štyri podľa [zoznamu](INTEGRATION_6.md). Pre staršie boje zachovať existujúce vstupy. Podporované sú aj pozície bez voliteľného textu. Uprostred nepodporeného pokusu zostať potichu.
- Reč vyhodnocovať až po potvrdení. Jedno rozhodovacie okno má jedného vlastníka. Pri 11a, 11b, záchrane a ALL-07 nechať priestor príbehu. Hostiteľ zostáva jediným vlastníkom transakcie. Nepridávať druhý zápis, ďalší bojový príkaz ani náhradnú cestu k odmene.
- **Najväčšie otvorené riziko** je väzba na novší `storySlots`. Pri čítaní [verzie B11.14d](https://github.com/future255-top/office-nightmare/blob/15e88d6d33657acc87ce08f4c4a556d6b0c0c768/v2/campaign/slot-story.mjs) bol v MP79 výber bojových hlasov obmedzený po SAS. B07 môže po výhre preskočiť priamo do `meetingDone`. Rozlišovať treba posledný útok, automatickú obnovu voľby a následné samostatné potvrdenie odmeny. Záver má zaznieť najviac raz a nikdy cez príbeh. Na tejto verzii sa robilo len čítanie a porovnanie záznamov.
- Pred uvoľnením otestovať výkon overenia stavu na telefóne a prerušenie počas ponuky v skutočnom slote. Dlhé ticho v jednej vzorke trvalo 12 ťahov. Nezvyšovať kvôli tomu limit bez hráčskej skúšky.

## Dôkazy

V samostatnej sade prešlo **136 testov BD** a **199 testov kampane**. Všetkých 362 dvojíc potvrdení B07 vrátane vstupov a resetov vrátilo rovnaký stav so zapnutou aj vypnutou rečou. Prvé výhry z toho predstavujú 116 potvrdení. Kontrolná vzorka B01–B06 zahŕňa 519 pokusov Hydry a Keepera a ďalších 240 priebehov od Inboxu po SAS.

Oddelene prešlo 300 prehratí pravidiel B07 na troch zmluvách. V 187 zo 194 bežných bojov zazneli tri alebo štyri vety predsedajúceho, v 173 jedna alebo dve odpovede tímu. Oba ciele súčasne splnilo 166. Bez kolízie, duplicitného znenia a opakovania rovnakej kategórie s tými istými rečníkmi v jednom boji. Podpichovanie zaznelo 13-krát.

|Checkpoint|Výsledok|
|---|---|
|[BD56](https://github.com/future255-top/office-nightmare/commit/f73573059fc6a18c3266f737076b8a98ec3eb6db)|Dôkazy B07, žurnál, prvý vstup a rozlíšenie avíza od vykonaného kroku.|
|[BD57](https://github.com/future255-top/office-nightmare/commit/9885fdd223b4133536f5eb00984524db5ba0529b)|Deväť situácií predsedajúceho, pri každej tri varianty.|
|[BD58](https://github.com/future255-top/office-nightmare/commit/e70157acbe53098208d554ec35b32c636dcadedc)|Prvý hlas, opakovanie, ulti, druhý rečník a skutočné poradie programu.|
|[BD59](https://github.com/future255-top/office-nightmare/commit/268f8625dfdb17c5802ab940caff2e8c6e797a64)|Povinná účasť, poradie 7a, presmerovanie, vyradenie a plný blok.|
|[BD60](https://github.com/future255-top/office-nightmare/commit/75bde6073cd2d87f4c69a8e14f629185162e0738)|Hranica štítu, tlak, dvojica 7b, plošný následok a odložený prechod zo 77 na 75 HP.|
|[BD61](https://github.com/future255-top/office-nightmare/commit/8531c91701936b8176a559c9bd9868344a79e6a8)|Desať osobností na troch pozíciách, dvadsať nových odpovedí.|
|[BD62](https://github.com/future255-top/office-nightmare/commit/bfcdb1a26003d3e97014e63b982b77c6e124574a)|Rytmus, tri opakovania, dve kampane a kontrola pamäte.|
|[BD63](https://github.com/future255-top/office-nightmare/commit/c3abf341c82576f7f7dcd569d38d8356cbe0acc3)|Skutočné rozhodovanie KS60 pri 487 krokoch B03–B06, bez kolízií.|
|[BD64](https://github.com/future255-top/office-nightmare/commit/0596e961f38c4b62efc329aa9d3e12e97ebed10f)|MP66 na starších trasách, voliteľná obnova kanála B07 a riadená remíza.|
|[BD65](https://github.com/future255-top/office-nightmare/commit/b183bf0f2449cfd5d74f409e21fe88207b42803e)|362 potvrdení so zhodným herným stavom, hranice obnovy a nároku na odmenu.|
|[BD66](https://github.com/future255-top/office-nightmare/commit/1b15aec4aa4c5403ab35205a8b58063e74c80c2a)|300 prehratí B07 a kontroly pôvodných bojov voči BD55.|
|BD67|Redakcia, sedem prepisov, opätovné prehratie, overenie rozsahu, ukážka a odovzdanie.|

Nový katalóg pridáva 27 viet predsedajúceho a 20 odpovedí hrdinov. Všetkých 1 498 replík má samostatné ID a znenie. Redakcia zachovala identifikátory. Napríklad pri dvoch hlasoch už predsedajúci nesľubuje prečíslovanie programu a pri 7a komentuje poradie namiesto neuskutočneného zásahu.

## Ako čítať trace6.jsonl

138 riadkov je výber kontrolných bodov. `owner` označuje vrstvu, ktorá kontrolný bod zaznamenala. `step` začína od 1 pre prípad, vlastníka a východiskovú zmluvu. Vynechané vnútorné príkazy spôsobujú medzery medzi číslami. `origin` odlišuje pôvodnú zmluvu po zmene obťažnosti. `attempt` je nultý pri prvom pokuse, neznáma hodnota je `null`. `campaign` je pôvodné číslo kampane alebo identita behu MP. `revision` je sekvencia hostiteľa KS alebo revízia MP. `eventId` pochádza z potvrdenky MP. Kópie môžu použiť rovnaké ID v samostatných databázach. B07 používa úložisko Path bez MP slotu. Testovacie ID kanála preto nevydáva za skutočné potvrdenie MP.

|Prípad|Pôvod a význam|
|---|---|
|`inbox-open`|Trasy KS60 a MP66. Potvrdené otvorenie Inboxu, KS pridelí 05a.|
|`pause-05b-K2`|V KS60 skutočná ponuka, prerušenie po prvej zobrazenej vete, obnova, posun na druhú a oneskorený callback. MP oddelene obnovuje iba herný bod free3.|
|`fork-free6`|Skutočné príkazy na kópiách. Zrušenie, návrat do prvej kuchynky alebo vstup do druhej.|
|`b07-win`|Potvrdenia B11.12c z meeting-lines vrátane kontrolovaného výpadku úložiska. Voľby II, III-A, III-B na oddelených kópiách.|
|`b07-retry`|Skutočný postup s ukončovaním ťahov a potvrdením pomoci po prehre.|
|`b07-return`|Návraty pred voľbou aj po nej, zamietnuté staré potvrdenie, zmena zmluvy a prvý ďalší ťah.|
|`b07-rewin`|Oprávnená zostava obnoví voľbu automaticky. Iná legálna zostava bez vlastníka dostane novú ponuku.|

Pri osobitnej kontrole [KS72](https://github.com/future255-top/office-nightmare/blob/15e88d6d33657acc87ce08f4c4a556d6b0c0c768/docs/content/kitchen-story/trace6.jsonl) a [MP79](https://github.com/future255-top/office-nightmare/blob/15e88d6d33657acc87ce08f4c4a556d6b0c0c768/docs/content/meta-progression/trace6.jsonl) na GitHube mali všetky tri záznamy desať spoločných polí, seed 47 a sedem dohodnutých prípadov. V 58 riadkoch KS a 155 riadkoch MP sa potvrdzujú obe vetvy free6, opakovanie, návrat do room2 a opätovné dosiahnutie meetingDone. Počet krokov ani lokálne ID nie sú medzi rôznymi behmi zameniteľné. Toto porovnanie nenahrádza spoločnú skúšku doručenia B07.

## Záloha a rozsah

Východisko a bod obnovy je [BD55](https://github.com/future255-top/office-nightmare/tree/60870bee90af2542062d8fceb50fe6fac75c6398/docs/content/combat-dialogues). Pred prvým zápisom bola overená lokálna kópia 180 súborov. SHA-256 archívu tejto kópie je `be6159678844f34e723dfcde940f635ee41bbf2bfb1b79cba21634cfbf6076c9`. Trvalý zdroj obnovy je pripnutý strom BD55. Pre kontrolu rozdielov použi `git diff --stat 60870bee90af2542062d8fceb50fe6fac75c6398..HEAD`. Všetkých 12 commitov patrí do `docs/content/combat-dialogues/`. Spolu 34 pridaných, 12 aktualizovaných a žiadny odstránený súbor. Pôvodný overovací príkaz piatej etapy vyberá svoje pôvodné testy bez nových závislostí šiestej etapy. Nový príkaz spúšťa obe sady. Pracovné kópie závislostí do vetvy nepatria.
