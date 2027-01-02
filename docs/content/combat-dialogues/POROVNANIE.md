# BD28 · Párované súboje na troch obťažnostiach

[Údaje po bossoch](contracts.json) · [Štýly hráča](STYLY.md) · [Rozhodovanie](MAPA.md)

## Celé cesty s pôvodným správaním D5

Rovnakých 168 štartov na režim, 12 seedov × 7 záchran × stála alebo striedaná zostava. Výber B10 s offsetom 40 000. Celkom 8 719 pokusov vrátane odvety. Pozor na rozdiel medzi počtom víťazstiev a počtom dokončených ciest.

|Režim B10|HP / sila|Pokusy|Odvety|Limity|Dokončené cesty|
|---|---:|---:|---:|---:|---:|
|Home Office (home)|90 / 85 %|2 562|42|0|168/168|
|Pracovný deň (day)|100 / 100 %|2 906|386|1|168/168|
|Nadčasy (extra2)|103 / 105 %|3 251|791|0|162/168|

Použitý je priamo obal B10 s celočíselným zaokrúhľovaním, absolútnymi prahmi a úpravou celkového zdravia Architekta až vo finále. Home Office násobí nepovinnú šancu a prah presmerovania 0,8, pomoc po prehre je 6 HP a po výhre do 2 HP. Pracovný deň dáva pri liečivej pomoci 4 HP. Nadčasy majú +3 % HP a +5 % sily, násobia šancu 1,15, posúvajú C2 o ťah a pomoc je 2 HP. Priame účinky mimo avíza nemusia mať násobiteľ. Výsledok nemožno pripísať samotným percentám HP.

## Kontrolované prvé pokusy

Z desiatich skupín vstupov v každom režime sme pre každý dostupný prvý pokus štyrikrát spustili skutočnú funkciu `duel`. Zhodná uložená zostava, štartovné HP, ruka, balík, energia a RNG vnútri každého štvorčlenného porovnania. Kontrola musí zreprodukovať aj záznam pôvodného súboja. Neskorší vývoj rozdania sa môže líšiť v dôsledku zásahov. Medzi obťažnosťami je spoločný štart cesty, ďalší postup vrátane zloženia tímu už môže byť rozdielny. Na všetkých troch sa stretlo 1 026 spoločných dvojíc cesta a boss. Chýbajúce vstupy sa nedopĺňali.

**3 126 vstupov × 4 = 12 504 simulovaných bojov.** D5 je kontrolné prehratie. Tri alternatívy menia iba nepovinné hody podľa [BD25](STYLY.md). Zmenené výsledky sa neprenášajú do ďalšej bitky. Tieto počty sa nesčítavajú s prirodzenou kampaňou ako nové nezávislé rozdania.

|Režim|Vstupy|Výhry D5|Osobnosť|Mierna|Silná|Silná získané / stratené|Iné sekvencie pri silnej|
|---|---:|---:|---:|---:|---:|---:|---:|
|Home Office|1050|1032|1034|1034|1032|2 / 2|197|
|Pracovný deň|1050|884|901|900|897|27 / 14|230|
|Nadčasy|1026|725|752|749|757|38 / 6|181|

Výhry hráča v poradí D5 / osobnosť / mierna / silná. Prvé dva režimy majú po 70 vstupov na bossa. Posledný stĺpec je menovateľ pre Nadčasy.

|Boss|Home Office|Pracovný deň|Nadčasy|N|
|---|---:|---:|---:|---:|
|hydra|70/70/70/70|70/70/70/70|70/70/70/70|70|
|keeper|70/70/70/70|47/57/57/57|45/50/50/50|70|
|inbox|67/67/67/67|46/46/46/45|26/26/23/29|70|
|dashboard|70/70/70/70|61/70/70/70|48/65/65/65|68|
|query|70/70/70/70|61/61/61/61|46/49/49/49|68|
|sas|70/70/70/70|63/63/63/63|60/60/60/60|68|
|meeting|70/70/70/70|63/55/55/55|43/43/43/43|68|
|firewall|69/69/69/69|61/64/64/64|58/58/57/58|68|
|auditor|69/69/69/69|59/58/58/57|45/45/45/45|68|
|kpi|70/70/70/70|64/66/66/66|46/46/47/48|68|
|archivist|70/70/70/70|70/70/70/70|68/68/68/68|68|
|replica|70/70/70/70|65/65/65/65|54/56/56/56|68|
|admin|70/70/70/70|59/59/59/59|42/41/41/41|68|
|hallucination|65/65/65/63|52/54/53/52|42/42/42/42|68|
|architect|62/64/64/64|43/43/43/43|32/33/33/33|68|

Najväčšia zmena nastala pri Dashboarde na Nadčasoch, z 48 na 65 zo 68 už pri samotnej preferencii. Keeper na Pracovnom dni stúpol zo 47 na 57 a Meeting klesol zo 63 na 55. Pri týchto troch najprv oddeliť vplyv frekvencie konkrétnej obmeny od reakcie na obranu. Silnejšia reakcia môže hráčovi pomôcť. Príbuzné trasy zdieľajú prvé rozdania, preto tieto rozdiely nemožno preniesť na pravdepodobnosť výhry ľudí. Aktívne pravidlá ponechať bez zmeny.
