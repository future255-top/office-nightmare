# K2.12c · Päť kariet, pri ktorých záleží na rozhodnutí hráča

29. 12. 2026 · [Zistenia z K2.12b](K2_12B_VYSLEDKY.md) · [Pravidlá kontroly](K2_12_KONTROLA_KARIET.md)

Návrh na schválenie. Zmeny fungujú iba v oddelenom simulátore. Klient, grafika, uložené hry a nasadenie ostávajú bez zmeny.

## Ktoré mechaniky vybrať

Čísla oddelené lomkou zodpovedajú úrovniam I a II. Cena sa vylepšením nemení. Navrhované štartovné karty sú Úder štítom, Dvojité sérum a Delená dávka. Časová ozvena a Ohnivá vlna sú odmeny.

| Hrdina a pôvodná karta | Návrh | Energia | Text účinku I / II |
|---|---|---:|---|
| Aegis · Kontrola duplicít | **Úder štítom** | 1 | Útok 4 / 6. Ak má Aegis štít, pridaj 4. |
| Chronos · Maticový súčin | **Časová ozvena** | 2 | Útok 8 / 10. Pridaj najviac 6 z priameho útoku bezprostredne predošlej karty v tomto ťahu. |
| Elixir · Katalyzátor | **Dvojité sérum** | 2 | Útok 7 / 9 a zranenému členovi tímu s najnižším HP +2 HP. Ak boss horí, namiesto toho útok 15 / 17. |
| Elixir · Doplnenie hodnôt | **Delená dávka** | 2 | Živým +2 / +3 HP. Vybranému z nich ešte +3 HP. |
| Ember · Iskra | **Ohnivá vlna** | 1 | Horenie 4 / 5. Ak boss mieri na viacerých, pridaj ešte jednu rovnakú dávku. |

**Prvý výber na schválenie** je Úder štítom a Delená dávka. Ozvena dobre odmeňuje poradie, no pri výmene lacného útoku treba ukázať, čo hráč stráca. Sérum robí Elixir užitočnejšou aj bez Ember. Pri Vlne je riziko podobnosti s Prehriatím. Pred uzavretím čísel treba doladiť hlavne zostavy bez Aegis a náročnosť pre zranený tím.

## Ako funguje poradie

Skutočné úvodné rozdanie zo simulátora s hodnotou generátora 4, päť kariet, štyri energie, Aegis, Chronos a Ember. Ozvena nahradila Súčet hodnôt. Boss má 136 HP a nemá štít. Validácia dát mieri na Aegis.

| Poradie rovnakých kariet na I | Úder | Ozvena | Presný súčet pri poslednej energii | Útok spolu | Štít Aegis |
|---|---:|---:|---:|---:|---:|
| Validácia dát → Úder štítom → Časová ozvena | 8 | 8 + 6 | 1 | **23** | 8 |
| Úder štítom → Validácia dát → Časová ozvena | 4 | 8 | 1 | **13** | 8 |

Obe poradia overuje automatický test. Ak boss mieri na zraneného spojenca, môže byť dôležitejšie ochrániť jeho. Úder štít nespotrebuje. Chronosovi ponechávame Absolútnu hodnotu ako ľahko zapamätateľný lacný útok.

- **Ozvena** pridáva silu priamej časti predchádzajúceho zásahu pred blokom, vrátane splnenej podmienky karty. Vznikne jeden zásah. Nekopíruje horenie, reakciu na blok, pasívku ani ulti. Obrana, liečenie bez zásahu, Požičaný čas, ulti alebo nový ťah prerušia nadviazanie.
- **Sérum** pred zapálením pomôže zranenému živému členovi s najnižším aktuálnym HP. Pri zhode rozhodne poradie v zostave. Po zapálení nechá oheň horieť a nelieči. Oheň môže následne odpáliť Súčet hodnôt.
- **Dávka** rozdelí pri troch zranených najviac 5 + 2 + 2 alebo 6 + 3 + 3 HP, spolu rovnako ako pôvodných 9 alebo 12. Liečenie končí na maxime HP. Pasívka Elixir sa počíta zvlášť. Padnutý hrdina nemôže byť cieľom.
- **Vlna** vyhodnocuje počet cieľov po zaplatení energie, vrátane zmeny pri Nadčase. Ak poslednú energiu minie až ďalšia karta, ďalšia dávka spätne nepribudne. Strop sú štyri dávky. V náhľade karty bude dôležité ukázať výsledok pred potvrdením.

