# B11.8g · Príbeh a tri kampane

## 1. Spoločný zápis po porade

Prevzaté [KS72](content/kitchen-story/HANDOFF_6.md) a [MP79](content/meta-progression/HANDOFF_6.md) z vetiev f2fce032 a eb0ac50c. Oba adresáre obsahujú aj predchádzajúce závislosti a samostatné ukážky. Žiadna z nich sa nenačítava pri štarte v21.

[Hostiteľ](../v2/campaign/slot-story.mjs) vracia opt-in rozhranie storySlots(). Vytvorenie a úvodné kroky používajú create a advance, od Inboxu pokračuje step. Čítanie cez inspect a potvrdenie cez answer vychádzajú z rovnakého slotu, behu, revízie a polohy v texte. Použiť pôvodnú revíziu zobrazenú pri výbere. Každý príkaz so zmenou má jedinečné ID. Zmenu hry aj denníka potvrdzuje jedna transakcia. Bez modulov BD a Session zostane denník funkčný. Hlášky BD55 podporuje iba B03 až B06. Pri výpadku voliteľného obsahu MP môže pokračovať bez textu. Staré pozície bez denníka nedopĺňajú spätne prečítané scény.

Overiť z koreňa cez `node v2/campaign/check-slot-story.mjs`. Samostatná skúška prehrá v druhom slote od Hydry až po siedmu záchranu bez externej vetvy. Overuje výpadok počas ALL-07, obnovu druhej vety, odmietnutie starého kliknutia a predčasnej odmeny, III-B, export a import aj návrat do kuchynky. Prešla na Home Office, semeno 47. Tri sloty a samostatný návrat druhého prešli aj v demo6. Trasy MP prešli cez 116 krokov na troch zmluvách. Prešlo 93 skúšok KS po spresnení testov hranice podpory na meetingDone. Za touto hranicou musí KS72 mlčať.

ON/1 v tomto bode podporuje hru po meetingDone vrátane nároku stage7. Pripravenosť ďalšej scény sama nezačne Firewall. Správa troch slotov ešte nepokrýva ôsmy boj. Nepoužiť na živé pozície. browser6.py vrátil kód 77, Chromium chýba. Overiť skutočný IndexedDB, opätovné spustenie a telefón pred aktiváciou. B11.8g zostáva otvorené.

## Regresie po prevzatí

Na aktuálnom jadre prešlo aj 24 skúšok MP6 s predchádzajúcim KS60 a BD55. Kombináciu KS72 s MP79 a bez BD overuje samostatný check-slot-story. Test stress6 so semenom 6072027 v pamäti prešiel cez 50 porúch pri celom príkaze, 9 950 porúch pri zápise pripravených údajov a 100 konfliktných dvojíc. V každej dvojici sa potvrdila práve jedna voľba. Skúška trvalého úložiska zostáva otvorená.
