# A3.8 · Animácie Ember

30. 12. 2026 · Celá [sada Aegis](A3_7_AEGIS.md) je schválená. V ďalšom kroku používateľ schválil aj všetky štyri karty, pasívnu schopnosť a ulti Ember R1. Nadväzuje [ukážka Elixir](A3_9_ELIXIR.md). Záloha pred prácou je na vetve `backup/v2-before-ember-set-f799732c`. Ukážka používa kresbu bojiska v14.5, pôvodné postavy a [pravidlá boja](../v2/live/combat.mjs). V kampani sa nič nemení.

## Zábery v hlavnom videu

Každý záber sa začína samostatným rozdaním. Pri horení vidno aj prvú dávku na konci ťahu. Po jej spotrebe sa záber končí tesne pred akciou bossa. Pri Tepelnej poistke I pokračuje až po odplatu za tri úplné bloky.

| Od začiatku | Schopnosť | Súper a účinok |
|---:|---|---|
| 0 s | Chybná formula I | Hydra zníži útok z 13 na 10. |
| 2,20 s | Chybná formula II | Keeper zníži útok z 15 na 11. |
| 4,40 s | Prehriatie I | Hydra má štít 11. Pribudnú dve dávky po 4. Prvá so Žeravým jadrom uberie 5 HP cez štít. |
| 8,20 s | Prehriatie II | Keeper dostane dve dávky po 5. Prvá s bonusom uberie 6 HP. |
| 11,90 s | Tepelná poistka I | Priamy úder za 3. Tím vykryje tri zásahy po 5. Odplata uberie Hydre ďalších 12 HP. |
| 16,20 s | Tepelná poistka II | Priamy zásah za 5. Tím nemá ochranu na úplný blok. |
| 18,60 s | Krycí oheň I | Pri jedinom cieli pribudne iba jedna dávka za 4. |
| 22,30 s | Krycí oheň I | Pri plošnom útoku Ember zapáli Keepera a sebe pridá štít 4. |
| 26,00 s | Krycí oheň II | V skúšobnej druhej úrovni pribudne dávka za 5 a Aegis dostane štít 4. |
| 29,90 s | Kolaps serverovne | Hydra stratí 12 HP, dostane dve dávky po 4 a prvá s bonusom uberie ďalších 5 HP. |

## Z dlane na cieľ

Plameň sleduje ľavú dlaň podľa pôvodného ukotvenia v [A2](../v2/lab/a2/currents.js). Pri švihu sa otáčajú ramená a lakte. Pohyb sa po šále šíri od goliera po špičku. Hrdinovia si nepožičiavajú cudzie gestá ani grafiku kúziel. Časy nižšie sa počítajú od potvrdenia karty.

### Chybná formula

Dve rozpálené pásky vytvoria znak rovnosti priamo na znaku Hydry alebo na osi Keeperovho ciferníka. V 0,38 s ho pretne zlatý zlomok. Ohlásený útok klesne v okamihu prasknutia, HP bossa sa nezmenia. Na druhej úrovni sa zlom rozvetví na obe strany.

![Chybná formula II znižuje ohlásenú silu Keeperovho útoku](visuals/a38-formula.webp)

### Prehriatie a Žeravé jadro

Čip pri dlani sa rozžeraví. Dva plamene dosiahnu bossa v 0,48 a 0,64 s. Do radu sa zmestia najviac štyri dávky. Pri naplnení sa staršie zachovajú. Prehriatie II má biele jadrá plameňov.

![Dva plamene opúšťajú rozpálený čip pri dlani Ember](visuals/a38-heat.webp)

**Žeravé jadro** sa spúšťa až pri spotrebe ohňa. Znak pri mene sa rozžiari a tri zlaté dieliky obopnú prvú dávku. Pri živej Ember sa v jednom ťahu pripočíta +1 iba raz. V zábere s Hydrou zostane celý štít 11 aj po úbytku HP. Horenie môže bossa vyradiť pred jeho útokom.

![Žeravé jadro zosilňuje prvú dávku ohňa](visuals/a38-core.webp)

### Tepelná poistka

Šíp zasiahne bossa v 0,31 s. Pri druhom stupni má širšiu stopu. V zábere s Hydrou už pred Poistkou znížila Chybná formula útok na 5 a Záložná kópia pridala každému štít 5. V 1,625 s každý štít vykryje zásah. Z miest úplných blokov sa vrátia tri ohnivé šípy a v 2,11 s spôsobia jednu odplatu za 12. Poistka sama ochranu nepridáva. Čiastočný blok ani nulový útok nevrátia poškodenie.

