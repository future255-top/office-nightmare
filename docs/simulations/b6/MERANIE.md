# B6.QA5 · Podklad pre B8.5

Pracovné hodnoty platia len v simulátore. Porovnanie B8 ešte neprebehlo. Podmienky a alternatívne odmeny sú v [tabuľke výziev](VYZVY.md).

| Fragment | Prvá príležitosť a priamy účinok | Súbeh a riziko | Kedy nepomôže |
|---|---|---|---|
| hydra | Úplný blok pri aktívnom výsledku, protiútok 3 alebo 4 | Po ozvene a odraze môže ukončiť boj skôr než SAS | Bez úplného bloku alebo po smrti bossa |
| keeper | Začiatok zvoleného ťahu, +1 energia | Uľahčí trojicu Auditora, môže oddialiť efekt minutia energie | Krátky boj pri odklade alebo nevyužitá energia |
| inbox | Prvý ťah, výmena jednej karty z ruky | Odhodenie zľavnenej karty ruší zľavu, môže pomôcť Meetingu | Prázdny balík, žiadna zhoda ceny |
| dashboard | Prvý získaný štít, +3 spolu | Auditor a prenos s ochranou môžu spustiť bonus, Hydra využije úplný blok | Útok na iný cieľ alebo nadbytočný štít |
| query | Zásah do štítu bossa, najviac 3 HP navyše | Smrteľný zásah pred štítom Auditora, Keeper mení prémiu za minutie energie | Základ bez štítu bossa, zabitie kartou |
| sas | Nový oprávnený postih, skrátenie alebo odpustenie | Pri Hallucination môže znemožniť výzvu s príplatkom | Bez postihu alebo bez nákupu za zvýšenú cenu |
| meeting | Prenos jednej karty do nasledujúcej ruky | Opakované dobratie rozšíri výber, podmienený štít môže spustiť Dashboard | Vyradený vlastník alebo koniec boja |
| auditor | Tretia odlišná schopnosť v ťahu, 2 štíty na živého člena | Keeper umožní ďalšiu akciu, rozdelenie s Dashboardom môže zaručiť blok | Krátky ťah, opakovanie alebo smrteľný zásah |
| hallucination | Opakovanie skutočného dobratia podľa voľnej ruky | Meeting môže uchovať kartu, neopakuje sa zľava ani pasívka Oracle | Plná ruka vrátane spamu alebo prázdny balík |
| corporate | Presun 1 až 4 štítov, podmienečne 5 pri návrate | Pomôže úplnému bloku Hydry, oslabí darcu | V príbehu nedostupný, jeden živý alebo bez štítu |

## Zber

`measureBattle(setup, samples, pairs)` v [metrics.mjs](metrics.mjs) vracia riadok pre každé ID. Vzorka obsahuje `step` z prípravy, každej potvrdenej karty, voľby, ulti a prechodu ťahu. Poslať v poradí raz, bez náhľadov a opakovanej obnovy. Na rozdiel od vyhodnotenia výziev treba aj medzikroky. Pole `eligible` obsahuje nevyužité legálne možnosti práve uzavretého rozhodnutia. Použitá možnosť sa započíta automaticky. Rovnakú otvorenú ponuku nepočítať pri každom vykreslení. Pri chýbajúcom zázname ponúk nemožno z nulového počtu vyvodiť nedostupnosť.

Sledovať equipped, windows, missed, used, turn a together (rovnaký ťah). Damage je skutočná strata HP z priameho bonusu, ward pohltená časť, shield novo udelená ochrana, moved iba presun. Energy obsahuje pridelenú energiu. Penalty označuje zásah SAS. Drawn, exchanged a carried počítajú karty. Spoločný ťah sám nepotvrdzuje synergiu.

`pairs[id] = {actual, control}` je voliteľný. Obe merania obsahujú rovnaké neprázdne `pair`, pole selected a nezáporné súčty damage, loss, healed, energyGained a spent. Kontrola odoberá iba skúmaný fragment. Funkcia `pairImpact` vráti rozdiely poškodenia, odvrátenej straty HP, skutočne doplnených HP bez preliečenia, prijatej energie a úspory. Pre úsporu použiť identické nákupy. Pri zmene akcií uviesť iba rozdiel výdavkov, prípadne vynechať pár. Pri chýbajúcej kontrole zostane paired prázdne (null). Rozdiely nepripočítavať k priamym účinkom ani nesčítať medzi fragmentmi.

## Návrh porovnania

A bez výbavy, B jeden, C dva a D tri sloty. Pri porovnaní kapacity dovoliť aj menej vybavených fragmentov a hlásiť skutočne obsadený počet. Osobitne porovnať presné počty 0 až 3 na spoločných dostupných stavoch. Po Keeperovi možno skúšať dva fragmenty, tretí až po treťom víťazstve. Pri návratoch po finále pridať 46 zostáv s Corporate. Nemiešať tieto vzorky s príbehom.

Párovať podľa rovnakého bossa, zostavy, stavu HP, úrovní kariet, prevzatých odmien, rozdania, pravidla rozhodovania a seedu. Oddeliť základné varianty od odomknutých. Uchovať aj prehry, remízy a prerušenia. Hlásiť počet platných párov, výhry, medián a krajné hodnoty ťahov, HP, účinkov a podiel vybavených bojov bez príležitosti. Súbeh preveriť párovaným rozdielom AB − A − B + základ na rovnakom výsledku. Pre silné kombinácie zopakovať na odložených rozdaniach. Prípadný výber slotov alebo cien patrí do B8.5.
