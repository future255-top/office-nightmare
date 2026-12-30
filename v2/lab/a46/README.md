# A4.6 · Posledný podpis R1

30. 12. 2026 · Používateľ schválil [Nadčas B R1](../a45/README.md). Táto ukážka predstavuje tretí útok Deadline Keepera. Na posúdenie je červená pečať, písmo vo vzduchu a spoločný dopad na tím. Obe videá sú bez zvuku. Vydaná [PWA v15.0](../../../docs/PWA_V15.md) ostáva bez zmien.

**Aktualizácia A4.9** · Posledný podpis R1 je schválený. Aj v [hrateľnej verzii](../../../docs/PWA_V16.md) sa čas písania vkladá do prezentácie útoku. Pravidlá a výsledok ťahu zostávajú rovnaké.

## Rovnaké karty, dvaja rôzni držitelia

Na konci tretieho ťahu má Keeper v oboch ukážkach 87 HP. Aegis má 11, Chronos 22 a Ember 18 HP. Tím nemá voľnú energiu ani štíty. Začiatok detailu porovnáva rovnakú situáciu vedľa seba.

| Posledné dve karty | Podpis | Aegis po údere | Chronos po údere | Ember po údere |
| --- | --- | ---: | ---: | ---: |
| Tepelná poistka → Úder štítom | Aegis | 0 HP | 14 HP | 10 HP |
| Úder štítom → Tepelná poistka | Ember | 3 HP | 14 HP | 2 HP |

Aegis v prvom poradí zostávalo 11 HP. Pri zásahu za 16 preto vidno skutočnú stratu 11 HP. V druhom poradí preberie silnejší úder Ember a všetci traja zostanú v boji.

Na začiatku ťahu je držiteľom živý hrdina s najviac HP. Každá zahraná karta či ulti presúva značku na svojho používateľa. Príjemca liečenia ani pasívny účinok ju nepreberá. V prvej fáze má držiteľ jeden zásah za 16 a ostatní po 8. V druhej fáze sú hodnoty 19 a 11. [Pravidlá K1.6.1](../../../docs/K1_6_1_KEEPER.md) určujú aj okamih prechodu. Ohlásená sila zostáva počas ťahu rovnaká.

## Zábery

Každá ukážka prehrá vlastné [vstupy](motion.mjs) od [záchrany Elixir a voľby tímu](../a43/scene.mjs) po konkrétny útok. Zábery sú samostatné. Časy začiatkov sú v sekundách od začiatku videa. Spomalený detail otvára priame porovnanie oboch poradí.

| Bojisko | Detail 0,5× | Priebeh |
| ---: | ---: | --- |
| 0,00 | 7,57 | Podpis na Aegis. Po vyradení klesne na koleno. |
| 3,78 | 15,13 | Podpis na Ember. Opačné poradie zachráni Aegis. |
| 7,57 | 22,70 | Elixir vylieči Ember o 5 HP. Horenie vezme Keeperovi 5 HP, potom silnejší úder zasiahne Elixir. Na konci záberu sa Aegis obnoví 1 HP. |
| 12,33 | 32,23 | Aegis použila ulti ako posledná. Tri štíty pohltia 16, 8 a 8 bodov. Spoločný odraz zníži HP Keepera zo 125 na 117. |
| 17,18 | 41,93 | Pri oznámení bolo 68 HP. V druhej fáze Chronosov štít zachytí 5 z 19. Zostanú mu 4 HP. Aegis stratí 5 a Ember 6 HP. |

## Pohyb a opakované použitie

