# A0 · referenčná scéna R2.1

Izolovaná skúška mimo vstupov Vite, bez perzistencie a zvuku. Spúšťať z v2/lab/a01 s Node 22 a @napi-rs/canvas 0.1.100 dostupným pre require. Spustiť `node check.cjs` a `node platform.cjs A0.png`.

Vstup docs/visuals/bojisko-R2.1.png je schválená ilustrácia v projekte. office.webp je rekonštrukcia prázdnej kancelárie cez ImageGen z tej istej predlohy, kódovaná vo WebP. Používa sa iba za odkrývanými časťami. Ručné obrysy sú v pôvodnom rozlíšení 1672 × 941. Používame oddelené kresliace vrstvy, preto sa miesta na pôvodnom obrázku zakryté nedajú pixelovo porovnať. Nejde o nové licencované externé podklady. HUD a spoločníci slúžia len ako vizuálna referencia. Súboj vychádza z existujúcich pravidiel pre seed 99.

## A1 · Chronos a Excel Hydra

Šesťsekundová ukážka ide mimo hry. Pôvodná ilustrácia poskytuje aj pevné rozhranie a spoločníčky. Karta, energia a poškodenie sa menia podľa prehrávanej udalosti. Ovládanie prehrávača je funkčne oddelené od rozhrania na ilustrácii. Zatiaľ sa tu nedá hrať iná karta.

Trajektórie sú definované v pose.js a zdieľané s efektmi. Predlaktie vzdialenejšej ruky má aj hĺbku. Je čiastočne za trupom, odkrývanú časť dopĺňa kresba a výrez dlane. Nohy majú pevnú oporu. Pri zásahu sa hlavy a krídla pohnú s rôznym oneskorením. Blender slúži na priestorovú kontrolu značiek kĺbov a opory, výsledný obraz vykresľuje Canvas 2D. Číselná kontrola nenahrádza posúdenie ľudského pohybu.

Po inštalácii závislostí v2 ponechať @napi-rs/canvas dostupný pre Node mimo produkčnej zostavy, napríklad cez NODE_PATH. Ďalšie nástroje sú esbuild z inštalácie Vite, Blender 4.3 a FFmpeg s libx264. Z v2/lab/a01 spustiť nasledujúce príkazy. Premennú out nastaviť na prázdny pracovný adresár mimo hry.

```sh
out="$(mktemp -d)"
node check.cjs
node platform.cjs "$out/Bojisko_A0.png"
node validate.cjs
node tracks.mjs > "$out/tracks.json"
blender -b -t 2 --python-exit-code 1 -P blocking.py -- "$out/tracks.json" "$out/contact.blend"
node bundle.cjs "$out/Chronos_A1.html"
node offline-check.cjs "$out/Chronos_A1.html"
bash export.sh "$out"
```

Export pripraví aj šesť hárkov po 30 snímok na kontrolu spojenia rúk bez efektov. HTML pracuje bez siete, podporuje pauzu, spomalenie, posun po snímkach a skrytie Chronosovho kúzla. Test offline-check.cjs vyhodnocuje vložený skript v Node so simulovanými ovládačmi. Skutočný mobil a prehliadač čakajú na overenie. Bez zvuku a nasadenia.