![Každý úplný blok vyšle jeden ohnivý šíp](visuals/a38-fuse.webp)

### Krycí oheň

V aktuálnej verzii nahradil Iskru [Krycí oheň podľa K2.12d](K2_12D_LADENIE.md). V 0,457 s založí jednu dávku bez priameho zásahu. Ak po zaplatení energie boss mieri na viac hrdinov, druhý prúd vytvorí v 0,682 s štít pri zvolenom živom príjemcovi. Na oboch úrovniach pridá 4 body ochrany. Druhá úroveň je označená ako skúška. Súčasná kampaň zatiaľ neponúka druhé vylepšenie tejto odmeny.

![Krycí oheň II pošle ochranu ponad Chronosa až k Aegis](visuals/a38-cover.webp)

### Kolaps serverovne

1. **Nabíjanie.** Ember sústredí oheň do dlane. Rozsvietené spoje na podlahe vedú k trom serverovým stojanom.
2. **Prehriatie.** Zo zeme vyrastú tri veže. Rozsvietia sa kontrolky a po jednotlivých moduloch postupujú žeravé trhliny. Oheň obieha okolo veží a sústredí sa pred Hydrou.
3. **Kolaps.** V 2,48 s zasiahne jadro bossa za 12. Moduly odletia po samostatných dráhach. Do 3,2 s sa Ember vráti do postoja. Ostanú dve dávky po 4. Prvá sa pri ukončení ťahu zosilní na 5. HP Hydry postupne klesnú z 55 na 43 a na 38.

![Tri serverové veže tesne pred výbuchom](visuals/a38-racks.webp)

![Priamy zásah pri rozpade serverových veží](visuals/a38-collapse.webp)

## Čo sa overilo

- [Kontroly A3.8](simulations/a38-check.mjs) preverili 1 728 platných a 3 648 odmietnutých pokusov. Zahŕňajú cenu, obe úrovne, padlých hrdinov, štít bossa, kapacitu ohňa, ciele aj jednorazovú tímovú ulti. Ďalších 201 prípadov overilo bloky a zmenu Nadčasu po zaplatení poslednej energie. Žeravé jadro a poradie spotreby prešli 100 skúškami vrátane smrti bossa na horenie.
- Pri 30, 60, 120 a 240 Hz prešlo 11 518 kontrol póz. Najväčší krok dlane pri 60 Hz bol 9,12 bodu v pôvodnom obraze. V 1 545 snímkach boli ruky, hlava a šál spojené s trupom. Prešlo 188 skúšok polohy chodidiel a 28 porovnaní s obmedzeným pohybom.
- Prešli aj pôvodné testy K2.3, aktuálne pravidlá K2.12d, kontrola sady Chronosa a 148 testov klienta. Pôvodný test K2.3 zachováva historickú Iskru. Krycí oheň sa overuje podľa verzie K2.12d a v A3.8.
- Uvedené výsledky sa týkajú samostatných ukážok s úvodnou trojicou. Po schválení ešte prepojiť efekty s klientom, skontrolovať ďalšie zostavy, ďalšie spôsoby spotreby ohňa, prechody medzi ťahmi, oba vykresľovače a odozvu na telefóne. Snímková frekvencia exportu nepredpovedá výkon na zariadení.

## Reprodukcia

Pripraviť grafiku `combat14` podľa [postupu A3.6](A3_6_VALIDACIA_DAT.md#reprodukcia) a z koreňa repozitára spustiť nasledujúce príkazy.

```sh
cd docs/simulations
bash a38-export.sh /tmp/office-a36/combat14 /tmp/office-a38
```

Hlavná ukážka má 2 202 snímok pri 60 fps, 1 920 × 1 080 a 36,7 s. Spomalený detail bez rozhrania má 1 122 snímok pri 60 fps, 1 672 × 694 a 18,7 s. Ukazuje každú zo štyroch kariet a pasívnu schopnosť. GIF s ulti má 132 snímok pri 25 fps, 864 × 322 a 5,28 s. Výstupy sú bez zvuku.

[Pózy a časovanie](simulations/a38-actions.mjs) · [Plamene a úlomky](simulations/a38-fire.mjs) · [Karty](simulations/a38-cards.mjs) · [Ulti](simulations/a38-collapse.mjs) · [Vrstvy a pasívna schopnosť](simulations/a38-scene.mjs) · [Zábery](simulations/a38-film.mjs) · [Export](simulations/a38-export.sh)