- Červená pečať s presýpacími hodinami označí držiteľa ešte pred gestom. Počas písania ho ďalej označuje svetlo pri nohách. [Vrstva pečatí](seal.mjs) používa tri malé opakovane použiteľné kresby. Sú to brko, veľká pečať a malá pečať.
- Pero vyrazí z aktuálnej dlane alebo samostatného bodu. Po 0,235 s začne písať. Po 0,885 s sa z konca podčiarknutia uvoľní po jednej pečati na každý živý cieľ. Všetky dopadnú 1,420 s po začiatku gesta. Horenie pred útokom pridá 0,490 s. Smrteľné horenie vynechá celé gesto.
- [Krivky](stroke.mjs) závisia od zdroja, vzdialenosti, úrovne ochrany a miesta dopadu. Červená pečať má dlhšie stuhy a silnejší odtlačok. Každý cieľ spracuje jeden zásah aj pri úplnom bloku. Pri obmedzenom pohybe zostáva zmena stavu bez letu a častíc.
- [Spoločná scéna](../a44/scene.mjs) zabezpečuje štíty, návrat energie do hrude bossa, poškodenie a prípadný pád. Čas na napísanie podpisu sa pridáva iba v prehrávači ukážky. Stav, uloženie a výpočet ťahu zostávajú v [hre](../../live/combat.mjs). [Pravidlo A4.5b](../../../docs/A45B_ANIMACIE.md) platí aj pre ďalších pôvodcov a ciele.

## Overenie

[Kontrola A4.6](check.mjs) pokrýva 768 kombinácií. Pre každú zo štyroch zostáv prechádza všetky neprázdne podmnožiny živých postáv, každého živého držiteľa, obe fázy, oslabenie a štyri úrovne obrany. Päť filmových ukážok a osem doplnkových skúšok zahŕňa tiež ťah bez karty, horenie, spoločný odraz s odplatou, posledného hrdinu, preskupenie, posun oboch strán v oboch osiach a zdroj mimo postavy. Geometria rovnakého ťahu perom a letu pečate bola overená aj v opačnom smere z troch hrdinských pozícií na cieľ v hrudi bossa.

Pri kontrole sme zistili, že po poslednom údere s aktívnym Požičaným časom mohol ostať na obrazovke oznam o cene ďalšieho ťahu. [Zobrazenie](../../live/cues.mjs) teraz pri skončení boja preberá vyrovnanú hodnotu z výsledku. [Regresný test](../../tests/live-party.test.js) pokrýva stratu posledného hrdinu. Pri pokračujúcom boji sa cena nemení.

Prešlo 165 testov klienta. Skontrolovalo sa 2 516 polôh Keepera, 3 774 siluet hrdinov, 960 polôh letiacich pečatí, 99 kontrol začiatku, vypustenia a dopadu a 221 vykreslení. Patrí sem aj opakované vykreslenie po preskočení snímok. Pri porovnaní 108 snímok predošlých dvoch útokov s pôvodným stavom boli obrazy zhodné.

## Zopakovanie

Použiť Node.js 24, `@napi-rs/canvas`, FFmpeg s libx264 a písma Liberation Serif, DejaVu Sans a DejaVu Serif. Začať v adresári `v2`. Premenná `$OUT` označuje absolútnu cestu k priečinku s `combat14` z v15.0 alebo z [prípravy podkladov](../a42/README.md#overenie-a-zopakovanie).

```sh
npm test
node live/check-hud.mjs "$OUT"
node live/check-party.mjs "$OUT"
node live/check-space.mjs "$OUT/combat14"
for task in a44 a45 a46
do
  node "lab/$task/check.mjs" "$OUT/combat14"
done
cd lab/a46
bash export.sh "$OUT/combat14" "$OUT/signature"
```

[Export](export.sh) zaznamená celé bojisko pri 60 snímkach za sekundu. [Detail](film.mjs) vzorkuje pohyb pri 120 snímkach za sekundu a prehráva pri 60. V GIFe sú obe poradia nad sebou. Z exportu nemožno určiť výkon telefónu. Zvuk, integrácia, návrat do hry a fyzický test na Galaxy A36 ostávajú otvorené. Po schválení R1 nasleduje zmena fázy a v samostatnom kroku porážka Keepera.
