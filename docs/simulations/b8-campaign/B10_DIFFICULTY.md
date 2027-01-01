# B10.2 · Tri obťažnosti a dve alternatívy

[Agregáty vrátane prvých pokusov a počtu vstupov](b10-difficulty.json). Päť variantov po 168 behov, spolu 840. Dvanásť zdieľaných seedov × sedem prvých záchran × dve stratégie. Kontrolný Pracovný deň sa zhoduje s B10 vo všetkých záznamoch. Ostatné sú experimenty. Klient ani D5 sa nemenili.

| Variant | HP / zásah v % | Bez limitu dokončené | Keeper na prvý pokus | Architekt na prvý pokus | Medián opakovaní | Odhad minút |
|---|---|---:|---:|---:|---:|---:|
| Home Office | 90 / 85 | 168 | 168/168 | 151/168 | 0 | 207,5 |
| Home Office 2 | 95 / 90 | 168 | 168/168 | 135/168 | 0 | 220,5 |
| Pracovný deň | 100 / 100 | 167 | 118/168 | 101/168 | 2 | 261,5 |
| Nadčasy 2 | 103 / 105 | 162 | 86/168 | 72/163 | 5 | 308,5 |
| Nadčasy | 105 / 110 | 150 | 34/168 | 59/159 | 7 | 356,5 |

Odhad počíta s priemerom 75 sekúnd na ťah, 30 sekundami za opakovanie a 57,5 minútami mimo boja. Mediány len z čistých dokončení. V D5 vylúčený známy limit 50003, automat neskôr vyhral. Pri Nadčasoch sa po šiestich pokusoch zastavilo šesť behov pri Inboxe, tri pri Firewalle a deväť pri Architektovi. Pri Nadčasoch 2 päť pri Inboxe a jeden pri Architektovi. Simulátor nevyužíva zmenu obťažnosti v kuchynke. Inbox je ešte pred prvou kuchynkou.

## Odporúčanie pre test s ľuďmi

Zachovať tri názvy a Pracovný deň. Pre príbehový režim uprednostniť pôvodný Home Office, ak má byť čo najprístupnejší. Ako náročnú voľbu skúsiť Nadčasy 2. Zvlášť preveriť úvod až po prvú kuchynku. Nové hodnoty čakajú na rozhodnutie. Nevyvodzovať pravdepodobnosti úspechu ľudí ani optimálnu dĺžku z jedného modelu hráča.

## Hranice experimentu

HP a sila na každý cieľ sa zaokrúhľujú na celé body, sila pred blokovaním. Zásahy výnimočných priamych účinkov mimo bežného avíza sa neupravujú. Základné prahy fáz ostávajú tam, kde sú zadané absolútne. Architekt mení celkový rozpočet HP pomocou posledného protokolu, prvých 144 HP ponecháva spoločných. Alternatívy menia iba násobitele HP a zásahov voči vlastnému režimu.

Číselné voľby pre kvalitatívne pokyny sú skúšobné. Home Office násobí pravdepodobnosť nepovinných obmien a prah presmerovania 0,8, na liečivú pomoc po prehre dáva 6 namiesto 4 a preživším účastníkom po výhre pridáva najviac 2 HP. Nadčasy násobia šancu nepovinných obmien 1,15, posúvajú rast tlaku C2 o ťah dopredu a liečivú pomoc znižujú na 2 HP. Ostatné druhy pomoci, odmeny a obsah zostávajú rovnaké. Zmena náročnosti neudeľuje bossovi učenie.

## Reprodukcia z koreňa

Node 24, Python 3.11. Úpravy sú iba v pamäti počas merania.

```sh
set -e
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
w=$(mktemp -d)
for p in steady rotate; do
  node "$D/b10-run.mjs" "$p" 40000 > "$w/v-$p-40000"
  for m in day home home2 extra extra2; do
    node "$D/b10-difficulty.mjs" "$m" "$p" 40000 > "$w/diff-$m-$p"
  done
done
python3 "$D/b10-difficulty.py" "$w" > "$w/report.json"
diff "$w/report.json" "$D/b10-difficulty.json"
```
