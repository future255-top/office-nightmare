# 2.01.3b — základ progresu (27.12.2026)

Implementované izolované pravidlá, nie používateľské rozhranie. Pôvodný playtest 1.x sa nemení.

## Karty a odmeny
- 12 štartovných a 4 ďalšie karty. Každý hrdina začína s tromi.
- Chronos (červená): Uzávierka obdobia (3 energie, 21 damage).
- Aegis (modrá): Ochrana dátového skladu (1 energia, 5 vlastného štítu a presmerovanie najbližšieho jednotarget útoku na živého Aegis; plošný útok sa nepresmeruje).
- Ember (oranžová): Zlyhanie makra (2 energie, 9 damage + 4 spálenia pred každou z dvoch nasledujúcich boss akcií, spálenie ignoruje štít).
- Elixir (zelená): Automatická obnova (2 energie, okamžité liečenie 4 HP + regenerácia 4 HP počas dvoch nasledujúcich ťahov, nezachraňuje padlého hrdinu). Opätovná aplikácia obnoví trvanie periodického efektu, nesčítava vrstvy.
- Rank II: +2 pri damage a individuálnom štíte/heale, +1 pri plošnom štíte/heale, ťahaní, spálení, oslabení a regenerácii; energia a trvanie ostávajú. Presné efektové hodnoty v katalógu.
- Prvá výhra každého bossa poskytuje jednu voľbu: odomknutie ďalšej karty alebo upgrade I → II. Hydra otvorí Keepera, pred ďalšou bitkou treba vybrať čakajúcu odmenu. Opakované výhry nedávajú ďalšiu odmenu. Celkom dve odmeny za kampaň, nie automatické získanie všetkých 16 kariet. Odomknutá karta je automaticky v balíku, ak je jej vlastník vo vybranej trojici.
- Všetkých 16 rôznych kúziel má vlastné art ID a námet ilustrácie; finálne unikátne obrázky sa ešte len vytvoria. Balans pracovný.

## Profil
`campaign.js`: profil schema 1, ID kampane, revízia, dokončené levely a história odmien, vybraný tím, ID a seed aktívneho pokusu. Vylepšenia sa odvodzujú z odmien; neplatná voľba ani zastaraný pokus stav nezmenia. Prehra a retry progres zachovajú. `profile-storage.js`: izolovaný kľúč `office-nightmares:v2:campaign:v1`, overenie revízie, explicitne potvrdený reset, neprepisovanie poškodeného profilu bez potvrdenia a kontrolovaného snapshotu; chybný zápis vráti pôvodný stav. Optimistická kontrola revízií nie je transakčná synchronizácia viacerých tabov ani ochrana pred úpravou dát klientom. Živý súboj sa po jednotlivých krokoch neukladá; po reloade je možné vytvoriť nový pokus. Storage zatiaľ testovaný simulovaným localStorage, ešte nepripojený k menu/rendereru.

## Reprodukovateľné testy
```sh
npm test
node tests/simulate.mjs
node tests/simulate-campaign.mjs
npm run build
```
- Unit: 37/37 PASS (5 foundation, 16 boj, 16 progres).
- Pôvodný základ: 512 bojov, 508 výhier, 4 prehry, 0 timeoutov.
- Progres: 4 zostavy × 8 seedov, 32 výhier nad Hydrou; všetkých 16 možností prvej odmeny vetvených do 512 súbojov s Keeperom: 506 výhier, 6 prehier, 0 timeoutov, 506 korektných druhých odmien. Vetvy odomknutia 127/128 výhier; vetvy upgrade 379/384. Skúšané aj odmeny mimo vybraného tímu. Nie sú to výsledky ľudských hráčov: vysoká úspešnosť heuristiky znamená potrebu doladiť obtiažnosť pri hrateľnom playteste.
- Vite build PASS; kalibračná UI/3D scéna nezmenená, browser smoke 2.01.3a sa v tomto podbloku neopakoval. Engine sa ešte neimportuje do produkčného UI. Fyzické zariadenia ani hranie používateľom ešte neoverené.

Ďalší podblok 2.01.3c: controller pre akcie, stav a udalosti, replay, ochrana proti dvojkliku a blokovanie počas animácie; napojenie na technický HUD/renderer.
