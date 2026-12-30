# A3.9 · Animácie Elixir

30. 12. 2026 · Používateľ schválil [celú sadu Ember R1](A3_8_EMBER.md). Používateľ následne schválil aj všetky animácie Elixir R1. Zapojenie do súbojov je v [A3.10](PWA_V15.md). Záloha pôvodnej verzie je na vetve `backup/v2-before-elixir-set-119526bf`. Súkromná PWA v14.5, voľba záchrany, zvuk aj uložené súboje ostávajú bez zmeny.

## Jedenásť ukážok proti Deadline Keeperovi

Každý záber sa začína samostatným rozdaním v simulácii po záchrane Elixir. Vyskúšali sme všetky tri trojice s Elixir z prvých štyroch hrdinov. V prvom zábere má Chronos cielene nastavených 29 z 32 HP, aby bolo vidieť prechod liečenia do štítu. Automatická obnova II je skúšobné vylepšenie mimo ponuky po Hydre.

| Čas videa | Schopnosť | Čo sa stane |
|---:|---|---|
| 0 s | Prenos zostatku I | Chronos získa 3 HP a štít 4. |
| 2,63 s | Prenos zostatku II | Elixir má plné zdravie. Celých 9 bodov sa zmení na štít. Druhá dávka sa nespustí. |
| 5,23 s | Delená dávka I a Druhá dávka | Aegis a Elixir získajú po 2 HP, Chronos získa 5 HP. Keeper zasiahne Aegis za 15. Zostanú jej 4 HP a ďalší ťah začne s 5 HP. |
| 10,37 s | Delená dávka II | Aegis a Elixir získajú po 3 HP. Vybraná Ember získa 6 HP. |
| 12,97 s | Dvojité sérum I | Keeper stratí 6 HP a Chronos získa 2 HP. |
| 15,53 s | Dvojité sérum II | Keeper stratí 8 HP a Ember získa 2 HP. |
| 18,10 s | Dvojité sérum I pri horení | Keeper stratí 16 HP. Obe dávky ohňa po 4 ostanú. |
| 20,60 s | Dvojité sérum II pri horení | Keeper stratí 18 HP. Tím nezíska HP a oheň zostane. |
| 23,10 s | Automatická obnova I | Aegis má 40 HP, po liečení 44 a po zásahu 29. Obnova a pasívka ju v ďalšom ťahu dostanú na 34 HP. |
| 28,13 s | Automatická obnova II | Ember získa 5 HP hneď a ďalších 5 + 1 HP po útoku na Aegis. Dostane sa zo 14 na 25 HP. |
| 33,17 s | Núdzová obnova | Aegis a Elixir získajú po 8 HP. Chronosovi chýba 1 HP a zo zvyšných siedmich bodov vznikne štít s maximom 5. |

## Pohyb a čitateľnosť

[Postava Elixir](../v2/src/art/heroes/elixir-idle.webp) si zachováva postoj a tašku s fľaštičkou. [Pohyb](simulations/a39-actor.mjs) vychádza z ramena, lakťa a dlane. Trup, hlava, vlasy a popruh sledujú gesto. Chodidlá zostávajú na mieste. Vizuálna formácia nemení poradie v pravidlách. Čísla, mená, symboly, štíty aj zámer Keepera používajú priradenie podľa postavy.

### Prenos zostatku a Delená dávka

Elixir preklopí fľaštičku. V čase 0,46 s pribudnú chýbajúce HP a v čase 0,684 s štít zo zostatku. Pri Delenej dávke sa prúd rozvetví do troch odmeriek. Väčšia odmerka s krížom označí príjemcu troch bodov navyše. Hladiny sa doplnia v čase 0,52 s.

![Fľaštička sa nakláňa k Chronosovi](visuals/a39-flask.webp)

![Tri odmerky pri liečení celej zostavy](visuals/a39-dose.webp)

### Dvojité sérum

Kryštál vyletí z dlane a zasiahne Keeperov ciferník v čase 0,38 s. Bez ohňa sa odrazí malá liečivá kvapka. V čase 0,683 s dostane 2 HP zranený živý hrdina s najmenším počtom aktuálnych HP. Pri zhode rozhodne poradie v zostave. Ak Keeper horí, priamy zásah zosilnie o 10 a zelená špirála sa zmení na zlatú. Toto kúzlo reaguje na stav bossa bez prevzatia animácie iného hrdinu.

