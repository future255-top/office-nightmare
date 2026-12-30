# A3.7 · Animácie Aegis

30. 12. 2026 · Používateľ schválil [Validáciu dát R1](A3_6_VALIDACIA_DAT.md). V ďalšom kroku schválil aj zostávajúce tri karty, pasívnu schopnosť a ulti v sade R1. Nadväzuje [ukážka Ember](A3_8_EMBER.md). Záloha pred prácou je na vetve `backup/v2-before-aegis-set-bf27c159`. Súkromná PWA v14.5 zostáva bez zmeny.

## Ako čítať ukážku

V hlavnom videu sú samostatné situácie proti Hydre a Keeperovi. Prvé rozdanie sa zopakuje. V druhom pokuse Aegis použije Validáciu dát a hneď potom Úder štítom v rovnakom ťahu. Ukážky so Zastupovaním a ulti pokračujú cez koniec ťahu po reakciu bossa a začiatok ďalšieho ťahu.

| Od začiatku | Schopnosť | Čo sa stane |
|---:|---|---|
| 0 s | Úder štítom I | Bez vlastného štítu ubudnú Hydre 4 HP. |
| 2,40 s | Validácia dát I | Aegis si pridá 8 bodov štítu. |
| 4,60 s | Úder štítom I | Útok za 7. Aegis si ponechá celý štít. |
| 7,00 s | Úder štítom II | Štít so zdvojenou hranou zasiahne stred Keeperovho ciferníka za 9. |
| 9,40 s | Validácia dát II | Aegis pošle štít za 10 ponad Chronosa k Ember. |
| 11,80 s | Záložná kópia I | Každý živý člen tímu dostane 5 bodov štítu. |
| 14,30 s | Záložná kópia II | Každá kupola má druhý prstenec a chráni za 6. |
| 16,80 s | Zastupovanie I | Aegis získa štít 11 a prevezme zásah za 9 mierený na Chronosa. |
| 21,25 s | Zastupovanie II | Skúšobný štít 13 prevezme rovnaký zásah. Táto druhá odmena v súčasnej kampani ešte nie je dostupná. |
| 25,70 s | Nedobytný archív | Spoločný štít dá každému 8, tím vykryje všetky tri zásahy a Hydra stratí 8 HP. |

**Pamäť kryštálu** sa ukáže po oboch prevzatiach útoku a po ulti. Úlomky sa vrátia k dlani, pri mene Aegis sa rozsvieti znak pasívnej schopnosti. Aegis na začiatku nového ťahu dostane presne 1 bod štítu aj po troch úplných blokoch.

## Pohyb a účinok

Časy v tejto časti sa počítajú od potvrdenia karty. Pri každom zábere sa cena odráta raz. Výsledok sa preberá z [pravidiel boja](../v2/live/combat.mjs). Ukážka rozkladá zmenu na vizuálne udalosti bez zápisu do uloženej hry. Pre skúšobnú II Zastupovania sa používa samostatné nastavenie druhej odmeny zo simulácie K2.

### Úder štítom

Aegis sa zaprie, stiahne predlaktie a vyšle štít oblúkom z kryštálu pri dlani. Štít sa za letu pootočí a v 0,56 s zasiahne znak Hydry alebo os Keeperovho ciferníka. Pri vlastnej ochrane má väčšiu plochu, zlatú hranu a dva úlomky. Bonus je +3 v oboch úrovniach podľa [K2.12d](K2_12D_LADENIE.md). Bez ochrany sú hodnoty 4 a 6, s ochranou 7 a 9. Karta v aktuálnom balíku nahradila Kontrolu duplicít.

![Zosilnený Úder štítom II smeruje na Keepera](visuals/a37-bash.webp)

### Záložná kópia

Pri zdvihnutí ruky sa od kryštálu oddelí jeden dielik na každého živého príjemcu. Dieliky letia po rozdielnych dráhach, ale všetky ochrany začnú platiť spolu v 0,56 s. Medzi jednotlivými kupolami sa ochrana nepresúva.

![Tri nezávislé kupoly Záložnej kópie](visuals/a37-backup.webp)

