# K1.2 · Čitateľné karty a správanie bossov

Návrh z 29. 12. 2026 pre prvé dva súboje. Hráč má vedieť využiť poradie kariet a zapamätať si niekoľko kombinácií. Väčšina kariet má byť zrozumiteľná na prvý pohľad. [Kniha kúziel K1.1](K1_1_KUZLA.md) zostáva zbierkou možností. Počty, hodnoty, výber kúziel a spôsob nabíjania ulti čakajú na rozhodnutie.

## Čo by sa mal hráč naučiť proti Hydre

- **Jeden cieľ → osobný štít.** Pri viacerých cieľoch rastie hodnota spoločného štítu a oslabenia.
- **Oheň → odpálenie.** Ak boss horí, viem poškodenie vyvolať hneď alebo nechať oheň pracovať.
- **Úplný blok → odplata.** Kto vytvoril štít, je vedľajšie. Dôležité je, či pokryl celý kladný zásah.

Prvé pravidlo funguje už pri obyčajných kartách. Len posledné dve potrebujú špeciálny účinok na karte. Žiadne podmienky viazané na presné mená spoluhráčov. Ak sa zmení zostava, ponechať rovnaký význam symbolov aj poradie vyhodnocovania.

## Skúšobný pomer 7 + 2

Pracovná vzorka deviatich kariet pre troch hrdinov. Sedem kariet má pevný účinok a dve fungujú samostatne aj s bonusom. Je to príklad na overenie zrozumiteľnosti, nie definitívny balík ani limit počtu kariet v zbierke.

| Hrdina | Pevný účinok | Jedna podmienka |
|---|---|---|
| Aegis | Validácia dát · 8 štítu jednému. Záložná kópia · 5 štítu každému. Kontrola duplicít · zásah za 6. | — |
| Chronos | Absolútna hodnota · zásah za 9. Náhodná vzorka · potiahni 2. | Predčasná uzávierka · zásah za 10 a okamžité odpálenie zvyšného horenia. |
| Ember | Chybná formula · najbližší útok −3 na cieľ. Prehriatie · 6 ohňom pred každou z dvoch akcií bossa. | Tepelná poistka · zásah za 4 a odplata za 3 za každý úplný blok pri najbližšej akcii bossa. |

Táto vzorka zámerne zachováva oslabenie Ember z prototypu. Nekombinuje ho ešte s ďalšou kópiou oslabenia od Chronosa. Pevná karta môže pripraviť bonus bez toho, aby sama potrebovala podmienku. Záložná kópia a Hromadná záloha z K1.1 tu zastupujú rovnaký účinok, do vzorky ide len jedna z nich.

**Zobrazenie.** Jedno hlavné číslo a známa ikona. Na dvoch podmienených kartách najviac jeden krátky riadok navyše. Pri horení za 12 ukázať priamo na Uzávierke „10 + 12“ pred ďalšími bonusmi. Pri plánovanej odplate zobraziť zvlášť, koľko sa vráti až po útoku. Po zmene cieľa alebo zahraní ďalšej karty prepočítať náhľad. Podržanie vysvetlí detaily. Bez čítania okna po každom ťahu.

**Postup.** Pasívka sa vykoná automaticky a jej výsledok sa premietne do náhľadu. Ultimátka má jedno jasné použitie na hrdinu. Porovnať najprv jednoduché II s NEW podľa R2.2. Vetvenie každej karty z K1.1 by zvýšilo počet textov a prípadov na testovanie. Odložiť ho, kým jednoduché vylepšenia nepreukážu konkrétny nedostatok.

## Avíza pred finálnym návrhom balíkov

Čísla nižšie vychádzajú zo [súčasného katalógu](../v2/src/game/catalog.js) a [vyhodnotenia ťahu](../v2/src/game/battle.js). Útoky sú pracovné.

| Boss | Čo sa ukáže | Rozhodnutie |
|---|---|---|
| Excel Hydra | Chyba vzorca · 13 na jedného | Chrániť cieľ osobným štítom alebo doraziť bossa pred úderom. |
| Excel Hydra | Trojitý výdych · 8 na každého | Využiť plošnú ochranu, oslabenie alebo oboje. |
| Excel Hydra | Kruhový odkaz · doplní svoj štít do 11 | Bez útoku na tím. Udrieť pred vytvorením štítu alebo pripraviť horenie. Osobné štíty po akcii prepadnú. |
| Deadline Keeper | Základ 15 na jedného, 9 na všetkých, 13 na jedného. Tlak +1 za každý uplynulý ťah. Pri avíze s najviac polovicou HP ďalšie +4. | Tie isté odpovede pod rastúcim tlakom. Ukázať už vypočítaný zásah. Ak boss prekročí hranicu počas ťahu, oznámený útok ostáva platný. |

