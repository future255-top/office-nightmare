# A3.10 · Kúzla prvých štyroch hrdinov

V súkromnej PWA v15.0 sú od 30. 12. 2026 dostupné všetky štyri sady. Používateľ schválil aj [Elixir R1](A3_9_ELIXIR.md) a požiadal o výraznejšiu Veľkú uzávierku a nasadenie na skúšku. Používateľ následne schválil aj v15.0 s Veľkou uzávierkou R2. Meranie výkonu zariadenia ostáva otvorené.

Pri príprave [A4.2](../v2/lab/a42/README.md) sa v zdroji v15.0 zopakovala chyba pri strate posledného HP hrdinu. Rozhranie mohlo kontrolovať deväť kariet v okamihu, keď v boji ostali dvaja hrdinovia so šiestimi kartami. Oprava prechodného stavu je vo vývojovej vetve. Nasadená v15.0 ju zatiaľ neobsahuje.

## Vstupy na telefóne

Na pôvodnej súkromnej adrese hry otvor v Chrome na šírku jeden z týchto vstupov.

| Cesta | Ovládanie |
|---|---|
| `/boj-15.html?test=chronos` | Veľká uzávierka je vybraná. Ťukni na Hydru. Pri dvoch započítaných spojencoch ostane 58 z 80 HP. |
| `/boj-15.html?test=kuzla` | Zvoľ hrdinu, kartu I alebo II, pasívnu schopnosť alebo ulti. Na bojisku stačí vybrať cieľ. Tlačidlo Znova obnoví rovnaké rozdanie. |
| `/hra-15.html` | Hlavné menu s tlačidlami Kúzla, Súboj a Test FPS. Pokračovať načíta existujúci postup. |
| `/boj-15.html` | Priamy vstup do bežného súboja. |
| `/boj-15.html?test=kuzla&basic=1` | Kontrola náhradného zobrazenia bez plátna pri 24 snímkach za sekundu. |

Útočný cieľ je boss. Pri liečení, ochrane a podpore vyber živú postavu. Pri pasívke predvolená karta vytvorí vhodnú situáciu. Ak treba ďalší ťah, skúška ho po karte spustí automaticky. V ostatných prípadoch stlač Ukončiť ťah, ak chceš vidieť odraz, odplatu, horenie alebo neskoršie liečenie. V ponuke Elixir sa dá zmeniť zloženie tímu a stav horenia pri Dvojitom sére.

Tréning nepíše do kampane. Obsahuje 32 volieb kariet, štyri pasívky a štyri ulti. Stupeň II odmenových kariet možno vyskúšať aj tam, kde ho prvá výhra ešte neponúka. Pôvodný kľúč uloženia aj režim `?classic=1` zostali zachované. Staré vstupy dostanú novú verziu po úspešnej aktualizácii offline obsahu a zatvorení starých okien. Nevymazávať dáta aplikácie.

## Čo sa zmenilo v boji

| Hrdina | Karty | Pasívna schopnosť | Ulti |
|---|---|---|---|
| [Chronos](K2_1_CHRONOS.md) | Absolútna hodnota, Požičaný čas, Súčet hodnôt, Časová ozvena | Presný súčet | Veľká uzávierka R2 |
| [Aegis](A3_7_AEGIS.md) | Validácia dát, Úder štítom, Záložná kópia, Zastupovanie | Pamäť kryštálu | Nedobytný archív |
| [Ember](A3_8_EMBER.md) | Chybná formula, Prehriatie, Tepelná poistka, Krycí oheň | Žeravé jadro | Kolaps serverovne |
| [Elixir](A3_9_ELIXIR.md) | Prenos zostatku, Delená dávka, Dvojité sérum, Automatická obnova | Druhá dávka | Núdzová obnova |

Pri rovnakom priblížení sa pôvodná pečať pri lete zmenšovala na tretinu, kým krídla Archívu a Kolaps serverovne zostávali viditeľné cez veľkú časť scény. R2 má pri nabíjaní o 38 % väčší ciferník, dva protibežné prstence a hodinové značky. Na konci letu si zachováva 63 % veľkosti. Značky sa pri náraze rozletia. Veľká uzávierka stále stojí dve energie a spôsobí jediný zásah za 14, 18 alebo 22 v čase 2,48 s. Štít môže časť zachytiť. [Kód časových kruhov](../v2/live/meridian.mjs) používa iba pózu Chronosa, stupeň a polohu cieľa.

