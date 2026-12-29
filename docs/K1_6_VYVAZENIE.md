# K1.6 · Koľko kariet má hráč držať v ruke?

29. 12. 2026 · **Návrh na skúšku s hráčmi.** Používateľ schválil [K1.5](K1_5_ULTI_A_ODMENY.md). Nasadená hra, uložené kampane, grafika, zvuk aj existujúcich 16 testovacích kariet ostávajú bez zmien.

**Odporúčam vyskúšať 4 karty, 4 energie, 9 kariet v balíku a po Hydre obnoviť polovicu strateného zdravia.** Štyri karty dávajú priestor doberaniu a nútia reagovať na avízo. Päť je záložný variant, ak pri štyroch hráč často nemá čím odpovedať. Šesť dáva útočnej zostave príliš častý prístup k najlepším kartám.

## Ako si to vyskúšať

V samostatnom súbore **K1_6_Vyvazenie.html** začni od Hydry na rozdaní 7. Na telefóne otoč obrazovku na šírku. Ide o skúšku pravidiel v rozhraní K1.5. Výtvarné predlohy R2.1, R2.2 a animácie A0–A2 ostávajú schválené.

1. Skús **Prehriatie → Predčasná uzávierka**. Hydra má pred prvým útokom 60 HP. Pri opačnom poradí jej po prvej dávke ostane 65 HP a jedna dávka ohňa do ďalšieho ťahu. Rozdiel tvorí aj Chronosovo minutie poslednej energie. Počas druhého ťahu so štyrmi kartami skús Záložnú kópiu. Teraz môžeš vybrať jednu z troch ulti alebo si nabitie nechať.
2. Po výhre nechaj pôvodnú zostavu, vylepši Absolútnu hodnotu na II a zahraj Keepera. Zapíš si, či si pri Nadčase úmyselne nechal jednu energiu. Avízo sa mení aj pred potvrdením ulti.
3. Otvor **Nastavenia**, prepni iba počet kariet na päť a stlač **Začať od Hydry**. Zachováš číslo rozdania. Ďalšie ťahy sa môžu líšiť podľa počtu potiahnutých kariet a poradia zahrania. Nové rozdanie mení číslo pokusu.
4. Pri Keeperovi cez **Odmeny** porovnaj za rovnakých vstupných HP výmenu Náhodnej vzorky za Maticový súčin, hru bez odmeny alebo zostavu s Elixir. Ak preskočíš Hydru, tréning označí modelové HP 27, 24, 20. Simulácie nižšie vždy vychádzajú zo skutočného výsledku Hydry.
5. **Porovnať výsledky** ukáže posledných osem bojov do zavretia súboru. Do hry ani na server sa nič neukladá. Pri spätnej väzbe stačí číslo rozdania, zostava, odmena, počet kariet a jeden ťah, v ktorom chýbala rozumná voľba.

## Veľkosť ruky a obrana

Po 500 rozdaniach na každú konfiguráciu. Pôvodný tím, polovica straty späť, Absolútna hodnota II, Keeperova Posledná uzávierka 11 a 14 podľa fázy. V tabuľke sú výhry proti Keeperovi v percentách. Posledný stĺpec je podiel všetkých pokusov, v ktorých plánujúci tím vyhral s tromi živými hrdinami.

| Karty | Prvá hrateľná | Len útok | Po jednej karte | Plánovanie ťahu | Plánovanie, všetci prežili |
|---|---:|---:|---:|---:|---:|
| 4 | 41,6 | 5,8 | 88,4 | 99,2 | 80,4 |
| 5 | 42,6 | 48,2 | 96,2 | 100 | 99,4 |
| 6 | 41,4 | 81,2 | 99,4 | 100 | 100 |

Ďalších 250 rozdaní na konfiguráciu potvrdilo rozdiel medzi veľkosťami ruky. Čisto útočný postup vyhral 8,0 %, 51,6 % a 83,6 %. Pri štyroch kartách a plánovaní bolo v kontrolnej sérii 99,6 % výhier a 82,0 % výhier bez pádu hrdinu.

**Cena menšej ruky.** V hlavnej sérii plánujúci tím pri štyroch kartách začal 430 z 3 601 útočných ťahov Keepera bez štítu, oslabenia alebo liečenia na karte v ruke (11,9 %). Pri piatich to bolo 4,9 %, pri šiestich 1,3 %. Hráč ešte mohol dobrať, použiť ulti alebo ukončiť boj. Samotná prítomnosť obrannej karty tiež nemusí zabezpečiť úplný blok. Pri ľudskej skúške sledovať hlavne situácie, keď chýba akákoľvek účinná odpoveď.

