# A3.4 · Chronos a Časová ozvena

30. 12. 2026 · **Používateľ schválil animáciu.** Používateľ schválil [Súčet hodnôt](A3_3_SUCET_HODNOT.md). Táto ukážka predstavuje odmenu podľa [K2.12d](K2_12D_LADENIE.md) v samostatnej simulácii. Hra, APK, zvuk aj uložené kampane zostali bez zmeny.

![Chronos vytvára hodiny z oboch dlaní, päť rozsvietených kameňov ukazuje plný bonus](visuals/a34-glass.webp)

## Čo sa hráč dozvie z karty

Časová ozvena stojí 2 energie. K útoku 8 na úrovni I alebo 10 na úrovni II pripočíta najviac 5 z priameho útoku bezprostredne predchádzajúcej karty v tomto ťahu. Rozhoduje hodnota pred blokom. Horenie, reakcie, pasívky ani ulti sa do bonusu nezapočítajú. Štít, samostatné liečenie, Požičaný čas alebo začiatok nového ťahu prerušia nadviazanie.

V ruke už vidno presný bonus vrátane +0. Počas nabíjania ho vyjadruje počet rozsvietených kameňov. Pri nule chýbajú fialové ozveny. Všetky dráhy sa spoja do jediného zásahu. Presný súčet môže pridať vlastný zásah za 1 pri minutí poslednej energie, ak boss ešte žije.

![Karta na úrovni II s plným bonusom](visuals/a34-card.webp)

## Štyri situácie a spomalený detail

| Začiatok | Karty pred Ozvenou | Ozvena | Presný súčet | Výsledok za celý ťah |
|---|---|---|---|---|
| 0 s | Úder štítom za 4, Validácia dát | I · 8 + 0 | 1 | Hydra 80 → 67 HP |
| 4,5 s | Validácia dát, Úder štítom za 7 | I · 8 + 5 | 1 | Hydra 80 → 59 HP |
| 9 s | Úder štítom za 4 do štítu 11 | I · 8 + 4 | – | Štít 11 → 0, Hydra 80 → 75 HP |
| 13,2 s | Absolútna hodnota za 8 | II · 10 + 5 | – | Hydra 80 → 57 HP |
| 17,4 s | Detail druhej situácie | I · 8 + 5 | 1 | Opakovanie záberu |

V prvých dvoch prípadoch ostáva Aegis štít 8 a tím minie rovnaké 4 energie. Rozdiel 8 HP tvorí bonus 3 k Úderu štítom a bonus 5 k Ozvene. V treťom prípade sa prvé 4 body úplne zastavia na štíte. Ozvena odstráni zvyšných 7 a odoberie Hydre 5 HP.

Zábery sa začínajú po odohraní predchádzajúcich kariet. Prvé dva a štvrtý používajú rozdanie 243. Tretí používa 1547 po troch vynechaných ťahoch. Na porovnanie s predchádzajúcimi animáciami sme do týchto rozdaní Hydry dosadili odmenu namiesto Súčtu hodnôt v slote `u`. V kampani sa odmena získava až po výhre. Úroveň II odmeny je skúšobná. Popisy a priblíženie patria len do videa.

![Zásah na pohyblivom znaku Hydry](visuals/a34-impact.webp)

## Pohyb a kontrola

- Čas meriame od potvrdenia karty. V 0,835 s Chronos vypustí hodiny, v 1,145 s zasiahnu znak Hydry. Ak nastane Presný súčet, jeho zásah príde v 1,685 s. Hrdina plynulo prejde do čakania v 1,69 s.
- Kontrola pri vypustení odhalila posun stredu hodín o 9 px. Opravený začiatok hlavnej dráhy nadväzuje na stred hodín, bočné dráhy na ich odrazy. Test kontroluje začiatky aj konce pri troch posunoch času.
- [Automatické testy](simulations/a34-check.mjs) porovnali 39 690 kombinácií s vyhodnotením K2.12d. Zahŕňajú tri zostavy, každý z troch vymeniteľných slotov, obe úrovne, energiu, štíty, zostávajúce HP, prerušenia a strop bonusu. Ide o kontroly herných stavov. Osobitne sa zahrali aj sekvencie kariet.
- Pri 30, 60, 120 a 240 Hz prešlo 5 056 kontrol póz. Najväčší posun dlane pri 60 Hz bol 8,11 px. V 1 628 obrazoch samostatnej vrstvy tela sa z trupu dalo prejsť neprerušenou siluetou k obom rukám, hlave a prívesku. Ďalších 408 kontrol preverilo nohy aj farbu prívesku. Prešlo 44 kontrol hornej lišty a 16 párov snímok s obmedzeným pohybom.
- Regresia prešla pre K2.5, K2.12d, A3.3 a 120 lokálnych testov klienta. Tri kontrolné obrázky A3.3 zostali zhodné po bajtoch.
- Oba tiché exporty H.264 obsahujú 1 380 snímok pri 60 fps a trvajú 23 s. FFmpeg dekódoval obidva celé bez chyby. Chromium so simulovaným displejom 844 × 390 a vypnutým GPU pri prehrávaní vynechalo 34 snímok pri 1280 × 720 a 22 pri 1672 × 942. Výkon živého boja na telefóne zostáva otvorený.

## Zdroje a reprodukcia

Základ tvorí [bojisko R2.1](visuals/bojisko-R2.1.png), vrstvy [A2](../v2/lab/a2), pohyb postavy A3.1, reakcie A3.3 a rozloženie kariet K2.5. [Hodiny a ilustrácie](simulations/a34-glass.mjs) Ozveny a Úderu štítom aj [dráhy a rozpad kúzla](simulations/a34-spell.mjs) vznikli kreslením v kóde projektu. Bez nových externých assetov. Ostatné karty v ruke sú podklad zo staršieho katalógu. Pri integrácii použiť aktuálne karty, živé udalosti, súradnice dlaní a cieľa.

V priečinku `docs/simulations` použite Node.js 24, `@napi-rs/canvas` 0.1.100, Liberation Serif, DejaVu Serif, Noto Sans, FFmpeg s libx264 a ffprobe.

```sh
node a34-check.mjs
node a34-film.mjs /tmp/office-a34 --preview
bash a34-export.sh /tmp/office-a34
```

Nadväzuje [A3.5 · Veľká uzávierka](A3_5_VELKA_UZAVIERKA.md) s tromi fázami.
