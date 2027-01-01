# B10.1b · Poradie tímu a prvá ruka

[Výsledky](b10-positions.json). V 336 pôvodných kampaniach B10 sme odbočili len na prvom pokuse. Každý kontrolný súboj sa zopakoval bez zmeny. Po vynechaní sond porovnanie celých kampaní s B10 prešlo vrátane známeho limitu 50003.

## Aegis a Ember

Z rovnakého stavu berieme dvoch dostupných spoluhráčov, pri Administrátorovi vždy aj Nexus. Tretieho hráča striedame na všetkých troch miestach. Meriame iba stavy, kde sú obaja dostupní. Výsledok sondy neovplyvní ďalší boj. Celkovo 5 634 alternatívnych bojov.

| Boj | Stavov | Aegis na mieste 1 / 2 / 3 | Ember na mieste 1 / 2 / 3 |
|---|---:|---|---|
| Administrátor | 336 | 328 / 325 / 329 | 235 / 237 / 238 |
| Hallucination | 321 | 300 / 305 / 307 | 150 / 149 / 155 |
| Architekt | 282 | 199 / 188 / 186 | 122 / 103 / 107 |

Na každom mieste vyhrával Aegis častejšie. Poradie mení jednotlivé výsledky, napríklad pri Architektovi s Aegisom v 92 z 282 stavov. Nejde o polohu obrázka. Mení sa aj poradie kariet pred miešaním a rozhodovanie pri rovnosti. Rozdiely zahŕňajú vlastné HP, výbavu a skúsenosti automatu s danými kartami. Pred oslabením Aegisa porovnať ďalších obrancov a podporu pri podobnom rozvoji kariet.

## Keeper

Pre každú ruku všetkých 5 × 4 výmen jednej karty z ruky s jednou kartou v zásobe. Ostatné vstupy, poradie zvyšných kariet a stav náhody zachované. 6 720 alternatív, každá dávka má šesť spoločných seedov, sedem záchran a dve stratégie.

| Dávka | Pôvodné výhry z 84 | Výhry pri výmenách z 1 680 |
|---|---:|---:|
| 40000 | 69 | 1339 |
| 50000 | 49 | 1210 |
| 60000 | 25 | 1083 |
| 70000 | 69 | 1358 |

V najslabšej dávke existovala úspešná výmena pri všetkých 59 prehrách. Zo všetkých výmen pri týchto prehrách pomohlo 732 z 1 180. Pri pôvodných výhrach 149 z 500 výmen spôsobilo prehru. Hráč nepozná zásobu vopred. Otestovať prípadný výber bez znalosti výsledku pred zmenou pravidiel. Zatiaľ ponechať D5. Dobrovoľný návrat po dlhom boji ostáva na test v klientovi.

## Reprodukcia

Z koreňa s Node 24 a Python 3.11.

```sh
set -e
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
w=$(mktemp -d)
for p in steady rotate; do for i in 40000 60000; do
  node "$D/b10-run.mjs" "$p" "$i" > "$w/v-$p-$i"
  node "$D/b10-positions.mjs" "$p" "$i" > "$w/pos-$p-$i"
done; done
python3 "$D/b10-positions.py" "$w" > "$w/report.json"
diff "$w/report.json" "$D/b10-positions.json"
```