V kampani vyber v druhom prológu Elixir a poraz Hydru. Pred výberom odmeny sa zobrazia dostupné trojice pre Keepera. Zranenia a povinné náhrady rešpektujú existujúce pravidlá. Predtým potvrdené odmeny sa spätne nemenia. Skúška sprístupní všetkých štyroch hrdinov aj bez novej kampane.

[Riadenie boja](../v2/live/combat.mjs) vyrieši každú kartu len raz. [Časovanie](../v2/live/cues.mjs) oddeľuje zásah, štít, spálenie dávky a začiatok ďalšieho ťahu. [Bojisko](../v2/live/party.mjs) mapuje skutočné ciele na rozostavenie. Upravené bolo aj mierenie pri výmene členov, oddelenie príjemcu séra od už použitej pasívky a kontrola pred úderom bossa pri smrteľnom horení. Zvuk a prológ ostali v pôvodnom rozsahu.

## Overenie a hranice skúšky

- Prešlo 154 testov klienta a deväť pôvodných kontrol A3.1 až A3.9. Samostatná kontrola časovania porovnala 2 304 stavov. Pôvodná simulácia kampane prešla 173 780 akcií.
- [Kontrola štvorice](../v2/live/check-party.mjs) vykreslila 893 snímok pri 73 zoslaniach a overila 213 možností prechodu cez zostavy a karty ku Keeperovi. [Doplňujúce testy](../v2/tests/live-party.test.js) pokryli všetkých 40 možností skúšky, nevhodné ciele, opakované liečenie aj uloženú voľbu.
- Tri série po 361 snímok v pokoji mali stabilné rozhranie. Kontrola vrstiev prešla 18 úvodných rozdaní. Pri otvorení tréningu s ulti sa najprv pripraví zvolená schopnosť na pomocnom plátne.
- Prehliadač v skúšobnom prostredí otvoril tréning aj cez staršiu uloženú verziu. Kontrola potvrdila zmenu HP Hydry z 80 na 58 a pri Elixir liečenie troch členov so štítom 5 pre Chronosa. Vstavaná skúška výkonu zaznamenala v tomto prostredí aj dlhšie intervaly pri prvom prehratí. Výkon na Galaxy A36 a po snímke obrazovky ostáva na fyzickú skúšku.
- Záložný prehrávač má 108 priehľadných sekvencií na 115 listoch, spolu 4 362 snímok. Overených bolo 15 090 volieb sekvencie a 1 428 stavov zobrazenia. Záloha používa menej detailné efekty a jednoduché odozvy pri konci ťahu alebo plošnej podpore s padlým členom. Prednosť má živé plátno s oddeleným ostrým textom.
- Nový offline zoznam obsahuje 270 súborov s objemom 69380290 bajtov. Simulácia inštalácie, aktivácie a čítania bez siete overila všetky cesty. Inštalácia nepoužíva vynútené prepnutie počas rozhraného súboja.

## Obnova a zostavenie

Záloha GitHubu pred úpravou je `backup/v2-before-all-spells-7fb9c729`. Pôvodný súkromný zdroj v14.5 má revíziu `89ec6b3ea5bcb273e3ec4ff22f600e92b4f60932`. Vydanie `v15.0-af08fb603a9b13` má revíziu `a5a37dad9872fb9e5adacb3c2b91c205c2e7f253` a uloženú verziu `appgver_ebb18c3ecfc88191ad17fd270f57eb8d`. Vetva 1.x a samostatná tvorba scén prológu V4 zostali oddelené.

V adresári `v2` spusti príkazy s cieľom v pracovnej kópii súkromnej PWA, ktorá obsahuje manifest a ikony. Zostavenie vyžaduje Vite a knižnicu `@napi-rs/canvas`. Pri použití už pripraveného bojiska sa dá použiť premenná `KEEP_ART=1`.

```sh
npm test
node live/build.mjs "$PWA_DIST"
node live/check.mjs "$PWA_DIST"
node live/check-party.mjs "$PWA_DIST"
node live/check-hud.mjs "$PWA_DIST"
node live/tiers.mjs
node live/check-idle.mjs "$PWA_DIST"
node live/check-images.mjs
node live/check-spells.mjs "$PWA_DIST"
```