## Čo ukázali samostatné skúšky

Keeper s 136 HP a Posledným podpisom. Mení sa vždy jediná karta. Každý údaj opisuje zmenu zo starej karty na návrh pri rovnakej úrovni, zostave, výmene a počiatočnom rozdaní. Výhra bez pádu znamená, že všetci traja zostali nažive. Využitie je podiel ťahov s kartou v ruke, v ktorých ju automat aj zahral.

| Karta | Párov na stav a úroveň | Využitie I, bežné HP | Bez pádu I | Bez pádu II | Výhry pri nízkych HP I | Výhry pri nízkych HP II |
|---|---:|---:|---:|---:|---:|---:|
| Úder štítom | 300 | 68,7 → 72,3 % | 261 → 261 | 286 → 280 | 138 → 159 | 175 → 195 |
| Časová ozvena | 900 | 53,3 → 71,2 % | 542 → 599 | 602 → 684 | 203 → 265 | 241 → 346 |
| Dvojité sérum | 300 | 53,1 → 63,6 % | 198 → 196 | 224 → 223 | 135 → 126 | 136 → 139 |
| Delená dávka | 300 | 20,5 → 24,6 % | 198 → 208 | 226 → 230 | 135 → 128 | 186 → 192 |
| Ohnivá vlna | 900 | 83,1 → 72,8 % | 673 → 658 | 707 → 702 | 264 → 280 | 300 → 336 |

- **Aegis.** Štít zosilnil 884 z 1 130 použití Úderu I pri bežnom štarte. V 1 200 súbojoch s novou kartou na oboch úrovniach a pri oboch stavoch HP bolo osem ťahov so štítom z Validácie na Aegis a Úderom, v ktorých jediný útok zasiahol iného hrdinu. V žiadnom z nich by len presmerovanie Validácie pri zachovaní poradia nezabránilo pádu. Test nepokrýva všetky alternatívne ťahy hráča.
- **Elixir bez Ember.** Využitie Katalyzátora I bolo 163 z 573 príležitostí (28,4 %), pri Sére 225 z 554 (40,6 %). Výhry bez pádu stúpli z 95 na 98 zo 100. Pri nízkom HP v troch zostavách spolu však Sérum I ubralo deväť výhier. Delená dávka I pri nízkom HP umožnila v 144 hraných ťahoch prežiť všetkým aktuálne živým, keď bez nej chýbala taká možnosť. Pôvodná karta to dokázala v 77 ťahoch. Tieto počty opisujú rôzne priebehy súbojov, nie počet zachránených hier.
- **Ember.** Ohnivá vlna I bola dvojitá v 1 351 z 2 856 použití. Podmienka obmedzila automatické hranie. Pri výmene za Prehriatie stúpli výhry bez pádu oproti Iskre z 228 na 233 z 300. Pri výmene za Chybnú formulu klesli z 203 na 194 a za Tepelnú poistku z 242 na 231. Ak v balíku zostane aj Prehriatie, druhá karta na horenie môže pôsobiť príliš podobne. Preto odporúčam túto zmenu schvaľovať ako poslednú.

### Prečo má zmysel ukázať hráčovi cenu výmeny

Každý riadok porovnáva 300 rovnakých štartov pri bežnom HP a odmene I. Prvé číslo udáva všetky výhry, druhé výhry bez pádu.

