# A3.1 · Absolútna hodnota

29. 12. 2026 · Ukážka na posúdenie, bez integrácie do hry a bez nasadenia. Vychádza zo [schválených hodnôt K2.1](K2_1_CHRONOS.md), pohybu [A1](../v2/lab/a01), pokoja [A2](../v2/lab/a2) a kariet [K2.5](K2_5_KARTY_NA_BOJISKU.md).

![Absolútna hodnota II tesne pred zovretím znaku](visuals/a31-absolute.webp)

## Čo sledujeme

Chronos zodvihne obe predlaktia. Z otvorených dlaní vedú svetelné prúdy do dvoch zvislých kryštálov. Medzi nimi sa objaví −x. Kryštály ho zovrú, pošlú vodorovný úder do znaku na hrudi Hydry a rozletia sa na úlomky. Na II má každá strana krátku prídavnú zlatú fazetu. Ide o jediný útok aj pri vylepšenej karte. Krídla a krky reagujú s rozdielnym oneskorením, nohy Chronosa ostávajú ukotvené a prívesok sa po údere dohojdá.

| Od začiatku | Udalosť |
|---|---|
| 0,00 s | Karta odchádza z ruky, energia klesne o 1. |
| 0,29 s | Lúč opúšťa stred znaku. |
| 0,38 s | Hlavný kontakt a zmena HP. |
| 0,595 s | Len pri poslednej energii a živom cieli doletí z pravej dlane zlatá iskra Presného súčtu. |
| 0,70 s | Chronos sa znovu napojí na dýchanie A2. Dobiehajú úlomky a čísla. |

## Kontrolný film

Tri samostatné ukážky. Každá sa najprv prehrá v hernej mierke a čase, potom v priblížení pri štvrtinovej rýchlosti. Textový štítok, priblíženie a opakovanie patria len do videa. Žiadne nové externé médiá, zvuk ani generované pózy.

| Čas štartu | Stav | HP Excel Hydry |
|---|---|---|
| 0,0 s | I za 1 energiu | 80 → 72 |
| 6,3 s | II za 1 energiu | 80 → 70 |
| 12,6 s | II s Presným súčtom po Náhodnej vzorke a Záložnej kópii | 80 → 70 → 69 |

Pre porovnanie je na rovnakej Hydre a v rovnakom rozdaní 9485 v dvoch skúškach nastavené vylepšenie II. Ide o stav pripravený pre film. V kampani sa pred prvým bojom žiadne vylepšenie nepridelí. Udalosti sa odvádzajú z [akcie simulátora](simulations/a31-action.mjs). Kreslenie stav nemení. Pri obmedzenom pohybe zostáva statická póza, zmena počítadiel a výsledok zásahu. Zábery ukazujú cieľ bez štítu. Rozdelenie medzi štít a HP sme preverili číselne, efekt zásahu štítu zostáva na integráciu.

## Overenie

- 168 kombinácií úrovne, pasívky, zdravia a štítu vrátane predčasnej porážky bossa. Výsledok po akcii zodpovedá K2.1.
- 1 816 vzoriek dĺžok ramien, predlaktí, smeru hĺbky a návratu do pokoja pri 30 až 240 Hz. Na 392 izolovaných pózach je súvislá cesta cez vykreslenú postavu od trupu k obom rukám, vlasom aj prívesku. Pevná obuv a viditeľná červená plocha prívesku v 98 kontrolných snímkach. Vizuálne posúdené oba hárky póz.
- Opätovne prešli A0, K2.1, K2.5, K2.6 a 120 testov klienta. Overená zhoda s miestnou zálohou.
- FFmpeg dekódoval obe videá bez chýb. Pôvodný export má 1672 × 942, menší 1280 × 720, oba 19,4 s pri 60 snímkach/s. Pri prehratí v Chromium s oknom 844 × 390 a mierkou 2 bolo z 1 164 snímok pôvodnej verzie pri dvoch meraniach vynechaných 25 a 1. Menšia verzia vynechala 8. Prehrávanie MP4 nemeria výkon živého vykresľovania hry na fyzickom telefóne.

## Reprodukcia

Použiť rovnaké prostredie ako K2.8 vrátane Node.js 24, @napi-rs/canvas a FFmpeg s libx264. Výstupy patria mimo hry.

```sh
cd docs/simulations
out="$(mktemp -d)"
node a31-check.mjs "$out"
node a31-stills.mjs "$out"
node a31-film.mjs "$out" --preview
bash a31-export.sh "$out"
ffmpeg -v error -i "$out/Chronos_A3_1.mp4" -vf "scale=1280:720:flags=lanczos,setsar=1" -threads 5 -preset veryfast -crf 18 -c:v libx264 -movflags +faststart -an "$out/Chronos_A3_1_720p.mp4"
```

Po posúdení pokračovať ďalšou samostatnou kartou. Návrh A3.2 je Náhodná vzorka.
