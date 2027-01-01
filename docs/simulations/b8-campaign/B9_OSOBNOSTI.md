# B9.1d · Ako sa zmenila kampaň s novými útokmi a pomocou D

**Odporúčanie na ďalšie ladenie** — ponechať voľbu D, zachovať osobnosti a pri bossoch 12–14 skúsiť nižšiu frekvenciu voliteľných náhrad. V oboch vzorkách sa na týchto troch miestach prejavilo výrazné uľahčenie. Architekt má stále 240 HP a podporu D. Klient ostáva bez zmien.

[Prvá vzorka](personality.json) má deväť variantov. [Overovacia vzorka](personality-check.json) má štyri. Každý variant začína so 168 cestami v jednej vzorke. Spolu 2 184 simulácií, 38 837 pokusov o súboj a nula prekročení limitu ťahov. Nejde o 2 184 nezávislých hráčov.

## Dokončenie a čas

Mediány dokončených ciest vrátane opakovaní. Časy sú v minútach. Základ je 57,5 minúty mimo boja plus pol minúty za opakovanie podľa [B8.5.16](KAMPAN_15.md). Zvlášť sa nepripočítava čas na výber pomoci. Rozmedzie 4–6 h počítame pri 75 s na celý ťah vrátane animácií. Čas na telefóne zostáva nezmeraný.

| Vzorka | Verzia | Dokončené / 168 | Opakovania | Ťahy | 60 s | 75 s | 90 s | V cieli |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | C2 | 164 | 5 | 196 | 256 | 305 | 354 | 143 |
| 1 | legacy | 166 | 2 | 171,5 | 230 | 272,875 | 315,75 | 145 |
| 1 | none | 166 | 2 | 173 | 231,5 | 274,75 | 318 | 144 |
| 1 | hp | 168 | 2 | 170 | 228,5 | 271 | 313,5 | 148 |
| 1 | energy | 168 | 2 | 160 | 218,5 | 258,5 | 298,5 | 148 |
| 1 | card | 168 | 2 | 171 | 229,5 | 272,25 | 315 | 144 |
| 1 | D | 166 | 2 | 165 | 223,5 | 264,75 | 306 | 146 |
| 1 | light | 168 | 3 | 175 | 234 | 278 | 322 | 156 |
| 1 | fast | 166 | 2 | 165 | 223,5 | 264,75 | 306 | 146 |
| 2 | C2 | 160 | 4 | 195 | 254,75 | 303,625 | 352,5 | 132 |
| 2 | D | 166 | 2 | 165,5 | 224,25 | 265,625 | 307 | 146 |
| 2 | light | 166 | 3 | 169 | 227,5 | 269,75 | 312 | 146 |
| 2 | fast | 166 | 2 | 165,5 | 224,25 | 265,625 | 307 | 146 |

- C2 je pôvodný [porovnávací variant](B9_VARIANTY.md), vrátane 4 HP pri opakovaní Inboxu. Kontrola zopakovala vstupy, prvé výhry, zastavenia a počty pokusov pri každom bossovi z hlavného merania.
- legacy pridáva osobnosti a akcie s pôvodnou pomocou Inboxu. none je tá istá zmena úplne bez pomoci. hp, energy a card volia po prehre vždy jednu rovnakú možnosť. Iba legacy a C2 majú automatické liečenie pri Inboxe.
- D je test voľby. Automat vyberá pred rozdaním. Pri nepárnom opakovaní uprednostní liečenie, ak tým získa tím aspoň 8 HP. Inak zvolí pri druhom alebo piatom opakovaní kartu, vo zvyšných prípadoch energiu. Výber karty zaručí prvú vybavenú kartu so štítom v poradí balíčka, prípadne prvú vybavenú kartu. Vymieňa miesto v ruke. Počet kariet sa nezvyšuje. Na prvý pokus pomoc nie je. Odmietnutie meria none.
- light mení iba pravdepodobnosti výberu nových voliteľných akcií na 35 % pôvodnej hodnoty pri bossoch 2, 4, 5, 8, 11–14. Povinné akcie a zákaz bezprostredného opakovania ostávajú. Ide o zmenu viacerých bossov naraz. Výsledok sa môže prenášať cez zdravie a výbavu do ďalších súbojov.
- fast skúša iba skoršie zopakovanie chybnej predpovede Architekta v druhej fáze hneď na ďalšom ťahu. Prechody medzi fázami si zachovávajú prednosť. Všetky záznamy do 14. boja sú zhodné s D.

Medzi 162 spoločnými dokončeniami C2 a D bol medián skrátenia 38,875 minúty. Pri 159 spoločných dokončeniach v druhej vzorke 38 minút. Už porovnanie C2 a legacy ukázalo skrátenie o 36,625 minúty. Pri prechode z legacy na D bol medián párovej zmeny nula. Tieto mediány sa nesčítavajú.

## Prvé výhry v percentách zo vstupov do súboja

