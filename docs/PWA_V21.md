# Office Nightmares 21.0 · Prvé dve kapitoly

Súkromný vstup pre Chrome je `/hra-21.html`. Pri aktualizácii zo staršieho vydania pomôže zavrieť ostatné okná hry a otvoriť túto cestu. Verzia 1.x má inú adresu a ostala bez zmeny.

## Hráčska cesta

- Nová hra spustí 01 V4 R4 a plynulo prejde do 02 R4. Hráč si v nej vyberie jeden zo siedmich kryštálov. Vlastné potvrdenie chráni rozbehnutú kampaň pred neúmyselným prepísaním.
- V 03 R2 nasleduje iba krátky titulok na začiatku prvého boja. Zelený kruh pri Hydre ostáva na zemi. Po páde sa spustí posledný výdych, zlatý kľúč, jedna záchrana, príslušná vetva mapy a reakcia na počítadlo.
- Hráč si môže čítať schopnosti bez časového limitu. Tlačidlo Vybrať odmenu otvorí karty. Pôvodná trojica ostane, ak môže pokračovať. Zmeniť zostavu umožní zaradiť Elixir, ak je zachránená. Pri povinnej náhrade je vybraná prípustná zostava. Za Hydru smú dostať kartu len účastníci prvého boja pokračujúci aj proti Keeperovi.
- Po potvrdení odmeny nasleduje 04a a živý súboj s Keeperom. Po jeho zániku sa v 04b rozpadnú hodiny. Displej potvrdí tri prechody skôr, než Chronos stlačí tlačidlo. Aegis podrží dvere, Ember si poraní zápästie. Navijak sa vysvetlí neskôr. Po zábere s Architektom sa zlatý kľúč spojí s druhým kryštálom. Po druhej odmene sa tento úsek končí.
- Postup obsahuje mapu a deväť položiek archívu. Prehratie nemení poradie, odmeny ani kampaň. Voľba v opakovaní 02 zodpovedá prvej voľbe v uloženej hre. Z pauzy sa dá prezrieť mapa. Pri prehratí filmu z pauzy sa obnoví uložený herný stav.
- Zvukové ovládanie rozlišuje celkovú hlasitosť, hudbu hry a filmy. Prehrávač sa pri prechode do boja odstráni. Použité sú pôvodné herné slučky, schválené filmy a dodané skladby s filmovými ruchmi. Bez nových zvukov tlačidiel, kúziel, hlasov a bossov počas boja. Titulky hudby sú v Nastaveniach.

## Poradie a pravidlá

V `v2/campaign/path.mjs` sa uloží zvolená postava a za ňou zostávajúce v predbežnom poradí Elixir, Oracle, Hex, Aurora, Volt, Nexus, Nox. Po Elixir je teda druhá Oracle, po inej voľbe Elixir. Poradie je návrh, v tejto verzii sa uplatnia len prvé dve záchrany. Kampaň má samostatné uloženie a záložnú kópiu. Načíta platný stav v20, ak neexistuje novšie uloženie. Po výhre naraz uloží novú identitu a následnú fázu. Rovnaký výsledok už neodmení druhýkrát. Zachránené postavy v bežných dialógoch nevystupujú.

Chronos, Aegis, Ember a Elixir majú bojové dáta pre šestnásť kariet. Ostatných šesť sád v `catalog.mjs` je pracovný návrh. Po záchrane sú v zálohe, bez bojových animácií. Detail ukáže pasívku, ulti, cenu, cieľ, tri základné karty, kartu na výmenu a rozdiel I a II. Čísla a podmienky sa do videí nevkladajú. Po zmene pravidiel overiť aj texty príručky, kartu pri záchrane, odmeny a opakovanie.

## Obraz a pôvod

Referenciou sú súkromné schválené postavy, nie medzivýstupy z ďalších generácií. Aegis má neutrálnu sivú bundu s vysokým golierom, polmesiac, kruhové náušnice, hodinky a svetlé nohavice. Modrý je štít. Záber úniku používa samostatný obraz s trojicou v pohybe. Priama tvárová a kostýmová referencia je v súkromnom archíve. Existujúce schválené farebné svetlo v 01 až 03 zostalo zachované.

