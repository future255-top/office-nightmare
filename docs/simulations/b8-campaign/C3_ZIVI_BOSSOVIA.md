# B9.1e · C3 – živí bossovia a dostupnosť odmien

**Pracovná voľba je C3.** Na 324 štartoch, ktoré dokončili obe verzie, sa medián párovej zmeny pri 75 s na ťah rovnal skráteniu o 22 minút a 38 sekúnd. Všetkých 12 predtým zablokovaných ciest prešlo, žiadna ďalšia sa nezablokovala. Najskôr preveriť dostupnosť odmien, potom ladiť finále. Klient bez zmeny.

## Výsledky

[Agregáty](live.json) pokrývajú 672 ciest a 12 670 pokusov o súboj. V každej verzii sú dve vzorky po 168 štartov. Kontrola zopakovala C2 z [B9.1d](B9_OSOBNOSTI.md) vrátane počtov výhier pri každom bossovi. Žiadny zásah časového limitu. Šesť pokusov na bossa. Čas a opakovania počítame iba z dokončení.

| Verzia | Vzorka | Dokončené | Medián opakovaní | Medián ťahov | Minúty pri 75 s | V 4–6 h |
|---|---|---:|---:|---:|---:|---:|
| C2 | Prvá | 164/168 | 5 | 196 | 305 | 143 |
| C3-live | Prvá | 168/168 | 3 | 184 | 289,25 | 159 |
| C2 | Druhá | 160/168 | 4 | 195 | 303,625 | 132 |
| C3-live | Druhá | 168/168 | 3 | 175 | 277,5 | 155 |
| C2 | Spolu | 324/336 | 5 | 196 | 304,75 | 275 |
| C3-live | Spolu | 336/336 | 3 | 179 | 282,5 | 314 |

Pri 60 s na ťah je medián C3 iba 237,75 minúty. Na 4–6 hodín dosiahlo vtedy 159/336 ciest. Pri 90 s je medián 327,25 minúty. Model ráta s 57,5 minúty mimo boja a 30 s za opakovanie. Trvanie čítania kariet, príbehu a animácií treba overiť s hráčmi.

## Úspešnosť na prvý pokus medzi tímami, ktoré vstúpili do boja

| Boss | C2 spolu | C3 spolu | C3 prvá vzorka | C3 druhá vzorka |
|---|---:|---:|---:|---:|
| 1. Hydra | 100 % | 100 % | 100 % | 100 % |
| 2. Keeper | 75 % | 79,2 % | 75 % | 83,3 % |
| 3. Inbox | 68,5 % | 60,7 % | 58,3 % | 63,1 % |
| 4. Dashboard | 89,7 % | 94 % | 94 % | 94 % |
| 5. Query | 89,7 % | 87,5 % | 81 % | 94 % |
| 6. SAS | 87,9 % | 90,5 % | 84,5 % | 96,4 % |
| 7. Meeting | 100 % | 98,2 % | 96,4 % | 100 % |
| 8. Firewall | 69,4 % | 83,3 % | 85,7 % | 81 % |
| 9. Auditor | 70,3 % | 83 % | 82,7 % | 83,3 % |
| 10. Archivár | 100 % | 100 % | 100 % | 100 % |
| 11. KPI | 81,8 % | 79,8 % | 84,5 % | 75 % |
| 12. Replikátor | 58,5 % | 73,2 % | 81,5 % | 64,9 % |
| 13. Administrátor | 63,6 % | 69,3 % | 72 % | 66,7 % |
| 14. Hallucination | 46,7 % | 67,6 % | 63,7 % | 71,4 % |
| 15. Architekt | 45,4 % | 65,2 % | 73,2 % | 57,1 % |

## Presné nastavenie experimentu

C3-live odlišuje nový návrh od staršieho samostatného pokusu C3 z B9.1a. Zachováva tlak C2, výber pomoci D, 240 HP a posily vo finále. Základom je light z B9.1d. Pravdepodobnosť voliteľnej náhrady je 35 % pôvodnej hodnoty pri 2., 4., 5., 8. a 11.–14. bossovi. Povinné ťahy a zákaz bezprostredného opakovania majú prednosť.

