# K2.12d · Načasovanie kariet a následky zranení

29. 12. 2026 · [Predchádzajúci návrh](K2_12C_NAHRADY.md) · [Výsledky](simulations/k212d-summary.csv) · [Reprodukcia](simulations/k212d-test.sh)

**Používateľ schválil odporúčanú zostavu 30. 12. 2026.** Zmeny sú iba v offline simulátore. Grafika, klient, uložené hry a nasadenie ostali bez zmeny.

## Odporúčaná zostava kariet

| Hrdina | Karta | Energia | Úroveň I | Úroveň II |
|---|---|---:|---|---|
| Aegis | Úder štítom | 1 | Útok 4, s vlastným štítom 7 | Útok 6, s vlastným štítom 9 |
| Chronos | Časová ozvena | 2 | Útok 8 a najviac 5 z predošlej karty | Útok 10 a najviac 5 z predošlej karty |
| Ember | **Krycí oheň** | 1 | Horenie 4. Pri plošnom útoku štít 4 pre jedného. | Horenie 5. Pri plošnom útoku štít 4 pre jedného. |
| Elixir | Dvojité sérum | 2 | Útok 6 a liečenie 2. Pri horení len útok 16. | Útok 8 a liečenie 2. Pri horení len útok 18. |
| Elixir | Delená dávka | 2 | +2 HP každému živému, vybranému ešte +3 | +3 HP každému živému, vybranému ešte +3 |

**Krycí oheň** je alternatíva Iskry a Ohnivej vlny. Prehriatie stále zakladá dve dávky ohňa. Krycí oheň založí jednu, pri viacerých cieľoch bossa môže hráč ochrániť seba alebo iného živého hrdinu. Platí limit štyroch dávok. Počet cieľov sa vyhodnotí po zaplatení energie, preto môže posledná energia spustiť ochranu pri Nadčase. Zmena útoku neskoršou kartou už štít spätne nepridá. Pri návrhu rozhrania ponúknuť výber príjemcu iba vtedy, keď štít skutočne vznikne. Inak stačí bežný útok na bossa.

**Časová ozvena** pripočíta priamy útok bezprostredne predchádzajúcej karty v tom istom ťahu pred blokom, najviac päť. Nevzťahuje sa na horenie, reakcie, pasívky ani ulti. Aj vložené liečenie bez zásahu, štít či Požičaný čas prerušia nadviazanie. Dvojité sérum bez ohňa lieči živého zraneného člena s najnižšími aktuálnymi HP. Pri zhode rozhodne poradie v zostave. Pri horení nespotrebuje oheň. Ostatné pravidlá ostávajú podľa K2.12c.

## Texty pre návrhy kariet po schválení

| Karta | Úroveň I | Úroveň II |
|---|---|---|
| Úder štítom | Útok 4. So štítom +3. | Útok 6. So štítom +3. |
| Časová ozvena | Útok 8. Pridaj až 5 z útoku predošlej karty. | Útok 10. Pridaj až 5 z útoku predošlej karty. |
| Krycí oheň | Horenie 4. Pri plošnom útoku štít 4. | Horenie 5. Pri plošnom útoku štít 4. |
| Dvojité sérum | Útok 6 a liečenie 2. Pri horení len útok 16. | Útok 8 a liečenie 2. Pri horení len útok 18. |
| Delená dávka | Všetkým +2 HP. Cieľu ešte +3. | Všetkým +3 HP. Cieľu ešte +3. |

Pri Ozvene v náhľade ukázať priamo vypočítaný bonus predošlej karty v tomto ťahu, vrátane nuly. Pri Údere štítom sa sleduje iba vlastný štít Aegis. Pri liečení ukázať skutočne obnovené HP iba živým. Ide o podklad pre návrh, zalomenie na kartách a ich integrácia zostávajú samostatnou úlohou.

## Kedy zvoliť slabší útok

Dve rozdania proti Keeperovi s Posledným podpisom. V oboch má hráč tri energie, boss nehorí a štít z Krycieho ohňa dostane Ember. Posledný zosielateľ dostane od bossa o 8 vyšší zásah. V tabuľke sú HP v poradí Elixir, Chronos, Ember hneď po útoku bossa, pred prípadnou regeneráciou. V oboch poradiach je už započítaná jedna dávka horenia a pasívka Ember.

| Začiatok | Krycí oheň → Sérum, útok 21 | Sérum → Krycí oheň, útok 11 |
|---|---|---|
| 27 / 16 / 8 HP | **8 / 5 / 1**. Prežijú všetci. | 16 / 5 / 0. Padne Ember. |
| 14 / 32 / 22 HP | 0 / 21 / 15. Padne Elixir. | **5 / 21 / 7**. Prežijú všetci. |

