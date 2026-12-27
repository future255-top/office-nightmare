# 2.01.4a – landscape a bezpečné ovládanie HUD (27.12.2026)

Rozsah: technické adaptácie schváleného layoutu A2, žiadny nový finálny vizuál, asset ani zmena pravidiel. Pred zásahom 54/54 lokálnych sledovaných blobov zhodných s parentom `052df675bdf287d08dff0acbd808cf9d76e5a23e`; lokálna záloha `Office_Nightmares_v2_before_2.01.4a.tar.gz`, SHA256 `2d8bec72061e46db173425d6fae69a1dbb2fcd89038823a0a7baf9cba7fd4197`.

## Zmeny

- Landscape používa dostupnú výšku (100dvh s 100vh fallbackom), safe-area insety a kompaktné rozloženie pri výške do 380 px. Aréna je pevná bez ohľadu na počet kariet. Portrait zostáva funkčná záloha, nie finálny dizajn.
- Pás kariet s min. šírkou 84 CSS px a horizontálnym scrollom. Na úzkom displeji sa neposúva celá hra. Pozícia pásu zostáva pri rerenderi; dotykový swipe nevyberie kartu.
- Klávesnicový Enter na karte presunie fokus na prvý platný cieľ, Tab umožní výber spojenca, Enter potvrdí. Escape ruší výber a vráti fokus na kartu. Po akcii a ukončení ťahu fokus prejde na ďalšiu hrateľnú kartu alebo dostupné ovládanie. Raycast a dvojklikový výber ostávajú bez zmeny.

## Skutočne namerané (Chromium, emulovaný dotyk/desktop, CSS px)

Seed 99, otvorenie 5 kariet, ukončenie prvého ťahu, skutočné zahratie Náhodnej vzorky. Rank II z validovaného testovacieho profilu s odmenou za prvý level. Safe-area v najmenšom okne injektovaná testom: top/right/bottom/left 8/16/8/24 px.

| Viewport | Karty po vytiahnutí | Min. šírka karty | Rozsah scrollu | Aréna pred/po |
|---|---:|---:|---:|---:|
| 568×320 | 7 | 84.0 | 230 | 528×153 |
| 640×360 | 6 | 84.0 | 36 | 640×204 |
| 844×390 | 7 | 86.1 | 0 | 844×244 |
| 1280×720 | 7 | 130.6 | 0 | 1280×482 |

Pri 4/4 rozmeroch sú všetky projekčné body entít dostupné, názvy/efekty kariet sa zmestia do karty, bez scrollu dokumentu. 568×320: skutočná emulovaná dotyková swipe udalosť, žiadny neúmyselný výber, posledná karta dostupná a scroll sa zachová pri výbere. 844×390: otočenie na portrait a späť zachová stav a veľkosť arény. 1280×720: klávesnicové support na Ember (+8 štít), útok na Hydru (71/80 HP), Escape, nový ťah a fokus.

## Testy

- `npm test`: 88/88, `npm run build`: PASS.
- `CHROMIUM_EXECUTABLE=... node tests/landscape-browser.mjs`: 4/4 viewporty PASS.
- `tests/battle-ui-browser.mjs`: 5/5 PASS; `tests/browser-smoke.mjs`: 5/5 PASS; `tests/presentation-lifecycle-browser.mjs`: 5/5 PASS.
- Fyzické zariadenie, reálny notch/gestá OS a finálne modely/ilustrácie neoverené; najmenej 568×320 je overený technický prah, nie tvrdenie o ľubovoľnom rozmere. Ďalší podblok 2.01.4b je bezpečné načítanie, offline a retry. Žiadna publikácia.
