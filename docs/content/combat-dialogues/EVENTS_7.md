# Dôkazy B08 a B09 pri B11.14e

Použité súbory sú z [pripnutého jadra](https://github.com/future255-top/office-nightmare/tree/ceacac8410bd3392b98ac07d5c07d1070250ebfa/v2). Číslo ťahu slúži iba na odstup replík. Rozhodnutie o útoku patrí jadru.

|Udalosť|Zdroj|Hranica reči|
|---|---|---|
|Vstup, úspešný zápis|`campaign/path.mjs`, `confirmFirewall` alebo `confirmAuditor`, `commitDecision`, `readSave`, primárny `checkpoint`|Potvrdený začiatok má prázdny žurnál. Náhľad tímu, záloha namiesto zlyhaného zápisu a opakovaný callback mlčia.|
|Zámer a úprava cieľa|`live/firewall-rules.mjs` a `live/auditor-rules.mjs`, `announce`, `intent` a `variation`|`announcement` pred a po karte dokazuje zmenu avíza. Zmena zoznamu pri plošnom útoku ani presmerovanie nedokazujú poškodenie alebo úmysel.|
|Príkaz|`campaign/firewall-path.mjs` a `auditor-path.mjs`, `currentFirewall`, `currentAuditor`, `live/encounter-combat.mjs`|Zhodný začiatok žurnálu a vetva, nový legálny krok, `last.move`, `last.announcement`. Totožnosť vstupov kontroluje `readBattle7`.|
|Úder a zrušenie|`docs/simulations/b4/turn.mjs`, `resolveTurn`|Len `last.result.strike` určuje skutočný útok a ciele. `blocked` a `loss` odlišujú zásah štítu a života. Pri smrti horením je `strike=null`.|
|Oprava|`docs/simulations/b8-campaign/prototypes.mjs`, `resolve` a `fresh`|Až `interrupted` a `healed` pri vykonaní. Do hranice 12 sa započítava `tick`. Druhá fáza sa potvrdzuje v novom avíze a ostáva po liečení.|
|Inšpekcia a námietka|`docs/simulations/b4/auditor.mjs`, `audit`, `resolve`, `live/auditor-rules.mjs`, `canWaive` a `prepareEnd`|Legálna možnosť nie je rozhodnutie. Hráč výslovne uzavrie ťah s Hex. `storyPlan` v `b8-campaign/d4.mjs` ruší prirážku. Záznam schopností ostáva.|
|Koniec|`proposeFirewallMove` a `proposeAuditorMove`|Výsledok `battle.outcome` po všetkých účinkoch. Pri priamej smrti bez odpovede nevymýšľať zásah. `prize8` je ponuka, `firewallDone` môže zahŕňať automatickú obnovu. `auditorDone` má bonus rezervy bez novej ručnej voľby.|
|Opakovanie|`campaign/attempt-log.mjs`, `history`|Po prehre stúpne `attempt` o jeden. Pri internom `draw` sa zmení index žurnálu. Posledný úder chýba, začína sa nová relácia. Návrat má nové `secondKitchen.events`.|

Staré `run.s` po Keeperovi, budúci balík a RNG do rozhodovania o hlase nevstupujú. Údaje z prehraných pravidiel bez zápisu sú označené samostatne.
