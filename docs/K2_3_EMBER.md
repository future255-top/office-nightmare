# K2.3 · Ember

29. 12. 2026 · [Sada Aegis](K2_2_AEGIS.md) je schválená. Používateľ schválil štyri karty Ember vrátane Iskry s postupom priameho útoku 2 → 3. Aktívna verzia hry sa nemení.

![Ember a postup na druhú úroveň](visuals/ember-k23-board.webp)

## Čím sa hrá odlišne

Ember pripravuje oheň pre ďalšieho hrdinu alebo pomáha premeniť blok na protiútok. Základ karty je stále použiteľný aj bez jej partnera. Hodnoty na karte nezahŕňajú pasívku ani aktuálny štít bossa.

| Pôvodné ID | Karta | Energia | Základ → II | Funkcia |
|---|---|---:|---|---|
| `ember-formula` | Chybná formula | 1 | oslabenie 3 → 4 | Zníži najbližší útok bossa na každom cieli. |
| `ember-pretazenie` | Prehriatie | 2 | horenie 2 × 4 → 2 × 5 | Pridá dve dávky ohňa bez priameho zásahu. |
| `ember-odchylka` | Tepelná poistka | 1 | útok 3 → 5 | Do konca ťahu vráti 4 za každý úplný blok. |
| `ember-makro` | Iskra · NEW | 1 | útok 2 → 3 | Po zásahu pridá jednu dávku ohňa za 4. |

Tri prvé karty sú štartovné. Všetky štyri mieria na bossa. Pri odmene si možno vybrať jednu II alebo vymeniť ľubovoľnú jednu kartu Ember za Iskru. V balíku zostanú tri karty Ember. Iskra II je návrh pre ďalšiu výhru. Pravidlá vychádzajú z [K1.5](K1_5_ULTI_A_ODMENY.md). Stabilné ID zachovávame iba ako väzbu na prototyp. Staré rozohrané súboje sa nesmú automaticky prepočítať.

- **Chybná formula** zostáva ľahko čitateľnou obranou. Oslabenie sa nesčíta a Hydra ho pri príprave štítu nespotrebuje.
- **Prehriatie** nahrádza Preťaženie výpočtu. Dva plamene na čipe zodpovedajú dvom dávkam. Pred akciou bossa sa spotrebuje najstaršia dávka a uberie HP cez štít. Rad má kapacitu štyri, nové dávky pri plnom rade nezahodia staré. Ak oheň bossa dorazí, boss už nekoná.
- **Tepelná poistka** nahrádza Kritickú odchýlku. Dáva význam spoločnému bloku. Priamy zásah aj odplata najprv odčítajú štít bossa. Poistka sama štít neudeľuje. Pri troch úplných blokoch pozitívnych zásahov vráti 12. Čiastočný blok sa nepočíta.
- **Iskra** nahrádza Zlyhanie makra za 2 energie. Lacnejšie zapálenie umožní zahrať Katalyzátor alebo Súčet hodnôt a ešte ponechať 1 energiu. Návrh II zvyšuje len priamy zásah o 1.

**Žeravé jadro** pridá živej Ember +1 k prvej dávke ohňa v každom ťahu. Pri odpálení viacerých dávok naraz sa bonus aplikuje iba raz. **Kolaps serverovne** pri nabití 6 spotrebuje 2 energie a jedinú tímovú ulti. Najprv zasiahne za 12, potom pridá dve dávky po 4 do voľných miest.

## Kedy na poradí záleží

- Prehriatie → Súčet hodnôt pri 4 energiách proti bossovi bez štítu spôsobí 20. Z toho je 10 priamo, 8 horenie, 1 Žeravé jadro a 1 Presný súčet. Opačne je to 15 do konca ťahu a jedna dávka ostáva.
- Pri Trojitom výdychu Hydry stačia Chybná formula, Záložná kópia a Tepelná poistka v ľubovoľnom poradí. Útok klesne z 8 na 5, štíty pokryjú tri zásahy a Hydra bez štítu stratí 15.
- Pri Poslednom podpise sa aj zahraním obranného oslabenia značka presunie na Ember. Náhľad ukazuje skutočnú stratu HP a odplatu pri ukončení ťahu.

## Námety animácií A3

Vychádzať z aktuálnej dlane v A2. Pri výboji krátky záklon trupu s pevnou oporou chodidiel. Časy sú návrhy od potvrdenia. Pri zníženom pohybe ponechať iba kontakt a výsledok.

