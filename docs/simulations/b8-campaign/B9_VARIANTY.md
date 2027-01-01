# B9.1a · Ako rastie náročnosť počas kampane

**Na ďalší test odporúčam C2.** Pri 75 sekundách na ťah dosiahlo 143 zo 164 dokončení cieľ 4–6 hodín. Všetci, ktorí prešli Inboxom, dokončili aj finále. Zo 164 vstupov do finále uspelo 83 hneď a 81 po opakovaní. Architekt zostáva na 240 HP s podporou D. [Údaje](balance.json) sú zo simulátora.

## Výsledok 1 008 ciest a 19 351 súbojov

Každý variant má rovnakých 168 štartov. Časy sú mediány dokončení v minútach podľa [pôvodného časového modelu](KAMPAN_15.md). Všetky časové limity mali nulový počet zásahov. Percentá hráčov sa z týchto údajov nedajú odvodiť.

| Variant | Dokončené | Opakovania (medián) | 60 s | 75 s | 90 s | V cieli pri 75 s |
|---|---:|---:|---:|---:|---:|---:|
| control | 150 | 3 | 240,0 | 285,2 | 330,5 | 147 |
| A | 164 | 2 | 227,8 | 270,0 | 312,2 | 147 |
| B | 125 | 7 | 297,0 | 356,2 | 415,5 | 67 |
| C | 162 | 5 | 269,5 | 321,8 | 374,0 | 128 |
| C2 | 164 | 5 | 256,0 | 305,0 | 354,0 | 143 |
| C3 | 164 | 5 | 255,0 | 303,9 | 352,8 | 139 |

Na 120 štartoch dokončených vo všetkých verziách sa čas pri C2 predĺžil oproti kontrole typicky o 11 minút a 45 sekúnd pri 75 s na ťah. Bez párovania sa porovnávajú rôzne skupiny úspešných tímov.

## Výhry na prvý pokus v percentách zo vstupov k bossovi

| Boss | Kontrola | A | B | C | C2 | C3 |
|---|---:|---:|---:|---:|---:|---:|
| 1. Hydra | 100,0 | 100,0 | 100,0 | 100,0 | 100,0 | 100,0 |
| 2. Keeper | 75,0 | 75,0 | 75,0 | 75,0 | 75,0 | 75,0 |
| 3. Inbox | 58,3 | 58,3 | 58,3 | 58,3 | 58,3 | 58,3 |
| 4. Dashboard | 34,7 | 85,4 | 85,4 | 85,4 | 85,4 | 85,4 |
| 5. Query | 88,0 | 87,8 | 87,8 | 87,8 | 87,8 | 87,8 |
| 6. SAS | 81,3 | 95,1 | 80,5 | 95,1 | 95,1 | 95,1 |
| 7. Meeting | 100,0 | 100,0 | 100,0 | 100,0 | 100,0 | 100,0 |
| 8. Firewall | 82,0 | 80,5 | 67,1 | 65,2 | 65,2 | 65,2 |
| 9. Auditor | 71,3 | 78,0 | 75,0 | 70,7 | 70,7 | 70,7 |
| 10. Archivár | 100,0 | 100,0 | 76,8 | 100,0 | 100,0 | 100,0 |
| 11. KPI | 100,0 | 99,4 | 16,5 | 81,7 | 81,7 | 81,7 |
| 12. Replikátor | 82,0 | 78,0 | 37,1 | 52,4 | 58,5 | 58,5 |
| 13. Administrátor | 92,7 | 91,5 | 35,9 | 56,1 | 60,4 | 60,4 |
| 14. Hallucination | 88,0 | 91,5 | 32,1 | 43,3 | 51,8 | 51,8 |
| 15. Architekt | 60,0 | 66,5 | 41,1 | 48,8 | 50,6 | 53,0 |

## Čo sa menilo

- Kontrola opakuje B8.5.16 na menšej vzorke. A pridáva pri každom opakovaní Inboxu najviac 4 HP na aktívneho hrdinu do maxima, bez kumulácie. Pri Dashboarde v 8 z 12 seedov model cieli najskôr na kryštály. Pri opakovaní to robí vždy. Takto modelujeme pochopenie nápovedy. Účinok grafiky treba overiť s ľuďmi.
- B, C, C2 a C3 preberajú obe zmeny A. B pridáva od prvého ťahu pevné poškodenie na zasiahnutý cieľ pred štítom. Od 6. po 15. boj sú hodnoty postupne 1, 3, 1, 0, 4, 5, 2, 4, 2, 1. Pri KPI sa zastavilo 32 ciest. Toto nastavenie neodporúčam.
- C od štvrtého ťahu pridáva po jednom bode až po strop. Pre boje 7 až 15 sú stropy 4, 2, 1, 0, 6, 3, 5, 3, 2. Skoršie boje a Archivár ostávajú bez dodatočného tlaku. Posledný protokol Architekta má vlastné pravidlá bez príplatku. Zostávajúce ciele, schopnosť učiť sa a HP bossov sa nemenia.
- C2 znižuje stropy v bojoch 12–14 na 2, 4, 2. C3 navyše znižuje strop u Architekta z 2 na 1. C3 získalo štyri prvé výhry navyše, ale finále vyžadovalo celkovo 278 pokusov oproti 271 v C2. Rozdiel je malý.

## Limity a ďalšie merania

Použili sme 12 seedov (1–6, 10001–10006), sedem prvých záchran, dva prístupy k rotácii a jeden z troch rovnomerne rozdelených variantov fragmentu na každú dvojicu seed a záchrana. Odlišné výsledky menia ďalšie vstupy. Prvé boje sa pri oboch rotáciách opakujú. Dve rôzne zablokované cesty C2 sú seed 2 s Elixir a Hydrou alebo Oracle a Keeperom. Každá sa počíta dvakrát. Overiť ponuku výmeny zostavy po opakovanej prehre. Pri Meetingu zistiť, prečo možno aj s tlakom spoľahlivo vyhrať. Archivár je oddychový. Pred potvrdením premerať Firewall, Replikátora a Hallucination na nových vstupoch, najmä čitateľnosť kartových ilúzií. B9.1 ostáva otvorené.

Čas, vizuálna nápoveda a správanie ľudí sú odhady. Platia obmedzenia B8.5.16 vrátane zjednodušených odmenových efektov. Presné počty pri každom bossovi sú v JSON. Trojice hodnôt sú 10., 50. a 90. percentil najbližším indexom, pri časoch dvojica znamená medián minút a počet v cieľovom intervale.

## Reprodukcia

```bash
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
node --test "$D"/*.test.mjs
for m in control A B C C2 C3; do
 for part in 0 1; do
  node "$D/balance-run.mjs" "$m" "$part" > "$work/run-$m$part"
 done
done
python3 "$D/balance-report.py" "$work"/run-* > "$work/result.json"
diff "$D/balance.json" "$work/result.json"
```
