# A4.2b · Smrť Excel Hydry R1

Samostatná ukážka z 30. 12. 2026 na posúdenie. Po schválení zámeru vznikol prechod medzi [bojiskom R2.1](../../../docs/visuals/bojisko-R2.1.png) a [víťazstvom R2.2](../../../docs/visuals/vitazstvo-R2.2.png). [Súkromná v15.0](../../../docs/PWA_V15.md) zostáva bez zmeny. V ukážke nie je zvuk ani nová príbehová scéna.

V šiestom ťahu Chronos zahrá Absolútnu hodnotu. Hydra stratí posledných 7 z 80 HP. Na ruke krátko zostanú štyri karty, energia 2/4 a pri hrdinoch zdravie 14, 21 a 17. Ohlásená Ochrana dát už nepríde. Po páde sa otvorí výber odmeny bez potvrdenej karty.

## Časovanie

Nula je prvý zásah, ktorý nechá Hydru na 0 HP. V celom videu nastane v čase 0,85 s.

| Po zásahu | Obraz |
|---|---|
| 0,00 – 0,24 s | Spätný náraz v ramenách, záklon hláv a otvorenie čeľustí. |
| 0,23 – 1,31 s | Znak na hrudi praská od stredu, najsilnejšie svetlo uniká trhlinami. |
| 1,39 / 1,87 / 2,38 s | Dopadne ľavá, pravá a napokon stredná hlava. Každá sa krátko odrazí od podlahy. |
| 2,60 / 2,735 s | Klesnú obe krídla. Úlomky sa odrazia na dlaždiciach, zhasnú osobné kúzla. |
| 2,76 – 3,75 s | Oslava trojice, zlaté kruhy, víťazstvo a výber odmeny. |

[Časová os](motion.mjs) používa udalosti zo [skutočného boja](../../live/combat.mjs). [Pohyb](creature.mjs) používa kĺby čeľustí z [A4.1](../a41/jaws.mjs), pohyblivé krky so šupinami a samostatné dosadnutie krídel. [Výrezy](plates.mjs) vychádzajú zo schválenej maľby R2.2. Pri poslednom otočení hlavy sa vystrieda otvorená a zatvorená papuľa. Pri spomalení vidno prechod medzi dvoma ilustráciami aj na krídlach a ramenách. Predné laby čiastočne kryjú krky a bočné hlavy. Chronos kryje spodnú časť hrude Hydry. Pri oslave ostane časť vzdialenej ruky za trupom a šál Ember sa pohne pred ľavým ramenom.

[Úlomky, praskliny a svetlo](energy.mjs) sledujú okamihy dopadov. [Trojica](cheer.mjs) má pevné chodidlá a samostatný pohyb lakťov a dlaní. [Scéna](scene.mjs) zobrazuje zostávajúce karty a energiu po poslednom zahraní, aj keď základné rozhranie pri 0 HP bossa už nekreslí ruku. Hranie počas pádu a odmena sú v tomto návrhu iba obrazom. Pravidlá, rozhranie živej hry a ukladanie sa nemenia.

## Kontroly

[Kontrola A4.2b](check.mjs) opakuje štyri rozdania bez ručnej úpravy životov. Video zobrazuje prvé z nich. Pri ďalších troch sa skúša udalosť, zákaz ďalšej akcie a odmena. Čas v nasledujúcej tabuľke plynie od spustenia poslednej karty alebo konca ťahu.

| Rozdanie | Rozhodujúci účinok | Čas | Strata HP pri poslednom zásahu |
|---|---|---|---|
| 47 | Absolútna hodnota | 0,525 s | 7 |
| 1 | Horenie pred útokom, bez cieľa a bez straty HP hrdinov | 0,490 s | 3 |
| 22 | Po horení zostanú 2 HP. Rozhodne odplata z úplného bloku. | 1,695 s | 2 |
| 660 | Odraz zo štítov | 1,286 s | 3 |

Prešlo 156 testov klienta a opakované kontroly A4.1 a A4.2. Overená časová os 348 snímok, 54 skúšobných vykreslení a 224 polôh rúk počas oslavy. Červený prívesok zostáva viditeľný. Koniec sa zhoduje po pixeloch s obrazom aktuálneho výberu odmeny ešte pred kompresiou videa. Pri obmedzenom pohybe sa zobrazí hneď po poslednom zásahu. Opakované čítanie konca tej istej animácie vráti rovnaký výsledok aj po preskočení snímok. Kontrola nezmenila vstupný priebeh. Obe videá aj GIF prešli úplným dekódovaním. Všetky snímky videí boli skontrolované v zmenšených prehľadoch.

Po schválení nadviazať návrhom A4.3 pre Deadline Keepera. Pri integrácii A4/A5 napojiť prehrávač na rôzne posledné akcie, stav padlých spojencov a prvú záchranu. V živej hre otestovať uzamknutie dotykov, pokračovanie po obnovení, jedinú odmenu, obmedzený pohyb a náhradné zobrazenie bez plátna. Na Galaxy A36 zmerať plynulosť a návrat z pozadia. Snímková frekvencia exportu neudáva výkon na telefóne.

## Zopakovanie

Použiť priečinok `combat14` z v15.0 alebo ho pripraviť podľa [A4.2](../a42/README.md#overenie-a-zopakovanie). V adresári `v2` spustiť nasledujúce príkazy. Premenná `OUT` označuje nadradený adresár pripravených súborov.

```sh
npm test
node lab/a41/check.mjs "$OUT/combat14"
node lab/a42/check.mjs "$OUT/combat14"
node lab/a42b/check.mjs "$OUT/combat14"
cd lab/a42b
bash export.sh "$OUT/combat14" "$OUT/hydra"
```

[Export](export.sh) a [záznam](film.mjs) vytvoria celé bojisko 1 600 × 900 pri 60 snímkach za sekundu na 5,8 s, detail 1 440 × 810 pri polovičnej rýchlosti na 11,6 s a krátku slučku GIF. Spomalený detail má samostatnú časovú os pod obrazom. V hre sa nezobrazuje.
