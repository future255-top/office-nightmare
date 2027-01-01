# MP52 · Odovzdanie ochrany postupu

Vetva **content-meta-progression**, výhradne docs/content/meta-progression/. Bod návratu **backup/content-meta-progression-before-mp38-4b112de3** smeruje na `4b112de3363762dcb20778a1cddb3513252f50b0`. Posledný checkpoint kódu a regresie je `d47a022635c17c49f27663fde1b28008c03cf0e9` (MP51). MP52 dopĺňa toto odovzdanie a audit. Nebola vykonaná zmena klienta, cudzej vetvy, nasadenie ani zlúčenie.

**Rozhodnutie pre hlavného agenta** — prevziať najprv izolovanú zostavu a adaptéry do testov. Pred povolením zápisov v klientovi overiť skutočný IndexedDB a pripraviť kompatibilitu prijímanej verzie enginu. V rozsahu overených scenárov po opravách neostal potvrdený P0.

| Pripnutý vstup | Commit | Súbory |
|---|---|---:|
| B11.6a vrátane D5 | d8b87ad0c7073d55166387aa1cd4c12b87b10a69 | 166 |
| BD29 | 3e47353d673adac900126a2bd5fc2f657616993c | 67 |
| KS33 | 57e4efeaa5df45b56d5ceb430837ef59775d8742 | 36 |

## Prvé spustenie

V izolovanom klone s touto vetvou spustiť z koreňa nasledujúce príkazy. Ak sú objekty dostupné lokálne, fetch možno vynechať.

```bash
git fetch origin d8b87ad0c7073d55166387aa1cd4c12b87b10a69
git fetch origin 3e47353d673adac900126a2bd5fc2f657616993c
git fetch origin 57e4efeaa5df45b56d5ceb430837ef59775d8742
cd docs/content/meta-progression
bash run4.sh
```

[Presný postup a výsledky](TEST_REPORT_4.md) · [Moduly, formáty a spustená ukážka](INTEGRATION_4.md) · [Audit a reprodukcie P0–P3](AUDIT_4.md) · [Výkon](PERFORMANCE_4.md)

## Čo prevziať

1. **Profil a zdroje údajov** podľa úplného zoznamu v INTEGRATION_4.md. Pri nadviazaní na MP37 zachovať najmä nový typ udalosti retire v profile.mjs.
2. **ON/1** ako spoločný koreň pre tri kampane. Prevziať spolu campaign, autosave, delivery, storage, transfer, recovery a slots4. Súvisiace ochrany počítajú so spoločnou verziou. Pri nezhode import odmietnuť bez zápisu.
3. **opening4** pre Path.startCampaign až po P.inboxEntry. Karty a matematiku určuje pripnutý engine. Zobrať iba potvrdený vstup do Inboxu s už vygenerovanou rukou a RNG. Samotný boj ostáva hlavnému agentovi.
4. **study4** dopĺňa funkcie opening4. Pripojiť BD29 s liveEvents a KS33 s tutoriálom, príručkou a knihou objavov. Držať oddelené revízie rozhodnutia, hlasu, výučby a príbehu. Skriptované neskoršie kapitoly majú samostatné skúšky bridge3 a D5.
5. **Overenie** cez run4.sh, potom povinná kontrola pred produkčným použitím cez python3 browser3.py na stroji s Playwright Chromium a následne skúška cieľového telefónu. Kompresiu profilu ponechať mimo bojových rozhodnutí.

## Výsledok a hranice

- V čistej zostave prešlo 364 testov. Skutočný engine bol overený pri 176 potvrdených akciách a 214 vstupoch do Inboxu vrátane zranení. Doplnkové testy chránia oživené HP, neaktívne vylepšenia, potvrdené odmeny aj výmenu pred Keeperom.
- Simulátor D5 dokončil 336 kampaní. Jeden pokus dosiahol limit. V pamäťovej vrstve prešlo 10 000 riadených výpadkov a 100 súbehov. Všetkých 60 úspechov prešlo šiestimi kontrolami s pripravenými dôkazmi.
- Pred ďalšou integráciou treba doplniť úplný výsledok boja, samostatný signál limitu, dostupnosť pri príbehových schopnostiach a poradie protokolov Architekta. Zostavy pred Keeperom určuje P.teams. KPI a Archivár vyžadujú prevod medzi modelom a kapitolou.
- Skutočný prehliadač nebol dostupný. Úspech pamäťových transakcií nepotvrdzuje správanie telefónu, kvóty či ukončenia procesu. Na aktívny profil sa nesmie automaticky použiť studená kópia staršej revízie.