V druhom riadku Elixir najprv vylieči seba a posledný zásah prevezme chránená Ember. Automatické testy prehrávajú rozdanie 610009 po šiesty ťah a rozdanie 630018 po tretí ťah. V rozhodujúcom ťahu úmyselne vyskúšajú oba postupy. Nejde o tvrdenie, že sú to jediné možnosti. V zostave s Aegis dá skôr overená trojica Validácia dát → Úder štítom → Ozvena po doladení 21 oproti 13 pri opačnom poradí prvých dvoch kariet. Štít zostane 8.

## Ako sme vyberali čísla

**Chronos.** Tri stropy sme porovnali na rovnakom základe K2.12c. Každý riadok predstavuje 900 párov na stav a úroveň v sérii `validation`. Pri bežných HP počítame výhry so všetkými tromi nažive. Pri nízkych HP počítame všetky výhry.

| Bonus do | Bežné I | Bežné II | Nízke I | Nízke II |
|---|---:|---:|---:|---:|
| 4 | 568 | 624 | 263 | 331 |
| **5** | **582** | **659** | **296** | **363** |
| 6 | 611 | 679 | 312 | 388 |

Pri strope 4 trpela hlavne zostava bez Aegis. Pri 6 rástla úspešnosť aj ťažko zranených zostáv. Strop 5 je kompromis a zachováva rovnaké pravidlo pre obe úrovne.

**Ember.** Skúška zahŕňala automatickú ochranu jediného cieľa, ochranu najslabšieho pri plošnom útoku a vlastný štít Ember. Pri vlastnom štíte 4 klesol v zostave bez Aegis počet pádov Ember pri bežnom zdraví z 88 na 48, ale počet pádov Elixir stúpol z 37 na 62 a Chronosa zo 70 na 80. V ďalšej skúške sa bezpodmienečný voliteľný štít 3 zahral v 84 % príležitostí na I. Pri plošnom útoku a voliteľnom štíte 4 to bolo 74 %. Variant s horiacou dávkou 4 a štítom 4 po Hydre udržal nažive celé mužstvo v 729 z 900 bojov oproti 705 pri dávke 3 a štíte 5. Preto odporúčam prvý variant.

**Elixir.** Presun jedného bodu zo zásahu bez horenia do zásahu pri horení sme testovali zvlášť. Pri bežnom štarte v zostave bez Aegis a s Ohnivou vlnou stúpli výhry bez pádu zo 136 na 170 z 300. Bez Ember, pri nízkych HP a Ozvene s bonusom do 5, klesli výhry z 222 na 204 z 300. Túto úpravu treba sledovať aj s ďalšími hrdinami bez zdroja ohňa.

**Aegis.** Záverečný beh porovnal dve inak zhodné sady s bonusom +4 a +3 pri aktívnom štíte. Zníženie o bod ubralo 68 výhier pri nízkych HP (768 → 700 z 2 200). Po Hydre zostalo 2 184 výhier, ale počet výhier bez pádu sa znížil z 1 672 na 1 627. Chránený úder je stále silnejší než nechránený. Štít nespotrebuje.

## Záverečné porovnanie

Riadky zo série `balance` sú párované na nových počiatočných rozdaniach. V každej bunke sú všetky výhry a z nich výhry bez pádu. Každý stĺpec má po 2 200 skúšok na riadok. Pôvodný stav zahŕňa Požičaný čas podľa K2.11. K2.12c sa prepočítal na rovnakej vzorke ako K2.12d, preto sa počty líšia od staršieho dokumentu.

| Stav | Pôvodné karty | K2.12c | K2.12d |
|---|---:|---:|---:|
| Bežné HP | 2 162 / 1 490 | 2 173 / 1 557 | **2 180 / 1 549** |
| Po Hydre a obnove polovice stratených HP | 2 169 / 1 573 | 2 179 / 1 628 | **2 184 / 1 627** |
| Nízke HP | 604 / 83 | 758 / 79 | **700 / 68** |

Pri nízkych HP sa 140 prehier z K2.12c zmenilo na výhry a 198 výhier na prehry. Čistá zmena je −58, teda 34,5 % → 31,8 %. Je to stále nad pôvodnými 27,5 %. Iba 68 z 2 200 skúšok skončilo víťazstvom bez pádu. Úspešnosť zraneného tímu a počet preživších sú rozdielne ukazovatele.

| Zostava | Skúšok na stav | Po Hydre, bez pádu C → D | Bežné HP, bez pádu C → D | Nízke HP, výhry C → D |
|---|---:|---:|---:|---:|
| Aegis, Chronos, Ember | 700 | 629 → 591 | 576 → 548 | 113 → 85 |
| Elixir, Chronos, Ember | 700 | 210 → 258 | 199 → 239 | 38 → 51 |
| Aegis, Elixir, Ember | 400 | 391 → 391 | 390 → 388 | 302 → 292 |
| Aegis, Chronos, Elixir | 400 | 398 → 387 | 392 → 374 | 305 → 272 |

