# B8.2j · Ktoré rozhodnutie zmenilo boj

**Na Dashboarde bolo dôležitejšie zničiť kryštály ako vybrať správny prvý kryštál.** Pri SAS sa výsledok menil podľa štýlu hry. Pri Auditorovi zvládla obrana štítov úplne odstrániť stratu ochrany, ale prísnejšie vyhýbanie sa opakovaniam stálo sedem výhier.

## Päť súbojov, dve vzorky

Rovnako ako pri [odmenách](ODMENY.md) berieme prvých päť rozdaní z dávok 1–50 a 10 001–10 050. Každé hráme so siedmimi prvými záchranami. Všetkých 70 [kontrolných ciest](paths.mjs) s možnosťou opakovania dosiahlo aspoň ôsmy súboj. V tabuľke je počet výhier v prvom pokuse zo 35 v každej dávke. Poradie čísel zodpovedá poradiu taktík.

| Boss a taktika hlavného tímu | 1–5 | 10 001–10 005 |
|---|---:|---:|
| Dashboard, priemerný hráč · boss / Filter / DAX | 7 / 35 / 35 | 0 / 35 / 35 |
| Dashboard, útočník · boss / Filter / DAX | 0 / 28 / 28 | 0 / 14 / 14 |
| Query · priemer / plán / dvojice | 21 / 21 / 21 | 35 / 35 / 28 |
| SAS, priemerný hráč · boss / záznamy | 25 / 17 | 21 / 24 |
| SAS, útočník · boss / záznamy | 7 / 12 | 0 / 7 |
| Meeting · priemer / plán / hlasovanie / aj úplný blok | 35 / 35 / 35 / 35 | 35 / 35 / 35 / 35 |
| Auditor · priemer / prvá / posledná / plán / štíty / aj obmedzenie opakovaní | 10 / 7 / 0 / 4 / 11 / 4 | 19 / 7 / 9 / 9 / 14 / 14 |

Každá skupina taktík začína v totožnom stave B7 so skutočným tímom, jeho zdravím, odmenou aj rozdaním. Výsledok variantu sa neprenáša do nasledujúcej kapitoly. Cesty sa môžu prekrývať, najmä na Dashboarde s pôvodnou trojicou po oddychu. Každá dávka má päť rôznych rozdaní. Výsledky preto nemožno použiť ako odhad úspešnosti ľudí.

[Plán](tactics-play.mjs) porovná zisk pri jednej a dvoch viditeľných akciách podľa priemerného hodnotenia B8. Zahrá prvú a všetko prepočíta. Pri doberaní sa plán končí pred hodnotením ďalšej karty. Špeciálne taktiky pridávajú body za konkrétny cieľ. Bodovanie ovplyvňuje rozhodnutie, pravidlá prechodu ostávajú v B7.

## Dashboard

Kartu vyberáme podľa zásahu bossa, potom prípadne zmeníme cieľ na prvý živý kryštál v určenom poradí. Po zničení oboch útoky pokračujú na bossa. Na rozdaní 1 s prvou záchranou Elixir priemerný priamy útok prehral v 11. ťahu. Filter ako prvý cieľ viedol k výhre v 10. ťahu so 45 HP.

Zo 140 avizovaných blokov pri priamom priemernom útoku bolo v 133 ťahoch možné zahrať Úder štítom s bonusom. Skutočne ho blok zasiahol 126-krát a 14 blokov vypršalo. Súčet hodnôt sa dal zaplatiť v 14 ťahoch, ani raz nemal pri tejto možnosti aktívny bonus. V doplnkovej zostave s Elixir a Ember bolo Dvojité sérum hrateľné v 21 blokovaných ťahoch, tiež bez bonusu. Ďalšia trojica vybraná pred rozdaním podľa dostupnosti Nexus, Hex, Oracle a Elixir pri priamom útoku nezažila ani jeden blok.

