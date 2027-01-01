# Dve špecializácie pre každú kartu

Schválená je voľba medzi dvomi vetvami na úrovni III. Nasledujúcich 80 konkrétnych efektov je návrh na ladenie. Každý riadok upravuje účinok úrovne II. Ak nie je uvedená zmena, pôvodný účinok, cena, cieľ, identita karty a kombinácie ostávajú. Čísla sú pracovné. Iba jedna vetva naraz.

V tomto modeli sa štvrtá karta odomkne po druhom víťazstve hrdinu aj pri kuchynke. Odomknutie nič nestojí a nemení tri aktívne karty. Po výhrach 1, 2, 4, 5, 7, 8, 10, 11, 13 a 14 sa vylepší jedna vlastnená karta účastníka víťaznej trojice pred zmenou tímu. Od siedmej výhry je dostupný aj krok II → III, takže prvá špecializácia môže vstúpiť do ôsmeho boja. Štvrtá karta musí tiež prejsť cez II.

Pravidlá návrhu pre test. Dvojica znamená úspešnú dvojkombináciu, ktorej sa táto karta zúčastní v danom ťahu. Bonus vetvy za dvojicu najviac raz za ťah. Žiadny prenos energie. Pri poslednej energii sa vyhodnotí stav po zaplatení pred refundáciou. Štíty sa prenášajú iba pri explicitnom uvedení, úplný blok vyžaduje kladný zásah. Liečenie nevzkriesi padlého. Spojenci sú živí. Hranica počtu kariet v ruke ostáva. Pri zhode má prednosť skoršia pozícia.

## Chronos

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `a` | Absolútna hodnota | **Absolútna sila** – pri minutí poslednej energie bonus +4 namiesto +1. | **Časová rezonancia** – pri dvojici navyše +1 energia, raz za ťah. |
| `r` | Požičaný čas | **Odpustený dlh** – ďalší ťah bez dlhu. | **Predstih** – hneď dober jednu kartu, dlh ostáva. |
| `u` | Súčet hodnôt | **Prepočet** – priamy zásah 15 namiesto 12. | **Zvyškové teplo** – po odpálení aspoň dvoch dávok pridaj novú dávku za 4. |
| `B` | Časová ozvena | **Silnejšia ozvena** – skopíruj najviac 8 namiesto 5. | **Návrat** – pri skopírovaní aspoň 3 bodov dostane autor predchádzajúcej karty štít 5. |

## Aegis

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `v` | Validácia dát | **Odplata** – pri úplnom bloku chráneného cieľa odraz 4. | **Rezerva** – cieľ si prenesie najviac 4 body nevyužitého štítu do ďalšieho ťahu. |
| `d` | Úder štítom | **Náraz** – so štítom úder za 13 namiesto 9. | **Spevnenie** – po útoku pridaj Aegis štít 4. |
| `g` | Záložná kópia | **Opevnenie** – štít 7 pre každého. | **Priorita** – hrdina s najmenej HP získa navyše 5 štítu. |
| `A` | Zastupovanie | **Osobná stráž** – pri prevzatí útoku na jediný cieľ štít 17 namiesto 13. | **Široký kryt** – pri plošnom útoku pridaj ostatným po 4 štítu. |

## Ember

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `w` | Chybná formula | **Chladenie** – najbližší útok oslab o 5 namiesto 4. | **Skrat** – ak boss už horí, hneď ho zasiahni za 5. |
| `h` | Prehriatie | **Žeravé jadro** – dve dávky po 6 namiesto 5. | **Reťazová reakcia** – pri dvojici pridaj dávku za 5, limit štyroch zostáva. |
| `p` | Tepelná poistka | **Spätný výbuch** – za každý úplný blok pridaj 6 namiesto 4. | **Núdzový ventil** – pred odpoveďou bossa daj najslabšiemu podľa HP štít 4. |
| `C` | Krycí oheň | **Výheň** – dávka za 8 namiesto 5. | **Dymová clona** – pri útoku na jediný cieľ vybranému spojencovi pridaj štít 5. |