### Zastupovanie a Pamäť kryštálu

Jantárová línia ukáže pôvodný cieľ. Aegis natočí bariéru do dráhy strely a v 0,515 s prevezme útok. Pri údere sa druhýkrát zaprie. V ukážke dopadne strela v 1,72 s. Pri plošnom útoku sa ciele nemenia. Zvyšok ochrany na konci ťahu zanikne. Ak bol aspoň jeden kladný zásah vykrytý úplne a Aegis žije, pri návrate úlomkov v ďalšom ťahu sa započíta pasívny štít.

![Strela z Keeperovho ciferníka smeruje na bariéru Aegis](visuals/a37-guard.webp)

![Pamäť kryštálu v novom ťahu](visuals/a37-memory.webp)

### Nedobytný archív

Pri šiestich dielikoch nabitia zaplatí tím dve energie a spotrebuje spoločnú ulti. Energia sa sústredí v dlani, kryštál stúpa a z oboch strán znaku sa postupne rozvinie po deväť pier. V 2,48 s sa uzatvorí spoločná kupola. V 4,06 s bariéra zachytí tri prúdy z papúľ Hydry. Svetlo z miest zásahu sa spojí a v 4,626 s trafí jej hruď. Odraz vracia polovicu skutočne pohlteného poškodenia zaokrúhlenú nadol, najviac 8. V tomto zábere zdravie Hydry klesne z 55 na 47.

![Krídla Nedobytného archívu pred rozvinutím spoločnej bariéry](visuals/a37-archive.webp)

## Kontroly a hranice ukážky

- [Kontroly A3.7](simulations/a37-check.mjs) prešli pri 1 188 platných a 2 340 odmietnutých pokusoch. Overili cenu, výber živých cieľov, vyradenie Aegis, bonus k útoku, obranu bossa, zmenu cieľa, použitie ulti iba raz a návrat štítu. Ďalších 96 prípadov preverilo výpočet odrazu.
- Pri 30, 60, 120 a 240 Hz prešlo 9 839 kontrol pózy a polohy zdroja pri dlani. Najväčší posun dlane pri 60 Hz bol 7,99 bodu v súradniciach pôvodného obrazu. V 1 318 snímkach boli obe ruky, hlava a vlasy spojené s trupom. Prešlo 165 porovnaní chodidiel vo vrstve postavy a 26 porovnaní pri obmedzenom pohybe.
- Prešli aj pôvodné kontroly [A3.6](A3_6_VALIDACIA_DAT.md), 756 overení K2.2, kontrola sady Chronosa a 148 testov klienta.
- Zábery používajú úvodnú trojicu. Pred zapojením do hry preveriť ďalšie zostavy, zacielenie podľa ID, chýbajúcu postavu, dotyky, presný čas výsledku vrátane druhého vykresľovača a výkon na telefóne. Snímková frekvencia exportu nepredpovedá výkon telefónu.

## Reprodukcia

Pripraviť grafiku `combat14` podľa [postupu A3.6](A3_6_VALIDACIA_DAT.md#reprodukcia). Spustiť z koreňa repozitára.

```sh
cd docs/simulations
bash a37-export.sh /tmp/office-a36/combat14 /tmp/office-a37
```

Hlavné video má 2 007 snímok pri 60 fps, 1 920 × 1 080 a 33,45 s. Detail bez rozhrania má 840 snímok pri 60 fps, 1 672 × 694 a 14 s. Zachytáva spomalene Úder štítom II, Záložnú kópiu II, Zastupovanie II a Pamäť kryštálu. Opakovaná ukážka ulti má 132 snímok pri 20 fps, 864 × 322 a 6,6 s. Výstupy sú bez zvuku. Do hry sa žiadne video nepridáva.

[Pózy a časovanie](simulations/a37-actions.mjs) · [Kryštály a kupoly](simulations/a37-jewels.mjs) · [Karty](simulations/a37-combat.mjs) · [Ulti](simulations/a37-archive.mjs) · [Vrstvy a pasívna schopnosť](simulations/a37-scene.mjs) · [Zábery](simulations/a37-film.mjs) · [Export](simulations/a37-export.sh)
