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
