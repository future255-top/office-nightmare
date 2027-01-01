# B8.5.5 · Spoločný test 45 dvojíc a 10 trojíc

Schválené návrhy [dvojíc](KOMBA.md) a [trojíc](TAJNE.md) skúšame vo vetve simulátora. Klient a uložená kampaň ostávajú bez zmeny.

## Výsledok

Pri rovnakej základnej energii odporúčame ďalej skúšať C. Výhra stúpla zo 54,0 % na 58,7 %. Pri prechode z kontroly na C sa 145 prehier obrátilo na výhry, 54 výhier na prehry. Samotné trojice nezmenili víťaza v hlavnej vzorke. So znalosťou poradia zmenili 7 výsledkov zo 400. Rozdiely sa nedajú preniesť na celú kampaň ani na ľudí.

| Pravidlá | Auditor / 960 | Architekt / 960 | Spolu / 1 920 | Dvojice | Obnovená energia |
|---|---:|---:|---:|---:|---:|
| Kontrola bez komb | 631 | 405 | 1 036 | 0 | 0 |
| A iba energia | 664 | 441 | 1 105 | 3 538 | 3 538 |
| B iba účinky | 640 | 412 | 1 052 | 3 491 | 0 |
| P energia a účinky dvojíc bez trojíc | 674 | 453 | 1 127 | 3 576 | 3 576 |
| C energia a účinky vrátane trojíc | 674 | 453 | 1 127 | 3 574 | 3 574 |

- [Hlavná vzorka](trials.json) má 120 zostáv × 2 bossov × 4 semená × 2 stratégie × 5 variantov, spolu 9 600 bojov. Plné HP, päť energií, deväť základných kariet I, bežné rozdanie piatich. Zostavy sú zoradené podľa identifikátora. Ide o samostatné štandardizované súboje B7 s pôvodným cielením. Nezahŕňajú predošlé straty, odmeny, experimentálne presmerovanie ani iných bossov. Preto ich neporovnávaj priamo s meraním B8.5.2.
- Pôvodný začiatočník a priemerný hráč nevyhľadávajú recepty. Náhľad rozhodnutia nezahŕňa budúce bonusy. Odhalenie vrchných kariet sa testuje v dostupnej informácii, stratégie túto informáciu nevyužívajú. Audit budúcnosti zoraďuje viditeľné karty od najlacnejšej. V A sa eviduje rozpoznanie tajnej kombinácie bez jej efektu. C a P majú identické výsledky aj počty akcií v každom boji bez trojice.
- [Cielené situácie](directed.mjs) používajú upravenú ruku, zdravie, štíty a stav kola. Pri každej dvojici sa porovnáva konkrétny výsledok C oproti A, pri trojici C oproti P. Testujú účinky vrátane podmienených reakcií, nie všetky súbehy. Druhá šanca zachráni pri zásahu na 1 HP, po následnej pasívke môže zostať viac.
- [Znalosť receptu](discovery.json) má 10 vhodných zostáv × 2 bossov × 20 iných semien × 2 režimy P a C, spolu 800 bojov. Priemerná stratégia v oboch režimoch skúsi presné poradie pri prvej kompletnej zaplatiteľnej ruke na začiatku ťahu. Berie prvý legálny cieľ. Inak hrá bežne. Z 233 začatých postupov dokončila 232. Kontrola P rozlišuje účinok trojice od samotného poradia. Druhá šanca sa v C pripravila 34-krát, smrteľný zásah nezachytila ani raz. Zvážiť ochranu do prvého smrteľného zásahu počas dvoch kôl a zmerať samostatne.
- [Výmeny](swap-impact.json) sú samostatná kontrola B5. Každá z 120 zostáv má deväť možných kandidátov na výmenu za dodatočnú kartu rovnakého hrdinu. Predpokladáme pokračujúci tím po výhre, oprávnenie na okamžitú voľbu a základný balík. Zo 1 080 prípadov 180 blokuje strata posledného útoku. Z 900 povolených výmen 375 zachová všetky dvojice aktuálneho tímu, 450 zruší jednu, 75 dve. V 25 prípadoch sa stratí aj tajná kombinácia. Bez náhradných pravidiel v celom katalógu stráca každá vyradená základná karta tri väzby a jednu tajnú. Návrh ukázať iba objavené straty, pri neobjavených nič neprezradiť. Pri Hex zakázať nahradenie Zápisu do knihy Dodatkom, kým chýba iný zdroj kliatby.

