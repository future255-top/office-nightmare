# Office Nightmares 2.0 – ilustrovaná kartová hra

**28.12.2026: používateľ zrušil model-first a skutočný 3D smer.** Záväzný cieľ je posledný obraz boja s Excel Hydrou, Aegis/Chronos/Ember a piatimi ilustrovanými kartami. Presný vzhľad je dôležitejší než skutočná 3D geometria a pohyb postáv. Zachovať engine a existujúci postup. Staré 3D plány sú archivované na `backup/v2-before-illustrated-20261228`; ďalej ich nerealizovať.

## Aktívne bloky
| Blok | Úloha | Stav |
|---|---|---|
| I1 | Záloha, zmena smeru, Excel Hydra arena, 4 idle + 4 cast ilustrácie, 16 jedinečných kariet, 2D renderer a HUD podľa predlohy, hrateľná offline ukážka | implementované/testované, čaká na posúdenie vzhľadu |
| I2 | Detailný art druhého bossa Deadline Keeper + rokovacia aréna v tom istom štýle, pózy reakcie/útoku/porážky Hydry a Keepera | otvorené |
| I3 | Doladiť konzistentné kľúčové pózy hrdinov, jednotlivé kúzla, reakcie, HP stav, VFX (čísla/štít/oheň/heal) | idle + cast hotové, ďalšie otvorené |
| I4 | Výber hrdinov, portréty z rovnakej identity, výber bossov, odmeny, výsledky, vizuál kampane a menu | technické ovládanie zachované, finálny art otvorený |
| I5 | Kompletný playtest 4 hrdinov/2 bossov, dotyk, reálne Android zariadenie, offline, balans iba po súhlase | otvorené |
| I6 | Po schválení MVP postupne ďalších 6 hrdinov, 8 bossov a karty | odložené |

## Nemenné pravidlá
- Landscape 16:9, pohľad zozadu, boss veľký v centre, nočná kancelária, 3 hrdinovia, 5 kariet na prvý ťah, dramatické svetlo, polygonálna ilustrovaná 3D estetika. Vizuálnu podobnosť posudzovať proti používateľovej predlohe, nie proti starým modelom.
- Hrdinovia 4 v MVP, roly tank/fighter/support; 12 štartovných + 4 odomykateľné karty. Trojica do boja, 4 energia/ťah. Kartový engine, ciele, HP, odmeny, ranky, retry a izolovaný profil nezmenené. Podrobnosti GAMEPLAY_2.0.
- Všetky karty unikátna výtvarná ilustrácia a funkčný text; farby hrdinov konzistentné. Pri animáciách postačujú kvalitné kľúčové obrázky a samostatné efekty, nie povinný pohyb či stovky snímok.
- Pokračovať po malých blokoch a predložiť fungujúce výrezy, bez platených assetov a 3D modelovania. Vizuálne novinky schvaľovať podľa skutočného výstupu, ďalšie veľké bloky až po spätnej väzbe.
- Nemení sa verejná hra 1.x ani jej záloha. Vetva `v2-3d` ostáva názvom existujúcej 2.0 vetvy pre kontinuitu.
