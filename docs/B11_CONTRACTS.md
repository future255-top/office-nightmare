# B11.1 · Prvé dva súboje s voľbou zmluvy

[Schválené hodnoty](ROZHODNUTIA_2.0.md) sú dostupné cez druhý parameter [fresh](../v2/campaign/path.mjs). Staré volanie bez parametra aj staršie pozície ostávajú bez zmeny schémy. Voľba je zatiaľ iba v programovom rozhraní. Žiadne nasadenie ani zásah do menu.

| Zmluva | HP | Sila | Hydra HP | Keeper HP |
|---|---:|---:|---:|---:|
| Home Office | 90 % | 85 % | 72 | 122 |
| Pracovný deň | 100 % | 100 % | 80 | 136 |
| Nadčasy | 103 % | 105 % | 82 | 140 |

[Pravidlá](../v2/live/contracts.mjs) upravia HP iba pri vstupe. Sila na každý cieľ sa zaokrúhľuje po započítaní podmienok útoku a pred blokovaním. Avízo a výsledok používajú rovnaký výpočet. Druhá fáza Keepera zostáva pri 68 HP podľa merania B10.2. Obnova záznamu kontroluje správny strop HP aj zmluvu. Opakovanie súboja zachová zmluvu a nepoužije násobiteľ dvakrát.

Počiatočná voľba sa v aktuálnom úseku po druhú odmenu nesmie zmeniť. Pre neskoršie prepojenie s C2 je pripravená samostatná kontrola pre voľnú miestnosť, návštevy 1–4 a najnižšiu použitú obťažnosť. Pri pripojení skutočnej kuchynky neodosielať novú udalosť navyše. Zdrojom rozhodnutia má zostať potvrdená udalosť C2. Vtedy rozšíriť validáciu kampane aj za druhú odmenu.

## Overenie

Z koreňa repozitára spustiť nasledujúce príkazy. Prvý pokrýva aj 100 kontrolných rozdaní, ukladanie po každom kroku, prechod z Hydry na Keepera cez prvú odmenu, hranicu druhej fázy, blokovanie a obmedzenie zmeny zmluvy. Ďalšie dva overia pôvodné vetvy a obnovu v14/v21. Úložisko v testoch je pamäťové.

```sh
node --test v2/campaign/test-contracts.mjs
node v2/campaign/test.mjs
node v2/campaign/test-saves.mjs
```

Toto je prenos dvoch parametrov do existujúceho enginu. Modely útokov a pomoci po prehre, nové kombinácie, rozšírený výber hrdinov, 13 ďalších bossov a prepojenie so skutočnou kuchynkou zostávajú v ďalších blokoch. Čas a úspešnosť z B10.2 nie sú predikciou tohto čiastkového klienta.

## B11.2a · Obmeny útokov a cielenie

Vývojová cesta sa zapína cez `fresh(undefined, 'Pracovný deň', 'D5')` s ľubovoľnou z troch zmlúv. Bez tretieho argumentu zostávajú v21 a B11.1 reprodukovateľné. Volanie zatiaľ nepatrí do verejného menu.

Pri C2 majú prvé dva súboje strop rastu tlaku 0. Nadčasy ho v tejto časti nemenia. Keeperovi sa pred prepočtom sily zmluvy odráta 1 bod zo zásahu. Fáza sa uzamyká pri avíze. Rozhodnutie závisí od čísla kampanového rozdania, súboja, pokusu a ťahu. Nepoužíva generátor balíčka. Žiadny z prvých dvoch bossov sa neučí.

- Hydra od štvrtého ťahu môže pri prvom útoku cyklu stratiť 5 HP za úplné vykrytie obmeny 1a. Pravdepodobnosť obmeny je 55 % počas Pracovného dňa.
- Keeper pri vhodnom cieli občas zmení avízo, po zmene musí ďalší ťah vynechať presmerovanie. Druhá fáza môže pri druhom útoku cyklu s aspoň dvoma žijúcimi hrdinami ponúknuť obmenu 2a. Základná šanca po zmiernení je 28 %. Po troch kartách klesne sila z 12 na 6 ešte pred úľavou a prepočtom. Požičaný čas sa počíta, ulti nie. Aj pri minutí energie ostane jeden cieľ.
- `node --test v2/campaign/test-tactics.mjs` porovnáva 512 vstupov oboch obmien a prvého cielenia s modelmi simulátora na Pracovnom dni. Overuje tiež následky útokov a priechod po Keepera so všetkými zmluvami. Nejde o porovnanie úspešnosti celej kampane.

## B11.2b · Obnova životov a pomoc D

Po výhre ostáva pôvodná obnova polovice chýbajúcich HP. Po Keeperovi sa pridajú 4 HP aj náhradníkom. Home Office pridá po oboch bojoch ďalšie 2 HP účastníkom. Bonusy vynechajú práve vyradených, rešpektujú strop zranenia a počítajú sa z výsledku boja iba raz.

