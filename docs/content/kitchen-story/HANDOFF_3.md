# Odovzdanie KS21–KS33 · Kancelárska príručka

[Pracovná vetva](https://github.com/future255-top/office-nightmare/tree/content-kitchen-story/docs/content/kitchen-story) · [História a výsledné SHA](https://github.com/future255-top/office-nightmare/commits/content-kitchen-story/docs/content/kitchen-story) · [Záloha pred KS21](https://github.com/future255-top/office-nightmare/tree/backup/content-kitchen-story-before-ks21-d1bd6173)

Obsah a samostatná logika variantu C sú pripravené na integračnú kontrolu. Bez zmeny klienta, simulátora, herných čísel, vizuálov a spoločných dokumentov. Bez zlúčenia a nasadenia. Posledný commit KS33 obsahuje toto odovzdanie. Jeho presnú identitu uvádza výsledná správa a história vetvy.

| Zdroj | Overený commit |
|---|---|
| Východisko a záloha KS20 | d1bd6173e4ab1f7e041e995f28569fa95b6de3b4 |
| Pravidlá D4, D5, B10, B11 a tipy na v2-3d | ff5d6e79f9207691a401f5950e4e3f98040810fa |
| Dialógy BD18 | 471edb6f60e7307bbff165a8040bdbe932530195 |
| Profil MP24 | 9dd3af43f562db587f73d1fe8f5d3e4727696c36 |

## Čo prevziať

- [Mapa učenia](LEARNING.md) a [príručka](handbook.mjs) pokrývajú 110 hesiel v 20 kapitolách. Krátky výklad sa opiera o skutočnú situáciu. Na jeden ťah pripadá najviac jedno vysvetlenie, bez výberu karty za hráča.
- [Karty](card-guide.mjs) a [pokročilé mechaniky](advanced-guide.mjs) používajú 10 hrdinov, 40 kariet, 80 vetiev, 10 pasívnych schopností, 10 ulti a 4 príbehové zásahy. [Kniha kombinácií](discovery-book.mjs) eviduje 45 základných dvojíc, 30 odmenových dvojíc a 10 tajných trojíc. Objavenie, aktivácia a návrat energie sú oddelené.
- [Denník](boss-guide.mjs) a [rady](loss-guide.mjs) pokrývajú 15 bossov a 75 problémov. [Audit](LOADING_AUDIT.md) zachováva zdrojových 200 tipov, navrhuje 12 úprav a dopĺňa po 50 textov do oboch sád.
- [Riadenie výučby](tutor.mjs), [presné pripojenie](INTEGRATION_3.md) a [výsledky vrátane čítania](TEST_REPORT_3.md). Prešlo 44 testov a zvlášť kontrola zdrojov. Modelový výber 33 vysvetlení má 241 slov, približne 80 sekúnd pri 180 slovách za minútu. Povinné čítanie navyše je nulové.

## Odporúčaný postup prevzatia

1. Overiť rozsah rozdielu od d1bd6173 a spustiť obe kontroly z reportu. Ponechať existujúce KS1–KS20. Všetky zmeny sú v jednom priečinku.
2. V oddelenej skúške pripojiť iba kontext Hydry, prvú odmenu, Keepera a druhú odmenu. Overiť prehru, okamžité pochopenie, preskočenie a návrat do toho istého ťahu. Premerať na telefóne čitateľnosť a čas bez pozastavovania boja.
3. Nechať keeperSwap vypnuté do dokončenia výmeny a jej trvalého uloženia. Páry a vetvy zapnúť iba s reálnym zdrojom udalostí. Pri B10.3 znova overiť experimentálne efekty proti zvolenej verzii. Rozhodnúť o prevzatí návrhov úprav tipov.
4. Dohodnúť s MP24 jednu revíziu pre stav učenia a kampaň. S BD18 overiť ticho pri vysvetlení. Ďalšie kapitoly vyžadujú potvrdené výsledky útokov a dôkazy príčin. Bez nich rady vynechať. Simulované vstupy nepotvrdzujú funkčnosť nenasadenej integrácie.

## Kontrolné body pred záverečnou regresiou

- [KS21 · 3101dc4f](https://github.com/future255-top/office-nightmare/commit/3101dc4fae6f9553f81fc2d02a54f47c41842c00)
- [KS22 · e2872b6c](https://github.com/future255-top/office-nightmare/commit/e2872b6c40c1b9090cb1973f7a522c28f4df50ab)
- [KS23 · cd70d871](https://github.com/future255-top/office-nightmare/commit/cd70d871922eaa5d5449e89212aad871134890a4)
- [KS24 · 557f8840](https://github.com/future255-top/office-nightmare/commit/557f88405d99ca6d8bab53771b86cf0a56fa112a)
- [KS25 · c4e58274](https://github.com/future255-top/office-nightmare/commit/c4e582740e24dd5df255f34d48d56e45a2d2a414)
- [KS26 · 3c9cd144](https://github.com/future255-top/office-nightmare/commit/3c9cd14484ce9dceb6c11a9e494e234216fef42a)
- [KS27 · 3cec08da](https://github.com/future255-top/office-nightmare/commit/3cec08da572bb8270c2eb310e269dd537c1f4b3e)
- [KS28 · 52d4cb77](https://github.com/future255-top/office-nightmare/commit/52d4cb77b0b4a41dcb077569c4ca03b3ac062d05)
- [KS29 · 9ded89d7](https://github.com/future255-top/office-nightmare/commit/9ded89d70db28aecf1f3e5ad123155f46ba142cf)
- [KS30 · 3c981988](https://github.com/future255-top/office-nightmare/commit/3c981988de4a5b2942394b5d321bbd810a735556)
- [KS31 · fc4d3df6](https://github.com/future255-top/office-nightmare/commit/fc4d3df6964ba18e8455c9dd6d3af7063c79a37d)
- [KS32 · 3f047822](https://github.com/future255-top/office-nightmare/commit/3f0478228fb9bc1a3ef75f339431460729ad240b)