Tím bez Aegis získal pri bežnom štarte 40 výhier bez pádu a po Hydre 48. Pôvodná trojica ich naopak po Hydre stratila 38, hoci vyhrala všetkých 700 skúšok. Kombinácia Aegis a Elixir má pri nízkych HP stále silnú výhodu. Nemáme dôkaz o vyváženosti desiatich bossov. Keeper zostáva na 136 HP. Ďalšie rozhodnutie o náročnosti musí vychádzať aj z ďalších bossov a skutočného hrania.

### Odmeny a cena výmeny

V sérii `balance` pri bežnom zdraví hral automat Krycí oheň na I v 74,0 % príležitostí oproti 82,8 % pri Iskre. Na II to bolo 80,2 % oproti 90,0 %. Bonus na I vznikol v 1 331 z 3 047 použití. Ozvenu zahral v 67,5 % príležitostí na I a 77,5 % na II.

Pri výmene Absolútnej hodnoty za Ozvenu I klesol počet výhier bez pádu z 203 na 150 z 300 oproti ponechaniu východiskovej sady D. Za Požičaný čas to bolo 203 → 197, za Súčet hodnôt 203 → 210. Aj po Hydre bola strata pri prvej možnosti 43 z 300. Pri výbere odmeny odporúčam upozornenie „Prídeš o Chronosov útok za 1 energiu.“ Pravidlá výmeny sme nezmenili. Krycí oheň I pri bežných HP oproti ponechaniu štartovnej karty priniesol 11, 39 a 37 dodatočných výhier bez pádu pri výmene za Chybnú formulu, Prehriatie a Tepelnú poistku.

## Reprodukcia a obmedzenia

Z koreňa repozitára spusti v Bash s Node 24 príkaz `bash docs/simulations/k212d-test.sh`. Ak ako argument uvedieš absolútnu cestu do nového adresára, zostanú v ňom aj JSON a rozpis po jednotlivých výmenách. Spustenie nepotrebuje sieť ani externé balíky.

- Každá dvojica rozsahov používa uvedený základ zväčšený o 1 až 20 v pilote a o 1 až 50 inde. `pilot` používa 210000 a 230000, `validation` a `tune` 310000 a 330000, `journey` 410000 a 430000, `final` 510000 a 530000, `balance` 610000 a 630000. Ladenie `tune` opakuje rovnaké rozdania ako validácia. Výsledky medzi sériami nesčítavať.
- `normal` používa HP 40, 31, 27, 34 pre Aegis, Chronosa, Ember a Elixir. `low` používa 22, 16, 14, 17. Ide o záťažový scenár mimo bežnej úvodnej trasy. `route` odohrá Hydru so štartovnou trojicou. Na všetkých 100 záverečných rozdaniach prežili všetci traja. Každému sa vráti polovica stratených HP zaokrúhlená nahor, v zostavách po záchrane má Elixir plné zdravie. Elixir sa v klientovi neodomkla.
- Každá séria zachová rovnaké počiatočné rozdanie v páre. Po iných pádoch sa môžu budúce karty líšiť. Automat K2.11 vyhodnocuje poradia a ciele aktuálneho ťahu s prahom 6. Nevidí budúce rozdania. Nemeria ľudskú úspešnosť ani celú kampaň. Úrovne II odmien sú samostatné laboratórne stavy.
- V CSV `combined` spočíta štyri trojice bez odmeny, deväť výmen Chronosa a deväť výmen Ember, vždy na I. V každom súboji je najviac jedna odmena. Podmienky sú rovnako vážené, preto sa zostavy s viacerými výmenami objavujú častejšie. Ide o párové porovnania so spoločnými rozdaniami. Nesčítavať riadky `all` s ich rozpisom.
- `original` je stav pred K2.12c, `c` zodpovedá sade lighter. V `final` používa `d` bonus Ozveny 5 a horenie 3 / 4 so štítom 5, `probe` skúša Ozvenu 4 alebo horenie 4 / 5 so štítom 4. V `balance` je `d` odporúčaná sada a `probe` ponecháva Aegis bonus 4. B je Ozvena, C je karta Ember. Tímy 0 až 3 kopírujú poradie tabuľky vyššie.
- `w` sú výhry, `i` výhry bez pádu, `lost` sú všetky pády vrátane prehier. `used / seen` vyjadruje, ako často automat použil kartu, keď bola na ruke. `bonus` sleduje splnenie podmienky nového efektu pri zahraní. Stĺpce `cwGain`, `cwLoss`, `ciGain`, `ciLoss` vyjadrujú zmenu jednotlivých párov oproti C. Zvlášť sa overuje rovnosť počiatočných rúk, počet pádov a zhodnosť s pôvodným vyhodnotením súboja.
