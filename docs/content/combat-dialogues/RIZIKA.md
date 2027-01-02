# BD24 · Varovné situácie pri D5

Počty pokusov s aspoň jedným výskytom. [Súhrn](risks.json) vrátane počtu hodnotených avíz. Ide o pracovné filtre pre hráčsky test. Samy nemerajú emócie človeka.

| Boss | Boje | Sústredenie | Skorý pád | Zmena po bloku | Nápor | Slabá odpoveď | Slučka | Rovnaká prehra |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| hydra | 336 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| keeper | 461 | 0 | 0 | 88 | 8 | 0 | 0 | 0 |
| inbox | 430 | 0 | 0 | 77 | 132 | 2 | 0 | 0 |
| dashboard | 368 | 0 | 0 | 123 | 26 | 0 | 0 | 0 |
| query | 362 | 0 | 0 | 111 | 19 | 2 | 0 | 0 |
| sas | 354 | 0 | 0 | 10 | 7 | 0 | 0 | 0 |
| meeting | 348 | 161 | 0 | 72 | 165 | 4 | 0 | 0 |
| firewall | 386 | 26 | 2 | 95 | 159 | 3 | 8 | 0 |
| auditor | 404 | 0 | 0 | 43 | 53 | 2 | 0 | 2 |
| kpi | 366 | 59 | 0 | 134 | 112 | 0 | 11 | 0 |
| archivist | 336 | 14 | 0 | 147 | 18 | 7 | 0 | 0 |
| replica | 358 | 14 | 0 | 44 | 126 | 6 | 0 | 0 |
| admin | 378 | 20 | 0 | 219 | 105 | 0 | 0 | 0 |
| hallucination | 411 | 52 | 0 | 72 | 142 | 7 | 0 | 0 |
| architect | 519 | 35 | 21 | 21 | 201 | 26 | 2 | 6 |

- Sústredenie znamená tri po sebe idúce zásahy na jediný rovnaký slot s kladnou silou pri viac ako jednom živom. Skorý pád je vyradenie v prvých dvoch ťahoch. Zmena po bloku sleduje aktívne presmerovanie pri avíze bezprostredne po úplnom bloku na aspoň jednom cieli. Spoluúčasť nedokazuje príčinu ani podvádzanie.
- Nápor je strata aspoň 40 % súčtu maxím pôvodnej trojice v dvoch susedných zásahoch po štítoch, pred započítaním obnovy. Slabá odpoveď znamená stratu HP bez rozpoznanej obrany, hojenia, práce s energiou alebo kartami či ulti medzi úvodnými legálnymi možnosťami mimo čakajúcej voľby. Prísnejšia sonda bez jediného legálneho ťahu s následnou stratou nenašla výskyt. Ani jedna sonda nevylučuje protihru cez útok alebo skoršiu prípravu. Záverečný protokol nemá rovnaký zoznam legálnych ťahov.
- Slučka vyžaduje osem ťahov tej istej fázy s nezmeneným počtom živých, čistou stratou bossa najviac 5 a minimálne štyrmi oknami s absorbovaním zásahu alebo čistou obnovou HP hrdinu. Pôvodný filter iba cez štíty minul liečenie Elixir. Po doplnení obnovy overiť na ďalšej vzorke. Rovnaká prehra vyžaduje dva po sebe neúspešné pokusy s rovnakou poslednou akciou a rozdielom nanajvýš jeden ťah.
- V 50 130 vyhodnoteniach pred protokolom sa posledné sily po všetkých zmenách pred koncom ťahu zhodovali s výsledkom na každom cieli. Prvé avízo môže hráč legálne zmeniť. Táto skúška neoveruje text klienta.
- **Elixir 50003**. Štvrtý pokus, stála zostava, Architekt. Na začiatku 100. a 120. ťahu mal 118 a 112 interných HP. Na konci 120. ťahu podľa B10 111. Pri poistke sme napočítali 96 prekrývajúcich sa okien, pri diagnostickom víťazstve za 193 ťahov 141. Odporúčam preveriť dobrovoľnú zmenu zostavy po opakovaných oknách. Poistku simulátora neprenášať do klienta.
