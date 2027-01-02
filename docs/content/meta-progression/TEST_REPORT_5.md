# MP53–MP66 · Výsledky kontroly

Dňa 2. januára 2027, Linux, Node 24.24.0, Bash, sha256sum a Python 3.12. Použité boli výlučne skúšobné dáta. Zdrojové stromy boli mimo pracovného priečinka a iba na čítanie. [Manifest](pins5.json) overuje obsah 229 súborov hlavnej vetvy, 100 súborov BD42 a 56 súborov KS47. Ide o kontrolovaný výber, nie kopírovanie celých vetiev.

| Zdroj | SHA |
|---|---|
| B11.11a | c6bd011be48d781e6c62a2b661a81a288692c8c8 |
| BD42 | 5721890501a9951bd4156a5e78f2819127b8a3e5 |
| KS47 | 152eb3c304656f6c4e713eedc37ee05de511c69c |
| MP52, záloha | 732db929518bd40efd15467368b7af3fc13357f6 |
| B11.6a pre spätnú regresiu | d8b87ad0c7073d55166387aa1cd4c12b87b10a69 |
| BD29 pre spätnú regresiu | 3e47353d673adac900126a2bd5fc2f657616993c |
| KS33 pre spätnú regresiu | 57e4efeaa5df45b56d5ceb430837ef59775d8742 |

## Spustenie z čistej kópie

Použiť tri samostatné korene repozitára presne na uvedených SHA a klon obsahujúci objekty starších SHA. Príkaz z koreňa pracovnej vetvy, s cestami dosadenými za premenné prostredia, spustí celý balík.

```bash
bash docs/content/meta-progression/run5.sh "$B1111A" "$BD42" "$KS47" "$GIT_CLONE"
```

Ak je už dostupný overený priečinok .inputs MP52 obsahujúci mp4 a series4, odovzdať jeho cestu ako piaty argument. Štvrtým môže byť vtedy cesta ku koreňu lokálneho klonu. Skript pracuje v dočasnom priečinku. Bez piateho argumentu vyžiada staré objekty z Gitu a vygeneruje D5. S piatym argumentom overí aj osem kontrolných súčtov existujúcich sérií. Regresia MP52 používa pôvodné piny a očakávania. Pre novú trasu nepoužíva výsledky starého simulátora.

Tu prebehli jednotlivé časti príkazu samostatne, s overenými staršími vstupmi. Spúšťací skript prešiel bash -n. Prvé získanie historických objektov cez git show nebolo potrebné. Nové trasy a opätovné porovnanie záznamov prebehli aj v čistej dočasnej kópii. Nové testy a demo boli spustené z oddelenej kópie so zhodnými zdrojmi. Celkové čísla rátajú finálny úspešný beh jednotlivých sád raz.

| Sada | Prešlo | Chyby | Vynechané |
|---|---:|---:|---:|
| Testy kampane B11.11a v2/campaign/test*.mjs | 190 | 0 | 0 |
| Nové *5.test.mjs | 31 | 0 | 0 |
| Referenčné moduly MP52 v run4.sh | 206 | 0 | 0 |
| Vlastná regresia MP52 vrátane starších testov | 158 | 0 | 0 |
| **Spolu Node** | **585** | **0** | **0** |
| Samostatné browser3.py a browser5.py | 0 | 0 | 2 |

Číslo 585 je súčet cez dve generácie. Niektoré scenáre sa vykonávajú na oboch verziách. Ďalšie skripty mimo súčtu úspešne overili check-platform, príklad BD42 vrátane 12 možností opakovania, poradové záznamy, ukážku návratu a príklad z INTEGRATION_5.md. Regresia zahŕňa aj 336 pôvodných kampaní D5 a samostatné staršie skúšky výpadkov. Staršie výsledky nie sú výsledkami hrania B11.11a.

## Skutočné kroky Path

