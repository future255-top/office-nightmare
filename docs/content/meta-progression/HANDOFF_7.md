# MP93 · Tri kampane po Auditorovi

Vetva `content-meta-progression`, rozsah `docs/content/meta-progression/`. Pred prvým zápisom sa zhodoval HEAD so zálohou [MP79](https://github.com/future255-top/office-nightmare/commit/eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437). Zachovaná bola aj samostatná pracovná kópia iba na čítanie. Žiadny zásah do jadra, klienta, simulátora alebo cudzích vetiev. Bez zlúčenia a nasadenia.

**Výsledok pre hlavného agenta** — adaptér je pripravený na izolované zapojenie cez prepínač. Živé pozície ponechať vypnuté do skúšky na skutočnom úložisku a zariadení. Overená hranica je auditorDone a návrat do room2. Tretiu kuchynku ani desiaty boj tento balík nezačína.

- [Zapojenie a vypnutie](INTEGRATION_7.md) obsahuje mapu modulov a príklad pre slot-story.
- [Regresia](TEST_REPORT_7.md) uvádza 673 úspešných spustení v Node, 0 neúspešných a 2 vynechané samostatné skúšky prehliadača. [Merania](PERFORMANCE_7.md) oddeľujú cenu čítania od modelu.
- [demo7.mjs](demo7.mjs) vracia druhý slot do room2, znovu vyhrá, exportuje a importuje do čistej databázy. [trace7.jsonl](trace7.jsonl) má 30 bodov v 13 prípadoch. [Poruchy](faults7.json) pokrývajú 50 vstupov cez príkaz, 9 950 pripravených zápisov a 100 konfliktných dvojíc.
- [Hranice príkazov](SCOPE_7.md) a lokálne [zmeny](CHANGELOG.md), [postup](PROGRESS_2.0.md) a [otvorené práce](BACKLOG.md) zachovávajú jednotlivé checkpointy MP80–MP93.

## Vstupy a spustenie

| Premenná | Úplný commit |
|---|---|
| B1114E | ceacac8410bd3392b98ac07d5c07d1070250ebfa |
| BD67 | 72c55b8f6083df3ab83e7b2b809fb8980f6ca508 |
| KS72 | f2fce0326636c10d2b4ed202c78b4548b08fb24c |
| MP79 | eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437 |
| B1112C | f795b2eeb784fd656679a77e83feb14f14278df1 |
| BD55 | 60870bee90af2542062d8fceb50fe6fac75c6398 |
| KS60 | 794b0d9ac511cc5da30bfb07bd2a813938a962b8 |

Použiť Linux s Node 24, Python 3.12, Git, Bash a sha256sum. Príkaz spustiť z koreňa čistého stromu MP93. Premenné sú cesty ku koreňom samostatných kópií presných revízií. Pre `HISTORY` použiť plný klon s objektmi podľa [pins4.json](pins4.json), prípadne hotový priečinok .inputs s mp4 a series4. Príklad prípravy jedného koreňa z plného klonu možno zopakovať pre každý riadok tabuľky.

```bash
HISTORY="$(git rev-parse --show-toplevel)"
B1114E="$(mktemp -d)"
git -C "$HISTORY" archive ceacac8410bd3392b98ac07d5c07d1070250ebfa | tar -x -C "$B1114E"
```

Po pripravení všetkých siedmich adresárov použiť tento príkaz.

```bash
args=("$B1114E" "$BD67" "$KS72" "$HISTORY" "$B1112C" "$BD55" "$KS60" "$MP79")
bash docs/content/meta-progression/run7.sh "${args[@]}"
```

[run7.sh](run7.sh) vytvorí čistý dočasný priečinok, overí manifesty, spustí staré sady na starých revíziách, aktuálne jadro, zostaví vstupy, nové behy, demo, stopu, poruchy, merania a skúšku IndexedDB. Pri chybe sa zastaví. Kód 77 prehliadača zaznamená ako neoverené. Kontroluje bajty trace7 a faults7. Čas meraní vypíše, neprepisuje verziované výsledky. Pred odstránením dočasného stromu znova skontroluje vstupy.

```bash
# Iba aktuálny balík s voliteľnou druhou skúškou nad ďalšími koreňmi BD a KS
ON_SUITE=current ON_NEXT_BD="$BD_NEXT" ON_NEXT_KS="$KS_NEXT" \
  bash docs/content/meta-progression/run7.sh "${args[@]}"

# Samostatná skúška s nainštalovaným Python Playwright a Chromium
ON_SUITE=browser ON_CHROMIUM="$CHROMIUM" \
  bash docs/content/meta-progression/run7.sh "${args[@]}"
```

Bez ON_NEXT_BD a ON_NEXT_KS sa overujú len pripnuté verzie. Voliteľné cesty predpokladajú rovnaké verejné rozhranie a rovnakú hranicu obsahu. Výsledok ďalšej skúšky sa vedie samostatne. Prehliadačový režim vracia priamo 77 pri chýbajúcom Playwright alebo Chromium. Používa dve karty, zachytené lokálne požiadavky, náhodný názov testovacej DB, zrušenú transakciu, súbeh, nové otvorenie, návrat, zablokovanú zmenu verzie, čítanie po prechode z v1 na v2 a odmietnutie starého čítača. Ide o zmenu verzie databázy s rovnakým záznamom. Pre reálnu zmenu schémy treba ďalšiu migráciu.

Pri existujúcich ôsmich testovacích vstupoch MP79 možno dodať ON_MP79_CACHE. Zoberú sa iba súbory v [zozname](fixtures7.sha256) po kontrole súčtov. Režim ON_SUITE=inputs skončí po overení vstupov. Testy nikdy nespúšťať nad hráčskou databázou.

## Poradie a otvorené riziká

1. Na oddelenej integračnej vetve prevziať opening4, transfer a ledger5 spoločne, potom content6 a host7. Doplniť injekciu Firewall, Auditor a voliteľného obsahu podľa [návodu](INTEGRATION_7.md). Hlavný agent vlastní zapnutie v slot-story. Neprepisovať ostatné súbory B11.14e starou kópiou z obsahovej vetvy.
2. Spustiť regresiu na uvedených SHA, následne skontrolovať novú kombináciu modulov. Pri budúcich zmenách BD a KS porovnávať najprv skutočne spoločné trasy v trace7.
3. Overiť prehliadač, telefón a čas prvého úplného importu. Aktivovať len s oddelenou databázou a overenou zálohou. V prípade problému zastaviť zápisy a otvoriť oddelenú pôvodnú kópiu MP79. Novšie záznamy vrátane návratu po B08/B09 musia zostať pre nový čítač.

| Priorita a vlastník | Reprodukcia a skutočný výsledok | Očakávanie a ďalší krok |
|---|---|---|
| P0 | Pri vykonaných testoch sa nepotvrdila strata dát ani zablokovanie postupu. | Nepovažovať pamäťové skúšky za meranie odolnosti zariadenia. |
| P1 · klient a úložisko | ON_SUITE=browser dosiahne prize8 a na tomto stroji skončí 77. Chýba Chromium. | Pred živým zapnutím vyžadovať úspech na Chromium aj skúšku zatvorenia a opätovného otvorenia na telefóne. |
| P1 · hostiteľ | bench7, prvé overenie úplnej zálohy auditorDone0 v zdieľanom Node trvalo 33,79 s. Pri priamom volaní je prehratie histórie synchrónne. | Spúšťať mimo boja, zmerať na zariadení, zachovať všetky validácie a kontrolu revízie. |
| P2 · BD a KS | Od confirmFirewall po auditorDone zostáva denník na meetingDone. bridge7 potvrdzuje návrat na kotvu room2. | Pri týchto pinoch je ticho správne. Po dodaní obsahu B08/B09 prevziať iba potvrdené udalosti a opakovať spoločné testy. |
| P2 · hostiteľ reči | joint7, pád medzi take a ack. Ponuka sa po reštarte môže stratiť, opakované ack je EXPIRED. | Zachovať jednorazové vydanie, nepovažovať neprevzatú alebo nepotvrdenú vetu za počutú. |
| P3 · prenos | Čiastočný starý export pred prvou výhrou neobsahuje odtlačok clear/1. Samotné ID slotu nevie preukázať jeho pôvod pri úmyselnom prepise súboru. | Preferovať full s profilom. Pri zmene formátu zvážiť samostatné označenie pôvodu. Kontrolný súčet nie je autentifikácia. |
