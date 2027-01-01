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

## B11.8b · Ciele, zásahy a odpoveď

[Pravidlá štvrtého boja](../v2/live/dashboard-rules.mjs) používajú [spoločné spracovanie kariet](simulations/b7-dashboard-actions.mjs) a výpočet B4. Archívne záznamy stále používajú maximum 150. Nová kampaň uplatní maximum zmluvy aj pri zásahu a odpovedi.

- Priamy útok a útočná ulti majú na výber bossa a živé kryštály. Zvyšok poškodenia ani ďalšie údery do rozbitého kryštálu neprejdú na bossa. Pasívne účinky a odpálenie horenia sa vyhodnotia osobitne.
- Každý živý kryštál dáva kapacitu 2 bodov štítu. Rozbitie hneď zníži strop, spotrebovaný štít sa počas hráčskej akcie nedoplní. Bez Filtra odpadne bonus 6 k útoku Filter ohrozených. Bez DAX odpadne bonus 3 k plošnému útoku Miera rizika.
- Skreslená mierka si na začiatku ťahu zvolí zdroj. Základ 18 po poškodení zdroja klesne na 8. Po rozbití zdroja je nulový. Zásah do druhého kryštálu lúč neoslabí.
- Nad 60 HP môže Obnova dát pri živom prepojení opraviť jeden kryštál a obmedziť energiu nasledujúceho ťahu. Oba rozbité kryštály zostávajú vypnuté. Od 60 HP sa na začiatku ťahu ohlási druhá fáza. Prerušený vzťah pri živom prepojení potlačí prvý kladný bonus schopnosti v ďalšom ťahu. Základná sila a cena karty ostanú.
- [Testy](../v2/campaign/test-dashboard-rules.mjs) pokrývajú každú kartu a ulti v riadených stavoch na troch zmluvách vrátane hrdinov z neskorších častí. Kontrolujú platné ciele, skutočný zásah oproti avízu, presmerovanie, hranicu 61/60, opravu, smrteľné horenie a remízu odrazom.

## B11.8c · Súboj od rozdania po výsledok

[Prehratie rozhodnutí](../v2/live/dashboard-combat.mjs) používa spoločnú kontrolu legálnych ťahov a kombinácií V3. Vydané rozhodnutie o cieli je súčasťou karty alebo útočnej ulti. Zničený kryštál okamžite vypadne z ponuky. Útok na bossa je možný počas celého súboja. Odpoveď ráta dlh, prípadný postih za prepojenie a vrátenie na päť základných energií. Pri výhre oneskoreným účinkom sa do počtu odohraných ťahov nezapočíta rozdanie bez hráčskej akcie.

[Porovnanie s D5](../v2/campaign/test-dashboard-combat.mjs) na Pracovnom dni použilo prvú záchranu Elixir, 20 trojíc, štyri rozdané balíčky na trojicu a dve pravidlá výberu cieľa. Na všetkých 160 vstupoch sa zhodli výsledok boja, zostávajúce HP hrdinov, odohrané ťahy, oznámené aj vykonané útoky, počet presmerovaní, dvojíc, trojíc a ulti. Klient aj simulátor zdieľajú základné účinky.

| Stratégia rovnakého automatu | Výhry z 80 |
|---|---:|
| Voľný výber zo všetkých legálnych cieľov | 29 |
| Uprednostnenie živých kryštálov pred priamym zásahom do bossa | 72 |

Výsledok ukazuje význam voľby cieľa pri tejto stratégii. Nie je to odhad úspešnosti ľudí. Pri výučbe vysvetliť vzťah kryštálov a štítu, zachovať slobodný výber cieľa a neoznačovať ďalšiu kartu. Ďalšie skúšky na troch zmluvách používajú skutočnú trasu kampane, kontrolujú nedostupné ciele a prehratie rozhodnutí cez JSON.
