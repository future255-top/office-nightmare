# B8.2l · Ako výbava zmenila nasledujúci boj

**Dodatočná energia nepomáha vždy.** Pri vybavení samotného Keepera sa zmenilo 38 prehier na výhry a 55 výhier na prehry. Na rozdaní 1 s prvou záchranou Elixir prešiel tím cez Dashboard bez výbavy v 18. ťahu s 5 HP. S bodom energie navyše prehral v 11. ťahu. Na rozdaní 2 s prvou záchranou Volt zasa protiútok Hydry zachránil súboj so SAS s jediným HP.

## Rovnaká vstupná situácia

Sedem trás, rozdania 1 až 5 a 10 001 až 10 005. Na 507 dosiahnutých vstupoch skúšame všetky legálne podmnožiny od nuly po tri fragmenty pri tej istej zostave, kartách, cenách, stave zdravia, poradí a taktike. V tejto časti sa výsledok odbočky neprenáša. Pokračovanie vždy určí [kontrolná cesta](KAMPAN.md). Každé porovnanie s prázdnou výbavou musí reprodukovať pôvodný výsledok B7. Tím rozhoduje podľa viditeľných účinkov, pri hodnotení ponuky nepredvída budúci bonus. Automaticky vymieňa poslednú kartu ruky cez Inbox a prenáša prvú nezahranú cez Meeting. Tieto voľby môžu byť nevýhodné.

| Obsadené miesta | Boje | Výhry | Výhry bez výbavy v tých istých pároch | Získané | Stratené | Ťahy min. / medián / max. |
|---|---:|---:|---:|---:|---:|---|
| 0 | 507 | 351 | 351 | 0 | 0 | 6 / 10 / 23 |
| 1 | 2 624 | 1 793 | 1 863 | 91 | 161 | 6 / 10 / 26 |
| 2 | 6 660 | 4 510 | 4 855 | 307 | 652 | 5 / 10 / 26 |
| 3 | 10 836 | 7 465 | 8 111 | 591 | 1 237 | 5 / 10 / 26 |

Neskoršie boje majú viac kombinácií, a preto aj väčšiu váhu. Rovnaký výsledok bez výbavy môže byť kontrolou mnohých párov. Viac odomknutých slotov nenúti hráča obsadiť ich. Tieto údaje samy neurčujú vhodný počet slotov.

| Jediný fragment | Použitia / vybavenia | Získané výhry | Stratené výhry | Čistá zmena v dávkach 1 a 2 |
|---|---:|---:|---:|---|
| Hydra | 417 / 507 | 10 | 8 | +3, −1 |
| Keeper | 507 / 507 | 38 | 55 | −11, −6 |
| Inbox | 437 / 437 | 15 | 65 | −18, −32 |
| Dashboard | 332 / 367 | 9 | 13 | −6, +2 |
| Query | 18 / 297 | 0 | 1 | 0, −1 |
| SAS | 49 / 227 | 6 | 0 | 0, +6 |
| Meeting | 157 / 157 | 13 | 18 | −10, +5 |
| Auditor | 87 / 87 | 0 | 1 | 0, −1 |
| Hallucination | 0 / 38 | 0 | 0 | 0, 0 |

[Údaje po bossoch](slots.json) oddeľujú jednotlivé fragmenty (single), účinok pridania k rovnakému zvyšku výbavy (marginal) a odchýlku dvojice od súčtu zložiek (pairs, AB − A − B + základ). Napríklad spoločný účinok Keepera a Inboxu sa pri 437 porovnaniach líši od súčtu samostatných účinkov o +46 výhier. Toto číslo nevyjadruje počet výhier navyše oproti prázdnej výbave. Počty aktivácií nevyjadrujú skutočne využitú hodnotu prideleného štítu alebo energie.

## Výzvy a návraty

- Z 20 627 príbehových bojov so základnými pravidlami výbavy a 6 688 oddelených návratov po finále nevypadol pre výpočtový limit ani jeden. V 38 návratoch do finále sa skúšalo všetkých 176 možností. Pri samotnom Corporate sa ochrana presunula 32-krát, z pôvodných 38 výhier zostalo 37. Pri návrate sa nevypláca nová príbehová odmena.
- Ďalších 2 914 príbehových a 566 návratových pokusov mení vždy jednu skutočne získanú odmenu výzvy pri danom fragmente. Napríklad lacnejšia výmena pri Inboxe získala 12 výhier a stratila 1 zo 112. Vzorka obsahuje 27 typov odmien, nižšie dopĺňame tri zriedkavé. Zlyhanie podmienky tiež zostáva vo výsledku.
- [Cielená taktika](targeted.json) skúša dve výzvy bez prirodzeného splnenia na 700 kontrolných trasách. Keď obranca ukončil ťah pred minutím poslednej energie pri Nadčase, získal Bez nadčasov v 70 zo 70 prípadov. Presun energie na druhý ťah potom zmenil 61 výhier na 56 proti Inboxu. Vynechanie prvého hlasovania s následnou obranou splnilo Mimo poradia v 7 zo 70 pokusov. V nasledujúcom súboji nezískal tento výber žiadny dodatočný štít. Súbežne sa teda zmenila taktika aj rozhodnutie o konci ťahu. Nemožno tým určiť čistý vplyv ukončenia ťahu.
- [Zriedkavé prípady](rare.json) zahŕňajú všetkých šesť prirodzených výskytov Zhodných kľúčov. Alternatívna podmienka pridala pri SAS tri body poškodenia v každom z nich, vyhral jeden tím oproti dvom. Hallucination sa pri pôvodnej trojici vo finále nespustila. Pri rovnakých 38 vstupoch s Oracle, Aegis a Ember sa spustila vždy, základná verzia vyhrala 35 súbojov. Zmena zostavy znemožňuje pripísať rozdiel voči pôvodnej trojici iba fragmentu.
- Pri nezávislej kontrole sme opravili počítanie dobratia cez Dve cesty. Po vrátení inej karty sa majú zopakovať obe dobraté karty. [Regresia](independent.test.mjs) chybu pred opravou reprodukovala. Všetkých 70 súborov štúdie aj obidve doplnkové kontroly boli po oprave bajtovo zhodné.

## Reprodukcia

```sh
export B4_MODELS=docs/simulations/b4/v21
p=docs/simulations/b8-campaign
node "$p/slot-study.mjs" /tmp/office-slots 0 1
node "$p/slots-report.mjs" /tmp/office-slots | cmp - "$p/slots.json"
node "$p/targeted.mjs" | cmp - "$p/targeted.json"
node "$p/rare.mjs" | cmp - "$p/rare.json"
node --test "$p/independent.test.mjs" "$p/slots.test.mjs"
```

[Prechod ťahom](fragments.mjs) používa platenie, cenu, ciele a poradie účinkov B7 a jedinú spoločnú odpoveď bossa cez B6 a B3. Odklad voľby slotov, zmien kariet a ladenia platí do B8.5. Všetky výpočty prebehli v simulátore.
