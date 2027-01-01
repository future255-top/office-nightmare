# B8.5.16 · Kampaň s 15 bossmi

**Ponechať 15 bossov a schválených 240 HP.** Prvé dva problémy sú vyčerpaný tím pred prvou kuchynkou a rozhodujúci vplyv zacielenia vo štvrtom boji. Po deviatom boji náročnosť prudko klesá. [Agregované údaje](campaign15.json) sú z offline modelu. Hra v telefóne zostala bez zmeny.

## Prvý pokus vrátane prehier

| # | Boss | Výhry / vstupy | Úspešnosť | Medián ťahov | Všetky pokusy |
|---:|---|---:|---:|---:|---:|
| 1 | Excel Hydra | 840/840 | 100 % | 5 | 840 |
| 2 | Deadline Keeper | 630/840 | 75 % | 9,5 | 1428 |
| 3 | Inbox Overlord | 568/840 | 67,6 % | 12 | 1366 |
| 4 | Dashboard Colossus | 296/778 | 38 % | 11 | 1260 |
| 5 | Query Architect | 640/778 | 82,3 % | 9 | 930 |
| 6 | SAS Necromancer | 678/778 | 87,1 % | 8 | 878 |
| 7 | Meeting Puppeteer | 778/778 | 100 % | 8 | 778 |
| 8 | Firewall Guardian | 651/778 | 83,7 % | 8 | 905 |
| 9 | Grand Auditor | 546/778 | 70,2 % | 9 | 1079 |
| 10 | Archivár | 775/778 | 99,6 % | 8 | 781 |
| 11 | KPI Devourer | 772/778 | 99,2 % | 8 | 784 |
| 12 | Replikátor | 644/778 | 82,8 % | 9 | 912 |
| 13 | System Administrator | 716/778 | 92 % | 9 | 840 |
| 14 | Hallucination Engine | 663/778 | 85,2 % | 9 | 894 |
| 15 | Architekt | 475/778 | 61,1 % | 12 | 1148 |

Z 840 ciest skončilo 62 po šiestom pokuse na Inboxe. Z nich 42 malo seed 10005. Všetkých 778 zostávajúcich došlo do konca. Jeden pokus pred posilami u Architekta dosiahol limit 120 ťahov. Táto cesta uspela pri opakovaní a je vynechaná z časových odhadov.

## Čas vrátane opakovaní

777 dokončení bez limitu. Medián 182 ťahov a tri opakovania. 10. až 90. percentil je 153–211 ťahov a 1–7 opakovaní. Čas zahŕňa odhad 5 min na úvod a záver spolu, 90 s príbehu a 2 min prípravy na bossa a 30 s navyše za každé opakovanie. Ťah zahŕňa rozhodovanie, animácie aj odpoveď bossa. Čas na telefóne zatiaľ nepoznáme.

| Sekundy na ťah | 10. percentil v min | Medián v min | 90. percentil v min | Podiel v 4–6 h |
|---:|---:|---:|---:|---:|
| 30 | 134,5 | 150 | 166 | 0 % |
| 45 | 172,75 | 195,5 | 218,75 | 1,2 % |
| 60 | 211 | 241 | 271,5 | 52,8 % |
| 75 | 249,25 | 286,5 | 324,25 | 95,2 % |
| 90 | 287,5 | 332 | 377 | 77,2 % |

## Čo otestovať s hráčmi

1. Inbox. Po odstránení identických variantov rotácie ostalo 31 zablokovaných ciest. Na opakovanie sme pridali každému aktívnemu hrdinovi najviac 4 HP po jeho maximum, bez kumulácie. Do šiestich pokusov uspelo 23 z 31, pri +8 HP uspelo 25. Vyskúšať voliteľné +4 po prehre. Meranie končí Inboxom.
2. Dashboard. U 389 zostáv pri rovnakom vstupe zákaz priameho útoku na bossa počas dostupnosti kryštálov zmenil 148 prvých výhier na 389. Otestovať zrozumiteľnosť väzby kryštálov na bossa. Zachovať voľbu cieľa a vyhnúť sa zvýrazneniu karty.
3. Nechať oddych po Auditorovi. Pri KPI preveriť dôsledok ignorovania cieľa v druhej fáze. Pri Meetingu zistiť, či musí hráč reagovať na mechaniku. Zatiaľ nepridávať plošne HP.
4. Architekt. Z 957 vstupov do poslednej fázy sa 405 zmestilo do 4–6 ťahov. Medián 4, 90. percentil 13. Automat použil v každom z nich obe podporné karty. Preskúmať zdĺhavé konce a limit pred posilami.
5. Z 778 dokončení len 74 zaznamenalo tajnú trojicu. Automat ju cielene nevyhľadáva pri zahraní kariet. Otestovať nenápadnú stopu po boji. Striedanie zostáv zvýšilo medián počtu hrdinov vo víťazných bojoch z 5 na 10.

## Rozsah a obmedzenia

20 seedov × 7 prvých záchran × 2 stratégie zostavy (rotácia až od ôsmeho boja alebo stála priorita) × 3 varianty fragmentu (žiadny, Hydra alebo Keeper od tretieho boja). Rovnaké začiatky sa opakujú. 14 823 pokusov zahŕňa aj nedokončené cesty. Nejde o nezávislú vzorku ľudí. Štýly pokusov sú postupne priemerný, obranný, expert, priemerný, expert a útočný. Mení sa rozdanie a podľa možností zostava a výbava.

Model prenáša zdravie, záchrany a odmeny. Po 3., 6., 9. a 12. boji počíta s plnou obnovou. Tri aktívne karty na hrdinu, výmeny získaných kariet, pasívky, ulti, V3 bez prenosu (4 energie, od 4. boja 5, refundácie za kombinácie), 45 základných a 30 odmenových dvojíc, 10 tajných trojíc, Druhá šanca na dva ťahy. Štyri úrovne zacielenia, tlmené presmerovanie pri 7., 9. a 15. bossovi. Pamäť iba pri 14. a 15. mení hlášku bez učenia taktiky. Opravené počítanie pamäte pri textových identifikátoroch. Kartové ilúzie majú modelovanú úspešnosť rozpoznania 75 %, bez falošných hrdinov. Architekt používa spoločný model 192 HP s posunom o 48 HP pre prahy 144 a 96 a záver D s dvomi kartami a jednou pasívkou mimo aktívnej trojice.

Prototypy zjednodušujú niektoré odmenové efekty (napríklad interné ID 74 používa štít) a záver má samostatné pravidlá prerušovania bez všetkých vedľajších efektov kombinácií. Počítadlá kombinácií a ulti nezahŕňajú posledný protokol. Výber podpory závisí od seedu. Alternatívne fragmenty mimo vzorky, vedľajšie aktivity, nový plošný rast tlaku, réžia hlášok a skutočné trvanie animácií nie sú zmerané.

## Reprodukcia z koreňa vetvy v2-3d

```bash
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
node --test "$D"/*.test.mjs
for g in none hydra keeper; do
 for seed in 1 10001; do
   f="$work/route-$g-$seed"
   node "$D/campaign15.mjs" "$seed" 10 "$g" > "$f"
   node "$D/campaign15-probes.mjs" "$f" > "$f.probe"
 done
done
python3 "$D/campaign15-report.py" "$work"/route-*[0-9] > "$work/results.json"
diff "$D/campaign15.json" "$work/results.json"
```