Pri každom blokovanom rozhodnutí sme na legálnych náhľadoch sledovali [deväť bonusov](../../BALANS_2.0.md#b73d). Prevláda kombinácia častej dostupnosti Aegis a jej štítu v rozhodujúcom okamihu. Zriedkavé kombinácie treba ďalej posúdiť. Pre diskusiu o avíze má zmysel odlíšiť čakajúci blok od konkrétnej straty bonusu pri označenej karte. Zrozumiteľnosť pre hráča zatiaľ nebola testovaná.

## Query

Plánujeme iba počas ROLLBACKU. Dve po sebe idúce rozhodnutia so skutočnou stratou HP bossa pridajú 40 bodov. Počet prerušení stúpol z 82/249 odpovedí pri obyčajnom pláne na 137/235 a liečenie bossa kleslo z 1 271 na 554 HP. Na rozdaní 10 001 s Elixir dvojice obmedzili liečenie z 34 na 15, tím však prehral v 17. ťahu. Bez tohto uprednostnenia vyhral v 20. ťahu so 14 HP.

Po 28 výhrach nad Dashboardom nemohla znovu nastúpiť celá víťazná trojica. Priemer v týchto prípadoch vyhral 28/28, dvojice 21/28. Pri dobrovoľnom výbere vyhrali obe taktiky 28/42. Hlavná zostava vždy dostala odmenu. Prvá povolená trojica bez účastníkov predošlej výhry nedostala žiadnu a prehrala všetkých 70 bojov každou z troch taktík. Keď sme zachovali prvé dve miesta aj ich karty a na tretie nasadili účastníka s odmenou, priemer vyhral 35/70 a oba plány 28/70. Zmenil sa aj hrdina, jeho zdravie a tri karty. Pri pevnom tíme B5 nedovoľuje vynechať povinnú odmenu ani ju pridať neoprávnenému tímu. Na zváženie je upozornenie ešte pred potvrdením úplnej výmeny.

V skupine so štítmi a liečením sme volili Aegis a Elixir, potom dostupnú posilu v poradí Nexus, Aurora, Oracle, Hex. Priemer aj oba plány vyhrali 70/70, pri dvojiciach trval boj typicky 18 ťahov oproti 19 pri obyčajnom pláne. Pri prvej dostupnej ulti a inak prvej alebo poslednej karte prekročilo 30 ťahov 21 a 26 bojov. Pri žiadnom z troch hodnotiacich postupov tu dĺžka neprekročila 25 ťahov. Najdlhší boj vyhrali Aegis, Elixir a Oracle s poslednou kartou na rozdaní 10 004 a prvej záchrane Volt. V 43. ťahu prežili s 5 HP.

## SAS

Pri zásahu záznamov má prvý prednosť pred druhým. Priemernému hráčovi zmena zachránila 3 a vzala 8 výhier. Útočník získal 12 bez straty. Na rozdaní 10 005 s prvou záchranou Volt zničenie dvoch záznamov zmenilo priemernú prehru v 9. ťahu na výhru v 13. so 4 HP.

| Štýl a cieľ | Ťahy s prirážkou | Z nich so zablokovanou kartou | Blokované karty | Vynútené konce ťahu | Zaplatené prirážky |
|---|---:|---:|---:|---:|---:|
| Priemer, boss | 109 | 50 | 64 | 0 | 104 |
| Priemer, záznamy | 114 | 55 | 73 | 4 | 103 |
| Útočník, boss | 110 | 61 | 75 | 0 | 94 |
| Útočník, záznamy | 124 | 63 | 91 | 7 | 89 |

Karta sa započíta raz za ťah, ak by bola v okamihu rozhodnutia inak legálna a bežná cena by sa ešte zmestila do energie. Vynútený koniec znamená stratu poslednej hrateľnej možnosti. V 280 súbojoch ani raz nevznikla možnosť ulti pri súčte základných platieb pod 6. V samostatnej záťažovej skúške sme v prvých dvoch ťahoch nechali aspoň dve energie a v treťom uprednostnili kartu, ktorá vďaka prirážke sprístupní ulti. V 49/70 bojoch ju stratégia skutočne využila skôr, než by stačili samotné základné ceny. Ide o kontrolu nabitia pri rovnakých vykonaných platbách. Správanie pri zrušení prirážky sme nesimulovali.

## Meeting

Za každého chýbajúceho hlasujúceho odpočítavame 26 bodov. Účasť stúpla zo 197/201 na 210/210 hlasovaní. Ďalších 42 bodov za úplný blok Zamietnutej námietky zvýšilo počet takýchto blokov z 28 na 49 pri 147 útokoch. Oproti samotnému hlasovaniu to stálo spolu 7 ťahov navyše a zachránilo 314 HP. Všetky hlavné tímy začínali po oddychu so 108 HP. Vplyv kuchynky ukazuje [B8.2i](ODMENY.md).

## Auditor

Prvá a posledná karta používajú pravidlo B7 s prednosťou prvej pripravenej ulti. K obyčajnému plánu pridávame najprv ochranu štítov, za každú chýbajúcu rôznu schopnosť odpočítame 10 bodov a za každý ohrozený bod štítu 3. Potom pridáme aj trest 50 bodov za opakovanie. Keď by každá ďalšia akcia opakovala jednu z dvoch posledných schopností a ani plán by hodnotu nezlepšil, tím môže skončiť ťah skôr.

| Taktika | Výhry | Opakovania pri odpovediach | Splnené dôkazy | Odstránené body štítov |
|---|---:|---:|---:|---:|
| Priemer | 29 | 80 | 125/203 | 33 |
| Prvá karta | 14 | 75 | 152/215 | 361 |
| Posledná karta | 9 | 241 | 130/204 | 340 |
| Plán | 13 | 49 | 154/207 | 46 |
| Ochrana štítov | 25 | 47 | 187/214 | 0 |
| Aj obmedzenie opakovaní | 18 | 0 | 180/197 | 0 |

Pri úplnej výmene tímu prehrala prvá oprávnená trojica bez odmeny všetkých 70 bojov každou zo štyroch taktík s hodnotením. Pri vyčerpaní odmien pokračujúcich hrdinov vyhrala prvá taká trojica všetkých sedem dostupných prípadov každou z nich. Rozsah ponúk všetkých trojíc uvádza [B8.2i](ODMENY.md).

**Samostatný vplyv zranenia.** Hlavnú zostavu vždy pred Meetingom vyliečil oddych. Preto sme [prehrali obe možnosti kuchynky](tactics-injury.mjs) s rovnakou trojicou. Na 10 cestách nik nebol zranený, na 5 nebola vhodná ponuka a na 9 nevyhrali obidve vetvy. V 46 pároch proti Auditorovi nastúpili rovnakí traja náhradníci bez odmeny s rovnakými kartami a rozdaním. Líšilo sa iba aktuálne zdravie a strop HP jedného z nich. V oboch vetvách prehrali každou zo štyroch taktík. Pri priemernej stratégii ostalo bossovi so zraneným súperom spolu o 233 HP viac. Z tejto zostavy nemožno určiť, ako často by zranenie zvrátilo tesnú výhru.

## Reprodukcia

[Meranie](tactics.mjs) zahŕňa 3 686 porovnávaných bojov a 110 prípravných bojov na overenie zranení. Doplnkové skupiny môžu obsahovať rovnaký vstup ako hlavná skupina. V porovnaniach nebola remíza ani prekročenie limitu 120 ťahov alebo 1 024 akcií. [Údaje](tactics.json) rozlišujú obe dávky, [výber tímov](tactics-probe.mjs), páry so zmenou výsledku v oboch smeroch a príklady. Voľba `--records` vypíše aj vstupy a jednotlivé rozhodnutia po cestách.

```sh
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8-campaign/tactics.mjs | cmp - docs/simulations/b8-campaign/tactics.json
node --test docs/simulations/b8-campaign/tactics.test.mjs
```
