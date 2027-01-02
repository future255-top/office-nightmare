# MP66 · Tri kampane a návrat pre B11.8g

**Odporúčanie pre hlavného agenta** — prevziať do izolovanej integrácie trasy, kontrolu nárokov, prácu s časom a transakčné rozhranie. B11.8g ponechať otvorené do reálneho testu úložiska a zapojenia v klientovi. Kód je na vetve content-meta-progression. Žiadne nasadenie, zlúčenie ani zmena inej vetvy.

Východisko a záloha MP52 sú na [732db929](https://github.com/future255-top/office-nightmare/commit/732db929518bd40efd15467368b7af3fc13357f6). Pred zmenami vznikla lokálna kópia iba na čítanie. Obnova z Git je možná cez git archive podľa [inventúry](COMPATIBILITY_5.md). Na GitHube sa zapisovalo výlučne do docs/content/meta-progression/ na určenej vetve.

[Integrácia a vypnutie](INTEGRATION_5.md) · [Testy a všetky SHA](TEST_REPORT_5.md) · [Výkon](PERFORMANCE_5.md) · [Spustenie](run5.sh) · [Ukážka](demo5.mjs) · [Trasy](routes5.json)

## Stav jednotlivých blokov

| Blok | Výsledok |
|---|---|
| MP53 | Overené piny a pôvodný check-platform. MP52 končí pri prvom avíze Inboxu. |
| MP54 | Path pracuje v dočasnom úložisku. Trvalé potvrdenie vydáva iba úspešný spoločný CAS. |
| MP55 | Inbox po jednotlivých krokoch, výhra, remíza, opakovanie, zmena výbavy, prvá kuchynka 6/20. |
| MP56 | Oba kryštály, zacielenie, nový pokus a odmena B04, zlyhaný zápis aj duplicita. |
| MP57 | Query vrátane DISTINCT, ROLLBACK, náhradníkov a B05. Starý záznam s B04 nezakladá B05. |
| MP58 | SAS aj 6a, deväť uzdravených, 84 tímov, štyri nároky, zmena zmluvy a obnova zálohy. |
| MP59 | Návrat z otvorenia, boja, prehry, nového pokusu, pred aj po odmene a z free6. Po vstupe do room2 sa návrat do room neponúka. |
| MP60 | Rovnaká zostava obnoví odmenu až pri výhre. Pri iných víťazoch vyberá ponuku engine. Dva návraty bez duplikácie. |
| MP61 | Tri sloty, dva rovnaké seedy a jeden iný, riadený čas, vlastník relácie, obnova, prepnutie a historické minimum zmluvy. |
| MP62 | Profilový front prežil výpadky a prepnutie. BD42 a KS47 overené na podporovanej hranici. Neskoré oznamy po nej len modelovo. |
| MP63 | Prenos full, profile, campaigns a slot. Opravené porovnanie MP52 podľa obsahu vrátane poradia polí s kartami. |
| MP64 | Náhradné transakčné skúšky prešli. Skutočný IndexedDB otvorený, Playwright skončil kódom 77. |
| MP65 | 10 000 riadených porúch, 100 súbehov, 21 meraní. Výsledky platia pre Node a pamäť. |
| MP66 | Čistá ukážka troch slotov, návratu druhého, ďalšej výhry, prenosu aj reštartu prešla. Ostatné dva sloty a profil sa zhodujú. |

## Kontrolný zoznam B11.8g

- [x] Trasa B11.11a má 496 potvrdených krokov cez tri zmluvy. Po obnovení bola zachovaná celá snímka enginu a dostupný stav boja.
- [x] Jeden vlastník trvalého zápisu. Doručenie profilovej udalosti a potvrdenie jej spracovania sú v jednej ďalšej transakcii. Starý príkaz so starou revíziou nemôže zmeniť aktuálny priebeh.
- [x] Návrat z free6 odoberie výhry 4–6 z aktívneho priebehu, trvalé nároky a objavy ostanú. Zmena obťažnosti patrí kuchynke. Čas potvrdený v koreňovom zápise sa zachová.
- [x] Spätné prehratie MP52 a rozšírenej histórie. Pri odmietnutí importu zostane pôvodný koreň zachovaný.
- [ ] Spustiť skutočné dve karty, prerušenie a zmenu verzie IndexedDB. Pri chybe ponechať zmenu vypnutú.
- [ ] Hlavný agent pripojí životný cyklus klienta, jedného vlastníka hodín, spracovanie podkladov po návrate a nové zdroje BD a KS. Zmerať ďalšie kroky a obnovu na telefóne.

## Závažnosť a reprodukcia

**P0 – prekážka prevzatia.** Každá strata postupu, duplikácia nároku alebo zámena kampane musí zastaviť aktiváciu. V otestovaných scenároch po opravách takáto chyba nezostala. Najkratšia skúška je demo5.mjs s druhým slotom free6. Po načítaní musia byť ostatné sloty nezmenené, profil zhodný, trvalé nároky štyri, aktívne tri. Prenos pôvodného stavu MP52 pred opravou blokoval rozdiel v poradí vlastností run.aid a run.max. transfer5.test.mjs teraz overuje rovnaké hodnoty, pričom poradie prvkov polí ostáva záväzné.

**P1 – brána pred použitím v klientovi.** QA má spustiť browser5.py na skutočnom Chromium. Tu nebola dostupná spustiteľná binárka. Stav zostáva otvorený aj po úspechu náhradných skúšok. Neprepínať produkčný klient na nové úložisko iba podľa výsledku Node.

**P2 – pokrytie obsahu.** Pri p.phase = inbox, dashboard, query alebo sas nemá BD42 clientConfig podporovaný živý vstup. KS47 má posledné živé avízo v inboxOpening. Vlastníci obsahu majú doplniť potvrdené snímky pre neskoršie fázy. Nevyvodzovať prečítanie vety zo spotreby udalosti. Po výpadku medzi potvrdením a výstupom môže byť oznam nevydaný. Bez úplných štatistík zostáva udalosť clear obmedzená na výhru kapitoly.

**P3 – čas spracovania.** V bench5.mjs má návrat z free6 vrátane náhľadu medián 1 573 ms a p95 2 731 ms pri súbežnom zaťažení. Studená obnova má p95 1 356 ms. Preveriť pracovné vlákno pre validáciu a opakovať meranie na cieľovom zariadení. Nikdy neskryť náklady vypustením kontroly revízie či dokladov o odmene.

**Ďalší krok** je prejsť s hlavnou vetvou rovnakú ukážku v izolovanej databáze Chromium, potom pripojiť klienta za vypínateľnou voľbou. O definitívnom uzavretí B11.8g rozhoduje hlavný agent.
