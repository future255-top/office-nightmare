# Uzávierka

Schválené sú dĺžky 3, 5 a 15 bez úplného dopĺňania zdravia medzi kolami. Všetky ďalšie čísla, trasy a hodnotenie sú pracovné návrhy na overenie hlavným agentom.

| Trasa | Poradie podľa D4 |
|---|---|
| Krátka uzávierka | 1, 2, 3 |
| Mesačná uzávierka | 1, 4, 7, 10, 13 |
| Ročná uzávierka | 1 až 15 vrátane |

1. Po titulkoch vyber tri rôzne postavy, po tri karty z každej sady, úrovne, vetvy III a jednu zmluvu. Začni s plnými HP podľa B1. Zostava a výbava zostávajú pevné. Bez fragmentov, nákupov, príbehových schopností a odmien kampane.
2. Po výhre doplň živým 40 % chýbajúcich HP zaokrúhlene nahor. Vyradený má nulu, nedostáva karty ani akcie. Po každom treťom víťazstve pred ďalším bojom vstane s 25 % maxima zaokrúhlene nahor. Nový balík vytvor iba z aktívnych postáv. Neprenášaj štíty, efekty, nabitie, ruku ani zásobu energie. Posledné HP po finále už nedopĺňaj.
3. Prehra alebo remíza uzavrie pokus jedným neúspechom. Nový pokus má nové run ID. Výhra vyžaduje všetky kolá. Eviduj poradie bossov, ťahy a výsledky kôl, HP na konci kôl, súčet ťahov, vyradení a ulti. Pri rovnakom režime a zmluve porovnaj lokálne viac výhier, menej vyradení, potom menej ťahov. Zhodné hodnoty sú remíza. Titul Úplná dochádzka vyžaduje výhru bez vyradenia.
4. Zdrojom pravdy je denník startRush → settleRush. Pri potvrdení akcie ulož samostatný snapshot enginu s kľúčom kola a revíziou vrátane RNG, poradia kariet, efektov a stavu bossa. Pri ukončení kola ulož denník aj vymazanie snapshotu atómovo. resumeRush prepočíta ukončené kolá a zavolá synchrónny obnovovací adaptér. Ten musí overiť verziu klienta, revíziu, protivníka, výbavu a platnosť vnútorného stavu. Pri chybe obnov predchádzajúci bezpečný pár. Bez snapshotu možno obnoviť začiatok ďalšieho kola. Nevydávaj ho za presnú obnovu uprostred ťahu.
5. Pre profil odošli po ukončení iba rush s celým denníkom. Jednotlivé kolá sa započítajú pri tejto udalosti. Herné úložiská ostávajú oddelené.
