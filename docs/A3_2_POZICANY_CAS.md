# A3.2 · Chronos a Požičaný čas

30. 12. 2026 · **Používateľ schválil animáciu oboch úrovní.** Pravidlá [K2.11](K2_11_POZICANY_CAS.md) a nastavenie [K2.12d](K2_12D_LADENIE.md) sú schválené. Ukážka beží samostatne. Hra, zvuky, uložené kampane a nasadenie ostali bez zmeny.

![Chronos vytvára ciferník medzi prúdmi z oboch dlaní na bojisku R2.1, úroveň II](visuals/a32-loan.webp)

## Čo uvidí hráč

Rozsvieti sa prívesok, Chronos zdvihne obe ruky a oprie sa do päty. Prúdy z dlaní vytvoria ciferník. Ručičky sa roztočia dozadu. Modré kryštály s bleskom preletia ponad Aegis k ukazovateľu energie. Hydra stále dýcha a ostáva na 80 HP. Každý kryštál znamená jednu jednotku vrátenej energie. Výsledné číslo pri ukazovateli už zohľadňuje cenu karty.

| Úroveň | Cena | Kryštály | Čistý zisk | Energia tímu | Ďalší ťah | Posledný dopad od zahrania |
|---|---:|---:|---:|---|---|---:|
| I | 1 | 2 | +1 | 4 → 5 | 3 zo 4 | 1,631 s |
| II | 1 | 3 | +2 | 4 → 6 | 3 zo 4 | 1,809 s |

Ukážka používa obe úrovne pri rovnakom rozdaní proti Hydre, aby sa dalo porovnať tempo aj sila efektu. Úroveň II je tu len na ukážku. V kampani sa vylepšenie získava až po výhre. V druhom zábere každej úrovne je gesto spomalené na tretinu rýchlosti, dopad na 60 % rýchlosti. Priblíženia ani vysvetlivky z detailu nepatria do kamery bežného súboja.

## Ako je animácia napojená

- [Stav a póza](simulations/a32-action.mjs) používajú `chrono-posun`, rozdanú ruku Hydry s hodnotou generátora 2, cenu a vrátenie energie z [K2.11](simulations/k211-loan.mjs). Karta sa započíta ako jedna akcia. Energia sa prepíše pri poslednom dopade bez medzistavu, dobrania či aktivácie Presného súčtu. Následný ťah sa overí na kópii stavu.
- Póza nadväzuje na [obojručný pohyb](simulations/a31-motion.mjs) a [čakanie A2](../v2/lab/a2). Zachováva pôvodné vlasy, ruky a prívesok. Podkladom je [R2.1](visuals/bojisko-R2.1.png). Všetky prvky pochádzajú z projektu alebo sú priamo kreslené kódom.
- [Ciferník](simulations/a32-watch.mjs) je spoločný pre kartu aj kúzlo. [Prúdy a kryštály](simulations/a32-spell.mjs) používajú polohu dlaní a ciferníka v okamihu vzniku. [Scéna](simulations/a32-scene.mjs) vykreslí ruku aj výsledný stav. Režim obmedzeného pohybu mení stav jedným prechodom bez pohybu postavy, ruky kariet a častíc.
- Pri integrácii treba použiť skutočný čas scény pri vypustení a pozíciu ukazovateľa podľa rozloženia. Náhľad používa pevnú kameru R2.1 a konkrétne rozloženie piatich kariet, po použití štyroch. Pri iných rozloženiach treba preveriť miesto pre štítok dlhu.

## Overenie

- [Kontrola A3.2](simulations/a32-check.mjs) prešla na oboch úrovniach. Preverila päť dráh kryštálov a 1 538 vzoriek kĺbov pri 30, 60, 120 a 240 Hz. Pri 60 Hz sa dlaň medzi susednými vzorkami posunula najviac o 8,34 px v súradniciach R2.1.
- Na 770 snímkach postavy bez svetelných efektov bola hlava, obe dlane, lakte a prívesok spojené s trupom. Na 194 snímkach ostali topánky na mieste a červený prívesok viditeľný. Pixelová kontrola hornej lišty prešla na 22 snímkach. Pri obmedzenom pohybe sú snímky rovnaké do zmeny stavu a po nej opäť nehybné.
- Prešli A2 na 360 snímkach, A3.1 R2, K2.11, K2.12d vrátane 1 460 zahraní a 432 súbojov, aj všetkých 120 testov klienta. Záloha zodpovedala nezmeneným zdrojom a zostaveniu hry. Východiskový commit bol `5fe05fe1c760d3a8b8bf0896d86d63c69ed56203`.
- Oba nemé exporty H.264 sa dekódovali bez chyby. Každý má 1 256 snímok pri 60 fps a trvá 20,93 s. V prehliadači Chromium s emuláciou mobilného zobrazenia 844 × 390 a DPR 2 prehrávanie 1280 × 720 vynechalo v dvoch pokusoch 5 a 7 snímok. Pri 1672 × 942 vynechalo 2. Ide o prehrávanie videa. Výkon živého boja a fyzického telefónu treba zmerať pri integrácii.

## Reprodukcia

Z priečinka `docs/simulations` použite Node.js 24, `@napi-rs/canvas` 0.1.100, písma dostupné vykresľovaču K2, FFmpeg s libx264 a ffprobe.

```sh
node a32-check.mjs
node a32-film.mjs /tmp/office-a32 --preview
bash a32-export.sh /tmp/office-a32
```

[Export](simulations/a32-export.sh) vytvorí plnú a mobilnú verziu. Video slúži na schválenie pohybu. Nadväzuje [A3.3 · Súčet hodnôt](A3_3_SUCET_HODNOT.md).