Film 04a trvá 49,5 s, 04b trvá 71,5 s. Každé predstavenie trvá 8,5 s a každá vetva mapy 4,125 s. Výstupy sú v 1280 × 720, 24 snímok za sekundu, H.264 a AAC. Ide o animované polygonálne ilustrácie s pohybom kamery, črepmi, svetlom a krátkymi gestami efektov. Nové zdroje, farebné predlohy, hudba a výsledné videá ostávajú mimo verejného repozitára. `v2/campaign/film/sha256.txt` identifikuje výstupy.

## Kontrola 30. 12. 2026

- `node v2/campaign/test.mjs` overil desať profilov, 16 živých kariet, sedem trás, 108 možností prvej odmeny so zostavou, prehru, obnovenie, dve víťazstvá s vetvou Elixir a druhú odmenu.
- V náhľade Chrome overené menu, potvrdenie novej hry, oba prológy, povinná voľba Elixir, titulok, Hydrin kruh, skutočné zahranie kariet, návrat z menu so 70 HP Hydry a tromi zostávajúcimi kartami. Bojisko neobsahovalo prehrávač filmu ani iframe.
- Overené posledné zásahy z dvoch samostatných pripravených pozícií, nadviazanie scén, Elixir, mapa, profil, výber zostavy s Elixir, Absolútna hodnota II, Keeper, Oracle, Prenos zostatku II, koniec, deväť položiek archívu a opakovanie bez zmeny karty. Dočasné pozície sa do vydania nedostali. Overená zhoda siedmich filmov a profilov v samostatnej galérii.
- Úplné dekódovanie dvadsiatich MP4 bez chyby. Po poslednej úprave 04b znovu overené dekódovanie, 1716 snímok, rovnaké trvanie obrazu a zvuku, výber záberov. Obsah súkromného nasadenia porovnaný so zostavením a médiami z herného archívu. Zopakované zostavenie zo zdrojového archívu dalo rovnaké súbory.
- `node v2/campaign/test-worker.cjs dist` overil 178 súborov, výpadok úložiska pri filmoch, opakovanie a požiadavky o časti médií. V náhľade Chrome pri ukladaní filmu nastala chyba kvóty. Opravený postup najprv dokončí oba súboje. Ak na filmy chýba miesto, dostupnosť oznámi v Nastaveniach a umožní zopakovať stiahnutie z menu. V tomto režime treba na chýbajúce filmy pripojenie. Herný ZIP obsahuje všetko na disku. Fyzický Android, kompletná offline inštalácia na ňom a otvorenie ZIP-u cez mobilného správcu súborov zostávajú neoverené.

## Obnova

Východisko v20 je na `backup/v2-before-campaign21-4fcf7905`. Prvá časť práce je v `0727ee79952788f2fdd2d776770ed6f69fc587db`. Aktuálna verzia pracovníka je `v21.0-d0f4ed68d7f526`. Balík pre hráča je `Office_Nightmares_21_0.zip`, 171 024 559 bajtov. Samostatná kontrola bez odomykania je v `Oslobodenia.html` v ZIP-e. Produkčné podklady a návod obsahuje súkromný `Office_Nightmares_21_0_Zdroje.zip`. Herný vstup sa zostaví s esbuild 0.25.12 príkazom `node v2/campaign/build.cjs dist` po doplnení súkromných súborov. Do verejného GitHubu patria zdroje pravidiel a kontroly. Kontrolné súčty archívov sú nasledovné.

```text
be6281c26ffb15161f6345cba4a137ed6e97b51e155579c8c4067350957b8787  Office_Nightmares_21_0.zip
7d67b59ff67376e83d4ec534c3f93100d11a27f966a22e68e9ab9ce0a17dd4c2  Office_Nightmares_21_0_Zdroje.zip
```