**Excel Hydra** ostáva na 80 HP, útokoch 13 a 8 a štíte 11 s prerušením po strate 18 HP. V 6 000 úvodných bojoch hlavnej série vyhrali všetky štyri stratégie pri každej veľkosti ruky. Pri štyroch kartách plánovanie potrebovalo priemerne 5,43 ťahu, prvá hrateľná karta 8,52. Štít sa podarilo prerušiť pri 231 z 527 vyhodnotených pokusov o jeho vytvorenie pri plánovaní. Hydra má učiť poradie bez vynútenej jedinej odpovede.

## Prenos života

Každému pôvodnému hrdinovi sa po výhre doplní polovica jeho vlastnej straty, zaokrúhlená nahor. Aegis na 27 zo 48 teda začne na 38. Aj padlý Chronos začne na 16 z 32. Nová Elixir nastúpi s 34 HP. Prenos nerieši oživenie počas boja. Nabitie, štíty aj dočasné účinky sa medzi bojmi vynulujú.

Výhry proti Keeperovi v percentách pri štyroch kartách a pôvodnej trojici **bez odmeny**, aby bolo vidno vplyv samotného liečenia.

| Obnova | Prvá hrateľná | Len útok | Po jednej karte | Plánovanie | Plánovanie, všetci prežili |
|---|---:|---:|---:|---:|---:|
| +4 HP každému | 15,0 | 0 | 62,8 | 94,2 | 51,2 |
| Polovica straty | 28,4 | 1,6 | 76,6 | 97,2 | 64,0 |
| Plné HP | 70,8 | 96,2 | 96,8 | 100 | 89,8 |

Plné vyliečenie maže dôsledky zlého krytia proti Hydre. Pri +4 HP sa chyby v prvom boji prenášajú veľmi tvrdo. Polovica dáva priestor na zotavenie aj dôvod šetriť HP.

## Keeper a zostavy

Keeper má 112 HP. Tlak termínu, prechod pri 56 HP a schválený Nadčas B ostávajú zachované. Ak zostala energia, Nadčas zasiahne jedného za 9 alebo 12. Pri nule zasiahne všetkých za 5 alebo 8. V 1 056 vyhodnotených Nadčasoch plánujúcej pôvodnej trojice bez odmeny pri štyroch kartách nastal plošný zásah 689-krát a cielený 367-krát.

Mení sa iba sila **Poslednej uzávierky**. Každý stĺpec porovnáva rovnakú sadu 500 rozdaní so štyrmi kartami, polovicou straty a bez odmeny. Čísla sú percentá výhier.

| Zostava | Plánovanie 9 / 12 | Plánovanie 10 / 13 | Plánovanie 11 / 14 | Po jednej karte 11 / 14 | Všetci prežili pri plánovaní 11 / 14 |
|---|---:|---:|---:|---:|---:|
| Aegis, Chronos, Ember | 99,8 | 99,2 | 97,2 | 76,6 | 64,0 |
| Elixir, Chronos, Ember | 97,4 | 93,6 | 86,0 | 48,8 | 32,2 |
| Aegis, Elixir, Ember | 100 | 100 | 99,8 | 92,4 | 76,2 |
| Aegis, Chronos, Elixir | 100 | 100 | 100 | 93,0 | 86,4 |

**11 / 14 je náročnejší skúšobný variant.** Odhaľuje cenu chýb aj pri zostavách s obranou a liečením. Bez Aegis je výrazne ťažší. Kontrolná séria potvrdila v tejto zostave 86,0 % výhier pri plánovaní a iba 29,2 % výhier so všetkými nažive. Na priamu skúšku zvoliť aj 10 / 13. Pri ňom rovnaká zostava vyhrala so všetkými nažive v 41,2 % hlavnej série. Obidve zostavy s Aegis a Elixir naďalej odpúšťajú veľa chýb. Ďalšiemu plošnému zvyšovaniu škody by som sa vyhol.

## Prvá odmena a cena doberania

Pôvodný tím, štyri karty, polovica straty, 11 / 14. Priemery za výhry sa vzťahujú na plánujúcu stratégiu.

| Odmena | Prvá hrateľná | Len útok | Plánovanie | Všetci prežili pri plánovaní | Ťahy | HP na konci |
|---|---:|---:|---:|---:|---:|---:|
| Bez odmeny | 28,4 % | 1,6 % | 97,2 % | 64,0 % | 7,65 | 18,57 |
| Absolútna hodnota II | 41,6 % | 5,8 % | 99,2 % | 80,4 % | 7,21 | 24,33 |
| Maticový súčin za Náhodnú vzorku | 57,2 % | 35,0 % | 100 % | 95,2 % | 6,16 | 35,36 |

