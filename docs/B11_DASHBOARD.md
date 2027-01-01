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

## B11.8d · Opakovanie, uloženie a štvrtá záchrana

Každú kartu, ulti aj koniec ťahu potvrdí `commitDashboard(storage, p, move)`. Hra má použiť vrátenú pozíciu až po úspešnom zápise. `currentDashboard(p)` obnoví boj z výberu v kuchynke a postupnosti rozhodnutí. HP a kryštály sa vypočítajú znovu. Cache posledných ôsmich prehratí každého bossa je lokálna a pri čítaní vracia kópiu.

- Po prehre `dashboardRetryOptions(p)` vráti 20 trojíc. Pri výbere tímu a voliteľnej zmene neaktívnej karty pre jednotlivých hrdinov poskytne `dashboardRetryOptions(p, team, changes)` výbavu a zoznam `help`. Budúca ruka zostane skrytá.
- Príkaz `['retry', team, changes, help]` otvorí nový pokus. Voľba `'none'` je bez pomoci, `'energy'` dá jednu energiu navyše v prvých dvoch ťahoch a `['card', key]` zaručí kartu medzi piatimi. Návrat po prehre vychádza z plného zdravia po kuchynke. Voľba HP by nepridala žiadne životy, preto ju tento súboj neponúka ani nespotrebuje.
- Remíza vráti pôvodné rozdanie, tím, číslo pokusu aj pomoc. Objavené kombinácie ostanú. Značku remízy môže doplniť iba vyhodnotenie súboja.
- Výhra uloží naraz stav `free4`, obnovu životov vrátane zranení a štvrtú záchranu podľa trasy. `dashboardVictory(p)` rozlišuje víťaznú trojicu, padlých, novo zachráneného hrdinu a odomknuté karty.

[Kontroly postupu](../v2/campaign/test-dashboard-path.mjs) prechádzajú všetkých sedem prvých záchran na troch zmluvách s načítaním po každom rozhodnutí. Ďalšie prípady overujú zmenu tímu po prehre, remízu odrazom, pokazený zápis, oneskorené potvrdenie aj obnovu z najnovšej čitateľnej kópie pri chýbajúcom hlavnom zázname.

## B11.8e · Odmena víťaznej trojice

1. Po štvrtej záchrane vráti `dashboardRewards(p)` iba oprávnené karty troch účastníkov vyhratého pokusu. Zo stupňa I môžu prejsť na II. Novo zachránený hrdina nemá za tento boj výhru ani odmenu.
2. Po druhej osobnej výhre pribudne hrdinovi štvrtá karta. Je možné ju hneď vylepšiť, zostáva však v rezerve. `dashboardInventory(p, heroId)` vráti vlastnené karty a označenie, ktoré tri sú vybavené. Počas boja sa výbava číta z aktuálneho pokusu podľa ID hrdinu, aj keď hráč pri opakovaní zmenil poradie alebo kartu v rezerve.
3. `commitDashboardReward(storage, p, {key, tier:'II'})` potvrdí jednu voľbu a stav `dashboardDone`. Po treťom bossovi bola kuchynka, preto je v pozícii po štyroch výhrach tretia platená voľba. Pri obnove sa zopakujú potvrdené rozhodnutia, evidenciu kariet poskytne `dashboardVictory(p).book`.
4. Pri neúspešnom hlavnom zápise zostane výber otvorený. Druhé potvrdenie, oneskorená požiadavka a zmena už uloženej voľby sa odmietnu. Výber nemôže pridať ďalší stupeň ani špecializáciu.

[Skúšky odmien](../v2/campaign/test-dashboard-rewards.mjs) zahŕňajú všetkých desať oprávnených možností pôvodného tímu na každej zmluve, sedem rôznych zachránených hrdinov v rovnakom slote, dve osobné výhry Elixir a poškodené záznamy. Ďalšia skúška zmení v kuchynke zmluvu z Pracovného dňa na Home Office a potom na Nadčasy. Po prehre a zmene výbavy porovná zobrazenie inventára so skutočným balíčkom po načítaní a overí zachovanie najnižšej dosiahnutej obťažnosti. [Kontrola závislostí](../v2/campaign/check-platform.mjs) prehrá tri pevné postupnosti v Node až po opätovné načítanie odmeny.

Na tento bod nadväzuje [piaty súboj s Query Architectom](B11_QUERY.md). [Návrat do poslednej kuchynky](B11_KITCHEN.md) bol doplnený v B11.8f. Tento blok nemení vizuál, verejné rozhranie hry ani nasadenú verziu.