## Elixir

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `l` | Prenos zostatku | **Koncentrát** – obnov 12 namiesto 9, prebytok sa mení na štít. | **Zdieľaná dávka** – ak vznikne prebytok, obnov najzranenejšiemu ďalšiemu hrdinovi 5 HP. |
| `t` | Delená dávka | **Distribúcia** – základné liečenie každému 4 namiesto 3. | **Triáž** – vybranému pod polovicou HP obnov navyše 5. |
| `x` | Dvojité sérum | **Katalyzátor** – pri horení zásah za 22 namiesto 18. | **Protijed** – vždy obnov 4 HP zranenému s najmenej HP, aj pri horení. |
| `E` | Automatická obnova | **Prvá pomoc** – prvá dávka obnoví 9 HP. | **Doliečenie** – pri druhej dávke pridaj aj štít 5. |

## Oracle

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `Oracle-0` | Veštba | **Ďaleký pohľad** – vyberaj až z piatich kariet. | **Proroctvo** – po výbere urči, ktorá zo zvyšných videných kariet ostane navrchu. |
| `Oracle-1` | Zlé znamenie | **Predtucha** – pri predchádzajúcom doberaní úder za 13 namiesto 9. | **Varovanie** – pri predchádzajúcom doberaní oslab najbližší útok bossa o 2. |
| `Oracle-2` | Súhvezdie | **Hviezdna klenba** – každému štít 6 namiesto 5. | **Priaznivé znamenie** – práve dobratá karta stojí v tomto ťahu o 1 menej, najmenej 0. |
| `Oracle-3` | Dve cesty | **Tretia cesta** – po vrátení karty dober 4 namiesto 3. | **Istý návrat** – vrátenú kartu po dobere polož navrch balíka, ak ešte zostala v balíku. |

## Hex

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `Hex-0` | Zápis do knihy | **Krvavý atrament** – úder za 9 namiesto 6. | **Trvalý zápis** – základná kliatba trvá o ďalší ťah dlhšie. |
| `Hex-1` | Pečať | **Mlčanie** – pri kliatbe oslab najbližší útok o 6 namiesto 4. | **Ochranný znak** – Hex získa štít 4. |
| `Hex-2` | Putá | **Zovretie** – zásah za 16 namiesto 13. | **Reťaze** – pri prekliatom bossovi predĺž kliatbu o ťah. |
| `Hex-3` | Dodatok | **Rozsudok** – pri kliatbe zásah za 12 namiesto 7. | **Poznámka pod čiarou** – pri predĺžení kliatby dober kartu. |

## Aurora

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `Aurora-0` | Slnečný kotúč | **Poludnie** – liečenie alebo štít 10 namiesto 7. | **Svitanie** – pri liečení zraneného pridaj aj štít 4. |
| `Aurora-1` | Úsvit | **Prvý lúč** – ako prvá karta v ťahu udrie za 14 namiesto 9. | **Súmrak** – pri minutí poslednej energie obnov všetkým po 2 HP. |
| `Aurora-2` | Svetelné krídla | **Svätožiara** – každému štít 6 namiesto 5. | **Teplé svetlo** – každému obnov 3 HP namiesto 2. |
| `Aurora-3` | Nový deň | **Znovuzrodenie** – pod polovicou obnov 11 HP namiesto 8. | **Nádej** – živí s aspoň polovicou HP získajú štít 3. |

## Volt

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `Volt-0` | Výboj | **Prepätie** – zásah za 12 namiesto 9. | **Vodivosť** – ak má boss štít, pred zásahom z neho odstráň najviac 5. |
| `Volt-1` | Reťazový blesk | **Búrka** – tri zásahy po 6. | **Uzemnenie** – ak blesk prelomí štít bossa, daj všetkým štít 3. |
| `Volt-2` | Hromozvod | **Izolácia** – štít 11 namiesto 8. | **Odboj** – pri úplnom bloku odraz 8 namiesto 3. |
| `Volt-3` | Kondenzátor | **Vybitie** – ak predošlú kartu zahrala Volt, zásah za 11 namiesto 6. | **Nabíjanie** – ak predošlú kartu zahrala Volt, okrem energie dober jednu kartu. |