**Na mieste výmeny záleží.** Pri porovnaní 66 legálnych volieb naprieč štyrmi zostavami, vždy po 150 rozdaniach pre každú zo štyroch stratégií, mala pôvodná trojica pri hraní prvej dostupnej karty 62 % výhier s Maticovým súčinom namiesto Vzorky a len 22 % namiesto Absolútnej hodnoty. Bez Aegis druhá výmena dosiahla pri plánovaní 79,3 %. Pred potvrdením NEW treba ukázať, ktorú kartu hráč obetuje. Zatiaľ by som Maticový súčin neposilňoval.

**Náhodná vzorka za 1 energiu.** Na rovnakých HP po Hydre vyhralo plánovanie pri ignorovaní Vzorky 98,0 % a s tromi živými 62,0 %. Pri prednostnom hraní bolo druhé číslo 65,4 % a pri Vzorke II až 78,6 %. Pri prednostnom hraní základnej Vzorky zvýšenie ceny z 1 na 2 znížilo výhry z 97,0 % na 44,6 %. Pri voľnom rozhodovaní ju plánovanie za 2 energie takmer vynechalo, priemer klesol z 0,94 na 0,06 použitia na boj. V tréningu preto ostáva 1 energia, doberanie 2 alebo 3 pri II a strop 7. Vyššia cena je iba porovnávací výpočet.

## Ako čítať čísla

Ide o simulácie, nie o pravdepodobnosti výhier ľudí. Poradie kariet a ciele sa skúšajú v rámci viditeľného ťahu. Žiadny postup nečíta budúce rozdania. Vlastné správanie počas Hydry mení HP pre Keepera, takže hlavné porovnanie meria aj tento prenesený efekt.

- **Prvá hrateľná** vyberie dostupnú ulti prvého živého hrdinu, inak prvú zaplatiteľnú kartu. Cielenú obranu dá na ohlásený cieľ, inak na najslabšieho. Poradie hrdinov môže zvýhodniť konkrétnu ulti.
- **Len útok** skúša útočné poradia, horenie, doberanie a útočné ulti. Nehrá štíty, liečenie ani oslabenie.
- **Po jednej karte** prehodnocuje účinok po každej voľbe vrátane obrany a potenciálnej straty hrdinu.
- **Plánovanie** porovnáva možné poradia, ciele a ulti počas aktuálneho ťahu. Oceňuje poškodenie, zachované HP, horenie a prežitie. Doberanie skúša pri zvyšnej energii a znovu sa rozhoduje po odkrytí kariet. Nie je to optimálna hra ani predikcia ľudského správania.

### Reprodukcia z koreňa repozitára

```sh
cd docs/simulations
node k15-check.mjs
node k16-check.mjs
node k16-study.mjs 500 0 core > core.jsonl
node k16-study.mjs 250 20000 core > validate.jsonl
node k16-study.mjs 500 0 lineups > lineups.jsonl
node k16-study.mjs 150 10000 rewards > rewards.jsonl
node k16-study.mjs 500 0 draw > draw.jsonl
node k16-study.mjs 500 0 cost > cost.jsonl
```

[Pravidlá](simulations/k15-rules.mjs) · [Prenos HP](simulations/k16-match.mjs) · [Stratégie](simulations/k16-run.mjs) · [Série](simulations/k16-study.mjs) · [Testy](simulations/k16-check.mjs)

Prvý parameter je počet rozdaní, druhý je posun pred prvým rozdaním. Hlavná séria používa čísla 1 až 500 a kontrolná 20 001 až 20 250. Keeper má osobitné deterministické miešanie. Záznam obsahuje počet výhier w a výhier bez straty hrdinu all z n dokončených súbojov, t a hp sú priemery za výhry. Kódy zostáv 0 až 3 zodpovedajú riadkom tabuľky Keepera. Parameter area pridáva 0, 1 alebo 2 k základu 9 / 12. Súbory obsahujú 160, 160, 60, 268, 21 a 13 riadkov. Série zámerne opakujú kontrolné podmienky a rovnaké rozdania. Výsledky preto nesčítať ako nezávislú vzorku.

### Overenie

Prešli kontroly K1.5 a K1.6 vrátane poradia, prenosu HP, fáz, Nadčasu a limitu ruky. Samostatná kontrola modelu tréningu porovnala 2 376 súbojov, 47 430 zahraní a 16 940 ťahov s výsledkami simulátora. Lokálna kontrola finálneho HTML v Node so simulovaným rozhraním preverila 612 stlačení a polohy ovládacích prvkov. Kontrolovali sa aj vykreslené obrazovky. Pôvodná hra prešla 120 testami, zostavená verzia sa zhoduje so zálohou. Fyzický telefón ani skúška s hráčmi neboli súčasťou meraní. Použité sú existujúce dočasné ilustrácie K1.5. Bez nových externých zdrojov a bez nasadenia.