| Boss | C2 | D | light | C2 nové | D nové | light nové |
|---|---:|---:|---:|---:|---:|---:|
| 1. Hydra | 100 | 100 | 100 | 100 | 100 | 100 |
| 2. Keeper | 75 | 58,3 | 75 | 75 | 83,3 | 83,3 |
| 3. Inbox | 58,3 | 58,3 | 64,3 | 78,6 | 71,4 | 61,9 |
| 4. Dashboard | 85,4 | 100 | 88,1 | 94 | 100 | 94 |
| 5. Query | 87,8 | 100 | 86,9 | 91,6 | 100 | 94 |
| 6. SAS | 95,1 | 85,5 | 84,5 | 80,7 | 66,3 | 96,4 |
| 7. Meeting | 100 | 100 | 100 | 100 | 100 | 100 |
| 8. Firewall | 65,2 | 91 | 78,6 | 73,5 | 89,2 | 91 |
| 9. Auditor | 70,7 | 74,7 | 82,1 | 69,9 | 80,1 | 81,9 |
| 10. Archivár | 100 | 100 | 100 | 100 | 100 | 100 |
| 11. KPI | 81,7 | 96,4 | 84,5 | 81,9 | 78,9 | 82,5 |
| 12. Replikátor | 58,5 | 96,4 | 85,1 | 58,4 | 86,1 | 84,3 |
| 13. Administrátor | 60,4 | 94,6 | 85,1 | 66,9 | 94,6 | 83,1 |
| 14. Hallucination | 51,8 | 91 | 78 | 41,6 | 92,2 | 72,9 |
| 15. Architekt | 50,6 | 51,8 | 58,3 | 40,1 | 62,7 | 57,8 |

## Pomoc po prehre

Pri prvom opakovaní po úplne prvej prehre v kampani bolo možné porovnať 141 ciest so zhodným priebehom až po prehru. Bez pomoci uspelo 82, s kartou 91, so zdravím 96, s energiou 99 a pri voľbe D tiež 99. Postup neskoršími bojmi sa už môže líšiť. Úspech pri pevnej voľbe karty nehovorí nič o najlepšej možnej karte ani o optimálnej stratégii človeka. Pri D sa na prvej vzorke vybralo liečenie 215-krát, energia 160-krát a karta 51-krát. Obe zastavenia v D v každej vzorke sú na Inboxe. Po šiestich pokusoch sa cesta končí.

## Akcie a limity merania

Názvy a pravidlá sú v [návrhu](UTOKY_PRIBEH.md). Kód v JSON má číslo bossa a písmeno podľa poradia riadkov v jeho tabuľke. announced je avízo a resolved je vyhodnotenie pri odpovedi bossa vrátane úplného zablokovania. Postava sa prejavuje podmienkami a váhami akcií. Pamäť nezlepšuje taktiku. Dialógy, mimika, čitateľnosť a subjektívny pocit variability nie sú testované. Na prvých troch avízach pri D mal Administrátor 11 rôznych poradí, Firewall 10 a Architekt 3 v prvej vzorke. Hydra, Keeper a SAS si zachovávajú rovnaký začiatok. Bezprostredné opakovanie rovnakého identifikátora bolo skontrolované v každom zaznamenanom boji.

D v oboch vzorkách vyhodnotilo 34 z 35 nových akcií a obmien. Neprípustná odchýlka sa pri D neobjavila. Pri pevnej voľbe karty raz, pri light dvakrát v prvej vzorke. Vo fast dvakrát a päťkrát. Efekt teraz nemá významnú úlohu v bežnej hre. Skúsiť osobitný okamih krátko po Druhých dverách, ak predtým Architekt pochybil. Záver má prednosť a nemá sa predlžovať čakaním na ďalšiu predpoveď.

Simulátor zachováva závislé cykly a stavy pôvodných bossov. Nové útoky ich nahrádzajú na vhodných miestach. Niektoré voľby sú aproximácie. Nesprávny adresát automaticky využije najvyšší súčet HP a štítu, pri dvoch cieľoch sa spravidla volia zdravší hrdinovia. Niektoré vnútorné hodnotenia kariet a prioritné pravidlá bota používajú základnú predpoveď. Podmienené účinky po zásahu sú vyhodnotené pri pokračujúcom boji. Priestor na rozhodovanie o kartách, stupňovanie C2, štyri kuchynky, záchrany, úpravy balíčka, podpora a obmedzenia účinkov v poslednom protokole ostávajú podľa B8.5.16. Rozpoznanie každej kartovej ilúzie má nastavenú pravdepodobnosť 75 %. Pri rovnakom štarte sa môže po odlišnej výhre zmeniť celý ďalší priebeh.

Pri novom seede 20001 prekročila oneskorená strata HP hranicu pre Druhé dvere po vyhodnotení základného úderu. Opravená synchronizácia prechodu a zopakované dotknuté behy. Všetky zistenia patria offline modelu.

## Reprodukcia

Dve vzorky používajú 1–6, 10001–10006 a rovnaké rozsahy posunuté o 20000. V každej sedem prvých záchran, dve stratégie rotácie a jeden z troch fragmentových variantov na dvojicu seed a prvá záchrana. Začiatky sa opakujú. Trojice v JSON uvádzajú P10, medián a P90, štvrté číslo pri čase je počet v cieli. Porovnanie fast a light je doplnková skúška.

```bash
export B4_MODELS=docs/simulations/b4/v21
D=docs/simulations/b8-campaign
work=$(mktemp -d)
node --test "$D"/*.test.mjs
for m in C2 legacy none hp energy card D light fast; do
 node "$D/personality-run.mjs" "$m" >"$work/a-$m"
done
for m in C2 D light fast; do
 node "$D/personality-run.mjs" "$m" 0 1 12 20000 >"$work/b-$m"
done
python3 "$D/personality-report.py" "$work"/a-* >"$work/first.json"
python3 "$D/personality-report.py" --validation "$work"/b-* >"$work/second.json"
diff "$D/personality.json" "$work/first.json"
diff "$D/personality-check.json" "$work/second.json"
```
