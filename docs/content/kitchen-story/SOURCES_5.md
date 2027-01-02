# KS48 · Čo smieme odovzdať hráčovi

Záloha je celý nemenný strom priečinka na [152eb3c3](https://github.com/future255-top/office-nightmare/tree/152eb3c304656f6c4e713eedc37ee05de511c69c/docs/content/kitchen-story). Pred úpravou porovnaných všetkých 82 súborov a lokálny archív s obsahom priečinka. Obnova z GitHubu cez git restore --source=152eb3c304656f6c4e713eedc37ee05de511c69c -- docs/content/kitchen-story/ do čistej pracovnej kópie. V2 pri odčítaní zodpovedala c6bd011b. Hranicou je room2.

| Úsek | Dôkaz z path.mjs po potvrdení | Použitie |
|---|---|---|
| Prológ a voľba | phase, route po choose | 01 iba prvé otvorenie, 02 nová hra, voľba nie je oslobodenie |
| B01 a B02 | saveTurn, run.s, combat.action, films, openingHand, retryChoices | live-tutor a priority4, ponuka pomoci sa líši od účinku, dôkaz ovládania podľa evidence4 |
| Oslobodenia | free1 až free6, posledné skutočné rescued | zaradenie do príbehu až po výhre, oddelene od rozhodnutia o výbave |
| B03 | currentInbox, legal.discard, announcement.hand a inboxLog | možnosť odhodiť, zvyšok správ a druhá kamera až po free3 |
| C2 č. 1 | commitKitchen, kitchenState, kitchenTeams, kitchen.events | stav room vlastní B11. Knižnica KS poskytne text TO-C2-1, IN-1 a dostupných hovoriacich |
| B04 | confirmDashboard, currentDashboard, dashboardLog, dashboardRewards | odhalenie 07, kryštály, odmena až po commitDashboardReward |
| B05 | confirmQuery, currentQuery, queryLog, queryRewards | živé avízo, návrat karty a samostatná odmena commitQueryReward |
| B06 | confirmSas, currentSas, sasLog, sasVictory | makro a záznamy, šiesta záchrana bez nároku na ďalšiu bežnú odmenu |
| C2 č. 2 | room2, secondKitchen.events a kitchenState | IN-2 a deväť prítomných, žiadny návrat k prvej návšteve |
| Návrat | previewKitchenReturn nevytvára text, iba úspešné confirmKitchenReturn vracia room | zachovať vedomosti a zrušiť obsah z opustenej vetvy |

Zachovať KS47 pre jeho podporované verzie. Story-flow je zdroj poradia a textov, žiadne paralelné rozdeľovanie výhier. Presence4 odlišuje zdravie a rezervu. Kitchen4 sa pri živom vstupe nespúšťa ako druhé počítadlo. Loading4 drží dva tipy mimo boja. Interné frame a p nesmú opustiť hostiteľa. Náhľad, zlyhaný primárny zápis a opakovaný stav nevrátia udalosť.
