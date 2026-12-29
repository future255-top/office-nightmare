# K1.4 · Štartovný balík

29. 12. 2026 · Návrh na hranie a pripomienky. [Útoky bossov](K1_3_UTOKY_BOSSOV.md) sú pri porovnaní rovnaké. Zatiaľ sa menia iba hodnoty troch kariet v simulácii. Pôvodných 16 kariet zostáva testovacích. Žiadne nasadenie.

**Odporúčanie.** Ponechať na skúšku sedem jednoduchých kariet a dva bonusy. Proti Keeperovi už stojí za to brániť sa. Ďalšie oslabenie útokov by predĺžilo aj jeho súboj, ktorý už trvá príliš dlho. Pri Hydre preto radšej preveriť načasovanie a silu jej útokov. Zatiaľ ich nemeníme.

## Čo dostaneš na začiatku

Každá karta má jednu kópiu. Na skúšku hráme so štyrmi jednotkami energie a piatimi kartami. Štíty môže Aegis dávať aj spoluhráčom.

| Hrdina | Karta | Cena | Účinok |
|---|---|---:|---|
| Aegis | Validácia dát | 1 | Daj jednému živému hrdinovi štít 8. |
| Aegis | Záložná kópia | 2 | Daj každému živému hrdinovi štít 5. |
| Aegis | Kontrola duplicít | 1 | Udri za 6. |
| Chronos | Absolútna hodnota | 1 | Udri za 8. |
| Chronos | Náhodná vzorka | 1 | Potiahni dve karty. V ruke môže byť najviac sedem. |
| Chronos | Predčasná uzávierka | 2 | Udri za 10. Ak boss horí, vyvolaj všetky zvyšné dávky hneď. |
| Ember | Chybná formula | 1 | Oslab najbližší útok o 3 na každý cieľ. Účinok sa nesčíta. |
| Ember | Prehriatie | 2 | Pred každou z dvoch ďalších akcií bossa spôsob 4 poškodenia cez štít. |
| Ember | Tepelná poistka | 1 | Udri za 3. V tomto ťahu vráť 4 za každý úplne zablokovaný zásah. |

Oproti [pracovnému balíku K1.2](K1_2_JEDNODUCHY_BOJ.md) klesol základ Absolútnej hodnoty z 9 na 8, dávka Prehriatia zo 6 na 4 a základ Poistky zo 4 na 3. Odplata stúpla z 3 na 4. Poistka tak získava hodnotu pri správnom krytí tímu. Na žiadnej karte netreba čítať meno jej partnera.

## Tri situácie na vyskúšanie

1. **Zapáľ a odpáľ.** Prehriatie → Predčasná uzávierka stojí 4 energie a vezme Hydre bez štítu 18 HP. Opačné poradie vezme do jej akcie iba 14 HP. Zvyšné 4 prídu neskôr. V treťom ťahu rozhoduje tento rozdiel o obnove štítu.
2. **Blokuj a vráť zásah.** Pri Trojitom výdychu za 8 na každého použi Chybnú formulu, Záložnú kópiu a Tepelnú poistku. Každý štít 5 vykryje oslabený zásah za 5. Tím nestratí HP. Hydra bez štítu stratí 3 + 3 × 4 = 15 HP. Poradie týchto troch kariet je voľné.
3. **Zváž poslednú energiu.** Pri Nadčase v prvej fáze bez ďalšej ochrany znamená ušetrená energia zásah za 9. Minúť ju na oslabenie zmení výsledok na 9 + 6 − 3 = 12. Minúť ju na osobný štít znamená 9 + 6 − 8 = 7. Hráč pred potvrdením vidí stratu HP.

## Koľko rúk má odpoveď

Všetkých 126 rôznych výberov piatich kariet z deviatich. Všetci hrdinovia žijú, máme 4 energie, bez doberania, prenesených efektov a starého štítu. Pri obrane meriame stratu HP tímu pri vykonanom útoku. Dorazenie bossa tu nezapočítavame. Výpočty opisujú možné ruky, ich výskyt v konkrétnom ťahu závisí aj od predchádzajúcich rozhodnutí.

| Avízo | Ruky s nulovou stratou HP | Najmenšia strata HP tímu v najlepšej ruke |
|---|---:|---:|
| Hydra · Chyba vzorca | 35 / 126 | 0 |
| Hydra · Trojitý výdych | 35 / 126 | 0 |
| Keeper · Tlak termínu, fáza I / II | 15 / 0 zo 126 | 0 / 2 |
| Keeper · Nadčas, fáza I / II | 55 / 35 zo 126 | 0 / 0 |
| Keeper · Posledná uzávierka, fáza I / II | 0 / 0 zo 126 | 2 / 8 |

Pri výdychu má 15 rúk zároveň aj odplatu za všetky tri bloky. V šiestich rukách bez jedinej karty Aegis stratí tím pri najlepšej obrane päťkrát 15 a raz 24 HP. Zostavy s iným hrdinom namiesto Aegis treba preveriť osobitne, keď bude známy jeho balík.

