# A3.5 · Chronos a Veľká uzávierka

[V súkromnej v15.0](PWA_V15.md) je na skúšku Veľká uzávierka R2. Nižšie je pôvodná schválená ukážka.

30. 12. 2026 · **Používateľ schválil animáciu.** Nadväzuje na schválenú [Časovú ozvenu](A3_4_CASOVA_OZVENA.md). Samostatná simulácia používa [výber ulti K2.6](K2_6_ULTI.md). Hra, APK, súkromná webová verzia, zvuky a uložené kampane ostávajú bez zmeny.

## I · Nabíjanie

Chronos zníži ťažisko, roztvorí dlane a pritiahne z okolia číslice a úlomky. Zo spojencovej dlane vychádza prúd energie iba vtedy, ak tento spojenec v aktuálnom ťahu už zahral kartu. Aegis dodáva modrý kryštál a Ember oranžový. Prívesok ostáva pri opasku.

![Nabíjanie z oboch dlaní s príspevkami Aegis a Ember](visuals/a35-charge.webp)

## II · Pečať času

Od 35 % animácie sa ustáli ciferník s rubínovým znakom Σ. Obe ručičky sa stretnú na dvanástke. Každý pripojený kryštál pridáva 4 k základu 14. Viac kariet jedného spojenca dá jediný bonus. Chronos si ho sám nepridá.

![Časový ciferník s dvoma príspevkami a zlatými obežnicami podľa K2.6](visuals/a35-signature.webp)

## III · Vypustenie a zásah

V 2,176 s, pri 68 % pohybu, Chronos vyšle pečať. Ruky a trup mierne ustúpia, prívesok sa rozkýve s oneskorením. V 2,480 s pečať zasiahne pohyblivý znak na hrudi Hydry. Krídla a tri hlavy zareagujú postupne. Po 3,2 s ukážka opäť zobrazuje pokojový postoj. Záblesk, odlietajúce kryštály a odtlačok Σ patria k jedinému zásahu.

![Jeden zásah za 22 a reakcia Hydry](visuals/a35-release.webp)

## Rovnaké rozdanie, tri možnosti

Východiskom je druhý ťah proti Hydre pri rozdaní 206. Prvý ťah tvorí Záložná kópia, Absolútna hodnota a Úder štítom. V druhom ťahu má Hydra 65 HP a tím spoločné nabitie 4 zo 6. Každá z nasledujúcich možností minie pred potvrdením ulti dve energie a dobije ukazovateľ na 6. Video začína vždy pri otvorenom výbere.

| Čas videa | Zahrané v druhom ťahu pred ulti | Sila ulti | HP Hydry pred a po ulti | Očakávaná strata tímu pri ukončení ťahu |
|---|---|---|---|---|
| 0 s | Súčet hodnôt | 14 | 55 → 41 | 24 HP |
| 5,4 s | Záložná kópia | 14 + 4 | 65 → 47 | 9 HP |
| 10,8 s | Validácia dát na Aegis a Chybná formula | 14 + 4 + 4 | 65 → 43 | 10 HP |
| 16,2 s | Polovičná rýchlosť poslednej situácie | 22 | 65 → 43 | Rovnaká predpoveď |

Súčet hodnôt v prvom variante už odobral Hydre 10 HP. V celom ťahu preto odoberie tím Hydre o 2 HP viac ako pri najsilnejšej ulti, ale pri protiútoku by stratil o 14 HP viac. V druhom variante štíty pohlcujú po 5 z útoku za 8. V treťom Chybná formula oslabí útok na 5 a Aegis ho plne zastaví. Protiútok je iba predpoveď v paneli K2.6. Video končí po ulti.

Potvrdenie minie zvyšné 2 energie a nabitie. Ruka, odklad a balík zostanú rovnaké. Ulti nespustí Presný súčet ani automatický koniec ťahu. Ďalšiu ulti už v tomto boji tím nepoužije.

## Kontroly

- [Testy](simulations/a35-check.mjs) porovnali 12 480 kombinácií troch zostáv, energie, histórie zahraných kariet, štítov a HP s pravidlami K2.12d a predpoveďou K2.6. Osobitne prešli skutočné sekvencie, reset medzi ťahmi, zamietnutie opakovaného použitia aj nedostupnosť pri chýbajúcom Chronosovi. Ide o herné stavy, nie o počet odohraných kampaní.
- Prešlo 4 602 kontrol póz pri 30, 60, 120 a 240 Hz, 2 307 kontrol prepojenia hlavy, rúk a prívesku s trupom a 579 kontrol prívesku a nehybných chodidiel. Maximálny posun dlane Chronosa pri 60 Hz bol 5,25 px. Skontrolované sú začiatky a konce dráh, 45 záberov hornej lišty a 12 párov záberov s obmedzeným pohybom.
- Ciferník po zmenšení a úprave dráhy prešiel 342 kontrolami prekrytia hlavy. V samostatnej vrstve postavy sme skontrolovali aj 192 snímok celého pohybu pri 60 Hz.
- Prešli regresie K2.6, K2.12d, A3.4 a 120 lokálnych testov klienta. FFmpeg dekódoval obidva 23-sekundové tiché exporty H.264, každý s 1 380 snímkami pri 60 fps. Chromium pri simulovanej obrazovke 844 × 390 a vypnutom GPU vynechalo 54 snímok pri 1280 × 720 a 19 pri 1672 × 942.
- Prehrávanie videa nemeria výkon samotnej hry. Overenie živého vykreslenia na telefóne, ďalších bossov a vizuálnej väzby na Elixir zostáva pri integrácii. V tejto ukážke sa vykresľuje úvodná trojica a Hydra bez štítu. Štíty bossa sa overovali v pravidlách.

## Zdroje a reprodukcia

[Scéna](simulations/a35-scene.mjs) používa [schválené bojisko R2.1](visuals/bojisko-R2.1.png), vrstvy A2, ruku K2.5 a [atlas K2.6](visuals/k26-atlas.webp). [Ciferník](simulations/a35-seal.mjs) a [prúdy energie](simulations/a35-spell.mjs) vznikli kreslením v kóde podľa znaku v atlase, bez nových externých assetov. [Pózy a časovanie](simulations/a35-action.mjs) vychádzajú zo spoločného pohybu A3.1 a časových hraníc pôvodnej hry. Popisy a priblíženie sú iba vo videu.

V priečinku `docs/simulations` použite Node.js 24, `@napi-rs/canvas` 0.1.100, Liberation Serif, DejaVu Serif, Noto Sans, FFmpeg s libx264 a ffprobe.

```sh
node a35-check.mjs
node a35-film.mjs /tmp/office-a35 --preview
bash a35-export.sh /tmp/office-a35
```

[Kontrola sady a rôznych zostáv](A3_5B_ZOSTAVY.md) prešla. Nasleduje Validácia dát pre Aegis.
