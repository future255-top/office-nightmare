# Office Nightmares 2.0 · MP25–MP37

Odovzdanie pre hlavného agenta, 1. januára 2027. Vetva content-meta-progression. Bod návratu backup/content-meta-progression-before-mp25-9dd3af43 je na 9dd3af43f562db587f73d1fe8f5d3e4727696c36. Kód ostáva v docs/content/meta-progression/. Bez zlúčenia, nasadenia alebo zmeny produkčného klienta.

## Reprodukcia v samostatnej pracovnej kópii

Použi Linux, Node 24.24.0, Python 3, Git, Bash a sha256sum. Potrebné sú tri presné objekty Git, aj keď vetvy medzičasom pokročili. Pri plytkej kópii ich najskôr načítaj. Po stiahnutí nie je potrebný server.

```bash
git fetch origin ff5d6e79f9207691a401f5950e4e3f98040810fa
git fetch origin 471edb6f60e7307bbff165a8040bdbe932530195
git fetch origin d1bd6173e4ab1f7e041e995f28569fa95b6de3b4
cd docs/content/meta-progression
bash run3.sh
bash run3.sh --cached
```

Prvý príkaz run3 vytvorí aj všetky behy D5. Druhý je voliteľná kontrola nad už vytvorenými vstupmi. prepare3.py použije git show a skontroluje identitu každého Git blobu. Pri nesúlade sa zastaví. Na čistú reprodukciu použi novú izolovanú kópiu. Pôvodné .inputs/ks, .inputs/bd ani .inputs/engine z MP24 sa nepoužívajú. Všetky cudzie zdroje zostávajú v ignorovanom .inputs/mp3, iba na čítanie. Nepridávaj ich do commitu.

| Zdroj | Pripnuté SHA | Počet vstupov |
|---|---|---:|
| v21, B11.1, D5, tipy | ff5d6e79f9207691a401f5950e4e3f98040810fa | 147 |
| BD18 | 471edb6f60e7307bbff165a8040bdbe932530195 | 31 |
| KS20 a C2 | d1bd6173e4ab1f7e041e995f28569fa95b6de3b4 | 20 |

Požadované oddelené overenie IndexedDB spustí `python3 browser3.py` v prostredí s Python Playwright a jeho Chromium. Návrat 77 znamená chýbajúci prehliadač. Skúška používa nový kontext, zachytáva lokálne požiadavky bez servera, nevstupuje do žiadneho účtu a nenasadzuje web. Uzavretie počas zápisu môže skončiť poslednou celou verziou alebo celou novou verziou. Čiastočný výsledok je chyba.

## Odporúčané poradie integrácie

