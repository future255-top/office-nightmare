# Odovzdanie BD68–BD79 · Firewall Guardian a Grand Auditor

Pracovná vetva `content-combat-dialogues`. Rozsah je výlučne `docs/content/combat-dialogues/`. Samostatné moduly sú pripravené na integračnú skúšku. Na v2-3d neprebehlo zlúčenie ani nasadenie. Živé pozície, klient, scenár 8A, jadro a balans sú bez zásahu.

## Čo prevziať

- [Návod, rozhranie a vypnutie](INTEGRATION_7.md) obsahuje presný zoznam desiatich modulov pre B08 a B09. Hostiteľ importuje iba [bridge7.mjs](bridge7.mjs). [meeting-input7.mjs](meeting-input7.mjs) rozširuje samostatný BD67 pri B07.
- [Mapa zdrojov](EVENTS_7.md) oddeľuje avízo, zmenu cieľa, účinok, zrušenie, koniec a návrat. Náhľad neotvorí hlas. Relácia neuchováva žiadnu taktiku ani nemení herné rozhodnutia.
- [Dvanásť prepisov](TRANSCRIPTS_7.md), [69 kontrolných bodov](trace7.jsonl), [číselné výsledky](validation7.json) a [protokol skúšok](TEST_REPORT_7.md). Všetky číselné výsledky patria k uvedeným vstupom.
- [Ukážka](example7.mjs) porovná B08 a B09 s hlasmi a bez nich. [Reprodukcia](verify7.sh) načíta referencie zo samostatných stromov. V adresári modulu spusti `bash verify7.sh /ref/B11.14e /ref/BD67 /ref/KS72 /ref/MP79`. Ďalšie štyri cesty pre pôvodný balík sú v protokole.

## Rozsah a výsledky

| Bloky | Výsledok |
|---|---|
| BD68–69 | Mapa dôkazov a B07 pri ručnej voľbe aj automatickej obnove. Skutočná skúška s KS72 a MP79 na troch slotoch. |
| BD70–73 | Po 48 replík oboch bossov. Pri piatich útokoch každého sa vyhodnocuje vykonaný krok. Opravu odlišujeme od avíza. Námietka neruší základný útok ani históriu. |
| BD74–76 | Desať kolegov, 40 replík vrátane odpovedí a reakcií na dlhý odpor. Jeden rečník súčasne. KS, povinná replika, odmena a vážne priznanie majú prednosť. |
| BD77 | 1 015 zhodných dvojíc potvrdení, 771 bojových vstupov vrátane návratov. Ani jeden rozdiel v stave. Šesť porúch zápisu a šesť starých potvrdení správne odmietnutých. |
| BD78 | 600 rôznych bojov, 30 647 vstupov do výberu, 343 z 386 bežných bojov v oboch cieľoch. Desať krátkych výmen a nulové duplicity v rámci boja. |
| BD79 | Redakčná kontrola 136 identifikátorov. 33 nových kontrol, 224 testov B11.14e a 136 opakovaných testov B01–B07. Samostatné referencie a obmedzenia uvádza protokol. |

**Redakčná hranica.** Strážca používa jazyk predpisov a priechodu. Auditor trvá na správnosti konania. Nehodnotí priznanie a neprezrádza záver. Každý opakovateľný význam bossa má tri znenia. Spolu šesť záverečných viet je rezerva. Pri súčasnej priorite ostáva víťazný krok tichý. Výber kontroluje skutočné mená postáv v tíme, držiteľa karty, živých účastníkov a aktuálne okno.

## Poradie integrácie a otvorené riziká

1. **Vysoká priorita pre hostiteľa.** Na B11.14e dokončiť prenos potvrdení B07 v MP. MP79 ponechal `voice` prázdny pri všetkých 116 vstupoch B07, hoci pozorovateľ po zápise ponúkol štyri vety. Reprodukcia a očakávania sú v [návode](INTEGRATION_7.md). Na kompatibilnej novej revízii spusti na všetkých troch zmluvách `node joint7.mjs 0 --require-native` so zmenou indexu na 1 a 2. Pri `meetingDone` neprehrávaj poslednú akciu pri samostatnej odmene alebo načítaní pozície.
2. **Vysoká priorita pre spoločné sloty.** MP79 končí pri `meetingDone`. B08 a B09 najprv doplniť do transakcií hostiteľa. Vystaviť aktuálny primárny stav, krok, revíziu a identitu slotu. Pri súbehu KS vždy rozhoduje prvý. Pred použitím na skutočných pozíciách zopakovať porovnanie s hlasmi a bez hlasov vrátane obnovy po zatvorení aplikácie. Bez týchto vstupov ponechať `enabled: false`.
3. **Stredná priorita pre tempo.** Prehrať Pracovný deň so seedom 47 a prvou voľbou Elixir. V B08 vybrať Aegis, Ember a Elixir. Pri 33 ťahoch bolo najviac osem prázdnych ťahov. Osobitne skúsiť izolovaný prípad 5230 s Ember, Elixir a Aurorou. Na 67 ťahoch je aj po úprave 24 tichých ťahov. Nezvyšovať limit len kvôli extrému.
4. **Stredná priorita pre zariadenie.** Overiť odozvu obnovy, serializácie a čítania počas dlhého žurnálu na telefóne a reálnom úložisku. Žiadne meranie v Node nenahrádza túto kontrolu. Pri nezhode stlmiť hlasy a pokračovať v hre. Koniec rozsahu je `auditorDone` a potvrdený návrat do `room2`.

## Verzie a možnosť obnovy

Východisko a trvalý zdroj obnovy je [BD67](https://github.com/future255-top/office-nightmare/tree/72c55b8f6083df3ab83e7b2b809fb8980f6ca508/docs/content/combat-dialogues). Pred prvým zásahom bolo porovnaných 214 pôvodných súborov a odložený samostatný archív so SHA-256 `f11c091333fd54f9621f8094f112281bb3fb70c2df955825c3135074b0078b69`. Na obnovenie zdrojov stačí export adresára z BD67 do oddelenej kópie. Históriu vetvy neprepisovať.

Spoločné vstupy sú [B11.14e](https://github.com/future255-top/office-nightmare/commit/ceacac8410bd3392b98ac07d5c07d1070250ebfa), [KS72](https://github.com/future255-top/office-nightmare/commit/f2fce0326636c10d2b4ed202c78b4548b08fb24c) a [MP79](https://github.com/future255-top/office-nightmare/commit/eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437). Kontrola rozsahu z koreňa pracovnej vetvy je `git diff --name-status 72c55b8f6083df3ab83e7b2b809fb8980f6ca508..HEAD`. Nové súbory a päť zmenených miestnych dokumentov patria len do adresára balíka.
