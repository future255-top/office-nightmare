# B9.1f.3 · Odmeny D v boji proti C3

Odporúčam ponechať dve vetvy a bezplatné zmeny iba v kuchynke. Pred nasadením treba upraviť prechod Keeper → Inbox a preveriť zriedkavé efekty. Architekta ponechať na 240 HP. Ide o simulátor bez zásahu do klienta.

## Porovnanie

[Údaje pre všetky skupiny a vetvy](tiers.json) · [Pravidlá kariet](SPECIALIZACIE.md)

Šesť skupín po 336 štartov, spolu 36 283 zápasov. Rovnakých 24 seedov × 7 prvých záchran × 2 stratégie zostavy. Zdieľajú časť úvodu, preto nejde o 336 nezávislých hráčov. Zopakovaná C3-live sa zhodovala so všetkými pôvodnými záznamami po zoradení podľa štartu. Najviac šesť pokusov na bossa. Bez zásahu limitu ťahov. Časy a mediány z dokončení.

| Skupina | Dokončené | Opakovania | Ťahy | Minúty pri 75 s | V 4–6 h | Párová zmena minút proti C3 |
|---|---:|---:|---:|---:|---:|---:|
| C3-live | 336 | 3 | 179 | 282,5 | 314 | 0 |
| D iba II | 336 | 3 | 168 | 268,75 | 288 | −9,75 |
| D prednosť III A | 336 | 3 | 165 | 265,375 | 266 | −16,125 |
| D prednosť III B | 336 | 3 | 167 | 266,875 | 284 | −12,5 |
| D miešané | 336 | 3 | 165,5 | 265,75 | 271 | −16,375 |
| Pilot miešané s ľahším Keeperom | 335 | 2 | 160 | 258,5 | 254 | −23 |

Pri miešaní sa 222 ciest skrátilo, 63 trvalo menej než štyri hodiny. Model pridáva 57,5 minúty mimo boja a 30 sekúnd za opakovanie. Pri 60 alebo 90 sekundách na ťah má miešaná skupina medián 224,5 alebo 307 minút. Čas výberu špecializácií sme osobitne nemerali. Výrazná časť skrátenia je viditeľná už pri II. Skupina II investuje všetky voľby do ďalších kariet, takže rozdiel oproti III zahŕňa aj inú výbavu.

## Prvý pokus

| Boss | C3 | D iba II | D A | D B | D mix | Pilot |
|---|---:|---:|---:|---:|---:|---:|
| 1. Hydra | 100,0 % | 100,0 % | 100,0 % | 100,0 % | 100,0 % | 100,0 % |
| 2. Keeper | 79,2 % | 35,7 % | 35,7 % | 35,7 % | 35,7 % | 75,0 % |
| 3. Inbox | 60,7 % | 56,0 % | 56,0 % | 56,0 % | 56,0 % | 44,6 % |
| 4. Dashboard | 94,0 % | 92,6 % | 92,6 % | 92,6 % | 92,6 % | 92,2 % |
| 5. Query | 87,5 % | 93,2 % | 93,2 % | 93,2 % | 93,2 % | 93,4 % |
| 6. SAS | 90,5 % | 92,0 % | 92,0 % | 92,0 % | 92,0 % | 91,9 % |
| 7. Meeting | 98,2 % | 99,4 % | 99,4 % | 99,4 % | 99,4 % | 99,4 % |
| 8. Firewall | 83,3 % | 92,0 % | 92,0 % | 91,4 % | 92,3 % | 92,5 % |
| 9. Auditor | 83,0 % | 77,1 % | 79,8 % | 81,2 % | 80,7 % | 77,0 % |
| 10. Archivár | 100,0 % | 100,0 % | 100,0 % | 100,0 % | 100,0 % | 100,0 % |
| 11. KPI | 79,8 % | 82,4 % | 83,9 % | 85,1 % | 84,5 % | 83,6 % |
| 12. Replikátor | 73,2 % | 69,3 % | 73,2 % | 78,9 % | 76,2 % | 76,1 % |
| 13. Administrátor | 69,3 % | 83,9 % | 82,7 % | 83,0 % | 82,7 % | 85,4 % |
| 14. Hallucination | 67,6 % | 69,0 % | 74,4 % | 76,5 % | 75,6 % | 75,5 % |
| 15. Architekt | 65,2 % | 64,3 % | 68,5 % | 69,3 % | 70,8 % | 73,7 % |

