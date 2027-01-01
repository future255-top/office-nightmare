# B11.8 · Dashboard Colossus

## B11.8a · Odchod z prvej kuchynky

[Prvá kuchynka](B11_KITCHEN.md) určuje zostavu a zmluvu ďalšieho súboja. Po potvrdení odchodu pomocou `confirmDashboard(storage, p)` sa úspešne uložená pozícia zmení na `dashboardOpening`. Až potom sprístupní `dashboardEntry(p)` prvé rozdanie. Starší vstup z kuchynky už nesmie zmeniť zmluvu ani výbavu. Záznam rozhodnutí kuchynky zostáva v pozícii.

[Spoločné rozdanie](../v2/campaign/encounter-deal.mjs) zachová skutočné poradie vybratej trojice a úroveň jednotlivých kariet. Každý hrdina vstúpi v plnom zdraví. Ruka obsahuje 5 kariet, zásoba 4, nabitie je 0 a od štvrtého boja má hráč 5 energií. Bez vybaveného fragmentu. Kryštály Filter a DAX majú každý 8 HP. Spolu poskytujú štít 4. Možno rozlíšiť tri ciele hráča.

| Zmluva | Životy | Filter ohrozených | Obmena 4a pri plnom kryštáli |
|---|---:|---:|---:|
| Home Office | 135 | 17 | 15 |
| Pracovný deň | 150 | 20 | 18 |
| Nadčasy | 155 | 21 | 19 |

[Kontrola otvorenia](../v2/campaign/test-dashboard-opening.mjs) pokrýva 420 vstupov do štvrtého súboja vrátane 140 porovnaní s modelom na Pracovnom dni. Ďalších 512 vstupov kontroluje ohlásený cieľ, útok a obmenu proti simulátoru. [Kontrola závislostí](../v2/campaign/check-platform.mjs) používa Node 24 so zástupnými modulmi podľa zostavenia klienta. Nespúšťa skutočný prehliadač.

Tento krok sa končí pred prvou akciou. B11.8b musí prevziať maximum zmluvy aj pri zásahu a odpovedi, prepočítať silu avíza podľa stavu kryštálov a zabrániť pretečeniu poškodenia na bossa. Pri obmene 4a zachovať zdrojový kryštál a jeho pôvodné HP. Neskôr preveriť zápis každého rozhodnutia aj návrat do kuchynky.
