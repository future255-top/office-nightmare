# A3.3 · Chronos a Súčet hodnôt

30. 12. 2026 · **Používateľ schválil animáciu.** Nadväzuje na schválený [Požičaný čas](A3_2_POZICANY_CAS.md). Pravidlá [K2.1](K2_1_CHRONOS.md) a [K2.3](K2_3_EMBER.md) zostávajú v platnosti pre túto kombináciu. Živý klient, zvuk, uložené kampane a nasadenie ostali bez zmeny.

![Čísla z oboch dlaní sa spojili do znaku Σ](visuals/a33-sum.webp)

## Štyri situácie v ukážke

Základ za 2 energie má jeden priamy zásah. Ak boss horí, Chronos spotrebuje všetky dávky naraz. Žeravé jadro živej Ember môže posilniť horenie o 1 raz za ťah. Pri minutí poslednej energie nasleduje samostatný zásah Presného súčtu za 1.

| Čas vo videu | Stav pred zahraním | Priamy zásah | Horenie | Presný súčet | Výsledok |
|---|---|---|---|---|---|
| 0,00 s | I, energia 4 | 10 HP | – | – | 80 → 70 HP |
| 3,45 s | I po Prehriatí, energia 2 | 10 HP | 4 + 4 + 1 HP | 1 HP | 80 → 60 HP |
| 7,43 s | I po Prehriatí, štít 11 | 10 zo štítu | 4 + 4 + 1 HP | 1 zo štítu | 80 → 71 HP, štít 0 |
| 11,58 s | II po Prehriatí, energia 2 | 12 HP | 4 + 4 + 1 HP | 1 HP | 80 → 58 HP |
| 15,57 s | Spomalený detail poslednej situácie | 12 HP | 9 HP | 1 HP | Rovnaký výsledok |

Všetky kombinácie vo videu začínajú až po zahraní Prehriatia úrovne I. Jeho vlastná animácia patrí do sady Ember. Pri prvej, druhej a štvrtej ukážke je hodnota generátora 50. Tretia používa 98 a tri vynechané ťahy. V štvrtom ťahu má Hydra skutočný štít 11 a hrdinovia 27, 24 a 20 HP. Úroveň II pri Hydre slúži iba na porovnanie. V kampani vyžaduje predchádzajúcu odmenu. Popisy v rohoch a priblíženie slúžia len vo videu.

![Priamy zásah do štítu Hydry](visuals/a33-shield.webp)

## Ako čítať pohyb

- Chronos zdvihne obe ruky. Čísla 3 a 7 na I, prípadne 5 a 7 na II, znázorňujú hodnotu jedného zásahu. Od dávok ohňa ich odlišuje farba aj tvar. Pri spájaní čísel sa predlaktia natočia dovnútra a pri vypustení trup zareaguje miernym spätným pohybom.
- Σ sa uvoľní po 0,705 s. V čase 0,875 s zasiahne pohybujúci sa znak na hrudi. Zelené číslo so štítom označuje stratu ochrany, svetlé číslo priamu stratu HP.
- Plamene obletia krky Hydry. V čase 1,42 s sa spoja na hrudi a odoberú HP aj cez zostávajúci štít. Ak boss nehorí, tento výbuch ani jeho reakcia sa nespustia.
- Presný súčet zasiahne po 1,89 s pri odpálení ohňa alebo po 1,31 s bez horenia. Ak už boss padol, ďalší projektil sa nezobrazí. Pri smrteľnom horení môže pôvodný simulátor zúčtovať ešte bod zo štítu. Náhľad zachová konečný stav bez ďalšieho zásahu do porazeného bossa.

![Odpálenie dvoch dávok horenia so Žeravým jadrom](visuals/a33-burn.webp)

## Overenie

- [Časovanie a výsledky](simulations/a33-action.mjs) vychádzajú zo zahrania `chrono-prepocet` v simulátore. [Testy](simulations/a33-check.mjs) overili 8 640 kombinácií troch zostáv, oboch úrovní, rôznych HP, štítov, energií, 0 až 4 dávok a využitia pasívky. Po odpálení nezostáva druhé horenie na konci ťahu.
- Na 5 056 vzorkách sa kontrolovala dĺžka končatín, návrat do postoja a nezasiahnutí spojenci. Na 1 436 snímkach oddelenej postavy sa preverilo spojenie dlaní, lakťov, hlavy a prívesku s trupom. Na 360 snímkach sa skontrolovali aj topánky a červený prívesok. Pri 60 Hz sa dlaň medzi susednými vzorkami posunula najviac o 9,08 px. Vizuálna kontrola oboch gest zahŕňala 90 polôh pre každú úroveň.
- Prešlo 44 kontrol nemenných častí hornej lišty, 20 párov snímok pri obmedzenom pohybe, kontrola opätovného vykreslenia, A3.2, K2.1, K2.3, K2.8, K2.11, K2.12d a 120 testov klienta. Záloha sa po práci zhodovala s pôvodnými súbormi. Východiskom je commit `62418a1bc6cabb59068aab1ec19145403ad7ad36`.
- Výstupy H.264 bez zvuku majú 1 296 snímok pri 60 fps a 21,6 s. FFmpeg dekódoval obe videá bez chyby. Chromium s emuláciou mobilného zobrazenia 844 × 390 a DPR 2 vynechalo pri prehrávaní 1280 × 720 celkovo 15 snímok a pri 1672 × 942 celkovo 9. Výkon živého boja na telefóne zostáva na overenie pri integrácii.

## Reprodukcia

Kresba používa [bojisko R2.1](visuals/bojisko-R2.1.png), vrstvy A2, pohyb rúk A3.1 a atlas K2.5. [Symbol a dráha](simulations/a33-sum.mjs), [štít, oheň a reakcie](simulations/a33-impact.mjs) aj [zloženie scény](simulations/a33-scene.mjs) sú samostatným návrhom bez externých assetov. Ostatné karty v ruke slúžia ako kulisa. Pri integrácii treba použiť celú aktuálnu sadu podľa K2.12d, živé udalosti a skutočné pozície cieľov.

V priečinku `docs/simulations` použite Node.js 24, `@napi-rs/canvas` 0.1.100, Liberation Serif, DejaVu Serif, Noto Sans, FFmpeg s libx264 a ffprobe.

```sh
node a33-check.mjs
node a33-film.mjs /tmp/office-a33 --preview
bash a33-export.sh /tmp/office-a33
```

[Export](simulations/a33-export.sh) vytvorí plnú a mobilnú verziu. Nadväzuje [A3.4 · Časová ozvena](A3_4_CASOVA_OZVENA.md) podľa [K2.12d](K2_12D_LADENIE.md).
