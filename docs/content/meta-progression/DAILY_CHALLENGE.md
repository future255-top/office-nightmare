# Denná výzva

Nový deň začína o polnoci UTC. V Bratislave sa tým mení výzva o 01.00 v zime a o 02.00 v lete. Kľúč day-1/verzia/RRRR-MM-DD obsahuje verziu generátora aj hry. Pri vstupe ulož dátum, verziu a začatý pokus. Po polnoci dokonči starý pokus pod jeho pôvodným dňom. Nový pokus používa aktuálny deň. Lokálny čas nie je autoritatívny, zmena hodín nemá sankciu.

[Generátor](daily.mjs) používa celočíselný deň od epochy UTC, stabilné posuny podľa verzie a 32-bitový FNV-1a pre vetvy III. Žiadne volania Math.random. Rotácia má 15 bossov v poradí D4, 16 zostáv a 7 pravidiel. Dĺžky sú po dvojiciach nesúdeliteľné. Rovnaká trojica parametrov sa vráti po 1 680 dňoch. Odlišné vetvy môžu ďalej meniť zadanie. Všetci začínajú na Home Office s deviatimi základnými kartami III. Používa sa rovnaká výbava bez ohľadu na stav zbierok. Do enginu odovzdaj aj seed pre rozdanie.

Balík používa CH-26, CH-29 a CH-31 až CH-35. Obmedzenia nevyžadujú konkrétnu odmenovú kartu ani príbehovú schopnosť. Všetky zostavy majú aspoň tri dostupné kombinácie. Obťažnosť konkrétnych dní čaká na simuláciu, zvlášť tri ulti pri krátkych bojoch.

Kontrolný príklad pre v2.0 na 2028-02-29 má seed 2038459106, KPI, Ember, Nexus, Volt a CH-31. Testuje sa 1 096 dní. Pri zmene poradia katalógu alebo pravidiel zvýš verziu, zachovaj pôvodný generátor pre opakované čítanie starých záznamov. Výhra sa ráta najviac raz za dátum pre úspech, všetky pokusy majú samostatné záznamy. Bez servera a rebríčka.
