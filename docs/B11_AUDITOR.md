# B11.14 · Grand Auditor · deviaty súboj

## B11.14a · Povinná Hex a dočasné vylepšenie

[Príprava](../v2/campaign/auditor-prep.mjs) využíva pravidlá D5. Od potvrdenia siedmej odmeny poskytuje jadro informáciu, že do deviateho súboja treba Hex. Až po ôsmej odmene sprístupní výber dvoch ďalších hrdinov. Hex môže stáť na ktoromkoľvek mieste. Ak padla v ôsmom boji, v príprave dostane polovicu zdravia zaokrúhlenú nahor. Ostatní vyradení ostávajú mimo výberu.

Ak nemá žiadnu vylepšenú kartu, jej prvá vybavená základná karta dostane dočasne úroveň II. Ani táto úroveň, ani návrat Hex neprepíšu ôsmu výhru. [Testy](../v2/campaign/test-auditor-prep.mjs) zahŕňajú aj vylepšenú kartu v rezerve, staršie zranenie a odmietnutie poškodenej pozície. Náhľad neukazuje ruku a nezačína boj. Deväť výhier zatiaľ jadro neumožňuje.

Prešlo 5 kontrol vrátane 756 príprav v siedmich poradiach záchran. Na troch uložených trasách po Firewalle bolo podľa vyradených hrdinov dostupných 36, 21 a 28 trojíc.

## B11.14b · Potvrdenie zostavy a otvorenie spisu

Po výbere ôsmej odmeny confirmAuditor uloží zostavu a zmeny výbavy. auditorEntry obnoví ruku, zdravie a prvý Záznam o pochybení. Semeno sa počíta pre deviaty boj so zachovaním pôvodnej postupnosti kariet D5. Na troch zmluvách má boss 151, 168 a 173 HP. Prvý útok má silu 14, 16 a 17. Dočasná II patrí iba do súboja. Námietka Hex vyžaduje živú Hex a kladnú prirážku pri základnom útoku. Na začiatku nie je dostupná.

Na troch uložených trasách semena 47 prešli náhradná kópia v pamäti, odmietnutie duplicitnej a pozmenenej zostavy, zlyhanie zápisu aj návrat do druhej kuchynky so stratou siedmej a ôsmej výhry. [Skúšky](../v2/campaign/test-auditor-opening.mjs) v repozitári vytvárajú trasy od začiatku.

## B11.14c · Útoky, história a ručná námietka

[Pravidlá](../v2/live/auditor-rules.mjs) používajú rovnaké akcie ako B7. Inšpekcia sleduje dve posledné schopnosti, nedostatok troch rôznych dôkazov môže odobrať štíty a záverečná správa vynuluje počet zistení. Pri obmene 9a môžu dvaja oslovení bežnými kartami ubrať jedno zistenie. Pri 9b rozhoduje posledný hráč bežnej karty. Zmena cieľa sa riadi miernejším pravidlom D5.

Pri ukončení ťahu hráč môže namiesto obyčajného konca zvoliť príkaz `["end","hex"]`. Raz za pokus zruší kladnú prirážku základného útoku. História schopností a základný útok ostanú. Bez rozhodnutia hráča sa schopnosť neminie. V automatickom porovnaní ju stratégia použila pri prvej možnosti rovnako ako simulátor.

[Porovnanie D5](../v2/campaign/test-auditor-combat.mjs) na Pracovnom dni prešlo v 84 prípadoch (21 trojíc × štyri rozdané ruky). Zhodli sa avíza, vykonané útoky, presmerovania, zdravie, výsledok, dvojice, trojice, ulti a použitie námietky. Stratégia average vyhrala 63 súbojov, námietku použila v 12. Ide o jedinú trasu s rôznymi rozdaniami. Na všetkých troch zmluvách sa zhodovalo prehratie 148 záznamov s priamym bojom. Prešlo tiež 39 regresií B7 po vyčlenení spoločných akcií.

## B11.14d · Deviaty výsledok

[Záznam príkazov](../v2/campaign/auditor-path.mjs) ukladá potvrdenú zostavu a históriu krokov. Po prehre ostáva Hex povinná aj pri výmene tímu. Nový pokus obnoví námietku a umožní zvoliť jednu pomoc. Pri výhre sa priradí vylepšenie základnej karty hrdinu mimo trojice podľa pravidla D2. Nepribúda ôsma záchrana ani siedmy bežný výber odmeny. Dočasná II sa nezapíše do trvalej výbavy.

Pred vstupom do tretej kuchynky sa dá vrátiť do druhej. Náhľad uvádza stratu výhier 7 až 9 aj vylepšenia v rezerve. Objavy sa nestratia. Stav auditorDone je hranica tohto bloku.

[Štyri skúšky](../v2/campaign/test-auditor-path.mjs) prešli nad obnovenými kampaňami. Samostatná kontrola v Node s náhradami závislostí prehliadača uložila každý krok od začiatku až po deviaty výsledok na troch zmluvách. Obnova z ďalšieho procesu potvrdila troch víťazov aj príjemcu bonusu. Pri semene 47 a použitých výberoch dostala na Home Office vylepšenie Volt, na zvyšných zmluvách Nox. Toto je výsledok konkrétnych zostáv.
