# B10.4 · Výmena naslepo a alternatívy Aegisa

[Párované výsledky](b10-options.json) · 336 stavov B10. Skúšky začínajú pred prvým pokusom, bez zápisu alternatívnych výsledkov do kampane. Každý pôvodný boj zopakovaný, overená zhodnosť 336 kontrol. Hodnoty zdieľajú 24 seedov, sedem trás a dve stratégie. Úvod je medzi trasami často identický.

## Keeper

Karta zo začiatku zásoby nahradí jednu z piatich, odložená ide na spodok. Pri výbere sa nečíta žiadna budúca karta ani výsledok. Pred výmenou je vždy možnosť nechať ruku. Hra zatiaľ túto voľbu nemá.

| Postup automatu | Výmeny | Prehra → výhra | Výhra → prehra | Výhry |
|---|---:|---:|---:|---:|
| Pôvodný stav | 0 | 0 | 0 | 212/336 |
| Kontrola zastúpenia útoku a obrany | 28 | 1 | 4 | 209/336 |
| Prvá karta drahšia než 1 energia | 336 | 73 | 40 | 245/336 |

Pri druhej stratégii uvažujeme ako obranné v, g, A, w a ako útočné u, h, a, B, d, C. Bez obrany vymeníme prvú drahšiu kartu, bez útoku alebo pri troch obranných prvú obrannú. V slabej dávke 60000 tretí postup zvýšil výhry z 25 na 51 z 84, v poslednej znížil zo 69 na 64. Odporúčanie na hráčsky test je dobrovoľná výmena najviac raz pred prvým použitím schopnosti. Žiadne označenie, ktorú kartu zahodiť. Výber aj odmietnutie uložiť, obnovenie pozície nesmie prezradiť ďalšiu kartu.

## Rovnaká úroveň kariet v závere

Plné prirodzené zdravie, rovnaké základné karty I bez špecializácií, rovnaký seed a výbava v rámci porovnania. V prvej pozícii sa mení jediný hrdina. Chronos a Nexus v 13. boji, Chronos a Volt pri ďalších dvoch. Celkovo 5 712 kontrolovaných súbojov, osobitne 672 pokusov s pravidlom výmeny. Poradie spoluhráčov je pevné. Finále si vyberá podporu zo zostávajúcich hrdinov podľa svojich pravidiel.

| Prvé miesto | Administrátor | Hallucination | Architekt |
|---|---:|---:|---:|
| Aegis | 218 | 316 | 302 |
| Elixir | 130 | 308 | 294 |
| Aurora | 240 | 272 | 310 |
| Oracle | 106 | 242 | 270 |
| Ember | 86 | 200 | 250 |
| Nexus | už v tíme | 290 | 242 |

Z 336 pokusov na bunku. Aurora prekonala Aegisa v dvoch z troch meraní. Pri Hallucination mala Elixir iba o osem výhier menej než Aegis. Hrdinov zatiaľ neoslabovať. Absolútne úspešnosti neporovnávať s priebehom zraneného tímu v kampani.

## Reprodukcia

Z koreňa s Node 24 a Python 3.11.

```sh
set -e
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
w=$(mktemp -d)
for p in steady rotate; do for i in 40000 60000; do
  node "$D/b10-run.mjs" "$p" "$i" > "$w/v-$p-$i"
  node "$D/b10-options.mjs" "$p" "$i" > "$w/options-$p-$i"
done; done
python3 "$D/b10-options.py" "$w" > "$w/options.json"
diff "$w/options.json" "$D/b10-options.json"
```
