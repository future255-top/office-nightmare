# B6 · Fragmenty moci a dobrovoľné výzvy

## 31. 12. 2026 · B6.1c overené v simulátore

[Hydra a Keeper](effects.mjs) majú prvé dva pracovné účinky. Vybavená Hydra pri prvom úplnom bloku v súboji vráti spolu 3 body poškodenia aj pri viacerých zablokovaných zásahoch. Vybavený Keeper dá 1 energiu navyše pri začatí súboja. Obnova pokračuje s už započítaným účinkom.

Prešlo 34/34 testov B6 vrátane [15 nových](effects.test.mjs), 305/305 spoločných testov B1 až B4 a tri kontroly kampane. [Rozhranie pre B7 a výsledky](PROGRESS_2.0.md). Overená je mechanika oboch fragmentov. Ich vplyv na obťažnosť ostáva otvorený.

## 31. 12. 2026 · B6.1b overené v simulátore

Po prvej potvrdenej výhre nad Keeperom sa odomkne jeden prázdny slot. Pred ďalším súbojom si hráč môže vybrať Hydru, Keepera alebo iný už získaný fragment. Zmena nahradí pôvodnú voľbu a zachová všetky vlastníctva. Pri návrate k skoršiemu bossovi aj po obnove zostane výber zachovaný.

Prešlo 19/19 [testov B6](fragments.test.mjs) vrátane ôsmich nových, 305/305 spoločných testov B1 až B4 a všetky tri kontroly kampane. V tomto kroku sa overoval samotný výber.

## 31. 12. 2026 · B6.1a overené v simulátore

Prvé potvrdené víťazstvo nad každým z desiatich bossov pridá jeho fragment raz za kampaň. Opätovný priechod zachová všetkých desať pôvodných záznamov. Remíza s Keeperom pri rozdaní 47 ponechá hráčovi iba dovtedy získané fragmenty.

[Model](fragments.mjs) a [testy](fragments.test.mjs) fungujú samostatne bez B5. Prešlo 11/11 skúšok B6, 305/305 spoločných skúšok B1 až B4 aj kontrola kampane. [Podrobnosti a rozhranie pre B7](PROGRESS_2.0.md).

## Ďalší krok

**B6.1d · Inbox Overlord.** Overiť jednu bezplatnú výmenu karty v prvom ťahu vrátane náhľadu, potvrdenia, obnovy a súbehu so spamom. [Otvorené úlohy](BACKLOG.md) zahŕňajú aj ďalšie účinky, porovnanie slotov a výzvy.
