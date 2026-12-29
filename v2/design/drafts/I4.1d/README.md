# I4.1d/e – vizuálne návrhy na spoločné schválenie (29.12.2026)

**Návrhy, nie aktívne assety.** V používateľovom poslednom zadaní je výslovná podmienka: najprv všetky neodsúhlasené grafické návrhy dokončiť a schváliť, až potom implementovať. Tento prehľad nemá vplyv na publikovanú hru. Zobrazené statické čísla sú maketa, engine je zdroj pravdy.

## 1. Boj: karty, kúzla v rukách a výber spojenca

![Bojový návrh](battle-cards-ally-rings-proposal.png)

Všetci oprávnení spojenci dostávajú iba intenzívne modré podlahové kruhy. Bez obrysov, štvorcov a rohov. Nejde o štít, ale indikátor cieľa; zhasne pri zrušení/odohraní. Boss nie je cieľom tejto karty. Pôvodné proporcie a existujúca formácia. Nový jednotný rám podľa [I4.1c kariet](../I4.1c/card-frames-proposal.png); texty, ceny a efekty ostávajú živé.

## 2. Víťazstvo a odmena

![Víťazný panel](victory-reward-proposal.png)

Zlatý banner, víťazné pózy, ilustrovaný katalóg. Štyri veľké viditeľné odmeny, šípky/dotyk cez všetky oprávnené možnosti (prvá výhra má 16), detail, výber presne jednej s potvrdením. Nová karta oproti rank II má odlišné označenie, pri upgrade porovnanie starého a nového účinku. Nezmeniť pravidlá trvalej odmeny, reálny text a hodnoty z enginu.

## 3. Animácie

Každá pohybová štúdia je bez zvuku, 16 jedinečných snímok × 200 ms, 312×312, 3,2 s. V hre sa po schválení vytvoria oddelené kľúčové pózy/vrstvy a VFX na skutočné ciele; tieto GIF-y obsahujú pozadie a nesmú byť vložené ako hotové priehľadné postavy.

| Aegis | Chronos R2 | Ember |
| --- | --- | --- |
| ![Aegis](aegis-charge-release-preview.gif) | ![Chronos R2](chronos-charge-release-preview-R2.gif) | ![Ember](ember-charge-release-preview.gif) |
| Modré kryštály → ochranný štít | Zber čísel → matica, červený lúč | Vír ohňa → ohnivý projektil |

Chronos R2: **prívesok na opasku s červeným Σ sa vizuálne nachádza vo všetkých 16 snímkach**. Pôvodný [R1 GIF](chronos-charge-release-preview.gif) je chybný archív (chýba v snímkach 10–13), nepoužívať.

## 4. Ďalšie otvorené návrhy

- [Kompletné menu R6 s jednotnými šiestimi rámami a priamym zeleným dychom do štítu Aegis](../I4.1c/menu-r6-proposal.png).
- [Oranžový boss targeting a zelený fazetovaný štít Hydry](../I4.1c/hydra-target-ward-proposal.png). Pozor: starý modrý štvorec/obrys spojenca v spodnej polovici tejto makety bol výslovne zrušený, nahrádza ho nový bojový návrh vyššie.
- [Tri hlavné fázy kúziel](../I4.1c/hero-spells-proposal.png).

**QA:** Vizuálna kontrola oboch plných makiet, 3 štúdií a všetkých 16 snímok Chronos R2. FFprobe/Pillow: každá GIF štúdia 16 odlišných snímok, 3200 ms, úspešné dekódovanie. Existujúci lokálny projekt: 105/105 unit PASS. Žiadne nové integrácie/produkčné testy/deploy.

**Pôvod:** originálne projektové ImageGen vizuály z existujúcich herných referencií, bez súkromných fotografií alebo hudby.

| Súbor | SHA-256 |
| --- | --- |
| victory-reward-proposal.png | 9cbd05b5033782bf351e2cbe2ece8f2b1e72ef6259ce61e5fd5845bda0c7ee25 |
| chronos-charge-release-preview.gif | c03d3595fcc7111ff660d965260a7f75ce829c626c77d73d0c85b7817f3a50b2 |
| ember-charge-release-preview.gif | 1952cda5374e3851b3d1d3f1d2ce0cfa256e93d4ea11f054fd6705093cf955b8 |
| aegis-charge-release-preview.gif | c013c8f30b30b781e6ac5acbdd376c33dc1c320453a05e212068d991da2c861d |
| battle-cards-ally-rings-proposal.png | b4260f6fb36c8dd9089ee907fafb27e99c3c891052ae5ed910e065bcdd8c6bdb |
| chronos-charge-release-preview-R2.gif | 32bd744bb6bfdb5141c6e20623fd5cd51f6da59a5478a6f580b956ebe7c6d76f |
