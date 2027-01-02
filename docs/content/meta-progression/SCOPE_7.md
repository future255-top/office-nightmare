# MP80 · Hranice ON/1

Záloha je nemenný Git objekt MP79 eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437 a miestna kópia iba na čítanie. Obnova do samostatného adresára cez `git archive eb0ac50c4935bda8a3e85f5ef5a4024c1bed8437 docs/content/meta-progression | tar -x -C "$EMPTY_DIR"`. Novšie dáta držať oddelene. Vstupy overuje refs7.py podľa pins7.json. Referenčné súbory ostávajú mimo odovzdania.

| Stav na vstupe | Príkaz Path | Možné pokračovanie |
|---|---|---|
| 01 až done | opening4, pôvodné akcie MP52 | inboxOpening |
| inboxOpening až room2 | commitInbox, commitKitchen, confirmDashboard, commitDashboard, commitDashboardReward, confirmQuery, commitQuery, commitQueryReward, confirmSas, commitSas | B03 až B06 podľa Path |
| room2 | commitKitchen alebo confirmMeeting | room2 alebo meetingOpening |
| meetingOpening, meeting | commitMeeting | meeting, free7 alebo meetingDone |
| free7 | commitMeetingReward | meetingDone |
| meetingDone | confirmFirewall(team,changes) | firewallOpening |
| firewallOpening, firewall | commitFirewall(move) | firewall, prize8 alebo firewallDone |
| prize8 | commitFirewallReward(choice) | firewallDone |
| firewallDone | confirmAuditor(team,changes) | auditorOpening |
| auditorOpening, auditor | commitAuditor(move) | auditor alebo auditorDone |
| B07 až auditorDone | previewKitchenReturn a samostatné confirmKitchenReturn | room2 iba po súhlase |

MP79 končí na meetingDone. BD55 a KS60 končia pred poradou. V B11.14e sa zmenil aj content6. Pri kombinácii pôvodného MP79 s KS72 bez BD má check-slot-story pri 05a null namiesto kurzora. Presná verzia hlavného stromu podmieňuje volanie BD prítomnosťou oboch modulov. Zachovať túto opravu. KS72 pozná poradu vrátane ALL-07, BD67 pozná potvrdené pohyby B07. Za meetingDone sa ich pokrytie končí.

Po siedmej záchrane už počet zachránených neurčuje kapitolu. Katalóg používa ID Firewall s veľkým F. Osem má šiesty výber, deväť automatickú rezervu, nikdy nový ručný nárok. Hex patrí do každej zostavy B09. Nedovoliť klientovi zadávať výsledok, ruku, RNG, históriu, odmenu rezervy, objavy, dočasnú úroveň, počet pokusov, draw, fázu alebo účtenku. Klient potvrdzuje konkrétnu ponuku z Path, pomoc iba v retry, námietku iba ako ručné ukončenie ťahu. Hostiteľ viaže slot, run, ID, čas a očakávanú revíziu a publikuje jediným CAS.

MP79 na B11.14e, vzorka free71, 30 behov baseline7.mjs v Node 24.24.0 súbežne s regresiou. Medián a p95 v ms pre pamäťové čítanie 1,97 / 12,77, obnovu 177,54 / 844,89 a potvrdenie 376,04 / 1071,11. Priame porovnanie vyžaduje rovnaké zaťaženie aj dáta.
