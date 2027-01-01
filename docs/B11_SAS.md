# B11.10 · SAS Necromancer · šiesta kapitola

## B11.10a · Vstup po piatej odmene

Na troch zmluvách prešlo 126 dostupných zostáv zo vzorovej trasy, 35 porovnaní s modelom a 10 testov vstupu vrátane regresií Query Architecta.

Po queryDone ponúknu sasTeams a previewSas dostupné trojice a výbavu. Až confirmSas uloží tím a sasEntry otvorí päť kariet s piatimi bodmi energie. Zachová poradie hráča, zranenia aj aktívne karty. Pri prehre predošlého bossa sa nový boj neotvorí.

Na trase 47 s prvou záchranou Elixir bolo 56, 35 a 35 prípustných trojíc. Pri druhej a tretej zmluve v tejto trase jeden hrdina padol v piatom boji. Prvé oznámenie určuje cieľ Opakovaného výpočtu. HP bossa podľa zmluvy sú 144, 160 a 165. [Kontrola vstupu](../v2/campaign/test-sas-opening.mjs).

## B11.10b · Celý súboj a obmena 6a

Prešlo 66 testov vrátane starších záznamov SAS. Pri 140 porovnaniach na Pracovnom dni sa priebeh podľa sledovaných údajov zhodoval s D5.

[Spoločné akcie B7](simulations/b7-sas-actions.mjs) zachovávajú historické prehrávanie. [Pravidlá klienta](../v2/live/sas-rules.mjs) uplatňujú zmluvu pred blokovaním. Makro zostáva na pôvodnom nositeľovi. Prirážka sa určí pred efektom karty a nevzťahuje sa na ulti. Zničenie záznamu nezraní bossa prebytkom úderu. V obmene Dedičstvo starej verzie sa pri odpovedi počet živých záznamov prepočíta a za každý zničený záznam sa pri pokračujúcom boji vrátia 4 body poškodenia.

[Kontroly](../v2/campaign/test-sas-combat.mjs) zahŕňajú 40 kariet, 10 ulti, hranice štítu a zmeny fázy na troch zmluvách. Na Pracovnom dni sa pri 35 zostavách a štyroch rozdaniach porovnávali názvy avizovaných a vykonaných útokov, presmerovania, zdravie tímu, výsledok, počet ťahov, kombinácií a ulti. Obmena sa objavila v 122 zo 140 behov. Samostatne sa kontroloval celý výsledný stav po prehratí zo zoznamu rozhodnutí.

Na jedinej trase 47 vyhrala priemerná automatická stratégia 54 z 56, 31 z 35 a 30 z 35 súbojov. Zdravie aj dostupné zostavy sa medzi zmluvami líšili. Z týchto čísel nemožno určiť úspešnosť ľudí ani izolovaný efekt zmeny zmluvy.

## B11.10c · Uloženie a šiesta záchrana

Prešlo 183 kontrol kampane a 4 nové testy postupu po šiestom boji. Overená cesta od Hydry po šiestu záchranu a späť do prvej kuchynky na troch zmluvách.

[Postup](../v2/campaign/sas-path.mjs) ukladá potvrdené príkazy. currentSas obnoví stav vrátane cien, cieľov, záznamov a pomoci. Po prehre sasRetryOptions ponúkne prípustné zostavy a jednu pomoc na nasledujúci pokus. commitSas prijíma kartu s potrebným cieľom, ukončenie ťahu alebo potvrdené opakovanie. Záznam remízy používa spoločné pravidlá pokusov.

Potvrdená výhra otvára free6. sasVictory zaznamená poslednú víťaznú zostavu, výbavu a obnovu HP. Šiesty zachránený je deviaty v evidencii. Počet bežných odmien zostane štyri. Náhľad návratu do prvej kuchynky zahŕňa tri výhry, záchrany a dve neskoršie odmeny. [Testy](../v2/campaign/test-sas-path.mjs) pokrývajú aj odmietnutý zápis, poškodený záznam, zastarané potvrdenie, opakovanie s novým tímom a všetky štyri možnosti pomoci.
