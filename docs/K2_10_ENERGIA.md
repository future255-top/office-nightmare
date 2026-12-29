# Chronos · návrh pre druhú kartu

29. 12. 2026 · [A3.1 R2](A3_1_R2.md) je vizuálne schválená. Tento materiál je iba úvaha o možnosti nahradiť doberanie v slote `chrono-posun`. Rozhodnutie o pravidle, texte, názve a následnej animácii A3.2 zostáva otvorené. Žiadny zásah do klienta, ukladania ani kampane.

## Časová rezerva

V schválených sadách Chronosa, Aegis, Ember a Elixir sa okamžité doplnenie energie nevyskytuje. Starší príklad kombinácie Chronosa s Aurorou v [HEROES](../HEROES.md) nebol schválenou schopnosťou. [Tímová ulti](K2_6_ULTI.md) používa samostatné nabitie.

Navrhujem vyskúšať kartu za 1, ktorá vráti 2 energie namiesto doberania. Vlastný prínos je teda jedna energia v tomto ťahu. Na I sa dá zahrať pri poslednej energii (1 → 2). Na II rozšíriť okno aj na predposlednú (1 → 2 alebo 2 → 3). Hráč si musí nechať v ruke vhodné pokračovanie. Pri nule ju nezahrá.

Pri pokuse sa zaplatenie a vrátenie vyhodnotí naraz. Presný súčet sa nespustí uprostred obnovy. Môže ho spustiť až ďalšia Chronosova karta, ktorá energiu skutočne vyčerpá. Za cenu sa nabitie zvýši o jeden podľa K2.6. Ďalšie minuté energie sa rátajú normálne. Nadčas B pracuje s výslednou energiou, Posledný podpis preberá Chronos. V jednom ťahu sa karta použije najviac raz a po zamiešaní môže prísť znovu.

## Rozdanie 30011 proti Hydre

| Akcia | Zostáva energie | Výsledok |
|---|---:|---|
| Začiatok | 4 | Hydra má 80 HP |
| Prehriatie | 2 | Dve dávky horenia |
| Kontrola duplicít | 1 | Zásah za 6 |
| Časová rezerva | 2 | Bez zásahu |
| Súčet hodnôt | 0 | Zásah za 10, horenie 8, Žeravé jadro 1 a Presný súčet 1 |

Test potvrdil 54 HP Hydry a nabitie 6/6. Na použitie ulti treba stále 2 energie. S Vzorkou by hráč mohol zahrať Prehriatie a Súčet hodnôt za spolu 20 poškodenia, ale všetky tri útočné karty stoja spolu 5.

## Automatické porovnanie

Rovnaké počiatočné stavy a miešania ako v [skúške Vzorky](A3_1_R2.md). Deadline Keeper má 136 HP. Aegis, Chronos a Ember vstupujú so 40, 31 a 27 HP. Odmena je Validácia dát II. Pri každom variante 500 súbojov. Prvé dva riadky vychádzajú zo [skoršej štúdie](simulations/k210-sample.csv). Ďalšie riadky testujú rôzne pravidlá pre rovnaký slot.

| Použitie | Výhry | Výhry bez straty | Priemer ťahov |
|---|---:|---:|---:|
| Nikdy nehrať Vzorku | 500 | 431 | 8,51 |
| Vzorka pri neodvratnom páde | 499 | 465 | 8,52 |
| Obnova 2 za 1 aj na začiatku, do 5 | 500 | 479 | 7,70 |
| Obnova 2 za 1 po minutí aspoň 1 energie | 500 | 485 | 7,66 |
| Obnova 2 za 1 len pri poslednej energii | 500 | 481 | 7,70 |
| Obnova 2 za 1 pri posledných dvoch | 500 | 487 | 7,69 |
| Obnova 3 za 1 aj na začiatku, čisté +2 | 500 | 496 | 7,24 |

Pri poslednej energii použil automat kartu v 1 849 z 2 127 ťahov, keď ju mal. V 1 511 prípadoch zaplatil viac ako štyri energie za ostatné akcie. Automat v remíze uprednostňuje zvyšnú energiu a zohľadňuje aj nabitie. Frekvencia použitia teda nie je odhadom správania hráčov. V 222 z 500 súbojov bola ulti nabitá už na konci prvého ťahu. V preťaženom scenári s 22/16/14 HP a stropmi 48/24/21 vyhrala pôvodná núdzová taktika 87 zo 500, obnova pri poslednej energii 255 a voľné čisté +2 až 335. Pred prípadnou integráciou treba preveriť najmä náročnosť neskorších bojov.

Rozšírené okno sme skúšali aj ako skutočnú prvú odmenu **namiesto** Validácie dát II. V samostatnej sade KeeperII vyhrali všetci traja živí 473 z 500 súbojov, s núdzovým hraním Vzorky II pôvodne 426 z 500. V riadku 487 sa iba izoluje účinok otvorenejšieho okna pri zachovaní rovnakej obrany. Kampaň nezískava dve odmeny.

## Reprodukcia a limity

Z priečinka `docs/simulations` spustiť `node k210-energy.mjs > /tmp/chronos-energy.csv` a porovnať s [kontrolným CSV](simulations/k210-energy.csv). [Skript](simulations/k210-energy.mjs) používa pravidlá K2.8 a hodnotenie viditeľných akcií z K1.6. Overuje limity energie, presun karty, prevzatie značky, pasívku, jednu tímovú ulti, návrat na štyri energie a zhodu kontrolných stratégií. Premenná spentOverFour počíta ťahy s výdavkami nad 4 mimo samotnej obnovy. Prvých 18 podmienok sa pri opakovaní presne zhodovalo. Všetkých 21 podmienok po 500 súbojoch predstavuje 10 500 behov. Ide o simuláciu prvej trojice, bez záruky vyváženia ostatných zostáv. Pôvodný simulátor ani odmeny sa nemenili.
