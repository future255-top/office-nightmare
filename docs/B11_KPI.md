# B11.16 · KPI Devourer

## B11.16a · Aurora, ciele a Svetlo pravdy

Po ôsmej odmene upozorní kpiNotice na povinnú Auroru v desiatom boji. V tretej kuchynke možno prezrieť všetkých 120 tímov, [výber proti KPI](../v2/campaign/kpi-opening.mjs) prijme 36 trojíc. Aurora môže stáť na ľubovoľnom mieste. Ak ešte nevlastní vylepšenú kartu, prvá vybavená základná karta dostane II len na tento súboj. Náhľad neukazuje ruku.

[Pravidlá súboja](../v2/live/kpi-rules.mjs) používajú desiatu pozíciu kampane, pôvodný model 11 a pôvodný index rozdania 13. Boss má podľa zmluvy 149, 166 alebo 171 HP. Fáza sa mení pod polovicou príslušného maxima. Pri volaní pôvodného simulátora zostáva hranica 83. Pracuje so šiestimi podobami útoku a so štyrmi dvojťahovými cieľmi.

| Cieľ bossa | Čo sa započíta |
| --- | --- |
| Straty tímu | Aspoň 18 stratených HP spolu. |
| Prežitie | Boss stratí najviac 25 HP. |
| Všetci | Každá z troch pozícií stratí HP. |
| Značka | Označený hrdina sa dostane pod polovicu maxima. |

Po splnení cieľa dostane boss podľa fázy štít 8 alebo 12, v D5 ešte ďalšie 4. Živá Aurora ho môže po rozhodnutí hráča zrušiť raz za pokus cez `['aurora']`. Nemíňa energiu ani kartu a nepreruší kombináciu. Nezávislá bariéra útoku 11b zostáva. Pri nesplnení cieľa sa uplatní preťaženie. V druhej fáze sa dá pri každom druhom nesplnení prerušiť mazanie zásahmi za spolu 12 počas ďalšieho ťahu.

[Kontrola](../v2/campaign/test-kpi-combat.mjs) na troch obnovených trasách 47 overila zhodu prehratia 216 bojov, všetky štyri ciele a šesť útokov. Na Pracovnom dni sa zhodlo 144 porovnaní s D5, 36 zostáv po štyri rozdania. Porovnané boli zámery, uskutočnené útoky, presmerovania, HP, výsledok, dvojice, trojice, ulti a použitie Aurory. Automatická stratégia average vyhrala 119 zo 144, Svetlo pravdy použila 107-krát. Na zvyšných zmluvách bola po jednom rozdaní pre každú trojicu overená obnova z príkazov. Tieto vzorky neodhadujú úspešnosť ľudí.

## B11.16b · Uloženie a návrat

[Postup kampane](../v2/campaign/path.mjs) používa pri confirmKpi iba zostavu uloženú v tretej kuchynke. Skôr než sa ukáže ruka, potvrdí sa kpiOpening. [Priebeh](../v2/campaign/kpi-path.mjs) sa obnovuje z kpiLog. Po prehre musí aj nová zostava obsahovať Auroru. Hráč si môže vybrať jednu pomoc, nové rozdanie vráti možnosť použiť Svetlo pravdy. Výber novej vetvy špecializácie je možný až po návrate do kuchynky.

Po výhre zostáva sedem uskutočnených záchran. Hráč si v prize10 zvolí siedme vylepšenie. Stav kpiDone ho uchová spolu s predchádzajúcimi šiestimi výbermi. Dočasná II Aurory sa nezapočíta do ponuky ako trvalá. Pri návrate ukáže náhľad stratenú výhru, odmenu a stav obnoveného tímu. Objavy a vylepšenie rezervy po audite zostávajú. Po ďalšom víťazstve sa obnoví platná voľba. Ak už nie je prípustná, jedna nová voľba obsadí to isté miesto.

Pri skúške s uloženými pozíciami po deviatom boji boli použité tri procesy Node. Prvý ukončil zápis ihneď po Svetle pravdy, druhý odmietol opätovné použitie, dokončil boj a vybral odmenu. Tretí overil výsledok a návrat do tretej kuchynky. Počet príkazov v [troch trasách](../v2/campaign/kpi-lines.mjs) zahŕňa použitie svetla.

| Zmluva | Hrdinovia | Príkazy | Odmena |
| --- | --- | ---: | --- |
| Home Office | Chronos, Aurora, Volt | 28 | u, II |
| Pracovný deň | Chronos, Aurora, Volt | 29 | a, III-A |
| Nadčasy | Aurora, Volt, Nexus | 36 | Aurora-0, II |

Zostavy a voľby sú skúšobné. Ide o vývojové jadro pre jednu kampaň. Skutočná databáza pre tri kampane, telefón a začlenenie do hrateľnej verzie zostávajú otvorené.

[Skúška závislostí](../v2/campaign/check-platform.mjs) prešla v Node s náhradami rozhraní prehliadača od Hydry až po vyplatenie desiateho víťazstva na všetkých troch zmluvách vrátane nezávislých návratov do všetkých kuchyniek. Prešlo 41 integračných skúšok kampane. Po doplnení ďalších kontrol prešlo aj päť [cielených skúšok](../v2/campaign/test-kpi-path.mjs) s obnovenými vstupmi. Pokrývajú tiež výpadok počas výberu, návrat z opusteného pokusu, zmenu príjemcu, neplatnú históriu a samostatnú bariéru 11b.