## Počty podľa receptu

Aktivácia znamená dokončenie postupu. Podmienený účinok nemusí vždy pomôcť. V C má každá dvojica 128 vhodných bojov a každá trojica 16. Dvojice sa môžu zopakovať v ďalších ťahoch. Celkovo bolo 11 tajných aktivácií zo 160 bojov s vhodnou zostavou.

| Názov | Aktivácie C | Boje aspoň s jednou aktiváciou |
|---|---:|---:|
| Časový štít | 72 | 47 | 
| Časovaná explózia | 23 | 18 | 
| Druhý dych | 63 | 53 | 
| Výhľad do budúcnosti | 52 | 38 | 
| Premlčacia lehota | 36 | 27 | 
| Prvá sekunda | 74 | 49 | 
| Štvrtý výboj | 124 | 79 | 
| Odložená splátka | 58 | 42 | 
| Trhlina v čase | 64 | 50 | 
| Ohnivá hradba | 88 | 60 | 
| Zdravotná poistka | 97 | 59 | 
| Padajúca hviezda | 150 | 81 | 
| Ochranná pečať | 52 | 34 | 
| Slnečný úder | 124 | 55 | 
| Uzemnenie | 88 | 61 | 
| Spoločný front | 104 | 70 | 
| Útok z tieňa | 87 | 68 | 
| Vriace sérum | 20 | 17 | 
| Chyba v predpovedi | 76 | 54 | 
| Prekliaty plameň | 45 | 28 | 
| Fénixove krídla | 156 | 74 | 
| Skrat | 124 | 74 | 
| Bezpečné spojenie | 68 | 44 | 
| Slepé miesto | 53 | 37 | 
| Presná diagnóza | 53 | 39 | 
| Protijed | 42 | 27 | 
| Záchranné krídla | 40 | 33 | 
| Vodivosť | 40 | 36 | 
| Zacelená sieť | 48 | 42 | 
| Tichá záchrana | 106 | 67 | 
| Neodvratný osud | 34 | 31 | 
| Ranná vízia | 266 | 100 | 
| Búrkový radar | 49 | 37 | 
| Hviezdna sieť | 89 | 62 | 
| Dvojitá predpoveď | 18 | 18 | 
| Svetelné putá | 65 | 46 | 
| Hromová pečať | 55 | 47 | 
| Zdieľané putá | 63 | 48 | 
| Rozsudok | 75 | 51 | 
| Polárna žiara | 123 | 71 | 
| Žiarivý pulz | 161 | 87 | 
| Zatmenie | 92 | 58 | 
| Rozvodná sieť | 115 | 77 | 
| Bleskový rez | 104 | 70 | 
| Úniková cesta | 38 | 35 | 

| Názov | Aktivácie C | Boje aspoň s jednou aktiváciou | Pri znalosti / 40 |
|---|---:|---:|---:|
| Posledná minúta | 2 | 2 | 20 |
| Koniec času | 0 | 0 | 11 |
| Audit budúcnosti | 2 | 2 | 24 |
| Živý hromozvod | 0 | 0 | 23 |
| Chyba v matrici | 0 | 0 | 25 |
| Druhá šanca | 2 | 2 | 34 |
| Čierny blesk | 0 | 0 | 16 |
| Úkryt pred úsvitom | 2 | 2 | 30 |
| Súhvezdie dýk | 0 | 0 | 25 |
| Ranná infúzia | 3 | 3 | 24 |

## Reprodukcia z koreňa repozitára

```sh
export B4_MODELS=docs/simulations/b4/v21
d=docs/simulations/b8-campaign
node --test "$d"/{combos,secret,synergy}.test.mjs
node "$d/trials.mjs" > /tmp/trials-check.json && cmp /tmp/trials-check.json "$d/trials.json"
node "$d/discovery.mjs" > /tmp/discovery-check.json && cmp /tmp/discovery-check.json "$d/discovery.json"
node "$d/swap-impact.mjs" > /tmp/swap-check.json && cmp /tmp/swap-check.json "$d/swap-impact.json"
```
