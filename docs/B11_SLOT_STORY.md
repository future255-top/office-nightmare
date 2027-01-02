# B11.8g · Príbeh a tri kampane

## 1. Spoločný zápis po porade

Prevzaté [KS72](content/kitchen-story/HANDOFF_6.md) a [MP79](content/meta-progression/HANDOFF_6.md) z vetiev f2fce032 a eb0ac50c. Oba adresáre obsahujú aj predchádzajúce závislosti a samostatné ukážky. Žiadna z nich sa nenačítava pri štarte v21.

[Hostiteľ](../v2/campaign/slot-story.mjs) vracia opt-in rozhranie storySlots(). Vytvorenie a úvodné kroky používajú create a advance, od Inboxu pokračuje step. Čítanie cez inspect a potvrdenie cez answer vychádzajú z rovnakého slotu, behu, revízie a polohy v texte. Použiť pôvodnú revíziu zobrazenú pri výbere. Každý príkaz so zmenou má jedinečné ID. Zmenu hry aj denníka potvrdzuje jedna transakcia. Bez modulov BD a Session zostane denník funkčný. Hlášky BD55 podporuje iba B03 až B06. Pri výpadku voliteľného obsahu MP môže pokračovať bez textu. Staré pozície bez denníka nedopĺňajú spätne prečítané scény.

Overiť z koreňa cez `node v2/campaign/check-slot-story.mjs`. Samostatná skúška prehrá v druhom slote od Hydry až po siedmu záchranu bez externej vetvy. Overuje výpadok počas ALL-07, obnovu druhej vety, odmietnutie starého kliknutia a predčasnej odmeny, III-B, export a import aj návrat do kuchynky. Prešla na Home Office, semeno 47. Tri sloty a samostatný návrat druhého prešli aj v demo6. Trasy MP prešli cez 116 krokov na troch zmluvách. Prešlo 93 skúšok KS po spresnení testov hranice podpory na meetingDone. Za touto hranicou musí KS72 mlčať.

ON/1 v tomto bode podporuje hru po meetingDone vrátane nároku stage7. Pripravenosť ďalšej scény sama nezačne Firewall. Správa troch slotov ešte nepokrýva ôsmy boj. Nepoužiť na živé pozície. browser6.py vrátil kód 77, Chromium chýba. Overiť skutočný IndexedDB, opätovné spustenie a telefón pred aktiváciou. B11.8g zostáva otvorené.

## Regresie po prevzatí

Na aktuálnom jadre prešlo aj 24 skúšok MP6 s predchádzajúcim KS60 a BD55. Kombináciu KS72 s MP79 a bez BD overuje samostatný check-slot-story. Test stress6 so semenom 6072027 v pamäti prešiel cez 50 porúch pri celom príkaze, 9 950 porúch pri zápise pripravených údajov a 100 konfliktných dvojíc. V každej dvojici sa potvrdila práve jedna voľba. Skúška trvalého úložiska zostáva otvorená.

## B11.8g.3 · Reakcie počas porady

Prevzatý celý [BD67](content/combat-dialogues/HANDOFF_6.md) na revízii 72c55b8f. Balík 7 zostáva na samostatnej vetve. [Adaptér](../v2/campaign/meeting-speech.mjs) dopĺňa MP79 iba tam, kde ešte nepripravil vlastnú reč. Štandardné `storySlots()` funguje bez BD. Na zapnutie poskytnúť moduly encounter5.mjs a session5.mjs ako BD a Session podľa [skúšky](../v2/campaign/check-slot-story.mjs). Údaje z už potvrdenej ponuky prijíma ten istý hostiteľ cez take a ack. Identitu určuje uložená kampaň a revízia, samotné semeno nestačí.

Reč sa pripraví v tej istej transakcii ako denník. Hra ju smie ponúknuť len po úspešnom zápise. Pri príbehu, výučbe, obsadenom okne, siedmej záchrane a automatickom vyrovnaní odmeny ostane ticho. Potvrdenie ručnej odmeny nie je ďalší útok. Pri chýbajúcom hlasovom zázname uprostred rozbehnutého boja ostáva zachovaný denník.

Prešli oba príkazy `node v2/campaign/check-slot-story.mjs` a `node v2/campaign/check-slot-story.mjs --speech`. Na Home Office, semeno 47, boli v dvoch priechodoch B07 potvrdené spolu dve ponuky. Po prehratí cez návrat do kuchynky zostal jeden nárok stage7. Overené aj prerušenie ALL-07, odmietnutý token, blokovanie hlasu pri 11a a obnova III-B. Táto trasa nepreukazuje typickú frekvenciu v hre. Prioritu má príbeh.

Na overenie BD boli nanovo vytvorené vstupy vrátane 362 párov krokov B07, 300 samostatných bojov a skúšok KS a MP. Výsledkový súbor validation6.json aj prepisy sa zhodujú s odovzdaním. Testy používajú pamäťové úložisko. Skutočná databáza, obnova na telefóne a aktivácia v klientovi sú otvorené.