## Nexus

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `Nexus-0` | Spojenie | **Pevná väzba** – štít 11 namiesto 8. | **Prepojenie** – najzranenejšiemu obnov 5 HP namiesto 2. |
| `Nexus-1` | Sieť | **Husté pletivo** – každému navyše 1 štít. | **Záchranná sieť** – každý pod polovicou HP získa navyše štít 4. |
| `Nexus-2` | Pulz | **Zosilňovač** – za každého spojenca so štítom pridaj 3 namiesto 1. | **Spätná väzba** – po zásahu obnov každému so štítom 2 HP. |
| `Nexus-3` | Dvojitý uzol | **Súzvuk** – obom cieľom obnov 10 HP namiesto 8. | **Poistný uzol** – každý z oboch cieľov s plným HP po liečení získa štít 4. |

## Nox

| Kľúč | Karta | III A | III B |
|---|---|---|---|
| `Nox-0` | Obsidián | **Ostrá hrana** – zásah cez štít za 10 namiesto 7. | **Prasklina** – po zásahu cez štít odstráň aj najviac 5 štítu bossa. |
| `Nox-1` | Dve dýky | **Hlboký rez** – oba útoky za 10 namiesto 8. | **Dvojitý prienik** – oba zásahy obídu štít. |
| `Nox-2` | Úkryt | **Tieň** – jedinému cieľu bossa pridaj navyše 5 štítu. | **Závoj** – pri plošnom útoku získajú ostatní po 3 štítu. |
| `Nox-3` | Zhasnutie | **Posledný rez** – základ 8, pri nulovej energii 16. | **Ústup** – pri minutí poslednej energie získa Nox štít 6. |

## Kontrola dostupnosti na 336 dokončených cestách C3

[Údaje](mastery.json) vznikli opätovným spracovaním víťazných trojíc. Pri výbere má prednosť III, pri zhode prvá oprávnená karta podľa poradia katalógu. Vetva A slúži ako rozhodnutie pri zhode a obe vetvy platia rovnako. Druhý spôsob uprednostňuje II, kým je dostupná. Meranie nemení zahrané súboje ani výbavu. Nemôže určiť bojovú silu vetiev alebo budúce percentá výhier.

| Ukazovateľ | Stála priorita | Rotácia od 8. boja |
|---|---:|---:|
| Dokončené cesty | 168 | 168 |
| Medián využitých bežných odmien v C3 | 10 | 5 |
| Vylepšenia v D na každej ceste | 10 | 10 |
| Medián odomknutých štvrtých kariet do finále | 4 | 10 |
| Všetkých desať štvrtých kariet do finále | 0 | 146 |
| Medián kariet na III pri prednosti III | 5 | 4 |
| Z nich medián počtu kariet, ktorých majiteľ ešte nastúpil vo víťaznej zostave | 5 | 2 |

Vo všetkých prípadoch bola pred ôsmym bossom možná aspoň jedna voľba III. Pri prednosti II bolo možné všetkých desať vylepšení minúť na II. Odomknutie štvrtej karty sa vyhodnotí pred výberom bežnej odmeny. Štvrtá karta získaná až po finále nevstupuje do výsledkov. Opakované pokusy nepridávajú víťazstvá.

Prvú vetvu si hráč vyberie pri vylepšení na III. Zmeniť ju môže bezplatne iba v kuchynke pri ľubovoľnom počte majstrovských kariet vrátane rezervy. Liečenie ani iná odmena sa neminie. Po prehre ani v príprave pred bossom sa vetva meniť nedá. Pomoc D ostáva samostatná. Pri súčasnom tempe sú zmeny možné po 9. a 12. výhre. Výber po 13. a 14. výhre platí do konca kampane.

## Zopakovanie

Použiť súbory C3-live z [porovnania C3 a C2](C3_ZIVI_BOSSOVIA.md) v rovnakom pracovnom priečinku. Trojice hodnôt v JSON označujú minimum, medián a maximum.

```bash
node --test "$D/mastery.test.mjs"
node "$D/mastery-study.mjs" "$work"/run-C3-live-* > "$work/mastery.json"
diff "$D/mastery.json" "$work/mastery.json"
```