![Odrazená kvapka smeruje k Chronosovi](visuals/a39-serum.webp)

![Reakcia séra s ohňom pri útoku za 18](visuals/a39-reaction.webp)

### Automatická obnova a pasívna Druhá dávka

Prvá kvapka dopadne v čase 0,4 s. Druhá počká v časovači pri príjemcovi aj počas útoku bossa. Na začiatku ďalšieho ťahu sa vyhodnotí prežitie a voľné miesto do maxima HP. Zlaté +1 sa pri obnove zobrazí samostatne. Pri Delenej dávke môže bonus získať iný hrdina ako vybraný cieľ. Patrí prvému živému členovi zostavy, ktorému v danom ťahu skutočne pribudlo zdravie.

![Dve kvapky v časovači](visuals/a39-renewal.webp)

![Ember dostane odložených päť bodov a jeden bod navyše](visuals/a39-passive.webp)

### Núdzová obnova

1. **Nabíjanie** začína pohybom dlane. Dva prúdy vynesú kvapku zo zdroja nad družinu.
2. **Sústredenie** spojí tekutinu do veľkej kvapky s krížom. Okolo nej obiehajú prúdy s lístkami a pod ňou sa rozbehnú vlny.
3. **Rozdelenie** vyšle ku každému živému členovi jednu dávku. Liečenie nastane v čase 2,48 s a štíty v čase 2,693 s. V čase 3,2 s je Elixir opäť v pôvodnom postoji. Na podlahe dohasne posledná vlna.

![Kvapka pred rozdelením](visuals/a39-drop.webp)

![Liečenie a štít po dopade troch dávok](visuals/a39-restore.webp)

## Kontrola a ďalšie kroky

- [Simulácia](simulations/a39-actions.mjs) používa [aktuálne pravidlá](K2_12D_LADENIE.md), [pôvodné rozdelenie kariet](K2_4_ELIXIR.md) a [pasívnu schopnosť a ulti](K2_6_ULTI.md). Výsledok karty sa počíta raz. [Vykreslenie](simulations/a39-scene.mjs) časuje účinky bez ďalšieho zahrania.
- [Kontroly A3.9](simulations/a39-check.mjs) preverili 4 032 platných a 11 424 odmietnutých pokusov, vrátane nedostatku energie a padlých hrdinov. V ďalších 72 prípadoch sa overila obnova po útoku, plné zdravie, blokovanie a pád príjemcu.
- Pri 30, 60, 120 a 240 Hz prešlo 11 656 kontrol póz. Najväčší krok dlane pri 60 Hz bol 6,60 bodu v pôvodnom obraze. V 1 563 vykreslených pózach ostali hlava, ruka a popruh spojené s trupom. Prešlo 181 kontrol polohy chodidiel a 28 porovnaní s obmedzeným pohybom.
- Prešli tiež pôvodné testy K2.4, pravidlá K2.12d, kontrola sady Chronosa a 148 testov klienta. Pôvodný test K2.4 overuje aj historické karty. Výsledky pre Delenú dávku a Dvojité sérum vychádzajú z K2.12d a A3.9.
- Po schválení preveriť pokrytie prvých 16 kariet a štyroch ulti. Záchrana Elixir, jej zostavy a prepojenie nových animácií so živým súbojom čakajú na samostatnú integráciu. Na telefóne zostáva odmerať výkon aj po návrate zo snímky obrazovky.

## Reprodukcia

Pripraviť grafiku `combat14` podľa [postupu A3.6](A3_6_VALIDACIA_DAT.md#reprodukcia) a z koreňa repozitára spustiť nasledujúce príkazy.

```sh
cd docs/simulations
bash a39-export.sh /tmp/office-a36/combat14 /tmp/office-a39
```

Hlavná ukážka má 2 354 snímok pri 60 fps, 1 920 × 1 080 a 39,23 s. Spomalený detail zachytáva štyri karty a pasívku bez rozhrania. Má 1 136 snímok pri 60 fps, 1 672 × 694 a 18,93 s. GIF s ulti má 108 snímok pri 25 fps, 864 × 322 a 4,32 s. Všetky výstupy sú bez zvuku.
