# K2.7 · Odmena po víťazstve

29. 12. 2026 · [K2.6](K2_6_ULTI.md) je schválený. Používateľ schválil K2.7 pri prechode na [K2.8](K2_8_KOMBINACIE.md). Návrh používa schválené [víťazstvo R2.2](visuals/vitazstvo-R2.2.png) a karty [K2.5](K2_5_KARTY_NA_BOJISKU.md). Zmeny sú v dokumentácii a simulátore. Klient, zvuky, uložené kampane a súkromná verzia zostali bez zmeny.

![Víťazstvo nad Hydrou a vylepšenie štítu z 8 na 10](visuals/k27-victory.webp)

## Čo dostane hráč

Za výhru si vyberie **jednu odmenu**. Bojisko, víťazná trojica aj horná lišta si držia mierku a polohu. V spodnom páse sú štyri karty. Trojica do ďalšieho súboja má spolu 12 možností na troch stranách. Každá strana obsahuje tri vylepšenia a jednu novú kartu. Filter podľa hrdinu sústredí všetky jeho možnosti na jedinú stranu. Pri podržaní sa vľavo vedľa hrdinov zväčší karta s výsledným účinkom.

- **II** vylepší danú kartu. Vľavo zostáva dnešná hodnota, vpravo je zelená nová hodnota. Energia sa nemení. Pri Prehriatí zostanú dve dávky a sila každej stúpne zo 4 na 5. Katalyzátor ukazuje oba výsledky, bez horenia aj pri horení.
- **NEW** vyžaduje výmenu. Hráč si najskôr prezrie novú kartu a potom označí jednu z kariet toho istého hrdinu. Zvolenú pôvodnú kartu zvýrazní mínus. Nová karta vstupuje na základnej úrovni. Neskoršie II by vyžadovalo ďalšiu výhru.
- **Späť** zruší rozpracovanú výmenu. Pri zmene filtra či strany sa starý výber zruší. Potvrdenie je aktívne len pri úplnej voľbe. Po potvrdení sa výber uzavrie a výsledný balík má stále deväť kariet.

![Chronos mení Náhodnú vzorku za Maticový súčin](visuals/k27-trades.webp)

V ukážke Chronos vymení Náhodnú vzorku za Maticový súčin. Stratí doberanie dvoch kariet a za tri energie získa dva samostatné útoky po 8. Pôvodná karta stála jednu energiu. Výber používa hodnoty [K2.1](K2_1_CHRONOS.md) namiesto starších čísiel na výtvarnej predlohe.

## Ochrana pred nevýhodnou výmenou

Kontrolu duplicít a Katalyzátor možno vylepšiť. Zastupovanie ani Automatická obnova však nesmú nahradiť jediný útok svojho hrdinu. Pri výmene Prenosu zostatku v zostave bez Aegis sa hráč dozvie, že sa vzdá jedinej karty so štítom. Rozhodnutie ostáva na ňom.

![Upozornenie pre Elixir a ochrana posledného útoku](visuals/k27-warning.webp)

Na pódiu zostávajú víťazi boja s Hydrou. Pri ukážke Elixir už hráč zvolil jej kryštál, zachránil ju a do ďalšieho boja ju zaradil namiesto Aegis. V simulátore je to samostatný vstup po záchrane. Elixir sa v pôvodnom tíme neponúka. Príbeh a skutočné odomykanie postáv sa nemenia.

## Obnova a pokračovanie

Simulácia Hydry s rozdaním 13 a postupom vyhodnocujúcim jednu kartu naraz skončila v piatom ťahu s rovnakými HP ako R2.2. Polovicu chýbajúcich HP zaokrúhľujeme nahor vrátane padlých. Obnova patrí k víťazstvu a počíta sa z konečného stavu boja. Zmena výberu ju nezvyšuje. Na obrazovke sa ukáže po potvrdení odmeny.

| Hrdina | Po boji | Obnova | Do ďalšieho boja |
|---|---:|---:|---:|
| Aegis | 32 / 48 | +8 | 40 / 48 |
| Chronos | 29 / 32 | +2 | 31 / 32 |
| Ember | 25 / 28 | +2 | 27 / 28 |

![Výsledný balík po výmene a obnovené HP](visuals/k27-deck.webp)

## Všetky návrhy odmien

![12 vylepšení a štyri nové karty prvých štyroch hrdinov](visuals/k27-cards.webp)

## Kontroly a hranice ukážky

- Štyri možné zostavy, 36 vylepšení, 30 výmen a 6 zakázaných výmen posledného útoku. Všetkých 66 platných možností overených až po úvodné rozdanie Deadline Keepera so 136 HP, piatimi kartami a štyrmi energiami. Zmení sa presne jedno miesto. Poradie miest preberáme zo simulátora, preto sa odlišné poradie Aegis v katalógu neprenesie do miešania.
- Overené zrušenie výmeny, filtrovanie, listovanie, opakované potvrdenie v tom istom stave, obnova padlého, jediná výstraha straty štítu, náhľady 16 kariet a 12 porovnaní pôvodného obrazu R2.2. V statickom výbere sa zhoduje celých prvých 704 riadkov, po potvrdení sa zmenia aj HP. Prešli kontroly K1.5 až K2.7 a 120 testov klienta. Pôvodnú hru sme porovnali so zálohou.
- Použitá existujúca grafika R2.2 a K2.1 až K2.4 z projektu. Horná časť je podklad R2.2, spodný panel, rámiky, odznaky a čísla vykresľuje skript. Bez ďalších prevzatých obrázkov a zvukov.
- V Chromium sa celý obrázok zmestil pri 640 × 360, 740 × 360, 844 × 390, 915 × 412, 1280 × 720, 1920 × 1080 a 2340 × 1080. Drobné písmo, podržanie a dotyk overiť na zariadení po integrácii. Video má 16 sekúnd, 30 snímok/s a 1672 × 942 bodov s jedným spodným riadkom pre 4:2:0. FFmpeg dekódoval celý export bez chyby. Pri kontrolnom prehratí finálnej verzie v Chromium pri 844 × 390 bolo vynechaných 12 zo 480 snímok. Výkon živého klienta z tohto merania nevyplýva.
- Video predvádza výber podľa časovej osi. Ovládanie v klientovi, ukladanie medzi spusteniami, presun zbierky pri výmene hrdinov a animáciu pádu bossa ukážka nerieši. Kontrola súhry kariet a bossov patrí do K2.8.

## Reprodukcia mimo aktívnej hry

So závislosťami pre K2.5 vrátane Node.js 24, @napi-rs/canvas, Liberation Serif, Noto Sans a FFmpeg s libx264.

```sh
cd docs/simulations
out="$(mktemp -d)"
node k27-check.mjs
node k27-stills.mjs "$out"
bash k27-film.sh "$out/Odmena_K2_7.mp4"
```
