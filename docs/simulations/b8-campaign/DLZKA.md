# B8.5.8 · Dĺžka kampane

Schválený dizajnový cieľ je 15 bossov a 4 až 6 hodín prvého úspešného prejdenia. Hrateľný klient sa nemení. Pracovné mechaniky piatich bossov sú určené výhradne na porovnanie tempa pred diskusiou.

## Rovnaké podmienky pre tri dĺžky

Desať semien × sedem prvých záchran × dve stratégie zostavy dáva 140 vstupov do každého variantu. Úvodných sedem súbojov je spoločných, zdieľané úseky sa neprepočítavajú zbytočne. Výsledných 420 trás nie je nezávislou vzorkou hráčov. Do priameho porovnania vstupuje len 94 trojíc, ktoré dokončili všetky verzie bez limitu. Výber zvýhodňuje priechodnejšie trasy a striedanie zostáv.

| Bossovia | Dokončené bez dosiahnutia limitu / 140 | Medián ťahov | Medián opakovaní | Priemer zostáv po 7. výhre | Priemer rôznych použitých odmenových kariet |
|---|---:|---:|---:|---:|---:|
| 10 | 115 | 116,5 | 2 | 2,38 | 2,84 |
| 12 | 133 | 166 | 4 | 3,20 | 3,10 |
| 15 | 126 | 238,5 | 7 | 4,38 | 3,20 |

Pri desiatich bossoch zastavila Hallucination 25 trás. Pri dvanástich dosiahlo limit 7 trás a pri pätnástich 14. Tieto po opakovaní došli do konca. Všetkých 35 pokusov s limitom 120 ťahov pochádzalo z dvoch semien. Pri KPI na semene 10003 Aegis, Chronos a Elixir v záverečných kolách chránili tím bez úbytku HP bossa. Pri Architektovi na 10004 zostali po páde Chronosa Elixir a Aurora, boss mal v posledných troch kolách 34 HP. Overiť patové situácie s ľuďmi. Nie je to dôkaz neporaziteľnosti bossa.

Zranenia sa kumulujú. Priemerný počet pádov hrdinov vo víťazných bojoch za celú trasu bol 7,73 / 8,48 / 9,03. Počítame aj opakovaný pád toho istého hrdinu. Zostavy a použité karty rátame len vo víťazných bojoch. Pri 15 bossoch zostalo po siedmej výhre osem stretnutí. V 61 porovnateľných rotujúcich prípadoch priemerne 5,18 rôznych trojíc, 2,74 účasti poslednej posily a 9,93 hrdinu za celú kampaň. V 33 konzervatívnych prípadoch 2,91 trojice, 0 účastí poslednej posily a 5,09 hrdinu. Posledné dve postavy záchrannej trasy sú v pevnom poradí výberu nízko, preto je výsledok čiastočne daný samotným pravidlom bota.

## Časový model

Predpokladáme 5 minút na úvod a záver spolu, 1,5 minúty príbehu a 2 minúty prípravy, odmien a kuchynky na bossa, 30 sekúnd na prípravu každého opakovania. Čas ťahu zahŕňa premýšľanie, karty, animácie aj odpoveď bossa. Žiadne z týchto trvaní zatiaľ nie je zmerané na telefóne. Mediány času sa počítajú po celých trasách, zaokrúhlené na minúty.

| Bossovia | 45 s za ťah | 60 s za ťah | 75 s za ťah | V cieli pri 60 s |
|---|---:|---:|---:|---:|
| 10 | 2 h 08 | 2 h 37 | 3 h 06 | 0/94 |
| 12 | 2 h 53 | 3 h 35 | 4 h 16 | 25/94 |
| 15 | 4 h 00 | 5 h 00 | 6 h 00 | 89/94 |

Pri 15 bossoch je cieľ dosiahnuteľný v tomto modeli. Zmerať čas celého ťahu na mobile pred ladením HP. Nenaťahovať animácie kvôli dosiahnutiu časového cieľa.

## Rozsah a obmedzenia

- Hydra a Keeper idú cez pôvodnú cestu B7 a kontrolné stratégie. Od tretieho boja používa experiment B7 vstupy a prechody existujúcich bossov, V3 s piatimi energiami od štvrtého boja a vrátením za 45 základných dvojíc najviac dvakrát za ťah. Bez osobitných efektov dvojíc, tajných trojíc, nových 30 receptov, fragmentov a experimentálnych presmerovaní. Nepredstavuje plný variant D. Model B5 dáva prednosť novým kartám pred II a používa ich ako výmenu, zachováva zdroj kliatby. Ukladanie vlastníctva mimo balíka sa nesimuluje.
- Po každej výhre obnova cez pravidlá B5, po prvých siedmich záchrana jednej postavy. Pri výpočte obnovy po desiatom boji sa používa posledný podporovaný index, ktorý slúži iba ako metadáta. Kuchynka vždy plne lieči po každom treťom nefinálnom boji. Pri zmene dĺžky sa preto mení aj poloha odpočinku voči konkrétnym bossom. Počas opakovaní sa nezískava ďalšia odmena.
- Od Inboxu maximálne šesť pokusov, strieda sa priemerná hra, obrana a expertný výber, neskôr aj revízia tímu. Nasadenie má pevné preferencie alebo od ôsmeho boja prvý pokus uprednostní menej hrané postavy. Rozdania sú deterministické podľa semena a identity bossa. Pri odlišných tímoch a kartách sa líši obsah ruky. Limity 120 ťahov a 1 024 akcií vedú k opakovaniu a označeniu celej trasy v poli stalls.

## Päť pracovných modelov

Všetky používajú spoločný vzor jednoduchý zásah 15, plošný 7 a jednoduchý 15. Pod polovicou HP pridávajú 2. Ide o pracovné hodnoty bez schváleného finálneho balansu. Výsledky sú zo všetkých 140 trás verzie 15, prvé pokusy.

| Pozícia | Boss | HP | Skúšané pravidlo | Výhry | Medián ťahov |
|---|---|---:|---|---:|---:|
| 8 | Firewall Guardian | 158 | V nepárnych kolách nastaví štít na 7, v párnych na 0. | 88 | 8 |
| 10 | The Archivist | 162 | Na jedno kolo zamkne posledné dve použité bežné karty. | 52 | 10 |
| 11 | KPI Devourer | 166 | Pri menej než troch zahraných akciách zosilní zásah o 4. | 97 | 10 |
| 12 | The Replicator | 170 | Pridá polovicu poslednej zaznamenanej priamej hodnoty, najviac 5. | 80 | 9 |
| 13 | System Administrator | 174 | Od druhého kola strieda mínus jednu energiu a rozdanie štyroch kariet. | 70 | 9 |

Desať zachováva pôvodné poradie. Dvanásť vkladá Firewall pred Auditora a Archivára za neho. Pätnásť pridáva aj zostávajúcich troch pred Hallucination a Architekta. Ako prvý sa má prerokovať Firewall.

## Reprodukcia

```sh
export B4_MODELS=docs/simulations/b4/v21
d=docs/simulations/b8-campaign
node "$d/length.mjs" 1 2 3 4 47 10001 10002 10003 10004 10005 > /tmp/length-check.json
node "$d/duration.mjs"
node --test "$d/length.test.mjs"
LENGTH_TRACE=1 node "$d/length.mjs" 10003 10004 >/dev/null
```

[Trasy a jednotlivé pokusy](length.json) obsahujú pôvodné identifikátory bossov. Pole fights má poradie identifikátor, počet ťahov, výhra 1 alebo 0, počet vyradených na konci pokusu.
