# K1.3 · Orientačná kontrola obťažnosti

29. 12. 2026. **Hydra v navrhnutom tempe neohrozuje prežitie trojice. Keeper vie potrestať slabý výber útokov, ale dobre vybrané útoky ho takmer vždy porazia aj bez obrany.** Ide o simuláciu [návrhu K1.3](K1_3_UTOKY_BOSSOV.md), nie o výsledky ľudí alebo aktuálne nasadenej verzie. Balans ostáva otvorený.

## Meranie

Samostatný [skript v Node](simulations/k13-difficulty.mjs) spustíš príkazom `node docs/simulations/k13-difficulty.mjs`. Každá dvojica boss a stratégia začína s rovnakou sadou 5 000 seedov. Ide o 40 000 simulovaných súbojov, nie o 40 000 rôznych počiatočných rúk. Opakované spustenie dalo zhodné výsledky. Žiadny súboj nedosiahol poistný limit 40 ťahov.

- Aegis, Chronos a Ember začínajú každý súboj na 48/32/28 HP. Samostatný boj proti každému bossovi bez presunu zranení, odmeny po Hydre alebo výmeny zostavy. Zatiaľ bez vylepšení, pasívok a ulti.
- Pracovných deväť kariet [K1.2](K1_2_JEDNODUCHY_BOJ.md), 5 kariet na ťah, 4 energie, doberanie dvoch kariet pri použití Náhodnej vzorky za 1, limit ruky 7. Odklad sa po vyčerpaní premieša. Po páde hrdinu sa jeho karty vyradia. Už zahrané účinky zostávajú.
- Horenie má strop štyri dávky, pred akciou bossa jedna zasiahne cez štít. Oslabenie pretrvá cez ochrannú akciu a nevrství sa. Odplata sa spúšťa po úplnom bloku. Pri dorazení bossa pred jeho útokom sa útok neuskutoční.
- Predpokladá sa stabilné poradie pri zhode HP. Cielený útok ide na najviac zostávajúcich HP. Nadčas podľa možnosti vynechá predchádzajúci cieľ. Druhá fáza sa zapína od najbližšieho avíza pri 56 alebo menej HP.

## Výsledky

Časy a priemerné HP sú iba za výhry. Stĺpec „Všetci prežili“ je počet výhier so všetkými tromi hrdinami nažive z 5 000 pokusov.

| Boss | Výber kariet | Výhry | Úspešnosť | Ťahy | HP tímu zo 108 | Všetci prežili |
|---|---|---:|---:|---:|---:|---:|
| Hydra | Prvá dostupná | 5 000 | 100 % | 7,57 | 59,5 | 5 000 |
| Hydra | Útoky v poradí | 5 000 | 100 % | 5,10 | 54,4 | 5 000 |
| Hydra | Výber útokov | 5 000 | 100 % | 4,37 | 66,0 | 5 000 |
| Hydra | Taktický výber | 5 000 | 100 % | 4,95 | 82,3 | 5 000 |
| Keeper | Prvá dostupná | 4 240 | 84,80 % | 8,89 | 10,2 | 675 |
| Keeper | Útoky v poradí | 3 203 | 64,06 % | 6,23 | 14,0 | 2 480 |
| Keeper | Výber útokov | 4 898 | 97,96 % | 5,90 | 18,5 | 4 840 |
| Keeper | Taktický výber | 5 000 | 100 % | 7,04 | 37,6 | 4 873 |

1. **Prvá dostupná** hrá prvú kartu v ruke, na ktorú má energiu. Osobný štít cieli na ohlásený cieľ, inak na živého hrdinu s najmenej HP.
2. **Útoky v poradí** robia to isté iba s útokmi, ohňom, odplatou a doberaním. Nepoužívajú štíty ani oslabenie.
3. **Výber útokov** hľadá útočnú kombináciu v odkrytej ruke podľa okamžitého zásahu, horenia a štítu bossa. Ignoruje straty tímu a obranné karty.
4. **Taktický výber** hodnotí aj stratené HP, pády hrdinov, úplné bloky a cenu Nadčasu. Počíta len aktuálny ťah. Posledné dve stratégie môžu dobrať pri voľnej energii a znovu zvážiť ruku. Nevidia budúce karty. Nie sú dokonalou hrou ani modelom ľudskej zručnosti.

## Čo vysvetľuje výsledky

**Hydra.** V samostatnej kontrole ostalo po šiestich úplne vynechaných ťahoch 6/16/12 HP. Všetci prežijú aj bez jedinej zahranej karty počas celého cieľového okna 4 až 6 ťahov. Prerušovanie štítu tu učí najmä rýchlejšie vyhrať. Výsledok 100 % v skúške neznamená matematickú nemožnosť prehry pri dlhom odkladaní útoku.

**Keeper.** Pri vyberaní útokov sa dá víťaziť aj po minutí poslednej energie. Taktická hra skončila s priemerne o 19,1 HP viac za cenu približne 1,14 ťahu navyše. Výhry bez obrany sú pri dobrom výbere časté. V ďalšom teste treba zistiť, či hráč vníma užitočnosť obrany, najmä ak sa zdravie pred ďalším bojom obnoví.

## Rozhodnutie ostáva otvorené

Nezaviedli sa žiadne zmeny obťažnosti. Pred finálnym vyvážením overiť K1.4 až K1.6 s konkrétnymi kartami, bonusmi, odmenou za Hydru, viacerými zostavami, rôznou veľkosťou ruky a reálnymi hráčmi. Pri kontrole porovnať straty hrdinov, čas súboja aj rozdiel medzi útočnou a taktickou hrou.
