# B10.3 · Kombinácie a špecializácie

[Údaje z 336 behov D5](b10-coverage.json). Porovnanie po odstránení počítadiel s B10 je zhodné. Počítame aj opakovania a limitovaný pokus. Kombinácie sledujeme cez počítadlá hlavného boja, samostatný posledný protokol Architekta do nich nevstupuje. Zahranie vhodnej postupnosti nemusí splniť dodatočnú podmienku jej účinku.

| Obsah | Rôzne pozorované | Počet výskytov |
|---|---:|---:|
| Základné dvojice | 40/45 | 5 531 |
| Odmenové dvojice | 24/30 | 1 469 |
| Tajné trojice | 5/10 | 96 |
| Špecializácie podľa záznamov o zahraní | 66/80 | 18 084 |

Záznam účinku špecializácie sa objavil pri 66 rôznych vetvách, spolu 11 198 zápisov. Niektoré účinky sa vyhodnocujú neskôr. Absencia v automatickom priebehu nepreukazuje nedostupnosť pre hráča. Chýbajúce interné ID v počítadlách sú 5, 6, 8, 22, 25 pri základných dvojiciach, 47, 48, 49, 50, 52 pri trojiciach a 56, 68, 69, 70, 72, 77 pri odmenách. Pri odmenách je interné číslo o 10 vyššie než v katalógu.

## Cielené skúšky

Pôvodné testy overujú 45 dvojíc, 10 trojíc a 80 špecializácií v riadených situáciách. Nové testy pre 30 odmenových kombinácií porovnávajú súboj s Auditorom s rovnakou refundáciou energie a s účinkom alebo bez neho. Kontrolujú rozdiel stavu, pri štyroch opravách aj konkrétne čísla. Ide o pripravené situácie, nie úplný dôkaz všetkých interakcií.

| Katalóg | Problém pôvodného modelu | Kandidát pri zapnutom režime revised |
|---|---|---|
| 51 · Zástupná služba | Cieľ poslednej karty sa hľadal v histórii pred jej zapísaním. | Overí aktuálny cieľ a prevzatie útoku, pôvodnému cieľu obnoví 3 HP. |
| 58 · Náhradný termín | Pri prázdnej zásobe sa karta navyše nedobrala. | Využije rovnaké miešanie odhodených kariet ako aréna a zachová stav náhody. |
| 73 · Zhasnúť pri odchode | Pridával zásah aj bez štítu namiesto obídenia štítu. | Pri platnom poradí ignoruje najviac 3 body štítu. |
| 74 · Výpadok systému | Dočasný štít tímu bol náhradou oslabenia. | Pri minutí poslednej energie zosilní existujúce oslabenie o 2. |

Predvolené výpočty a klient ostávajú bez zmeny. [Párový test opráv](b10-revision.json) porovnáva 168 štartov s kontrolou. Pred začlenením preveriť najmä oslabenie s vyššími stupňami kariet, hranice oslabenia všetkých bossov, plošné útoky a osobitný posledný protokol. Doterajšie testy nepredstavujú súhlas na nasadenie.

V 40 zo 168 behov sa zmenil záznam. Počet pokusov 2 906 → 2 908, Architekt na prvý pokus 101 → 99. Medián v oboch 261,5 minúty a 167 čistých dokončení. V oboch ostal limit 50003. Všetkých 168 kontrol pri predvolenom nastavení sa zhoduje s B10.

## Reprodukcia z koreňa

Node 24, Python 3.11.

```sh
set -e
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
w=$(mktemp -d)
node --test "$D"/*.test.mjs
for p in steady rotate; do
  for i in 40000 60000; do
    node "$D/b10-run.mjs" "$p" "$i" > "$w/v-$p-$i"
    node "$D/b10-coverage.mjs" "$p" "$i" > "$w/log-$p-$i"
  done
  node "$D/b10-run.mjs" "$p" 40000 > "$w/exact-$p"
  node "$D/b10-revision.mjs" "$p" 40000 > "$w/rev-$p"
done
for m in coverage revision; do
  python3 "$D/b10-$m.py" "$w" > "$w/$m.json"
  diff "$w/$m.json" "$D/b10-$m.json"
done
```
