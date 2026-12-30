# A3.6 · Aegis a Validácia dát

30. 12. 2026 · Používateľ schválil samostatnú ukážku R1. Nadväzuje na ňu [celá sada Aegis](A3_7_AEGIS.md). Vychádza z [karty K2.2](K2_2_AEGIS.md), póz A2 a bojiska v14.5. V hre ostáva doterajší efekt. Táto ukážka nemení kampaň, zvuky ani herné pravidlá.

## Od kryštálu po štít

Aegis prenesie váhu, zdvihne predlaktie a nastaví otvorenú dlaň. Od 0,162 s z kryštálu postupne vyletí štrnásť dielikov. Každý sa po vlastnej dráhe otočí do svojej polohy v štíte. Pri ochrane Aegis sa obe polovice rozvinú priamo od ruky. Pri vzdialenej Ember vedie oblúk ponad prostredného hrdinu.

![Dieliky počas letu z kryštálu k Chronosovi](visuals/a36-flight.webp)

Štít sa uzatvorí medzi bossom a chráneným hrdinom. Od 0,42 s sa na ňom vykreslí zelená značka a pri zdraví sa objaví hodnota ochrany. V 0,78 s sa Aegis vracia k pôvodnému postoju. Odlesky doznejú do 1,07 s. Ukazovateľ štítu zostáva na mieste. Druhá úroveň pridáva vonkajšiu svetelnú hranu a dva bočné kryštály.

![Validácia dát I chráni Chronosa pred Trojitým výdychom](visuals/a36-validation.webp)

## Štyri samostatné ukážky

| Začiatok videa | Zostava v skúške | Cieľ | Štít | Rýchlosť |
|---|---|---|---|---|
| 0 s | Hydra, ťah 2, rozdanie 2 | Chronos | +8 | bežná |
| 2,40 s | Hydra, ťah 1, rozdanie 9485 | Aegis | +8 | bežná |
| 4,65 s | Keeper, ťah 3, rozdanie 5 | Ember | +10 | bežná |
| 7,05 s | Keeper, ťah 2, rozdanie 8 | Chronos | +10 | štvrtinová |

Každý záber používa samostatné rozdanie a jeden výpočet karty `v` cez [pravidlá v14.5](../v2/live/combat.mjs). Úroveň II používa odmenu `+v`. Zahranie stojí jednu energiu. Pred kontaktom ukážka zobrazí už zaplatenú kartu s pôvodnými štítmi. Od kontaktu používa hotový výsledok. Pri budúcom zapojení zosúladiť časovanie s oboma režimami vykresľovania. Priblíženie a titulky patria iba k videu.

## Overenie

- [Kontroly ukážky](simulations/a36-check.mjs) preverili 1 344 platných zahraní a 3 948 odmietnutí pri nedostatku energie alebo vyradení hrdinu. Porovnali obe úrovne, troch príjemcov aj sčítanie s existujúcim štítom.
- Pri 30, 60, 120 a 240 Hz prešlo 1 952 kontrol póz. Pri 60 Hz bol najväčší krok dlane 6,93 bodu v súradniciach pôvodného obrazu. V 264 snímkach boli obe ruky, hlava a vlasy spojené s trupom. Prešlo 52 kontrol polohy chodidiel.
- Prešlo 14 616 kontrol dráh a 12 porovnaní bez pohybu. Počas testov bol v ukážke zastavený aj pohyb ciferníka Keepera pri obmedzených animáciách. Overilo sa 756 kontrol K2.2, Chronosova sada a 148 testov klienta.
- Tichý export má 744 snímok pri 60 fps, 1 920 × 1 080 a 12,4 s. Samostatný GIF opakuje spomalenú ochranu Chronosa proti Hydre. Overenie výkonu živého kúzla na telefóne zostáva otvorené.

## Reprodukcia

Použiť Node.js 24, `@napi-rs/canvas` 0.1.100, Liberation Serif, Noto Sans a FFmpeg s libx264. Nasledujúce príkazy z koreňa repozitára vytvoria pracovnú kópiu grafiky zo zdrojov hry. Pri existujúcom adresári `combat14` z v14.5 možno rovno použiť posledný príkaz s cestou k nemu.

```sh
cd v2
node live/assets.mjs /tmp/office-a36
node --input-type=module - <<'JS'
import {writeFileSync} from 'node:fs'
import {bake} from './live/bake.mjs'
const dir='/tmp/office-a36/combat14'
writeFileSync(dir+'/rig-142.json', JSON.stringify(await bake(dir)))
JS
cd ../docs/simulations
bash a36-export.sh /tmp/office-a36/combat14 /tmp/office-a36/ukazka
```

[Póza a cieľ](simulations/a36-action.mjs) · [Dieliky a značka](simulations/a36-shield.mjs) · [Dráhy a svetlo](simulations/a36-spell.mjs) · [Vrstvy bojiska](simulations/a36-scene.mjs) · [Zábery](simulations/a36-film.mjs) · [Export](simulations/a36-export.sh)
