# KS72 · Posledná záchrana, opäť desiati a prvá špecializácia

**Pre hlavného agenta, 2. januára 2027.** Samostatná vetva content-kitchen-story. Prevezmi najprv do izolovaného zostavenia [šesť modulov podľa integračného návodu](INTEGRATION_6.md) s existujúcimi závislosťami KS60. Vyber jeden zdroj vstupných udalostí podľa vlastníka zápisu. Výučba nič nepriznáva. Odmenu vždy potvrdí Path.

- [Mapa fáz a registra 8A](EVENTS_6.md)
- [Výsledky, reprodukcia, čas čítania a obmedzenia](TEST_REPORT_6.md)
- [Spoločné kontrolné body](trace6.jsonl) a [21 trás s ukážkami](routes6.json)
- [Príkaz kontroly](check6.mjs) a [čitateľná ukážka](demo6.mjs)

## Čo prešlo

Všetkých 21 trás na seede 47 prešlo cez druhú kuchynku, poradu, poslednú záchranu, ALL-07, jednu odmenu a návrat. Posledná bola 18-krát Nox a 3-krát Nexus. Chronosova námietka sa vždy odhalí pred oslobodením. Reálna skúška pokrýva aj obnovu III-B bez ponuky a novú ponuku pri zmene tímu. Na Pracovnom dni pri 180 slovách za minútu pribudlo približne 83 až 86 sekúnd plného čítania.

Prešlo 93 testov KS a 200 testov kampane. Žiadne zlyhania ani vynechané testy. Osobitne sú uvedené tri prechody s náhradami závislostí prehliadača a 58 spoločných kontrolných bodov. Voči KS60 je zmenených 27 súborov v jednom priečinku, z toho 18 nových a 9 aktualizovaných.

**P1 pred zapnutím.** BD55 a MP66 končia na B06. Overené cez MP66 je pamäťové potvrdenie a viazanie kópie na spoločnú revíziu pri B03–B06. Pre B07 je overené skutočné jadro B11.12c s izolovanými textami, bez týchto dvoch služieb. Chýba produkčné atómové uloženie postupu, kurzora KS a stavu reči počas zavretia aplikácie alebo zápisu v druhej karte. Kým táto vlastnosť nebude overená, neaktivovať nový tok v klientovi. Pri nezhode pokračovať podľa uloženého jadra bez opätovného vydania herného príkazu.

**Prvý integračný test.** Po víťazstve otvoriť 12 pri tretej vete, zavrieť klienta, obnoviť správny slot a skúsiť dve potvrdenia odmeny z rovnakej revízie. Potom návrat, zmena trojice a nová výhra. Očakáva sa jediná odmena a po návrate deväť ľudí. Predtým zopakovať spoločnú skúšku pri 05b.K2. Časť 12.1a odovzdáva iba pripravenosť. B08, médiá, prehliadač a telefón zostávajú mimo tohto balíka.

## História a obnova

Východisko a záloha [KS60](https://github.com/future255-top/office-nightmare/tree/794b0d9ac511cc5da30bfb07bd2a813938a962b8/docs/content/kitchen-story). V čistej pracovnej kópii sa dá pôvodný obsah extrahovať postupom v mape udalostí. Pri prerušení prenosu zachová poradie aj súbory príkaz `git format-patch --stdout 794b0d9ac511cc5da30bfb07bd2a813938a962b8..content-kitchen-story -- docs/content/kitchen-story/` z aktuálnej lokálnej kópie vetvy. Pred prenosom porovnať vzdialený koniec s posledným známym bodom. Nikdy nepremiestniť vetvu naspäť. [História posledného bodu](https://github.com/future255-top/office-nightmare/commits/content-kitchen-story/docs/content/kitchen-story/HANDOFF_6.md) určuje SHA tohto dokumentu.

| Blok | Kontrolný bod |
|---|---|
| [KS61](https://github.com/future255-top/office-nightmare/commit/9cb994a63635590cf59c4e522bfe78412ad35656) | Mapa potvrdených udalostí |
| [KS62](https://github.com/future255-top/office-nightmare/commit/c393c91299d4d0626aa1e31b47768cba66bfee52) | Odchod z room2 |
| [KS63](https://github.com/future255-top/office-nightmare/commit/88646cdc7effec6543b1b5ed9ade9eaf5b82b187) | Spoločný úvod 11a |
| [KS64](https://github.com/future255-top/office-nightmare/commit/69e8a5ffeaa6cce9e8f1cc704b561c2aea5b3e57) | Hlasy, poradie, obrana a príručka |
| [KS65](https://github.com/future255-top/office-nightmare/commit/6d0d4ed232ca0f622bbf8a7ea8570c6c7d245ce9) | Zlyhanie, remíza a nový pokus |
| [KS66](https://github.com/future255-top/office-nightmare/commit/78463a17c44b95c7f1560e6f4e23054a6d95a6c2) | Chronos a posledné väzenie |
| [KS67](https://github.com/future255-top/office-nightmare/commit/0d53840bfc71cd3827d970a83b8849a2c6f2b239) | ALL-07, archív a obnova čítania |
| [KS68](https://github.com/future255-top/office-nightmare/commit/b367dc496948dadff559aa12b41e00bdef8679c0) | Vylepšenie II alebo III |
| [KS69](https://github.com/future255-top/office-nightmare/commit/9e86c3c31fc8d7690a236cd22c9bdccea1d7d2aa) | Návrat a pamäť |
| [KS70](https://github.com/future255-top/office-nightmare/commit/7035d62b065dc26dc328ca70ac575adf38f178ce) | Spoločná skúška BD55 a MP66 |
| [KS71](https://github.com/future255-top/office-nightmare/commit/5866d3d79d39532b4b56110d4850e4f8b271203e) | Matica 21 trás |
| KS72 | Redakcia, čistá regresia a odovzdanie |

Žiadna úprava mimo docs/content/kitchen-story/. Vetva nie je zlúčená ani nasadená.
