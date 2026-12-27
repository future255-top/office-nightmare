# 2.01.3c3c1 — schválený layout A2, technický bojový HUD (27.12.2026)

Používateľ výslovne schválil návrh A2 pre bojové rozhranie. Tento podblok implementuje rozloženie a ovládanie, nie finálne 3D postavy, arénu, unikátne card art či animácie kúziel. Existujúca kalibračná geometria je viditeľne označená ako testovacia, s proxy artom na kartách. Žiadne súkromné obrázky, nové finálne vizuály ani publikácia 1.x.

## Spustenie
```sh
cd v2
npm ci
npm run dev
# otvoriť vypísanú lokálnu adresu s /battle.html
npm run build
npm run preview
# /battle.html na vypísanej lokálnej adrese
```
`index.html` zostáva pôvodná kalibračná stránka, Vite multi-entry pridáva `battle.html` do samostatného v2/dist buildu. Žiadny zásah do pôvodného koreňového buildu. 
- Bojový HUD: jedno spoločné HP bossa, level/ťah, avizovaná akcia, tri HP/štíty, energia, balík/odklad, názvy, efekty, cena a rank karty. Samostatný pevný spodný tray, dynamicky 0–7 kariet, plocha arény sa pri zmene počtu kariet alebo výbere nemení. Pri portréte funkčný, scrollovateľný panel kariet; dlhšie responsive a safe-area testy v 2.01.4.
- `src/battle-ui.js` napája existujúci game-session, card-targeting a controller; prvý klik vyberie, druhý platný klik na 3D objekt odošle príkaz. Výber možno zrušiť opakovaným klikom/Escape. Platné ciele sú označené podľa schváleného A2 (modré kruhy pri podpore, farba karty pri útoku), dostupné tlačidlá HP umožňujú myš, dotyk aj klávesnicu. 
- `src/battle-renderer.js` využíva existujúce kalibračné icosahedróny a Three.js raycast, pripája identitu entít, prispôsobuje rozostupy, zvýrazňuje valid targets, pri nedostupnom alebo stratenom WebGL ponechá funkčné prístupné tlačidlá cieľov. Nepridáva finálne assety ani nové spelly/animácie. Kalibračné idle je pôvodné.
- Dočasné textové QA ovládanie pri neaktívnom boji: nový izolovaný profil, odomknuté boss tlačidlá, retry/abandon/odmeny/reset a recovery. Používa existujúci predvolený tím, seed 99 pre reprodukovateľný test. Nie schválený dizajn menu ani výberu hrdinov, tieto časti ešte predložiť na schválenie. Ďalší podblok má otestovať reálne UI pre oboch bossov, odmeny, uloženie/reset a prechody; následne samostatné schválenia animácií/finálneho artu.

## Testy
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/battle-ui-browser.mjs
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/browser-smoke.mjs
```
- 78/78 unit PASS; Vite multi-entry build PASS (index a battle).
- Chromium 143: 3/3 reálne DOM výbery kariet + raycast interakcie na WebGL canvas pri 1280×720 (myš, klávesnica), 844×390 a 390×844 (simulovaný dotyk). Skutočná podpora na zvolenom hrdinovi, útok na bossa, nezmenená energia pri prvom kliku, správne odpočítanie energie a HP pri aktivácii, Escape, ďalší ťah, nemenná veľkosť arény, žiadny horizontálny overflow celej stránky, nezmenený legacy marker.
- 2/2 nové fallback scenáre: WebGL nedostupné aj stratené počas výberu karty; ovládanie cez tlačidlá stále funkčné a stav zachovaný.
- 3/3 viewporty + 2/2 fallback scenáre starej kalibračnej stránky PASS. Celkom 10/10 browser scenárov. Fyzický mobil, celé kampane cez UI, výkonnostné merania a finálne animované modely ešte neoverené.