**Kruhový odkaz.** Hranicu 18 HP pokrýva 71 zo 126 rúk, predtým 83. Existujú štyri minimálne zostavy kariet. Žiadna konkrétna karta nie je povinná.

| Karty | HP odobraté do akcie bossa |
|---|---:|
| Absolútna hodnota + Predčasná uzávierka | 8 + 10 = 18 |
| Prehriatie → Predčasná uzávierka | 10 + 2 × 4 = 18 |
| Kontrola duplicít + Absolútna hodnota + Prehriatie | 6 + 8 + 4 = 18 |
| Kontrola duplicít + Predčasná uzávierka + Tepelná poistka | 6 + 10 + 3 = 19 |

## Celé súboje

V [samostatnej simulácii](simulations/k14-deck.mjs) sa používajú [rovnaké štyri stratégie ako v K1.3](K1_3_OBTIAZNOST.md). Priamy test dvoch balíkov na tých istých počiatočných miešaniach 1 až 5 000. Stratégie nepoznajú budúce karty. Priemery dĺžky a zostatku tímových HP v tabuľke počítame iba z víťazstiev K1.4.

| Boss | Výber | Výhry K1.3 | Výhry K1.4 | Výhry K1.4 v % | Ťahy | HP zo 108 |
|---|---|---:|---:|---:|---:|---:|
| Hydra | Prvá dostupná | 5 000 | 5 000 | 100 | 9,13 | 48,8 |
| Hydra | Útoky v poradí | 5 000 | 5 000 | 100 | 5,90 | 40,5 |
| Hydra | Výber útokov | 5 000 | 5 000 | 100 | 5,14 | 54,0 |
| Hydra | Taktický výber | 5 000 | 5 000 | 100 | 5,58 | 79,0 |
| Keeper | Prvá dostupná | 4 240 | 2 171 | 43,42 | 9,78 | 5,4 |
| Keeper | Útoky v poradí | 3 203 | 609 | 12,18 | 6,95 | 2,7 |
| Keeper | Výber útokov | 4 898 | 2 508 | 50,16 | 6,19 | 14,3 |
| Keeper | Taktický výber | 5 000 | 5 000 | 100 | 8,09 | 28,8 |

Hydra nechá všetkých troch prežiť šesť vynechaných ťahov so 6, 16 a 12 HP. Pri Keeperovi sa taktike podarilo zachrániť celú trojicu 4 800-krát, ale len 706 výhier sa zmestilo do 5 až 7 ťahov. Rozdiel medzi taktikou a útokom zahŕňa výber kariet aj šetrenie energie.

Pri druhom rozsahu 20 001 až 25 000 vyhral výber útokov proti Keeperovi 2 566-krát (51,32 %), taktika 5 000-krát (100 %, priemer 8,08 ťahu). Na Hydre ostali štyri stratégie na 100 %. Oba rozsahy počítajú spolu 80 000 súbojov K1.4 a rovnaký počet pre porovnávací balík K1.3. Opakované behy vrátili rovnaké výsledky.

```sh
node docs/simulations/k14-deck.mjs 5000
node docs/simulations/k14-deck.mjs 5000 20000
```

Obaja bossovia začínajú samostatne proti tímu s plnými 48/32/28 HP. Na konci ťahu ide nepoužitá ruka do odkladu. Keď sa balík minie, zamieša sa odklad. Karty padnutého hrdinu vypadnú, už zahrané účinky zostávajú. Oheň má strop štyri dávky. Poistka sa nevrství, počíta iba zásahy väčšie ako nula. Oslabenie vydrží aj cez obnovu štítu. Predpoklady výberu cieľov a zmeny fázy sú z K1.3. Čísla patria simulovaným stratégiám. Úspešnosť hráčov zatiaľ nepoznáme.

## Čo nasleduje po pripomienkach

V samostatnom HTML tréningu sa dá prepínať medzi oboma súbojmi a zopakovať rozdanie. Prvá ruka 297 zámerne obsahuje Prehriatie aj Uzávierku. Grafika je dočasná. V 1 000 automatických súbojoch sa zhodovali koncové výsledky tréningu a simulátora. Kontrola zahŕňala 20 274 zahraní kariet a samostatne 150 simulovaných stlačení v HTML. Fyzický telefón ani hráči zatiaľ neboli súčasťou testu.

Pred uzavretím K1.4 overiť výmeny po prvej záchrane. V K1.5 pridať do návrhu pasívku, jednu ulti a voľbu II alebo NEW. V K1.6 porovnať 4, 5 a 6 kariet v ruke, vplyv odmeny za Hydru, prenos zdravia a náročnosť s hráčmi. Čísla a útoky zostávajú otvorené. K2 až po výbere mechaník.
