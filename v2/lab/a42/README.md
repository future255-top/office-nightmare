# A4.2 · Reakcie hrdinov na konci ťahu R1

Samostatná ukážka z 30. 12. 2026 nad schválenou [Hydrou A4.1](../a41/README.md) a pravidlami [v15.0](../../../docs/PWA_V15.md). Používateľ schválil vizuál A4.2 dňa 30. 12. 2026. Zverejnená hra, kampaň, zvuk a príbeh zostávajú bez zmeny.

## Osem záberov

Časy v sekundách od začiatku každého videa. Zábery 4 až 6 ukazujú tri okamihy z rovnakého súboja. Medzi ôsmym a desiatym ťahom je vynechaný obranný ťah Hydry. Ostatné príklady majú vlastné rozdania. Dve situácie s Elixir sú po jej záchrane v inom priechode hry.

| Celé bojisko | Detail 0,5× | Reakcia | Výsledok |
|---|---|---|---|
| 0,00 | 0,00 | Horenie | Hydra stratí 5 HP pred útokom. Aegis vykryje 8 z 13, zostáva jej 43 HP. |
| 2,87 | 5,73 | Tepelná poistka | Výdych zasiahne Aegis a Ember po 8. Úplný blok Chronosa spustí jednu odplatu za 4. Hydra má 73 HP. |
| 6,52 | 13,03 | Nedobytný archív | Všetci zablokujú po 8. Tri modré stopy sa spoja na hrudi Hydry. HP klesnú z 55 na 47. Pamäť kryštálu pridá Aegis jeden bod štítu v nasledujúcom ťahu. |
| 10,25 | 20,50 | Aegis | Pri výdychu sa rozpadne kryštál v dlani. Zdravie družiny klesne na 0, 3 a 4 HP. |
| 13,07 | 26,13 | Ember | Chyba vzorca zasiahne Ember. Oheň zhasne. Aegis zostáva na kolene. |
| 15,88 | 31,77 | Chronos | Stredná hlava mieri na posledného živého. Číslice pečate sa rozletia, prívesok zostane pri páse. Zostava je vyradená. |
| 18,70 | 37,40 | Automatická obnova | Aegis má postupne 40 → 44 → 29 → 34 HP. Druhá dávka zahŕňa základné 4 a pasívny bonus 1. |
| 23,15 | 46,30 | Elixir | Elixir sa vylieči z 8 na 12. Posledný podpis mieri na ňu za 16. Stratí zostávajúcich 12 HP a nedostane druhú dávku. Aegis a Chronos prežijú. |

## Pohyb a časovanie

- [Scenáre](motion.mjs) skladajú ťahy z kariet a akcií [aktuálneho súboja](../../live/combat.mjs). Hra určuje ciele, skutočný blok, stratené HP, odplatu, odraz, úmrtie aj liečenie. Animácie sú naviazané na udalosti. Nevytvárajú dodatočný zásah.
- [Pád](descent.mjs) používa schválené vrstvy postáv v stoji a pôvodné ilustrácie na kolene. Oporu v stoji drží dvojica kĺbov bedra a kolena s pevnými chodidlami. V čase 0,298 s po zásahu sa v pohybe vystriedajú dve kreslené pózy. Predlaktie sa otočí v manžete, koleno dosadne v čase 0,476 s a hlava dokývne. V detaile je zmena kresby viditeľnejšia.
- Počas dosadnutia zostávajú končatiny pripojené. Pri pohľade zozadu trup čiastočne zakrýva vzdialenú ruku Chronosa. Pri Ember je dlaň na zdvihnutom kolene za rukávom. Pri Elixir zakrývajú vlasy vzdialené rameno. Pri Aegis a Chronosovi je časť zadnej nohy pod telom. Vyradený hrdina ostáva na zemi, jeho kruh pohasne a kúzlo zmizne. V režime obmedzeného pohybu sa pri 0 HP rovno zobrazí konečná póza.
- [Efekty](effects.mjs) oddeľujú oheň od odrazu. [Scéna](scene.mjs) preberá pohyb čeľustí a dráhy výdychu z A4.1, dávku horenia z A3.8 a liečenie z A3.9. Fialový ciferník v posledných dvoch záberoch je doterajší zástupný vzhľad Keepera. Finálny návrh patrí do A4.3.

## Oprava rozhrania v zdroji klienta

Pri vyradení v ôsmom ťahu ukážka narazila na kontrolu 9 kariet oproti očakávaným 6. Medzi zásahom a novým rozdaním už boli HP nulové, no ruka, balík a odklad ešte obsahovali karty vyradeného hrdinu. [Zobrazenie udalostí](../../live/cues.mjs) teraz pri zásahu a počas odplaty odfiltruje jeho karty z kópie pôvodného stavu. Kontrola konzistencie rúk ostáva aktívna. Poradie kariet preživších, skutočné rozdanie a uložený stav sa nemenia. [Dva regresné testy](../../tests/live-party.test.js) pokrývajú dvojité vyradenie s odplatou a vymenenú kartu Elixir.

Oprava je zatiaľ iba v zdrojovom kóde. Pri integrácii treba prepojiť vrstvy s prehrávačom aj náhradným zobrazením bez plátna. Na telefóne preveriť zásah, zmenu ruky, pokračovanie po vyradení, návrat z pozadia a výkon. Exportované video nemeria FPS zariadenia.

## Overenie a zopakovanie

Prešlo 156 testov klienta a opakovaná kontrola A4.1. [Kontrola A4.2](check.mjs) prešla 1 656 časových krokov, 4 968 siluet a 140 vykreslení bojiska. Sleduje napojenie končatín, polohu nôh, prítomnosť červeného prívesku, výsledné HP, čas zásahu, výboje Keepera, nehybný režim a nedotknutosť priebehu. Poradie záberov bolo skontrolované aj v zmenšených prehľadoch snímok. Obe videá aj slučka sa dekódovali bez chyby.

Príkazy sú pre adresár `v2`. Potrebné sú závislosti projektu, `@napi-rs/canvas`, písma Liberation Serif a DejaVu Sans a FFmpeg s libx264. Ak už existuje grafika v15.0, možno použiť jej priečinok `combat14`.

```sh
npm test
export OUT="$(mktemp -d)"
node live/assets.mjs "$OUT"
cp src/art/heroes/elixir-idle.webp "$OUT/combat14/elixir.webp"
node --input-type=module - "$OUT/combat14" <<'JS'
import {writeFileSync} from 'node:fs'
import {bake} from './live/bake.mjs'
const dir=process.argv[2]
writeFileSync(dir+'/rig-142.json',JSON.stringify(await bake(dir)))
JS
node lab/a41/check.mjs "$OUT/combat14"
cd lab/a42
node check.mjs "$OUT/combat14"
bash export.sh "$OUT/combat14" "$OUT/reakcie"
```

[Export](export.sh) používa [časovú os a popisy](film.mjs). Vznikne celé bojisko 1 600 × 900 pri 60 snímkach za sekundu na 27,6 s, spomalený detail 1 440 × 810 pri 30 snímkach za sekundu na 55,2 s a mierne spomalená slučka posledného zásahu Chronosa. Všetky sú bez zvuku.