| Čo Chronos odovzdá | Pôvodná zostava bez odmeny | Maticový súčin | Časová ozvena |
|---|---:|---:|---:|
| Absolútna hodnota | 293 / 192 | 278 / 143 | 284 / 166 |
| Požičaný čas | 293 / 192 | 297 / 192 | 299 / 223 |
| Súčet hodnôt | 293 / 192 | 297 / 207 | 299 / 210 |

Ani Ozvena celkom nevyrovnala stratu Absolútnej hodnoty. Pri výmene by pomohlo krátke upozornenie „Prídeš o Chronosov útok za 1 energiu.“ Zákaz výmeny ani zmenu odmien sme nepridali.

## Spoločná skúška a náročnosť

Spolu sa zmenili dostupné štartovné karty I a najviac jedna odmena I. Štyri zostavy bez odmeny, deväť výmen Chronosa a deväť výmen Ember, každá na 100 počiatočných rozdaniach. Rovnaké náhodné semená sa medzi výmenami opakujú. Ide o 2 200 porovnaní na stav HP s rovnakou váhou pre každú možnosť. Zostavy s viacerými možnosťami sa v súčte vyskytujú častejšie. Výsledok nepredpovedá úspešnosť skutočných hráčov.

| Štart | Pôvodné výhry / bez pádu | Silnejšia verzia / bez pádu | Odporúčaná verzia / bez pádu |
|---|---:|---:|---:|
| Bežné HP | 2 159 / 1 493 | 2 181 / 1 669 | 2 176 / 1 545 |
| Nízke HP | 610 / 75 | 934 / 193 | 785 / 108 |

Pri bežnom štarte odporúčaná verzia premenila 36 prehier na výhry, ale aj 19 výhier na prehry. Pri nízkom HP to bolo 323 a 148. Čistý prírastok 175 výhier pri nízkom HP znamená nárast z 27,7 % na 35,7 %. Väčšina zranených zostáv síce stále prehrá, ale tento rozdiel je podstatný pre pravidlo dlhodobých následkov zranení.

| Zostava | Párov na stav | Bežné HP, výhry | Bežné HP, bez pádu | Nízke HP, výhry |
|---|---:|---:|---:|---:|
| Aegis, Chronos, Ember | 700 | 698 → 699 | 537 → 565 | 72 → 120 |
| Elixir, Chronos, Ember | 700 | 662 → 677 | 220 → 200 | 39 → 31 |
| Aegis, Elixir, Ember | 400 | 400 → 400 | 376 → 385 | 275 → 310 |
| Aegis, Chronos, Elixir | 400 | 399 → 400 | 360 → 395 | 224 → 324 |

**Rozhodnutie pred ďalším blokom.** Náročnosť zatiaľ neupravovať plošným zvýšením HP bossa. Bez Aegis už víťazstvá stoja tím priveľa padlých. Pri nízkych HP pripadá 123 zo 175 dodatočných výhier na skúšky s Ozvenou. Menili sa v nich aj štartovné karty, preto celý rozdiel nemožno pripísať jedinej karte. Po schválení mechaník preveriť najskôr strop bonusu Ozveny 4, 5 a 6 a zachovať zmysel výmeny odmeny. Zmerať aj dvojicu Aegis a Elixir s rôznymi druhmi útokov nových bossov. Výsledky týchto ďalších skúšok zatiaľ nepoznáme.

Úvodná Excel Hydra ostala ľahká. Základná trojica vyhrala so všetkými nažive 100 zo 100 súbojov s pôvodným aj navrhovaným útokom Aegis. V úvode nie je Elixir ani odmena a iné zmeny sa tam neprejavujú.

## Čo sme ešte porovnali

