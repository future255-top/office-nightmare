# K1.4.1 · Prvá výmena a Nadčas

29. 12. 2026 · Samostatný tréning po záchrane Elixir. **Hydra má podľa rozhodnutia používateľa zostať jednoduchým úvodom.** V ďalších súbojoch má záležať na rozhodnutiach hráča. Hydru nemeníme. Varianty Keepera aj karty Elixir sú návrhy bez nasadenia.

## Prvá výmena

Podľa [prológu](../PROLOGUE_2.0.md) je Elixir dostupná po výbere jej kryštálu a víťazstve nad Hydrou. Na tréning predpokladáme splnenie oboch podmienok. Hráč si môže ponechať pôvodnú trojicu alebo vymeniť ľubovoľného jedného hrdinu. V tréningu sa nič neodomyká v profile. Zvyšných šesť zachraňovaných postáv čaká na svoje balíky.

V [štartovnom balíku](K1_4_STARTOVNY_BALIK.md) sa vymenia presne tri karty. Elixir má 34 HP. Uvedené hodnoty už zahŕňajú celý výsledok.

| Karta | Energia | Čo robí |
|---|---:|---|
| Prenos zostatku | 1 | Vylieč živého hrdinu o 7 HP. Nevyužitú časť premeň na štít do konca ťahu. |
| Doplnenie hodnôt | 2 | Každý živý hrdina získa späť najviac 3 HP. |
| Katalyzátor | 2 | Útok za 8, proti horiacemu bossovi za 16. Horenie ostáva. |

Pri 31 z 34 HP dostane Elixir z Prenosu 3 HP a štít 4. Pri plnom zdraví dá celých 7 do štítu. Môže tak pripraviť odplatu aj v tíme bez Aegis. Ak chýba Ember, Katalyzátor zostáva použiteľný za 8 a v tomto balíku ho nemožno zosilniť. Bez Chronosa dáva tímu silný útok bez okamžitého spotrebovania ohňa.

Na porovnanie sme do pravidiel K1.4 vložili tri účinky z [prototypu Elixir](../v2/src/game/catalog.js). Obnova lieči 7 za 1, Doplnenie 5 každému za 2, Korekcia zasiahne za 5 a pridá 3 štítu za 1. Pri rovnakom pôvodnom Nadčase A sa priemerné trvanie taktickej výhry bez Chronosa skrátilo z 13,83 na 9,12 ťahu po výmene všetkých troch účinkov. Rozdiel nemožno pripísať jedinej karte. Produkčnú hru sme do tejto simulácie nezahrnuli.

## Jediný rozdiel medzi verziami Keepera

Obe verzie vychádzajú z [K1.3](K1_3_UTOKY_BOSSOV.md). Keeper má 112 HP. Cyklicky ohlási Tlak termínu, Nadčas a Poslednú uzávierku. Vo fáze II od najbližšieho ohlásenia pri 56 alebo menej HP pridá 3 k zásahu. Aktuálne avízo pri prekročení prahu zachová. Nasledujúce čísla platia pred oslabením a štítmi.

| Nadčas | Fáza I | Fáza II |
|---|---|---|
| Aspoň 1 energia ostane, A aj B | 9 jednému | 12 jednému |
| A · minieš poslednú energiu | 15 jednému | 18 jednému |
| B · minieš poslednú energiu | 5 každému | 8 každému |

**Na skúšku odporúčam B.** Osobný štít odmeňuje šetrenie poslednej energie. Tímový štít vie odmeniť aj jej minutie. Bez ochrany môžu v prvej fáze traja hrdinovia namiesto 9 HP spolu stratiť 15. Ak ostane jediný živý hrdina, útok za 5 je slabší než pôvodných 9. Pred potvrdením ukazujeme konkrétny výsledok oboch verzií pri nulovej energii. Nové pravidlo nevyžaduje ďalšie tlačidlo počas hrania v budúcej hre. Prepínanie je iba v tréningu.

### Dva ťahy v tréningu

V samostatnom súbore `K1_4_1_Prva_vymena.html` vyber **Bez Chronosa** a **Nadčas B**. Prvé rozdanie 53 bolo vybrané na túto ukážku. Zostavy aj varianty majú samostatný stav do zatvorenia súboru.

1. Prehriatie → Katalyzátor. Keeper stratí 16 priamo a 4 ohňom. Ostane mu 92 HP a jedna dávka. Pri opačnom poradí by stratil len 12.
2. Záložná kópia → Tepelná poistka → Kontrola duplicít. Pred poslednou kartou ostáva 1 energia a Keeper cieli na Elixir. Po výbere poslednej karty sa zmení avízo.
3. Vo verzii A stratí Elixir 10 HP a Keeper 13. Vo verzii B pokryjú štíty všetky tri zásahy a spustia odplatu za 12. Tím nestratí HP. Keeper stratí 3 + 6 + 4 + 12 = 25 HP, zostane mu 67.