Hydra učí výber cieľa a obrany. Keeper skúša, kedy sa ešte oplatí brániť a kedy už treba útočiť. Pre ďalšieho bossa navrhnúť najviac jedno nové pravidlo nad známymi akciami. Pred rozšírením vždy uviesť aspoň dve dostupné odpovede, z toho jednu bez špecifického hrdinu či presnej dvojice kariet. Zachovať čitateľnosť avíza aj pri zmene fázy. Tento krok nerozširuje počet bossov v hre.

## Overenie na jednoduchých kartách

V izolovanom teste existujúceho enginu boli traja živí hrdinovia bez štítov a vopred zvolené karty I. Bez nových pasívok. V tabuľke je súčet stratených HP tímu.

| Použité karty | Úder za 13 | Výdych 3 × 8 |
|---|---:|---:|
| Validácia dát na Aegis | 5 | 16 |
| Chybná formula | 10 | 15 |
| Záložná kópia + Validácia dát na Aegis | 0 | 6 |
| Záložná kópia + Chybná formula | 5 | 0 |

S jedinou energiou je proti úderu výhodnejšia Validácia a proti výdychu Chybná formula, ak cieľom je zachrániť čo najviac celkových HP. Pri ohrození života konkrétneho hrdinu sa môže oplatiť osobný štít aj pri výdychu. To je ďalšia prirodzená voľba bez osobitného pravidla.

Vymenované všetky rovnako pravdepodobné prvé ruky z uvedenej vzorky bez opakovania, dodatočného ťahania, pasívok a ulti. Za priamu obranu sa počíta jedna z troch kariet v teste. Úplné pokrytie znamená mať obe potrebné karty pre daný útok a zaplatiť spolu 3 zo 4 energií.

| Ruka | Aspoň jedna priama obrana | Úplný blok úderu | Úplný blok výdychu |
|---|---:|---:|---:|
| 4 | 111/126 · 88,1 % | 21/126 | 21/126 |
| 5 | 120/126 · 95,2 % | 35/126 | 35/126 |
| 6 | 83/84 · 98,8 % | 35/84 | 35/84 |

Číselne rovnaké počty úplných blokov predstavujú odlišné dvojice. Výpočet nehovorí, aké sú šance na výhru, či hráč kartu použije alebo ako ľahko si zapamätá jej význam. Veľkosť ruky je naďalej otvorená.

## Zbrane a načasovanie

[Gamereactor](https://www.gamereactor.eu/slots-daggers-1638803/) opisuje v Slots & Daggers mierenie lukom a úlohy pri niektorých predmetoch. [So Many Games](https://somanygames.co.uk/review/slots-and-daggers/) uvádza aj hru cez jed, pri ktorej sa dá týmto minihrám vyhnúť. Pre Office Nightmares je užitočná dobrovoľnosť.

V prvých dvoch bojoch ponechať karty, jednu pasívku a jednu ulti na hrdinu. Žiadny nový inventár ani povinné načasovanie. Ak po skúške oboch bossov chýba aktívny moment, porovnať na jednej voliteľnej karte pevný zásah za 16 s jedným pokusom za 12, 16 alebo 20 podľa vzdialenosti od stredu. Rovnaká cena, vopred jasná voľba. Pri zostatku 18 HP vznikne dôvod riskovať. Pôvodný nápad 0 až 20 má rozpätie celej štvrtiny zdravia Hydry a môže znehodnotiť dobré plánovanie. Ide o úvahu na neskôr bez záväzku realizácie.

## Najbližšie overenie

Pred ďalšími kartami pripraviť krátky sled avíz oboch bossov s ukážkami odpovedí. Pri opakovanom avíze sledovať, či hráč bez otvorenia detailov rozpozná ochranu jedného cieľa, obranu tímu a príležitosť zaútočiť. Po výmene hrdinu zopakovať test bez pôvodného zdroja štítu. Ak sa musí znova čítať celá ruka, zjednodušiť text alebo pravidlo. Až potom vyberať finálny balík a animácie.