| Animácia | Príprava a kontakt | Návrat a odlíšenie II |
|---|---|---|
| `ember-fracture` | Ember privrie dlaň. Dve pásky svetla preletia k znaku útoku bossa. V 0,38 s ich presekne zlatý zlomok. Vtedy klesne avizovaná sila. | V 0,69 s otvorí dlaň. II má dve vetvy praskliny. |
| `ember-overheat` | Nad dlaňou sa rozžeraví procesor. Po dvoch samostatných dráhach sa v 0,48 a 0,64 s usadia dávky na bossovi podľa voľnej kapacity. Poškodenie ukázať až pri spotrebe. | Do 0,95 s sa prsty uvoľnia. II má biele jadrá plameňov. |
| `ember-rebound` | Z dlane vyšle krátky úder v 0,31 s. Pri skutočnom bloku sa z kontaktu so štítom vráti ohnivá šípka. Bez bloku druhá časť nevznikne. | Do 0,65 s je v postoji. II má širšiu stopu prvého úderu. |
| `ember-spark` | Švihnutím prstov vyšle jedinú hviezdu. V 0,29 s narazí na štít alebo znak bossa a zanechá jednu dávku, ak má miesto. | V 0,58 s sa vráti malý plameň do dlane. II pridá vnútorný záblesk bez ďalšieho zásahu. |

## Kontrola pravidiel a náročnosti

Po 200 základných a 100 kontrolných miešaniach na kombináciu. Spolu 900 súbojov s Hydrou a 35 100 s Keeperom v troch zostavách s Ember. Platí 5 kariet na začiatku ťahu, 9 v balíku, 4 energie, 80 a 136 HP bossa, obnova polovice straty HP po výhre zaokrúhlená nahor. Na Hydre vyhrali všetky tri stratégie všetky boje. Nasledujú počty výhier nad Keeperom z 300 v pôvodnej trojici. Posledný stĺpec počíta výhry plánovania, pri ktorých prežili všetci traja.

| Voľba | Prvá dostupná | Po jednej | Celý ťah | Všetci prežili |
|---|---:|---:|---:|---:|
| Bez odmeny | 4 | 130 | 298 | 231 |
| Formula II | 9 | 178 | 300 | 266 |
| Prehriatie II | 18 | 159 | 300 | 236 |
| Poistka II | 20 | 164 | 298 | 238 |
| Iskra za Formulu | 18 | 162 | 297 | 185 |
| Iskra za Poistku | 15 | 155 | 299 | 227 |
| Iskra za Prehriatie | 22 | 187 | 300 | 242 |
| Za Prehriatie, skúška útoku 3 | 36 | 224 | 300 | 257 |
| Za Prehriatie, skúška útoku 4 | 49 | 250 | 300 | 272 |

Pri sile 4 je lacná Iskra s jednou dávkou veľmi výhodná oproti dvom dávkam Prehriatia. Preto navrhujeme postup 2 → 3. V zostave bez Aegis pri výmene za Prehriatie vyhralo plánovanie 297-krát, ale hranie po jednej karte iba 30-krát. Pred integráciou treba preveriť zrozumiteľnosť výberu výmeny. Toto sú výsledky automatických stratégií, nie odhad úspešnosti hráčov.

## Stav a pôvod

30. 12. 2026 · Vyššie je zachovaný pôvodný návrh K2.3. Vo v14.5 používa slot Iskry [Krycí oheň podľa K2.12d](K2_12D_LADENIE.md). Stĺpec klient označuje zapojenie vlastných animácií. [A3.8](A3_8_EMBER.md) zahŕňa aj Žeravé jadro a Kolaps serverovne.

| Karta | Ilustrácia | Interná skúška | Vizuálny súhlas | A3 | Klient |
|---|---|---|---|---|---|
| Chybná formula | hotová | prešla | schválené | [A3.8 R1 schválená](A3_8_EMBER.md) | [v15.0](PWA_V15.md) |
| Prehriatie | hotová | prešla | schválené | [A3.8 R1 schválená](A3_8_EMBER.md) | [v15.0](PWA_V15.md) |
| Tepelná poistka | hotová | prešla | schválené | [A3.8 R1 schválená](A3_8_EMBER.md) | [v15.0](PWA_V15.md) |
| Krycí oheň | hotová | prešla | schválené | [A3.8 R1 schválená](A3_8_EMBER.md) | [v15.0](PWA_V15.md) |

[Atlas](visuals/ember-k23.webp) je pôvodný generovaný návrh projektu podľa štylistiky [Aegis](visuals/aegis-k22.webp). Žiadne nové externé assety. Zdrojový PNG 1536 × 1024, SHA-256 `864b5b9dd3fcf8b7d2dbbd44615c4bfec777474deb5f282b0c317b006f99db09`. FFmpeg, WebP kvalita 96 bez zmeny rozmerov. Čítať po riadkoch. Rámy a texty sú v spoločnej šablóne. Výstupy Chronosa a Aegis sú zhodné po bajtoch s pôvodnými. Overených 2 592 kombinácií náhľadu a zahrania, navyše poradie, kapacita ohňa, odplata, ulti a prerušenie. Zmenšený návrh skontrolovaný mimo klienta. Telefón a reálni hráči ešte neboli súčasťou skúšky.

```sh
cd docs/simulations
node k23-check.mjs
node k23-study.mjs 200 0
node k23-study.mjs 100 31000
node k23-board.mjs
```

Na vykreslenie treba @napi-rs/canvas, Liberation Serif a Noto Sans. Súbojové skúšky využívajú samotný Node.js. Kľúče w, h, p, C sú iba interné. V hre zachovať pôvodné ID a oddeliť verziu pravidiel uloženého súboja.