Vstup je potvrdená pozícia z MP52 s prvou záchranou Elixir a seedom 47. Každý príkaz od vstupu do Inboxu bol vykonaný v hlavnom engine a samostatne cez ON/1. Po každom sa obnovil JSON koreňa a overila zhoda Path a dostupnej bojovej snímky. Pôvodný check-platform.mjs bol spustený samostatne. Rozhodnutia Inboxu používajú winLines, ďalšie boje dashboardLines, queryLines a sasLines.

| Zmluva | B03 vrátane kuchynky | B04 | B05 | B06 vrátane kuchynky | Spolu |
|---|---:|---:|---:|---:|---:|
| Home Office | 26 | 42 | 38 | 31 | 137 |
| Pracovný deň | 38 | 47 | 46 | 54 | 185 |
| Nadčasy | 30 | 49 | 52 | 43 | 174 |
| Celkom | 94 | 138 | 136 | 128 | 496 |

[routes5.json](routes5.json) uchováva verziu, zmluvu, fázu, pokus od nuly, poradové číslo potvrdenia ON/1, funkciu Path, úspech zápisu, revíziu, kontrolný súčet a výsledok. Na bezchybných trasách je pokus 0, mimo aktívneho boja v hlavnom zozname sa 0 používa ako odvodená značka prvého pokusu. V alternatívnej vetve je null. Poradie príkazov a revízia sú odvodené zo skúšobného hostiteľa. V oddelenej kópii z free6 sa na každej zmluve overili náhľad, zrušenie, návrat a odmietnutie oneskoreného príkazu. Tieto ďalšie riadky nie sú v čísle 496.

Kontroly navyše pokrývajú reálnu remízu Inboxu odrazom, spam, štyri možnosti pomoci, dva kryštály, zlyhanie odmeny, odloženú kartu pri ROLLBACK, zmenu cieľa, DISTINCT v piatom pokuse na Nadčasoch, nositeľa makra a 6a so zničeným záznamom. Pri zmene zostavy vyberala postupnosť akcií iba testovacia politika. Každú výhru, nárok aj prípadnú náhradu potvrdil Path.

## Izolované a modelové údaje

- Tri sloty začali s rôznymi ID run, zmluvami a seedmi 47, 47, 3. V deme boli fázy inbox, free6, hydra. Druhý slot prešiel cez room až po opätovnú výhru dashboardDone. Po full a novom načítaní sa zhodovali celé sloty 1 a 3 aj profil. V druhých nárokoch ostali B01, B02, B04 a B05, v aktívnej výbave boli odmeny v, C a h.
- MP62 pracoval so skutočným prijatím BD42 a KS47 pri Hydre. Neskorší oznam skúšaný pri výmene pokusu a návrate bol označený izolovaný vstup. Hodiny sú riadené celými milisekundami, zmena systémového času je zastúpená pokusom o spätný tick.
- [MP65](PERFORMANCE_5.md) overil 50 celých príkazov a 9 950 opakovaní už pripraveného koreňa pri výpadku, plus 100 súbehov. Všetky v pamäti. Profilové doručenie má vlastné testy pred a po potvrdení.
- Playwright skončil kódom 77. Nainštalovaný je spúšťač /usr/bin/chromium, jeho cieľ /usr/lib/chromium/chromium chýba. Chýba aj binárka Playwright chromium-1234. WebKitGTK MiniBrowser hlási nemožnosť otvoriť displej. Chýba Xvfb a lokálny X server nedokázal vytvoriť potrebné spojenie. Verzia skutočne spusteného prehliadača neexistuje. Náhradné testy mobile4 a mobile5 prešli. Pred nasadením vyžadovať PASS Chromium s verziou, následne praktický test telefónu. Samostatný browser5.py potrebuje ON_CACHE s priebehom free60.json z route5.mjs. run5.sh ho pripravuje automaticky. Pri vlastnej inštalácii Chromium použiť ON_CHROMIUM.
