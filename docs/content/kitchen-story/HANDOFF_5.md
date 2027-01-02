# Odovzdanie KS48–KS60 · 2. januára 2027

Vetva content-kitchen-story. Rozsah iba docs/content/kitchen-story/. Obnoviteľný [vstup KS47](https://github.com/future255-top/office-nightmare/tree/152eb3c304656f6c4e713eedc37ee05de511c69c/docs/content/kitchen-story) je aj základom porovnania. Vlastný bod ukončenia KS60 identifikuje [história priečinka](https://github.com/future255-top/office-nightmare/commits/content-kitchen-story/docs/content/kitchen-story/). Prevzatie ani nasadenie do klienta neprebehlo.

**Odporúčanie pre hlavného agenta.** Ako prvé prevziať texty, rozhodovanie a testovaciu trasu do izolovaného zostavenia nad B11.11a. Začať spoločným testom obnovy po zatvorení aplikácie počas 05b.K2. Potom zopakovať dve rôzne rozhodnutia vo free6 nad kópiami tej istej revízie a preveriť neskorý príkaz po návrate. Až po zhode s trvalým uložením povoliť nový tok pre hráča.

- [Integračný návod a vypnutie](INTEGRATION_5.md)
- [Výsledky, presné verzie, časy a jeden príkaz kontroly](TEST_REPORT_5.md)
- [Mapa zdrojov](SOURCES_5.md) a [hranice pre tvorbu filmov](FILM_5.md)
- [Spustiteľný príklad](demo5.mjs) a [dve ukážky čítania](examples5.json)
- [Home Office](routes-0.json), [Pracovný deň](routes-1.json), [Nadčasy](routes-2.json)

## Stav blokov

| Bod | Výsledok | Stav |
|---|---|---|
| [KS48](https://github.com/future255-top/office-nightmare/commit/2368cac39738feab43cdfa2817420353c19e2108) | Mapa B01–B06, verifikácia zápisu, prvá cesta | overené |
| [KS49](https://github.com/future255-top/office-nightmare/commit/2d5c954e91737a5c2a77305c02c86661741678a6) | Ponuka, otvorenie, čítanie, preskočenie a archív | overené |
| [KS50](https://github.com/future255-top/office-nightmare/commit/c0afc689e0fc8961c9ce307c65256e77fb1ddd31) | 01 až 05b.K2 a hranice prezradenia | overené |
| [KS51](https://github.com/future255-top/office-nightmare/commit/9e380d3eb5c1861716706c31bc1249a6b194aa66) | Inbox, odhodenie, incident a 3a | overené |
| [KS52](https://github.com/future255-top/office-nightmare/commit/c95f67f80b1c97f41a125520d7d70164f8cb2a98) | Prvá kuchynka po free3 | overené |
| [KS53](https://github.com/future255-top/office-nightmare/commit/dcea23c879d8c35713191a0502401bd85dd136a4) | Dashboard, odraz a význam počítadla | overené |
| [KS54](https://github.com/future255-top/office-nightmare/commit/4f410414951400b2873fd835d4df8ef40481f4e2) | Query, odložená karta, liečenie a vlastníci | overené |
| [KS55](https://github.com/future255-top/office-nightmare/commit/e557bdbeb4cf9391cf68c86f001a2c1e094911e8) | SAS, obmena 6a a štyri nároky | overené |
| [KS56](https://github.com/future255-top/office-nightmare/commit/e7b0166e9d6f624388747adc51cf05bde803c213) | Druhá kuchynka a chýbajúci hrdina | overené |
| [KS57](https://github.com/future255-top/office-nightmare/commit/d0bc0e4c8382360459c390b4540cc14f89f4c9b4) | Osem reakcií na návštevu a ticho | overené |
| [KS58](https://github.com/future255-top/office-nightmare/commit/605c6847ab4358a85646dbb463bb42abc4535f90) | BD42, súbeh a textové pokračovanie bez filmu | overené |
| [KS59](https://github.com/future255-top/office-nightmare/commit/87d01435e8d3d9519ba3b0d001eda5cb2086e71d) | Návrat, MP52, malá zásoba tipov a nová hra | overené |
| KS60 | 21 trás po room2 aj oddelený návrat, ukážky, regresia a odovzdanie | overené na vetve |

Všetkých 21 trás prešlo zadanými fázami cez 5 044 potvrdení po free6 vrátane. Kontrola používa zhodný seed 47. Dve línie na Nadčasoch potrebovali pred SAS vlastnú legálnu zostavu z pôvodného testovacieho nástroja. Všetky ich akcie potvrdil engine. Na druhej návšteve chýba pri prvej záchrane Nox ešte Nexus. Pri ostatných prvých záchranách chýba Nox. Žiadny variant B06 nedosahuje ALL-07.

## Priority a obmedzenia

- **P0.** V odovzdaných izolovaných prípadoch neostala zistená porucha, ktorá by blokovala priechod alebo zdvojnásobovala odmenu. V cudzích moduloch som nezistil reprodukovateľnú chybu vyžadujúcu zásah.
- **P1 pred zapnutím.** Kampaň, textový kurzor a front udalostí potrebujú spoločnú revíziu pri skutočnom ukladaní. MP52 bol odovzdaný proti B11.6a. Overili sme hranicu profilu a samostatné zápisy B11.11a v pamäti. Overenie trvalého zápisu pri prerušení procesu, viacerých kartách či na telefóne zostáva integrátorovi. Nezapínať paralelne dva zdroje výučby, dvojité spracovanie odmien alebo dva výbery spontánnych dialógov.
- **P1 pre reč.** Klient BD42 deklaruje Hydru a Keepera. Ďalšie súboje majú živé avíza KS. Nespúšťať pre ne nepodporované volania klienta BD. Pre prvú integráciu ponechať možnosť ticha. Kolízie počas emócie boli vyvolané testovacími príznakmi.
- **P2.** Overiť tempo pri skutočnej dĺžke filmov. Priemerný model čítania na priamej trase s Elixir je 8 min 33 s pri 180 slovách za minútu. Zahŕňa ukážkový výber, bez herného času a filmov. Kladné ALL-07 a remíza pri SAS ostávajú modelovými prípadmi. Skutočnú remízu overil Dashboard.

Hra, simulačné pravidlá, ostatné vetvy a centrálne dokumenty sa nemenili. Balík neobsahuje nové médiá ani používateľské rozhranie.
