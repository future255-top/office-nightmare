# A4.1 · Excel Hydra R1

Používateľ schválil ukážku 30. 12. 2026. Nadväzujú na ňu [reakcie A4.2](../a42/README.md). Vychádza zo schválenej [PWA v15.0](../../../docs/PWA_V15.md) a z jej zostavy Aegis, Chronos a Ember. Počas prvého súboja ešte nie je dostupná záchrana ďalšieho člena. Všetkých šesť záberov sú nezávislé rozdania. Ukážka nič nezapisuje do hry.

## Zábery v plnej rýchlosti

| Začiatok | Zámer | Čo sledovať |
|---|---|---|
| 0,00 s | Chyba vzorca | Ľavá hlava zasiahne Aegis. Z 48 HP jej zostane 35. |
| 2,45 s | Chyba vzorca | Stredná hlava prelomí štít za 8. Chronos stratí zvyšných 5 HP. |
| 4,90 s | Chyba vzorca | Pravá hlava mieri na Ember. Štít pohltí 13. Ember zostane 20 HP a Pamäť kryštálu dá v novom ťahu Aegis jeden bod štítu. |
| 8,13 s | Trojitý výdych | Všetci dostanú zásah za 8. Chronos ho celý zablokuje. Aegis aj Ember zablokujú po 5 a stratia po 3 HP. |
| 11,37 s | Ochrana dát | Po 12 bodoch poškodenia sa pripočíta 5 z horenia. Tri pláty sa spoja a ochrana stúpne na 11. |
| 14,32 s | Ochrana dát | Dva útoky ubrali Hydre 18 HP. Pláty pred uzavretím prasknú. Nový štít nevznikne. |

Druhé video ukazuje rovnakých 1 006 snímok pri polovičnej rýchlosti. Pôvodný pohľad v hre zostáva pevný. Krátka slučka zachytáva štvrtý záber.

## Čo sa dá použiť pri integrácii

- [Pohyb a výber cieľov](motion.mjs) vychádzajú zo skutočnej [akcie konca ťahu](../../live/combat.mjs). Každý cieľ sa prevedie na jeho pozíciu. Aj keď zostane jediný živý hrdina, výdych si zachová tvar plošného útoku. Smrteľné horenie zastaví všetky tri hlavy.
- [Čeľuste](jaws.mjs) používajú samostatné osi otáčania vo vrstve príslušného krku. Bod vypustenia prechádza tou istou transformáciou. [Lúč a rozširujúci sa výdych](breath.mjs) majú rôzne trajektórie častíc. Aj pri rozdielnych vzdialenostiach sa zásah vyhodnotí naraz v čase 0,72 s od začiatku útoku. Predchádzajúca dávka horenia posúva útok o 0,49 s.
- [Obrana a náraz](impact.mjs) používajú skutočný blok a stratu HP. Pri úplnom bloku sa lúč rozdelí okolo ochrany. Pri prelomení prejde zvyšok k ramenu. Chodidlá zostávajú v základnom postoji. Vzdialenú ruku Chronosa čiastočne zakrýva trup.
- [Tri časti ochrany](ward.mjs) zapadnú do obrysu smaragdového štítu z A3.3. Rozhodnutie o prerušení čítame z výsledku pred ďalším rozdaním. V ukážke je pri avíze aj priebežný počet stratených HP. Pôvodné označenie tejto akcie v návrhu K1.3 bolo Kruhový odkaz. Použitý názov je z v15.0.
- [Prehrávač ukážky](scene.mjs) kreslí pôvodné rozhranie a prevzaté reakcie na konci ťahu. Pre nasadenie treba napojiť efekty na existujúci prehrávač, ponechať reakcie A3 a pripraviť náhradné zobrazenie bez plátna. Nekresliť dva útoky cez seba. Prechod na koleno pri vyradení ukazuje A4.2.

## Overenie

[Kontrola A4.1](check.mjs) prešla všetkých šesť záberov. Overila 1 006 snímok pohybu, 3 018 siluet hrdinov vrátane napojenia rúk a prívesku, 76 vybraných vykreslení a sedem kombinácií živých cieľov. Doplnkové kontroly zahŕňajú odplatu, odraz, smrteľné horenie, doplnenie ochrany zo 7 na 11, zachovanie zvyšku staršieho štítu pri prerušení a obmedzený pohyb. Prešlo 154 testov klienta. Plynulosť exportovaného videa nie je meraním výkonu telefónu.

## Vytvorenie ukážky

Z adresára `v2` s nainštalovanými závislosťami projektu, dostupnou knižnicou `@napi-rs/canvas`, písmami Liberation Serif a DejaVu Sans a FFmpeg s libx264. Ak už existuje pracovná kópia grafiky v15, stačí použiť jej priečinok `combat14` v posledných dvoch príkazoch.

```sh
export OUT="$(mktemp -d)"
node live/assets.mjs "$OUT"
cp src/art/heroes/elixir-idle.webp "$OUT/combat14/elixir.webp"
node --input-type=module - "$OUT/combat14" <<'JS'
import {writeFileSync} from 'node:fs'
import {bake} from './live/bake.mjs'
const dir=process.argv[2]
writeFileSync(dir+'/rig-142.json',JSON.stringify(await bake(dir)))
JS
cd lab/a41
node check.mjs "$OUT/combat14"
bash export.sh "$OUT/combat14" "$OUT/hydra"
```

[Export](export.sh) používa [časovú os záberov](film.mjs). Výstupom je plný záber 1 600 × 900 pri 60 snímkach za sekundu a detail 1 440 × 810 pri 30 snímkach za sekundu. Verzia R1 je bez zvuku. Súkromný playtest, uloženie, sila schopností a príbehové scény zostávajú bez zmeny.
