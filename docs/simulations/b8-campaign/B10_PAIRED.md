# B10.1a · Výber tímu, odmeny a dlhé súboje

[Podrobné výsledky](b10-paired.json) nad [B10](B10.md). Dve pôvodné skupiny a tri nové po 168 kampaní. Použité rovnakých 24 seedov, sedem trás a rovnaké vybavenie pri štarte. Ide o párované porovnanie na už známych rozdaniach.

## Výhry na prvý pokus z 168

| Výber na prvý pokus | Odmeny | Firewall | Administrátor | Hallucination | Architekt | Opakovania spolu | Pokusy od 40 ťahov |
|---|---|---:|---:|---:|---:|---:|---:|
| Stále poradie | 0 | 133 | 168 | 160 | 118 | 329 | 7 |
| Rotácia | 0 | 165 | 125 | 107 | 102 | 415 | 2 |
| Stále poradie | 1 | 130 | 166 | 152 | 103 | 337 | 8 |
| Rotácia | 1 | 163 | 126 | 101 | 85 | 448 | 4 |
| Rotácia s prioritou od 13. boja | 1 | 163 | 167 | 150 | 102 | 340 | 7 |

0 a 1 označujú dva vstupy do výberu odmien, špecializácií a rezerv. V pôvodnom modeli sa menili spolu s rotáciou. Pri rovnakom vstupe je prvých 7 bojov zhodných. Neskôr môžu mať odlišné tímy odlišné dostupné odmeny, zdravie aj poradie kariet. Nemožno tým izolovať účinok konkrétnej karty. Pri každom stálom poradí jedna kampaň prekročila limit pokusu. V troch ostatných skupinách všetky skončili bez zásahu limitu.

Rotácia uprednostňuje od ôsmeho boja najmenej využitých hrdinov. Pri posledných troch bossoch stráca pri oboch výberoch odmien. Pri Architektovi sa pôvodný rozdiel 33 výhier pri rovnakom vstupe zmenší na 16 alebo 18. Pri Firewalle má rotácia výhodu 32 alebo 33 výhier.

V poslednom variante zostávajú prvých 12 bojov totožné s rotáciou 1. Od 13. boja obsadí prvé miesto prvý dostupný hrdina stáleho poradia, ďalšie miesta rotujú, Nexus ostáva povinná proti Administrátorovi. Aegis obsadil prvé miesto 168, 167 a 150-krát. Pri Hallucination sa 61 prehier zmenilo na výhry a 12 výhier na prehry. Pri Architektovi 46 a 29. Počet opakovaní klesol o 108, ale dlhých pokusov pribudlo tri. Pred zmenou balansu preveriť iného prvého hrdinu a samotnú pozíciu. Hráčovi ponechať slobodnú voľbu v rámci príbehových pravidiel.

## Elixir

Štyri samostatné prípady zo stáleho poradia s dlhou bitkou a jedinou preživšou Elixir. V hlavnej časti boja od 25. ťahu pri jednom živom členovi skúšame expertné alebo útočné rozhodovanie, prípadne okamžité vzdanie pokusu a štandardné opakovanie. Záverečný protokol má vlastné rozhodovanie. Výber prípadov podľa výsledku je diagnostický.

Obe zmeny rozhodovania zachovali dĺžku sledovaných pokusov vrátane limitu. Vo finále 50003 po 24 ťahoch nasleduje víťazstvo za 20 s Aurorou namiesto Elixir. Pokračovanie bez limitu trvalo v pôvodnom teste 193 ťahov. Pri Firewalle 60002 s prvou záchranou Aurory je súčet 66 → 74, s Voltom 72 → 76. Pri 70005 sa podmienka v hlavnej časti neaktivovala. Nepoužiť automatickú prehru. Overiť dobrovoľné opakovanie s vysvetlením dôsledkov.

## Keeper a Inbox

Štyri dávky po 84 štartoch podľa rastúceho čísla seedu. Keeper 69, 49, 25, 69 výhier na prvý pokus. Inbox 60, 57, 59, 66. Každá dávka zdieľa iba šesť seedov. Pri Keeperovi preveriť konkrétne úvodné ruky a druhú fázu pred plošným znížením sily. Priemery samy osebe nestačia.

## Reprodukcia

Node 24, Python 3.11. Spustiť z koreňa. Nástroj dočasne upraví rozhodovanie simulátora v pamäti. Pôvodný model a klient ostávajú bez zmien.

```sh
set -e
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
for i in 40000 60000; do
  for p in steady rotate; do node "$D/b10-run.mjs" "$p" "$i" > "$work/v-$p-$i"; done
  for m in crossS crossR anchor; do node "$D/b10-paired.mjs" "$m" "$i" > "$work/$m-$i"; done
done
for m in solo attack retry; do
  for k in 50003-elixir 60002-aurora 60002-volt 70005-nox; do
    i=60000
    if [ "$k" = 50003-elixir ]; then i=40000; fi
    node "$D/b10-paired.mjs" "$m" "$i" "$k"
  done > "$work/$m"
done
python3 "$D/b10-paired.py" "$work" > "$work/result.json"
diff "$work/result.json" "$D/b10-paired.json"
```
