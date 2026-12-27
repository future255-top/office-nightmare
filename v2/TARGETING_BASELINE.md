# 2.01.3c3b — dvojkrokové hranie kariet (27.12.2026)

Výslovná požiadavka používateľa: najprv kliknúť na kartu, potom na postavu na bojisku (support) alebo na bossa (útok), až druhý správny klik aktivuje kartu. Funguje aj na mobil dotykom (po budúcom zapojení pointer handlerov); nie drag-only ovládanie.

`src/game/card-targeting.js` – čisto programový adaptér nad game-session:
- `createCardTargeting(session)`, `snapshot()` poskytuje selectedCardId, targetMode, eligibleTargetIds, affectedTargetIds pre plošné efekty a token sessionRevision + selectionRevision. Budúci HUD a renderer používajú ten istý token a identifikátory skutočných entít (bossId/heroId).
- `selectCard(cardId, token)`: iba vyberie kartu, bez zmeny enginu, energie, uloženia či priebehu ťahu. Klik na inú kartu zmení výber, druhý klik na tú istú kartu ho zruší. `cancel(token)`: explicitné zrušenie (budúce Escape/tlačidlo).
- `clickTarget(entityId, token)`: po úspešnej validácii zruší výber a odovzdá jediný príkaz game-session. Nesprávny/odpadnutý cieľ, chýbajúca karta, nedostatočná energia, busy alebo zastaraný token nevykonajú kartu. Pri nesprávnom cieli aktuálny platný výber zostáva. Dvojklik neprejde; výber sa invaliduje pri akcii, ťahu, resete alebo novom pokuse.
- Presné ciele: boss karta → aktuálny boss; ally support/hybrid → vybraný živý hrdina (hybrid Korekcia výstupu udeľuje bossovi damage, spojencovi štít); team → klik na ktoréhokoľvek živého hrdinu aplikuje efekt na celý živý tím; none (Náhodná vzorka, Ochrana dátového skladu) → klik na vlastníka karty, interný engine target null. Posledné dve pravidlá sú navrhnuté ako konzistentné dvojklikové potvrdenie, nie nová herná mechanika.
- HUD má v budúcnosti zobraziť výber karty a zvýrazniť iba platné ciele, pri tímovej karte celý živý tím; konkrétny vzhľad zvýraznenia predložiť na schválenie. Aktuálne stále čaká na schválenie návrh bojového HUD A. Adaptér zatiaľ NIE JE napojený na produkčné DOM kliky ani Three.js raycast, takže to ešte nie je hrateľné vizuálne ovládanie.

## Testy
```sh
npm test
npm run build
CHROMIUM_EXECUTABLE=/cesta/k/chromium node tests/targeting-browser.mjs
```
- 77/77 unit PASS (65 predchádzajúcich + 12 targeting), správne ciele/účinky reálneho enginu, chybný cieľ nemení stav, padlý spojenec, plošné/utility/hybridné karty, obaja bossovia, nedostatočná energia, zmena výberu, duplicate/stale, nový pokus.
- Produkčný build PASS (hlavné UI zatiaľ adaptér neimportuje).
- Chromium 143: 3/3 simulovaných viewportov (1280×720, 844×390, 390×844) runtime PASS. Existujúca kalibračná stránka, programové volania dvoch krokov a reálne localStorage s kontrolou 1.x markera; NIE reálny raycast/DOM klik ani test fyzického zariadenia. Žiadne nové vizuály, žiadna zmena pravidiel, 1.x/public playtest nezmenený.
