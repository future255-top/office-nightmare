# B8.2h · Sedem štýlov v celej kampani

**Štvrtý boss rozdelil stratégie najviac.** Z rovnakých 698 vstupov do Dashboardu prešiel obranca 677, priemerná stratégia 186 a začiatočník ani útočník žiadny. Naopak, po siedmom boji sa výhry znovu prudko znížili. Z 230 nedokončených kontrolných trás zastavil 162 deviaty boss. Na finále sa dostali vybrané tímy, ktoré už zvládli tieto prekážky.

## Celá cesta bez prehry

100 rozdaní × 7 prvých záchran pre každý štýl. Po prvej prehre sa táto cesta končí. Všetky bežné odmeny aj kuchynky platia. Bez účinkov fragmentov a bez zbierania z výziev. Prvý boj sa medzi trasami s rovnakým štýlom a rozdaním opakuje. 700 prípadov preto neznamená 700 nezávislých rozdaní.

| Štýl | Dokončené z 350 (1 – 50) | Z 350 (10 001 – 10 050) | Spolu zo 700 | Priemer ťahov dokončenej cesty |
|---|---:|---:|---:|---:|
| Začiatočník | 0 | 0 | 0 | — |
| Útočník | 0 | 0 | 0 | — |
| Obranca | 102 | 112 | 214 | 153,8 |
| Priemerný | 3 | 0 | 3 | 132,3 |
| Skúsený | 24 | 0 | 24 | 104,0 |
| Expert | 5 | 12 | 17 | 99,5 |
| Experimentátor | 10 | 3 | 13 | 134,8 |

Na ceste s vlastnými výsledkami je 22 043 súbojov. Druhá vzorka výrazne mení poradie niektorých štýlov. Obranca spravidla potrebuje dlhšiu kampaň. Skúsený a expert hodnotia aj druhú akciu s rôznou šírkou výberu, expert berie do úvahy aj neskoršie horenie, dlh a náboj. Názvy označujú naprogramované taktiky. Žiadny variant nepozná poradie budúcich kariet. Experimentátor hrá na Hydre priemernou taktikou a pri ďalších bojoch uprednostňuje zmenu tímu.

## Tá istá situácia pred rozhodnutím

Kontrolný priechod začína priemernou taktikou. Po prehre môže skúsiť iné rozhodnutia aj revíziu zostavy podľa [presného poradia](paths.mjs). Proti Keeperovi sú najviac tri pokusy, od Inboxu šesť. Bez zmeny vstupov podľa budúceho výsledku. Z 10 401 pokusov bolo 3 760 opakovaní. Kontrolu dokončilo 254 a 216 ciest v dvoch vzorkách. Neprekročenie prekážky v tomto rozpočte nepreukazuje neriešiteľnosť.

Pri každom dosiahnutom vstupe od Inboxu odbočí sedem prvých pokusov. Prvých šesť má rovnaké zdravie, odmenu, tím aj rozdanie. Posledný stĺpec môže zmeniť tím a tým aj balík, zdravie alebo odmenu. Výsledok odbočky neurčuje ďalší vstup.

| Boss | Vstupy | Začiatočník | Útok | Obrana | Priemer | Skúsený | Expert | Experiment |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Inbox | 700 | 568 | 349 | 682 | 495 | 651 | 652 | 490 |
| Dashboard | 698 | 0 | 0 | 677 | 186 | 325 | 343 | 54 |
| Query | 695 | 453 | 301 | 667 | 483 | 533 | 530 | 551 |
| SAS | 684 | 392 | 267 | 616 | 404 | 451 | 457 | 596 |
| Meeting | 681 | 667 | 659 | 681 | 681 | 681 | 681 | 681 |
| Auditor | 681 | 123 | 35 | 403 | 181 | 340 | 353 | 460 |
| Hallucination | 632 | 33 | 130 | 425 | 295 | 321 | 287 | 266 |
| Corporate | 470 | 430 | 295 | 454 | 431 | 437 | 427 | 385 |

Napríklad na rozdaní 1 s prvou záchranou Elixir majú Aegis, Ember a Chronos pred Dashboardom 48, 28 a 32 HP. Začiatočník končí prehrou v 11. ťahu, obranca výhrou v 12. a priemer výhrou v 18. [Ďalšie príklady](results.json) sú pod kľúčom examples. Pre Hydru a Keepera pozri aj [predchádzajúce párované merania](../../AUDIT_21.md#b81f--prvý-pokus-proti-keeperovi). V21 pripúšťa pri Keeperovi okrem pôvodnej trojice len Elixir. Na zvyšných šiestich trasách sa preto prvá posila môže zapojiť až proti Inboxu.

## Dĺžka, zranenia a voľby

V 36 687 párovaných bojoch od tretieho bossa nebol žiadny nedokončený pokus. Analýzy sa prekrývajú, ich počty sa nesčítavajú ako nezávislé hry. Z 1 786 182 rozhodnutí o bežných akciách bolo 425 835 bez dostupnej karty či ulti a 131 079 s jediným kľúčom bez ohľadu na počet cieľov. Koniec ťahu po vyčerpaní energie je bežná súčasť hry. Na koncoch ťahov ostalo spolu 58 396 jednotiek energie. Špeciálne voľby sú vedené zvlášť.

[Detaily](skills.json) obsahujú aj počty ponúk, zahraní, aktivácií pasívnych schopností, účastí hrdinov, úvodné HP a načasovanie ulti. Príležitosť na prvú ulti nastala vo všetkých 36 687 bojoch, nevyužitá ostala v 5 191. Po 31 496 použitiach by v 31 223 súbojoch zaplatená energia znovu pokryla 6/6. V 31 222 existoval aj ďalší platný krok s potrebnou energiou, z toho v 31 108 pred posledným ťahom. Druhú ulti nikto nezahral. Účinok variantu na výhry zostáva otvorený.

[Výsledky](results.json) obsahujú pre každý boj a štýl súčty ťahov, akcií, HP, vyradení a víťazstiev bez strát. winHP, winFallen a winTurns delíme výhrami, ostatné súčty počtom pokusov. better a worse počítajú zmeny výsledku oproti priemeru v oboch smeroch. Čas v ťahoch nehovorí, koľko minút hrá človek.

## Zopakovanie

Z koreňa repozitára v Node.js. Do nového pracovného adresára sa ukladajú celé vstupy a výsledky. Pri prerušení zopakovať batch so zhodnou verziou. Pre súbeh spustiť napríklad šesť procesov s argumentmi 0 6 až 5 6 za cestou k adresáru. Adresár nepatrí do commitu.

```sh
export B4_MODELS=docs/simulations/b4/v21
p=docs/simulations/b8-campaign
node "$p/results.mjs" batch /tmp/b8-campaign
node "$p/results.mjs" report /tmp/b8-campaign
node "$p/results.mjs" teams /tmp/b8-campaign > /tmp/teams.json
node "$p/measure.mjs" 0 1
```

[Register](index.json) má pre každý index od nuly dvojicu rozdanie/záchrana, SHA-256 celého výsledku, počet kontrolných pokusov a počet prekonaných bossov v poradí štýlov. Porovnaj register po reprodukcii. Funkcia measure(seed,rescue,{trace:true}) vráti aj kroky odbočiek a záznam kontroly. Podrobnosti o jednotlivých zostavách a ulti dáva príkaz teams. Model je izolovaný od hráčskeho profilu a od nasadenej verzie.