| Karta | Skúšané alternatívy a dôvod výberu |
|---|---|
| Aegis | Útok 5 / 7 so štítom +3 alebo 5 / 7 a štít 2 pre zvoleného hrdinu. Druhý variant pomáhal pri prežití, ale dával ďalšiu obranu bez potreby pripraviť ju. Úder 4 / 6 s bonusom +4 ponechá silný zásah aj potrebu voľby. |
| Chronos | Lacný útok 4 / 6 s bonusom +5 na druhom mieste v poradí automat použil v 1 486 z 1 622 príležitostí na I. Prvá ozvena 6 / 8 s bonusom do 8 bola slabá bez ďalšieho silného útoku. Návrh posilňuje základ, maximum 14 / 16 zostáva. |
| Sérum | Útok 8 / 10 s bonusom do 7 podľa už obnovených HP vyžadoval sledovať ďalšiu hodnotu. Pri druhej možnosti sa liečenie bez ohňa znížilo zo 4 cez 3 na 2 HP a útok o 1. |
| Dávka | Bonus +2 pre každého s najviac polovicou HP bol automatický. Cielený bonus +4 zvýšil celkový rozpočet. Voľba cieľa s bonusom +3 pôvodný súčet zachová. |
| Ember | Zdvojenie pri horení záviselo od zdroja prvého ohňa. Skúšaná bola tiež zmena z horenia 5 / 6 na zásah 6 / 7 proti horiacemu bossovi. V dodatočnom teste okamžitý útok 8 / 10 namiesto horenia pri viacerých cieľoch znížil na I počet výhier bez pádu na 599 z 900 oproti 658 pri Vlne a 673 pri Iskre. |

## Reprodukcia

Z koreňa repozitára v Node 24 a Bash spusti `bash docs/simulations/k212c-test.sh`. Voliteľná absolútna cesta k novému adresáru ako posledný argument zachová jednotlivé JSON aj CSV po zostavách a výmenách. [Súhrn](simulations/k212c-summary.csv) a [doplnkové kontroly](simulations/k212c-extra.txt) sú očakávané výsledky. Skript ich porovná s novým behom.

- Východisko je [simulátor K2.12b](simulations/k212-audit.mjs) s Požičaným časom podľa K2.11. Automat prechádza poradia a ciele aktuálneho ťahu, nevidí budúce karty. Používa nezmenenú politiku s prahom 6. Má deväť kariet v balíku, päť v ruke, štandardne štyri energie a jedno tímové ulti. Simulácia nerieši celú kampaň, zachraňovanie ani rozhodnutia hráčov pri výbere odmeny. Odmeny II sú samostatné skúšobné situácie.
- HP pre Aegis, Chronosa, Ember a Elixir sú pri bežnom vstupe 40, 31, 27, 34 a v záťaži 22, 16, 14, 17. Menia sa počiatočné HP. Maximá ostávajú. Rovnaký začiatok v páre nezaručuje rovnaké neskoršie karty po odlišných pádoch.
- Pilot používa 30 001–30 020 a 50 001–50 020. Druhý beh používa 90 001–90 050 a 110 001–110 050. Tabuľky odporúčanej verzie používajú 150 001–150 050 a 170 001–170 050. Dodatočný test Ember a smerovania štítu používa rovnakú poslednú vzorku.
- V CSV sú samostatné behy `pilot`, `confirm`, `light`. Spoločné behy `joint`, `mix` majú jednotlivé riadky pre žiadnu odmenu, B a C. V `mix` porovnávame silnejší `bundle` (štít +3 so základom 5 / 7, sérum s liečením 3, dávka s bonusom +4) a `lighter`. Kódy návrhov sú d = bash, B = replay, x = balance, t = share, C = wave. Originál je `old`, bez odmeny či vylepšenia `base`.
- `n` sú páry, `w` výhry, `i` výhry bez pádu. `Plus` a `Minus` počítajú zmeny výsledku v jednotlivých pároch. `used / seen` meria hranie pri dobraní. `essential` porovnáva najmenší možný počet pádov v aktuálnom ťahu s kartou a bez nej. `bonus` hodnotiť iba pri samostatnej zmene karty. Pri spoločnej skúške sa sleduje iba posledná zmenená karta zahraná v ťahu.