1. **Identita a poradie.** Spusti mapping3.mjs. map3.json je výstup na porovnanie, pravidlá preberaj z modulov hry. Boss má polia stage, id pre KS/profil, key pre pôvodný zdroj, model pre D5 a bd pre dialógy. V deck sú stĺpce ID, kľúč, vlastník a dostupné vetvy. V routes sú ID prvej záchrany, scény a schopnosti. V combos sú interné ID, číslo v príslušnej tabuľke a pokrytie BD. Riadky 1–45 sú dvojice, 46–55 tajné trojice a 56–85 odmenové dvojice. Hodnota null znamená chýbajúcu vlastnú reakciu. Číselné ID 46 z odmenovej tabuľky má v hre hodnotu 56.
2. **Úložisko.** Zostav integrations({P,K,S,BD,pages,legacy}) z bridge3.mjs. P je Path v21, K je kitchen, S je story-flow, BD je safe, pages je funkcia z pace. Pre starý formát dialógu odovzdaj legacy z bd9. Pôvodné adaptéry zostávajú dostupné. Zaveď izolovaný názov databázy a jednu spoločnú revíziu pre tri sloty. Použi install, submit a drain. Archív pridaj cez archiveCodec s vlastným validátorom snímky. Vstupy bez príslušného kodeku odmietni. Do klienta nekopíruj fixture3 ani .inputs.
3. **Živý súboj.** Spracuj potvrdenú akciu iba raz v čistej transakcii. Použi Path.saveTurn, v21Battle a celé RNG, nikdy neobnovuj rozdané karty zo samotného seedu. Súčasne prenes aktuálnu zostavu, zdravie, vlastníctvo a vybavenie z hostiteľa. Nezamieňaj ID pokusu ON/1 s KS battleId. Príklad skutočného spoločného zápisu je v bridge3.test.mjs. Pri remíze uchovaj hrateľný retry z Path.
4. **Príbeh.** Pred install nastav s.story cez api.story(s,S.startStory(run,first)). Rozšírenie ON/1 ukladá presný KS/1 JSON v story.ks a nulovo číslovanú stranu story.page. Riadok a front scén sa obnovia prehratím denníka KS. Pri zmene strany pošli type page, page a revision. Šírka strán pri obnove musí byť rovnaká. api.step(db,cmd,action,settle) vyžaduje zvlášť revíziu ON/1 v cmd.expected a KS v action.revision. Nepovinná synchrónna funkcia settle(state,nextKS) upraví kópiu bojového stavu a vráti pole potvrdených udalostí. Pri výhre odovzdaj úplný battle, ak existuje. Ak chýba, most vytvorí clear len pre potvrdenú výhru. Tento záznam má run, slot, mode campaign, key run/clear/stage, stage, first, boss, team a difficulty. Odomkne iba bossov a príbehové úspechy. Samotné attach tieto zásluhy nepridáva. Staršiemu čítaču MP24 nedávaj nové zálohy so story.ks alebo clear bez aktualizácie.
5. **Kuchynka a dialógy.** Na každú akciu použi kitchenStep(db,cmd,action,K,api.codecs). C2 je jediný odosielateľ zmeny obťažnosti. Po leave ulož checkpoint, potom samostatne odošli exit s presným current.kitchen. Obnova z preview vyžaduje potvrdenie restorePoint. BD18 má vlastný seed a pamäť. Volaj accept iba pre potvrdené pakety, ukladaj save vrátane cursor a obnov cez api.resume. Počas scény dialóg potlač. Pri prechode do ďalšieho súboja odovzdaj memory z predchádzajúceho BD ešte pred vyčistením stavu. Tipy majú samostatnú históriu na zariadení a vlastnú náhodu.
6. **Doručenie a obnova.** Výstup oznám až po úspešnom zápise. Po načítaní najprv dokonči čakajúce udalosti cez drain. Pri strate odpovede opakuj rovnaký identifikátor rozhodnutia. Pri STALE znovu načítaj koreň. Po obnove nikdy nevysielaj reakcie z prehratia denníka. audit3.test.mjs obsahuje celý príklad s 15 kapitolami.
7. **Prenos.** Preferuj pack(root) a importInto(db,expected,text,codecs). Pri čiastočnom prenose načítaj najskôr profil, potom sloty. Samostatné kampane bez profilu obnovujú len hranicu postupu. Pri nevybavenom fronte prenes úplnú zálohu. Rozdielne histórie nemiešaj. compactInto ukladá do samostatného úložiska ON-GZ/1 s vlastnou CAS revíziou a poľom data typu Uint8Array. expand obnovuje nový izolovaný koreň, pre zápis do aktívneho úložiska použi validovaný import. Nikdy nezamieňaj revíziu zálohy a aktívnej databázy.
8. **Pred prevzatím.** Uzavri otvorené rozhrania z AUDIT_3.md, znovu spusti skúšky na novej explicitne zvolenej trojici verzií a over IndexedDB na cieľovom zariadení. Skutočná hrateľnosť kapitol 3–15 v klientovi zostáva úlohou hlavnej vetvy.

Výsledky, rozlíšenie typov dôkazov a merania sú v TEST_REPORT_3.md. Rozsah starších blokov ostáva v HANDOFF_2.md.