- Inbox má o jeden bod menej na pôvodných jednotlivých úderoch. Alternatíva Nesprávny adresát zostáva rovnaká.
- Meeting pridáva 5 pri nesplnenom kvóre alebo nezmiernenom Skákaní do reči. Pri Jednomyseľne schválené bez zvýhodneného účastníka a pri Zamietnutej námietke s bonusom pridáva 3.
- KPI pridáva v druhej fáze 1, Replikátor pri dokončení neprerušenej analýzy 3 a Administrátor 1 za aktívny zámok do 2. Bonus sa týka kladných zásahov pred štítmi.
- Hallucination pri troch bodoch stratí 12 namiesto 15 HP, energia ostáva. Architekt si poslednú chybnú predpoveď prenesie cez Druhé dvere a zopakuje ju pri najbližšej príležitosti. Neprípustná odchýlka sa vyhodnotila v 171 zo 486 pokusov o finále. Posledná fáza má medián 4 ťahy a 90. percentil 9.
- Výber pomoci sa riadi rovnakou stratégiou ako D v B9.1d. Pri 1 075 opakovaniach získal tím 592-krát liečenie, 359-krát energiu a 124-krát kartu. C2 má pôvodné liečenie pri Inboxe.

Hodnoty parametrov sú pracovné voľby pre skúšku. Obe sady už boli použité v B9.1d. Rovnaký štart neznamená rovnakú neskoršiu zostavu. Cesty zdieľajú časti priebehu, výsledok celého balíka neizoluje účinok konkrétnej akcie. Platí metodika a obmedzenia B9.1d vrátane 75 % rozpoznávania ilúzií. Po úpravách odmien porovnať Inbox, Meeting a Architekta samostatne a na nových rozdaniach.

## Diskusia o odmenách

Desať bežných príležitostí nasleduje po výhrach 1, 2, 4, 5, 7, 8, 10, 11, 13 a 14. Kuchynky 3, 6, 9 a 12 v tomto teste obnovujú zdravie. Pred ďalším bossom sa smie vybrať štvrtá karta do vlastníctva alebo vylepšiť kartu I na II. Aktívne ostávajú tri na hrdinu. Úroveň III je v tomto režime zamknutá. Automat dáva prednosť novej karte. Odmena sa v modeli skúša pri príprave a zapíše sa raz podľa víťazného pokusu. Započítaná je aj vlastnená karta odložená do rezervy.

| C3 | Medián využitých z 10 | Nové karty | Vylepšenia | Úplná výmena tímu | Bez platnej voľby pri prekrytí |
|---|---:|---:|---:|---:|---:|
| Stála priorita, 168 ciest | 10 | 517 | 1 065 | 0 | 98 |
| Rotácia od 8. boja, 168 ciest | 5 | 619 | 286 | 775 | 0 |

Zo 3 360 príležitostí bolo využitých 2 487. Pri 775 nemala víťazná trojica žiadneho člena v pokračujúcom tíme. Pri 98 sa nenašla platná možnosť v rámci stratégie automatu. Tento jav bol aj v C2. V nej rotácia využila v mediáne šesť volieb. Rozdiel nemožno pripísať len novej náročnosti.

Návrh na rozhodnutie pred ďalším meraním. Odmenu vybrať po výhre zo všetkých troch účastníkov bez podmienky ďalšieho nasadenia, vrátane odloženia karty do rezervy. Novozachránený hrdina získa nárok až po vlastnej výhre. Ak trojica nemá žiadnu možnosť, umožniť už víťaznému hrdinovi z rezervy vylepšiť jednu kartu. Rovnakú výhru nemožno uplatniť opakovane. Návrh nie je zahrnutý v nameranom C3.

## Reprodukcia z koreňa vetvy v2-3d

```bash
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
node --test "$D"/*.test.mjs
for name in C2 C3-live; do
 for offset in 0 20000; do
  node "$D/live-run.mjs" "$name" "$offset" > "$work/run-$name-$offset"
 done
done
python3 "$D/live-report.py" "$work"/run-* > "$work/result.json"
diff "$D/live.json" "$work/result.json"
```
