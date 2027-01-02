# MP21 · Dosiahnuteľnosť

Dva nezmenené behy b10-run.mjs s politikami steady a rotate, offset 40000, a4e38006. Spolu 168 simulácií, 2 905 použiteľných súbojov, 2 520 výhier. Vyradený jeden pokus s limitom pri Architektovi, steady 50003 elixir, štvrtý pokus. Neznamená to 168 nezávislých hráčov. Pole boss v exporte B10 je pozícia pred zámenou 10 a 11. Preklad do nášho katalógu používa stage, nie toto číslo ani boss.key.

| Zdroj dôkazu | ACH | Pozorovanie |
|---|---|---|
| B10 | 01–15 | Výhry nad každým z 15 bossov |
| B10 | 16, 17, 19, 22 | 1 585 výhier bez pádu, 2 905 bojov s ulti, viac než 20 výhier naprieč kampaňami |
| B10 | 26, 28, 30, 52 | 1 579 bojov s dvojicami, 462 s odmenovou dvojicou, 54 s tajnou trojicou |
| B10 | 35, 36, 38 | 57 rôznych trojíc. Odmenová dvojica dokladá aj použitie odmenovej karty |
| B10 | 46, 47, 58 | Raz Meeting do 5 ťahov, 342 úplných pádov, štyri výhry pri 1 HP tímu v závere |
| KS9 a pravidlá návštev | 49, 53, 57 | Štyri vstupy na kampaň, 12 dokumentov z reálnej kuchynky. Desať návštev vyžaduje viac behov |
| Model a katalóg | 18, 20, 21, 23–25, 27, 29, 31–34, 37, 39–45, 48, 50, 51, 54–56, 59, 60 | Overené udalosťami a hranicami. Bez samostatného potvrdenia danej podmienky v tejto dávke B10 |

Konkrétna reprodukcia ACH-46 je steady 40003 elixir, druhý pokus, Aegis, Ember, Chronos. ACH-58 sa v rovnakom behu podaril s Chronosom, Elixir a Aurorou pri HP 0/1/0. Ďalšie prípady sú steady 50001 nox, rotate 40005 hex a rotate 50003 elixir. Výhra bez ulti sa pri tejto stratégii nevyskytla. Nevylučuje to výhru hráča.

Pri každom z 60 ID test využíva skutočný prvý prechod v pripravenom profile, stav pred ním, hodnoty cieľ − 1, cieľ, cieľ + 1, duplicitnú udalosť po importe a obnovený postup. Pre všetky prahy kontroluje prekročenie, poradie odmien a počet scén. Súčet pozorovaní B10 nie je živý profil. Načítanie dát zo simulátora nikdy automaticky nepripíše hráčovi úspech.