Pomoc D vychádza z pôvodnej potvrdenej zostavy. Pri nepárnom počte prehier sa spočíta využiteľné liečenie, najviac 4 HP za hrdinu. Od 8 bodov dostanú hrdinovia podľa zmluvy najviac 6, 4 alebo 2 HP. Inak po druhej a piatej prehre má prednosť vybavená obranná karta v prvej ruke, v ostatných prípadoch 1 energia v prvom ťahu. Ak nie je štít vybavený, použije sa prvá karta v poradí B2. Počítadlo sa pri prechode na ďalšieho bossa vynuluje.

Prvý balíček si kvôli porovnaniu zachová rozdané karty v21. Pri opakovaní po prehre dostane nový deterministický vstup podľa čísla pokusu. Remíza a ochranná kópia obnovujú presný začiatok toho istého pokusu. Nasadený klient zostáva bez zmeny.

`node --test v2/campaign/test-recovery.mjs` pokrýva 384 porovnaní výberu pomoci a 128 porovnaní obnovy s modelmi, päť prehier na každého bossa a zmluvu, remízu, poškodené kópie a obe výhry na rozdaní 47. Pri Home Office zostávalo v pôvodnej trojici po Hydre len 6 využiteľných bodov liečenia. Na prvý opakovaný pokus patrila energia. Osobitne sa testuje aj hranica 8.

## B11.3a · Jedna dobrovoľná výmena pred Keeperom

V súlade s [B10.4](simulations/b8-campaign/B10_OPTIONS.md) je výmena v skúšobnej vetve D5 zatiaľ len pred prvým pokusom proti Keeperovi. Opakovanie po prehre dostáva samostatnú pomoc D. Po prechode do fázy `keeper` treba najskôr uložiť pozíciu. Funkcia `openingHand(p)` v [path.mjs](../v2/campaign/path.mjs) poskytne iba päť dvojíc pozícia a kľúč aktívnej karty, bez označenia odporúčanej voľby.

- `confirmOpening(storage, p, null)` ponechá karty. Pri celom čísle 0 až 4 nahradí príslušnú kartu prvou zo zásoby a odloženú presunie na spodok. Stav generátora ostane rovnaký. Začatie hry bez výmeny znamená ponechanie ruky.
- Zobraziť výsledok až po úspešnom návrate novej pozície. Návratová hodnota `null` znamená, že sa výsledok nemá ukázať. Pri staršom stave použiť aktuálne uloženie. Zápis zahŕňa rozhodnutie aj nový začiatok súboja pre prípad remízy alebo obnovy. Pomoc po prehre neotvára ďalšiu výmenu.
- `node --test v2/campaign/test-opening.mjs` overuje 3 zmluvy × 108 kombinácií výberu odmeny, trasy a zostavy × 6 volieb na rozdaní 47. Ide o 1 944 technických prípadov, bez merania úspešnosti hráčov. Ďalšie skúšky overujú poškodenie kópie, odmietnutý zápis, oneskorené potvrdenie, opakovanie, remízu a dokončenie druhého boja po výmene s načítaním po každom kroku.

Prepojenie s ovládaním, používateľský test na telefóne a nasadenie ostávajú otvorené. Do schválenia vizuálnej práce nemeníme panel kariet.

## B11.2c · Dobrovoľná pomoc D pre Hydru a Keepera

Podľa [schválenej voľby B9.1](simulations/b8-campaign/DISKUSIA.md) sa v novej ceste D5 po prehre volá `retryChoices(p)` a po zvolení `confirmRetry(storage, p, choice)`. V ponuke sú `'none'`, `'hp'`, `'energy'` a `['card', key]` pre každú vybavenú kartu. Voľba je platná na jediný pokus. Prvý pokus ju neponúkne. Remíza obnoví tú istú voľbu bez ďalšieho bonusu. Hra odhalí nové rozdanie až po zápise. Rovnaké možnosti má [Inbox](B11_INBOX.md) pri výbere trojice na nový pokus.

- Liečenie používa najviac 6, 4 alebo 2 HP podľa obťažnosti. Zranenie stále obmedzuje maximum. Na Hydre so zdravou zostavou preto liečenie nepomôže.
- Energia pridá bod v prvom aj v druhom ťahu. Bežné ceny a prípadný dlh zostávajú v platnosti. Zvolená karta obsadí jedno z piatich miest úvodnej ruky.
- Staršie uloženia a pôvodný volajúci bez explicitnej voľby si ponechávajú automatický postup B11.2b. Vydané rozhranie ostáva bez zmien.

[Skúšky](../v2/campaign/test-choice-aid.mjs) preverili 72 volieb pomoci naprieč dvoma bossmi a tromi zmluvami vrátane obnovenia, opätovnej prehry a odmietnutia pomoci. Kontrolujú aj chybný zápis, oneskorené potvrdenie a nevybavenú kartu.