C3 vybavila na Keepera vždy Zastupovanie. V D sa štvrtá karta odomkne až po druhej výhre hrdinu. V samostatnej kontrole deviatich prvých vylepšení na 24 rovnakých seedoch uspelo 71/216 pokusov. Po odčítaní jedného bodu na každý zasiahnutý cieľ uspelo 164/216, pri dvoch až 210/216.

Pilot odčítal jeden bod len Keeperovi. Pred Inboxom mali tímy medián 78 HP oproti 80 pri miešaní a 88 pri C3. Zmenil sa aj priebeh opakovaní. Jedna cesta skončila po šiestich prehrách na Inboxe (30005, Elixir, stála skupina, Hydra). Ďalší experiment má spojiť miernejšieho Keepera s čiastočným doplnením HP pred Inboxom. Pilot samostatne nenasadzovať.

## Využitie 80 vetiev

Každá dokončená cesta D získala desať vylepšení. Testovací hráč vyberá deterministicky medzi dostupnými kartami víťazov, preferuje III a pri výbere výbavy uprednostňuje špecializované karty. V miešanej skupine zmenil po 9. a 12. víťazstve vždy jednu vetvu, spolu 672 zmien. Pri stabilnej zostave získal typicky päť špecializovaných kariet, zahral päť a aktivoval štyri. Pri rotácii od ôsmeho boja sú mediány tri, dve a dve. Odporúčam pri výbere odmeny ukázať, kto má kartu vybavenú.

V troch skupinách s III bez pilota sa vybralo vrátane zmien 78 rôznych vetiev, zahralo 71 a aktivovalo 71. V ďalších 160 cielených kampaniach hráč uprednostnil jedného majiteľa od 4. boja a zvolil konkrétnu kartu pri prvej možnosti. Dokončil 158 ciest. Obe nedokončené cesty s Veštbou na seede 40118 skončili na Firewalle. Všetkých 80 vetiev sa zahralo a 77 sa aktivovalo priamo pri vlastnom cielenom teste. Pri započítaní ďalších kariet týchto tímov sa aktivovalo všetkých 80. Samostatné testy navyše overujú odlišný výsledok oproti II pre každú vetvu v pripravenom stave.

V JSON má každá vetva tri počty v poradí výber vrátane zmien, zahratie, spustenie pravidla. Spustenie môže znamenať aj ponuku širšieho výberu alebo liečenie pri plnom HP. Nevyjadruje čistý prínos k výhre. Na výber vrchnej karty Veštby B používa model vyššiu cenu. Dostupná vetva nezaručuje, že automatický hráč naplánuje jej využitie.

Medián dvojíc v hlavnej časti bojov vrátane opakovaní ostal 15 pri C3 aj pri miešaní. Každá vyplatená dvojica vracia jednu energiu. Samostatný záver Architekta má vlastné počítadlo. Časová rezonancia dala spolu 38 energií pri 2 701 zahratiach a Reťazová reakcia pridala 36 dávok pri 823 zahratiach naprieč skupinami A, B a mix. Najprv skúsiť širšie podmienky alebo lepšie plánovanie dvojíc, zachovať limit raz za ťah a nulový prenos. Z priemeru vetiev sa nedá vyvodiť rovnováha konkrétnych kariet.

## Reprodukcia z koreňa repozitára

```bash
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
node --test "$D"/*.test.mjs
for name in C3-live II A B mixed pilot; do
  for offset in 0 20000; do
    node "$D/tier-run.mjs" "$name" "$offset" > "$work/$name-$offset"
  done
done
for name in A B; do
  node "$D/tier-focus.mjs" "$name" 0 2 > "$work/focus-$name"
done
node "$D/tier-keeper.mjs"
python3 "$D/tier-report.py" "$work"/* > "$work/result.json"
diff "$D/tiers.json" "$work/result.json"
```
