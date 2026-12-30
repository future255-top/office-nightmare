# A4.5 · Nadčas B R1

Používateľ schválil [Tlak termínu R1](../a44/README.md). Táto ukážka z 30. 12. 2026 predstavuje druhý útok Deadline Keepera. Na posúdenie je práca pravej ruky s hodinkami, rozdelenie útoku a čitateľnosť jednotlivých zásahov. [Mobilná v15.0](../../../docs/PWA_V15.md) zostáva bez zmeny. Videá sú bez zvuku.

## Rovnaký ťah, rozdiel jednej karty

[Záznam vstupov](motion.mjs) používa rovnakú záchranu Elixir po porážke Hydry v rozdaní 47 ako [začiatok druhého súboja](../a43/scene.mjs). Každý záber prehrá vlastné karty, odmeny aj predchádzajúce ťahy. Zábery na seba dejovo nenadväzujú. Na začiatku detailu bežia prvé dve situácie súčasne. Časy začiatkov sú v sekundách od začiatku videa.

| Bojisko | Detail 0,5× | Energia | Výsledok |
|---|---|---|---|
| 0,00 | 5,73 | 1 | Po skončení druhého ťahu Aegis klesne z 31 na 22 HP. Chronos a Elixir zostanú na 27 a 19 HP. |
| 2,87 | 11,47 | 0 | Pred skončením toho istého ťahu Aegis navyše zahrá Úder štítom. Keeper stratí 4 HP. Potom naraz zasiahne všetkých troch za 5. Zostane im 26, 22 a 14 HP. |
| 5,73 | 17,20 | 0 | Nedobytný archív zachytí všetky tri zásahy. Každý štít klesne z 8 na 3. Odraz vráti spolu 7 bodov do hrude Keepera. Jeho HP klesnú zo 112 na 105. V ďalšom ťahu Aegis získa štít +1. |
| 9,95 | 25,63 | 4 | Keeper ohlásil druhú fázu pri 66 HP. Ember stratí 12 zo svojich 15 HP. |
| 12,82 | 31,37 | 0 | Ember kľačí v strede po vyradení vo [štvrtom zábere A4.4](../a44/README.md). Nadčas ju vynechá. Chronos vľavo klesne z 13 na 5 HP a Elixir vpravo z 11 na 3 HP. Na začiatku ďalšieho ťahu Elixir získa späť 1 HP. |

O výbere úderu rozhoduje energia na konci ťahu. Pri kladnom zostatku má zásah silu 9. Pri nule má silu 5 pre každého živého hrdinu, aj keď zostáva jediný. Od druhej fázy sú tieto hodnoty 12 a 8. Ohlásená fáza platí do konca ťahu. Oslabenie, prevzatie útoku, štíty aj spoločný odraz vyhodnotí [existujúci boj](../../live/combat.mjs) podľa [K1.6.1](../../../docs/K1_6_1_KEEPER.md). Kreslenie neodpočítava ďalšie HP.

## Pohyb

- Keeper zdvihne pravé rameno a prenesie váhu. Vreckové hodinky sledujú úchop, s krátkym oneskorením sa rozkývu na závese a po údere dobehnú pohyb ruky. Voľná dlaň vyvažuje postoj.
- Po 0,228 s z hodiniek vyrazí jedna alebo viac [retiazok s kyvadlami](chain.mjs). Každé kyvadlo má vlastnú dráhu a pevný bod dopadu na štíte alebo na pleci. Pri útoku na viac hrdinov sú menšie. V druhej fáze sa rozžiaria načerveno. Všetky hroty dorazia po 0,720 s od začiatku gesta.
- Začiatok retiazky sa pohybuje s hodinkami. Očko na závaží leží na krivke presne jednu dĺžku závažia od hrotu aj v prudkej zákrute. Články sa otáčajú podľa smeru krivky. Po dopade sa uvoľnia a rozpadnú. Pri trojitom bloku pravá retiazka prechádza za stredným štítom.
- [Spoločná scéna](../a44/scene.mjs) priradí každému zásahu jeho vlastnú obranu, reakciu a čísla. Každý [odraz](../a42/effects.mjs) vychádza z príslušného štítu a smeruje na pohyblivý ciferník na hrudi. Úhrn škody sa zobrazí raz. Pri horení sa začiatok útoku posunie o 0,490 s. Smrteľné horenie vynechá útok. Pri obmedzenom pohybe zostane iba výsledok.
- Pri lete sa retiazky na okamih prekrížia pred kabátom. Koniec kyvadla pri zásahu bez štítu čiastočne zakryje silueta hrdinu. Záblesk na pleci je pred ňou. Kamera je pevná.

## Overenie a zopakovanie

Použiť Node.js 24, `@napi-rs/canvas`, FFmpeg s libx264 a písma Liberation Serif, DejaVu Sans a DejaVu Serif. Začať v adresári `v2`. V absolútnej ceste `$OUT` musí byť podpriečinok `combat14` z [v15.0](../../../docs/PWA_V15.md) alebo z [prípravy podkladov](../a42/README.md#overenie-a-zopakovanie).

```sh
npm test
node live/check-hud.mjs "$OUT"
node live/check-party.mjs "$OUT"
for task in a42 a43 a44 a45
do
  node "lab/$task/check.mjs" "$OUT/combat14"
done
cd lab/a45
bash export.sh "$OUT/combat14" "$OUT/overtime"
```

[Export](export.sh) zaznamenáva celé bojisko pri 60 snímkach za sekundu. [Detail](film.mjs) vzorkuje pohyb pri 120 snímkach za sekundu a prehráva ho pri 60. V úvode má [porovnanie](lettering.mjs) vedľa seba. GIF pre užšie obrazovky má rovnaké ukážky nad sebou. Klient tieto súbory pri hraní nepotrebuje.

[Kontrola A4.5](check.mjs) preverila 280 kombinácií štyroch zostáv, siedmich možností prežitia, piatich úrovní energie a dvoch fáz. V piatich ukážkach a ôsmich doplnkových skúškach prešlo 54 kontrol uvoľnenia a dopadu aj 208 vykreslení vrátane obmedzeného pohybu, preskočených snímok a opakovaného vykreslenia. Medzi skúškami boli prevzatie útoku, rôzne úrovne obrany v tíme, horenie, odraz spojený s odplatou aj porážka posledného hrdinu. Stav súboja aj uložený postup ostali po vykreslení rovnaké.

[Kontrola pohybu](../a43/continuity.mjs) preverila 1 976 polôh Keepera a 2 964 siluet hrdinov. Na okrajoch masiek zostalo najviac šesť jednotlivých bodov mimo hlavnej siluety. Pri 590 meraniach spoja kyvadla a retiazky bola odchýlka pod 0,08 obrazového bodu. Prešlo 158 testov klienta, kontrola rozhrania a zostáv aj opakované skúšky A4.2, A4.3 a A4.4. Na 48 porovnaných snímkach Tlaku termínu zostal obraz po úprave spoločných vrstiev zhodný. Obe videá aj GIF prešli úplným dekódovaním a vizuálnou kontrolou prehľadov. Obe MP4 v archíve sa po rozbalení zhodujú so zdrojovými videami. Z exportu nemožno určiť výkon telefónu.

Po schválení pokračovať A4.6 · Posledný podpis. Overiť skutočného držiteľa, jeho jediný silnejší zásah a odraz. Samostatne zostáva zmena fázy, porážka Keepera, zvuk, integrácia, návrat do hry a meranie na Galaxy A36.
