# BD37 · Päť zastavení na Nadčasoch

[Presné vstupy, prvé tri straty HP a výsledky](inbox-4.json). Reprodukcia všetkých 168 ciest potvrdila päť zastavení po šiestich prehrách na Inboxe. Všetky mali jedinú dostupnú trojicu Chronos (21–23 HP), Elixir (34), Oracle (30). Aegis aj Ember padli u Keepera. Z ostatných ciest mali túto istú zostavu len dve, obe s prvou záchranou Oracle na seede 50003, a obe prešli na tretí pokus. Vo zvyšných 161 prípadoch sa cesta na Inboxe nezastavila. Malá skupina sa delí o seedy aj karty. Nie je to dôkaz, že príčinou je samotná trojica. Náhrada vyradeným hrdinom by bola nelegálna.

|Seed a cesta|HP Chronosa|Výmena 5. karty|Obrana|Expert|Prvá vlna −2|Spam −1|Energia|Obnova|
|---|---:|---|---|---|---|---|---|---|
|50003 Elixir stála|23|2|1,3,4,5|1,2,4|2,3,5|–|2,3,5|2|
|50001 Elixir striedaná|22|–|1,4|4|2|–|5|–|
|50002 Elixir striedaná|22|3,5|1,4,6|1,2|5|–|–|2|
|50002 Oracle striedaná|22|2|6|2,4|2,3,5|–|3,5|2,5|
|50003 Elixir striedaná|21|2,5|–|1,2,6|3,5|–|–|–|
|Výhry z 30| |6|10|11|10|0|6|4|

Čísla v bunkách sú pôvodné poradové čísla pokusov, ktoré po zmene vyhrali. Každý z 30 neúspešných a šiestich porovnávacích vstupov sa testuje samostatne v ôsmich verziách, teda 288 súbojov. D5 musí presne zopakovať pôvodný záznam. Varianty nezmenia nasledujúci pokus. Skúška zachováva RNG, zostavu a množinu kariet. Výmena piatej karty za vrch balíka po prípadnej pomoci upraví aj pevnú úvodnú ruku. Nevyberá kartu podľa budúcnosti.

- Zmena ruky pomohla v štyroch skupinách, v 50001 nestačila ani raz. Dôležitý je aj postup hráča. `expert` je existujúca politika hráča s vyhodnotením ďalšej dostupnej akcie, nikdy inteligencia bossa. Obranná politika zlyhala na oboch kontrolných víťazstvách.
- Skúšobné zníženie Duplicitných správ pri každej vlne o dva body pred škálovaním pomohlo na všetkých piatich trasách. Zníženie príplatku za zostávajúci spam z troch na dva neprinieslo výhru. Kombinácia spamu a plošného zásahu môže stále bolieť. Napríklad 50003 Elixir stála pri prvom pokuse stratila 11, 33 a 20 HP v prvých troch reakciách.
- Extra energia na začiatku odvety alebo obnova do štyroch HP navyše po pôvodnej pomoci pomohli každej možnosti na troch trasách. Obe úpravy zároveň stratili obe kontrolné víťazstvá pri tých istých vstupoch, lebo automat zmenil rozhodnutia.

**Najprv preveriť hrateľnosť zostavy bez Aegis a Ember a pochopenie zahadzovania spamu.** Potom otestovať dobrovoľnú výmenu jednej karty a samostatne miernejšiu vlnu na ďalších seedoch. Zmeny existujú výhradne v procese `inbox-lab.mjs`. Klient B11 v tejto verzii končí prvým avízom.
