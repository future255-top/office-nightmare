# B8.5.15 · Architekt a posledná spolupráca

**Na test s hráčmi odporúčam 240 HP.** V tomto variante sa obe karty dostali do hry v 97,2 % pokusov, ktoré dosiahli posledný protokol. Priemer záveru je 5,03 ťahu, medián 4. Rozptyl je veľký. Do plánovaných 4–6 ťahov sa zmestilo 40,5 % záverov, 39,6 % bolo kratších a 19,9 % dlhších. Pred B9 treba rozhodnúť o HP a preveriť najmä prípady s jediným preživším.

## Tretia fáza so stavom z prvých dvoch fáz

Každá verzia má rovnakých 320 vstupov do poslednej fázy a 35 podporných zostáv na vstup. Percentá patria týmto 11 200 pokusom na variant. V stĺpci bez podpory je samostatný kontrolný pokus pre každý vstup. Stĺpec celý boj uvádza medián dĺžky vrátane prvých dvoch fáz pri dosiahnutí tretej.

| HP | Druhé dvere | Posily | Celý boj | Záver medián | Záver 4–6 | Obe karty | Výhry s podporou | Bez podpory |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 192 | 96 | 48 | 10 | 2 | 13,9 % | 61,1 % | 10 900 (97,3 %) | 294/320 |
| 216 | 120 | 72 | 11 | 3 | 23,9 % | 90,5 % | 10 356 (92,5 %) | 231/320 |
| 240 | 144 | 96 | 13 | 4 | 40,5 % | 97,2 % | 8 958 (80,0 %) | 144/320 |

Pri 240 HP vyhral jediný preživší 1 141/2 170 pokusov. Dvaja vyhrali 5 994/6 895 a traja 1 823/2 135. Ide o rozdielne tímy a rôzny stav pri vstupe. Najdlhší záver mal 20 ťahov. Prerušenie sa podarilo aspoň raz v 3 200 pokusoch, plošný útok sa uskutočnil v 6 813. Na mobile preveriť, či hráč vidí spôsob prerušenia a stihne použiť posily.

## Ako čítať výsledky

- Izolovaný simulátor finále. 120 trojíc začína s plným zdravím, základnými kartami, jednou kartou II na hrdinu a piatimi energiami. Tri rozloženia vylepšenia a rozdania na trojicu. Zo 360 vstupov 39 prehralo pred podporou a jeden narazil na limit 60 ťahov. Tieto prípady sú evidované zvlášť. Nejde o prechod celej kampane.
- HP navyše sú vyhradené pre záver. Prvých 96 a ďalších 48 bodov poškodenia ostáva spoločných v súradniciach pôvodného modelu 192 HP, vrátane jeho prahov schopností. Prechod po dokončení ťahu prenesie nadbytočné poškodenie. Zostávajú bojové stavy, životy, balík aj spotrebovaná ULTI. Predpoveď v prvom a potom každom treťom ťahu mimo dverí skúša štít, minutie energie alebo aspoň tri karty. Odmena za úspech je 6 štítu, pri omyle 8 poškodenia. V druhej fáze sa omyl zopakuje raz, druhý neúspech stojí 12 HP, štít a dá družine energiu.
- Samostatná kontrola záveru začína s plným zdravím tímu, presným prahom HP a použitou ULTI. Každá z 12 600 konfigurácií je zastúpená raz pri každej hodnote HP. Závery trvali 4–6 ťahov v 9,0 %, 39,2 % a 68,6 % prípadov. Pri 240 HP vyhralo 12 468/12 600. Táto kontrola meria tempo pri zdravom tíme. Rozdiel ukazuje význam zranení a preneseného poškodenia.
- Sedem dostupných posíl dáva 21 dvojíc kariet krát päť možností pasívnej schopnosti. Všetky voľby majú rovnakú váhu. Zo 105 možností sa každá testuje na jednom z troch rozdaní. Rovnaké kombinácie sú spárované medzi HP. Zostávajúci štyria majú scénickú úlohu bez číselného účinku. Na bojisku zostáva pôvodná trojica.
- Bot v závere uprednostňuje dostupné posily, silné útoky a dokončenie dvojíc. Za jednu energiu môže použiť jednu jednorazovú kartu za ťah. Pracovné priradenie posíl ku kartám pre dvojice je v mape proxy v [modeli](architect-last.mjs). Tajné trojice vyžadujú riadne karty. Počítajú sa refundácie a prerušenie, bez všetkých špeciálnych bonusov receptov. Nexus opakuje primárne účinky poslednej bežnej karty v ťahu, Oracle berie dve dostupné karty podľa útoku. Hex zosilňuje stratu HP z kariet, Aurora posilňuje liečenie pri akciách. Tieto aproximácie ostávajú na overenie.
- Dve rôzne dvojice počas nabíjania alebo tajná trojica prerušia protokol, uberú 10 HP a pridajú ťah oddychu. Inak na konci tretieho ťahu príde zásah za 28 každému, so započítaním oslabenia a obrany. Potom sa protokol opakuje. V žiadnom závere nenastal limit 30 ťahov. Simulované percentá nepredpovedajú výsledky ľudí.

## Reprodukcia z koreňa repozitára

```bash
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
node "$D/architect-inputs.mjs" > "$work/inputs.json"
node "$D/architect-study.mjs" "$work/inputs.json" > "$work/runs.csv"
python3 "$D/architect-report.py" "$work/inputs.json" "$work/runs.csv" > "$work/report.json"
diff "$D/architect.json" "$work/report.json"
node --test "$D/architect.test.mjs"
```

[Agregované výsledky](architect.json) obsahujú aj kontrolné behy bez posíl. Paralelné spracovanie používa na konci príkazu pre štúdiu číslo časti od nuly a počet častí. Vstup do správy tvoria všetky CSV časti.