## Porovnanie zostáv

Každá bunka s úspešnosťou vychádza z 5 000 celých súbojov na počiatočných miešaniach 1 až 5 000. Trvanie je priemer iba z výhier. V každej zostave má tím na začiatku plné HP, päť kariet a štyri energie. Zatiaľ bez prenosu zranení, odmeny za Hydru, pasívok a ulti. Nejde o výsledky ľudí.

| Zostava | Iba útok A | Iba útok B | Taktika A | Taktika B | Ťahy taktiky B | Všetci prežili pri výhre B z 5 000 pokusov |
|---|---:|---:|---:|---:|---:|---:|
| Pôvodná | 50,16 % | 57,30 % | 100 % | 100 % | 8,09 | 4 908 |
| Elixir za Aegis | 81,78 % | 40,58 % | 97,46 % | 95,26 % | 7,32 | 1 806 |
| Elixir za Chronosa | 34,12 % | 26,20 % | 100 % | 100 % | 9,20 | 4 984 |
| Elixir za Ember | 31,16 % | 67,74 % | 100 % | 100 % | 8,70 | 4 994 |

| Nadčas B | Prvá dostupná | Rýchla taktika | Ťahy rýchlej taktiky | Podiel Nadčasov s nulovou energiou pri bežnej taktike |
|---|---:|---:|---:|---:|
| Pôvodná | 55,64 % | 99,58 % | 6,96 | 62,36 % |
| Elixir za Aegis | 6,08 % | 83,72 % | 6,66 | 50,14 % |
| Elixir za Chronosa | 55,66 % | 100 % | 7,36 | 61,09 % |
| Elixir za Ember | 62,54 % | 99,90 % | 7,29 | 48,95 % |

**Čo ešte treba vyladiť.** Na verzii B sa pri taktickej hre využívajú obe voľby. V zostave bez Aegis síce taktika vyhrala 4 763-krát, ale až pri 2 957 týchto výhier padol aspoň jeden hrdina. Pri hre bez Ember sa naopak čisto útočnej stratégii darí viac než v A. Bez Chronosa sa dá stále zbytočne dlho liečiť. Variant B mení výhodnosť konkrétnych zostáv. Nie je univerzálnym zvýšením náročnosti. Pri K1.6 preto sledovať aj straty hrdinov, čas, rozdiel medzi zostavami a vplyv prvej odmeny.

## Reprodukcia a kontrola

[Porovnanie zostáv](simulations/k141-rescue.mjs) aj [pôvodný test K1.4](simulations/k14-deck.mjs) používajú [spoločné pravidlá simulácie](simulations/k14-arena.mjs). Hra z nich nič nenačítava.

```sh
node docs/simulations/k14-deck.mjs 5000
node docs/simulations/k141-rescue.mjs 5000
node docs/simulations/k141-rescue.mjs 5000 20000
```

- Prvá dostupná berie prvú zaplatiteľnú kartu. Výber útokov hľadá poškodenie a ignoruje obranu. Taktika zohľadňuje aj HP a pády. Rýchla taktika znižuje váhu jedného HP z 0,85 na 0,35. Samostatná kontrola výdavkov uprednostňuje minutie energie pri Nadčase. Žiadna stratégia nečíta budúce karty. Výber je obmedzený na práve viditeľný ťah.
- Na rozsah pripadá 4 × 2 × 5 × 5 000 súbojov a 3 × 5 000 kontrol s pôvodnými účinkami Elixir. Spolu za obidva rozsahy je to 430 000 simulácií. Kontrolný rozsah 20 001 až 25 000 pri B dal taktike bez Aegis 95,02 % výhier, pri ďalších troch zostavách po 100 %. Rovnaké miešanie neznamená rovnakú neskoršiu ruku po odlišných rozhodnutiach.
- Po oddelení spoločných pravidiel sa výstupy K1.4 aj kontroly rúk pre prvý rozsah zhodovali s pôvodnými súbormi. V tréningu sa zhodovalo so simuláciou 2 000 súbojov a skontrolovalo sa 44 748 zahraní kariet. Samostatný test 676 simulovaných stlačení v HTML zahŕňa víťazstvá, prehry, výber cieľa, zmenu zostavy, náhľady, oba varianty aj reštart. Kontrola prebehla v Node a na vykreslených obrazovkách, bez fyzického telefónu.
- Tréning používa existujúcu ilustráciu Keepera z K1.3, portréty K1.1 a dočasné ilustrácie z v2. Nepribudli externé assety. Samostatný súbor nemení účet, kampaň, zvuk ani súkromný playtest.
