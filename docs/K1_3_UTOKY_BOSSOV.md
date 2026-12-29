# K1.3 · Excel Hydra a Deadline Keeper

29. 12. 2026 · návrh na schválenie. Používateľ odsúhlasil smer K1.2 a žiada najprv navrhnúť útoky prvých dvoch bossov. Čísla, nové pravidlá a námety pohybu čakajú na rozhodnutie. Hra, zostavy, uloženia aj súkromná verzia 13 ostávajú bez zmeny.

## Ako čítať zámer

Každý boss má tri ľahko rozpoznateľné akcie v pevnom poradí 1 → 2 → 3 → 1. Od začiatku ťahu je viditeľná práve oznámená akcia, jej cieľ a výsledná sila po oslabení. Nad konkrétnou podmienkou je len jeden krátky údaj. Po výbere karty ešte pred potvrdením ukázať nový výsledok vrátane štítov. Podrobnosti sa otvoria na vyžiadanie. Zoznam celého cyklu je súčasťou rozboru, na bojisku R2.1 stačí aktuálne avízo.

- Cieľ s najviac zostávajúcimi HP sa vyberá podľa absolútneho počtu, pri zhode podľa stabilného poradia v zostave. Žiadne nové hľadanie cieľa po vyliečení či udelení štítu. Výslovné presmerovanie zmení avízo.
- Pri akcii na všetkých dostane každý živý hrdina jediný zásah. Ak zostal jeden, dostane jeden. Nikto nezdedí zásahy padlých.
- Po ukončení ťahu sa vyhodnotí horenie. Ak boss padne, už nekoná. Potom sa určí jeho akcia, odráta oslabenie, použijú štíty a napokon reakcie na skutočný blok. Úplný blok vyžaduje kladný zásah po oslabení a nulovú stratu HP. Pri obrannom ťahu bossa sa odplata nespustí.
- Hráč si smie vziať ľubovoľne dlhý čas. Žiadne načasované stlačenie ani nové vybavenie.

## 1 · Excel Hydra

80 HP. Spoločný život všetkých troch hláv. Hráč sa učí rozpoznať, koho chrániť a kedy využiť všetku energiu na útok.

| Ťah | Akcia a krátke avízo | Rozhodnutie | Námet pohybu |
|---|---|---|---|
| 1 | **Chyba vzorca** · 13 → Aegis pri úvodných plných HP | Osobný štít 8 a plošný 5 pokryjú 13. Samotné oslabenie o 3 zmenší zásah, zvyšnú energiu možno minúť na útok. | Jedna hlava sa nakloní k cieľu a z papule vystrelí priamy zelený lúč. |
| 2 | **Trojitý výdych** · 8 → každý | Spoločný štít 5 a oslabenie o 3 pokryjú všetko. Ak chýba plošná obrana, ochráň najohrozenejšieho alebo doraz Hydru. | Hlavy sa rozostúpia a každá mieri na jedného živého hrdinu. |
| 3 | **Kruhový odkaz** · štít 11 · prerušenie 0/18 | Hydra neútočí. Spôsob aspoň 18 do HP v tomto ťahu a prerušíš obnovu. Ak to nevyjde, stále sa oplatí zaútočiť pred uzavretím štítu alebo pripraviť horenie. | Tri smaragdové pláty sa skladajú okolo hrude. Pri prerušení sa rozletia ešte pred uzavretím. |

### Jediná osobitná podmienka

Pri avíze Kruhového odkazu vynuluj počítadlo. Počítaj skutočnú stratu HP až do akcie Hydry vrátane prípadnej dávky horenia. Poškodenie pohltené starším štítom ani budúca dávka sa nepripočíta. Už pri plánovaní odlíš isté horenie od spôsobeného poškodenia. Po dosiahnutí prahu zmeň avízo na „Štít prerušený“. Ak prah nepadne, doplň ochranu do 11. Nepripočítavaj ďalších 11. Prerušenie nezruší starší zvyšok štítu.

Príklady s kartami z [K1.2](K1_2_JEDNODUCHY_BOJ.md), bez pasívok a predchádzajúcich stavov. Predpokladáme dostatok HP Hydry.

| Poradie | Poškodenie pred štítom | Výsledok |
|---|---:|---|
| Prehriatie → Predčasná uzávierka | 10 + 6 + 6 = 22 | Prerušené |
| Predčasná uzávierka → Prehriatie | 10 + 6 = 16 | Štít 11, ďalších 6 ohňom neskôr |
| Absolútna hodnota + Kontrola duplicít + Tepelná poistka | 9 + 6 + 4 = 19 | Prerušené bez horenia |
| Absolútna hodnota + Predčasná uzávierka | 9 + 10 = 19 | Prerušené aj bez Ember |

## 2 · Deadline Keeper

112 HP. Hráč sa rozhoduje, kedy minúť poslednú energiu. Ciferník ukazuje poradie akcií. Výsledok nezávisí od rýchlosti hráča.

| Ťah | Akcia | Fáza I · 57 až 112 HP | Fáza II · 1 až 56 HP | Námet pohybu |
|---|---|---:|---:|---|
| 1 | **Tlak termínu** · jeden s najviac HP | 15 | 18 | Hodinky v pravej ruke označia cieľ, ľavá vyšle jantárový úder. |
| 2 | **Nadčas** · iný živý hrdina s najviac HP | 9 alebo 15 | 12 alebo 18 | Ak energia klesne na nulu, kolesá zrýchlia a ručička sa sfarbí načerveno. |
| 3 | **Posledná uzávierka** · všetci | 9 na osobu | 12 na osobu | Plávajúce úlomky ciferníka sa spoja a z hrude vyjde kruhová vlna. |

### Posledná energia

Nadčas pridá 6 iba pri nulovej energii na konci tohto ťahu. Ponechať jednu stačí, ďalšie nič nezmenia. Energia sa bežne neprenáša. Započítava sa aj minutie energie na prípadnú ulti. Bonus sa uplatní pred oslabením. Zámer musí vopred ukázať skok ešte počas výberu poslednej karty. Pri Nadčase vynechaj skutočný cieľ posledného Tlaku termínu, pokiaľ je iný živý hrdina. Pri jedinom preživšom vyber jeho.

| Posledná energia pri Nadčase | Strata HP vo fáze I | Strata HP vo fáze II |
|---|---:|---:|
| Nechaj 1 energiu | 9 | 12 |
| Použi štít 8 na cieľ | 15 − 8 = 7 | 18 − 8 = 10 |
| Použi iba oslabenie o 3 | 15 − 3 = 12 | 18 − 3 = 15 |
| Zaútoč a boss prežije | 15 | 18 |
| Doraz bossa | 0 | 0 |

Pri Tlaku termínu pokryjú oba štíty 13. Oslabenie zoberie ďalšie 3, takže v prvej fáze odstráni zvyšný zásah a v druhej ostanú 2 HP poškodenia. Pri Poslednej uzávierke spoločný štít a oslabenie znížia stratu na 1 alebo 4 na hrdinu. Ak nedokážeš pokryť všetko, dá sa ochrániť ohrozený hrdina alebo boj ukončiť útokom.

### Zmena fázy bez prekvapení

Pri oznámení ďalšieho útoku po poklese na 56 HP alebo nižšie sa všetky ďalšie základné hodnoty jednorazovo zvýšia o 3. Ponechaj pozíciu v cykle. Zlom ciferníka a zobraz „Ďalší útok +3“. Už ohlásená sila zostane zachovaná, s výnimkou vopred viditeľnej podmienky Nadčasu a hráčových účinkov.

## V čom sa líši návrh od hry

V [aktuálnom engine](../v2/src/game/battle.js) mieri základný jednotlivý zásah na najnižší podiel HP. Hydra má v treťom ťahu obnovu štítu bez možnosti prerušenia. Keeper strieda cielený útok, plošný útok a cielený útok, jeho tlak rastie o 1 každý ťah a vo fáze II sa pridáva 4. K1.3 navrhuje zmeniť výber cieľa, pridať prerušenie, presunúť Nadčas pred uzávierku a nahradiť doterajšie stupňovanie jedným prechodom +3. Staré a navrhované bonusy sa nesčítavajú. Tieto zmeny nie sú súčasťou buildu.

## Overenie pracovného návrhu

Samostatný súkromný súbor K1_3_Utoky_bossov.html používa schválené predlohy oboch bossov z [BOSSES.md](../BOSSES.md), náhľady hrdinov z prológu a dočasné ilustrácie kariet. Každý útok má vlastnú zostavenú situáciu. Použitá energia, HP ani karty sa do ďalšieho útoku neprenášajú. Pri Nadčase sa skúša už len posledná energia. Tlačidlo fázy simuluje okamih oznámenia, nemení prebiehajúci súboj v hre. Bez pasívok, ulti, zvuku, uloženia a produkčných animácií.

Pre všetky kombinácie z pracovných deviatich kariet K1.2 boli overené dostupné poradia do 4 energií bez doberania, pasívok alebo ulti. Hydra nemá starý štít ani predchádzajúce horenie. Oheň pred akciou sa počíta. Tabuľka ukazuje počet rúk, ktoré vedia dosiahnuť aspoň uvedenú stratu HP, ak je hráčovi dovolené zvoliť najlepšie poradie.

| Kariet v ruke | Všetky ruky | Prah 12 | Prah 18 | Prah 20 |
|---|---:|---:|---:|---:|
| 4 | 126 | 93 | 53 | 39 |
| 5 | 126 | 113 | 83 | 67 |
| 6 | 84 | 82 | 72 | 63 |

Prah 18 necháva pri piatich kartách priestor na úspech rôznymi postupmi. Pre každú jednotlivú kartu existuje úspešná ruka aj bez nej. Nie sú to pravdepodobnosti výhry ani skutočné rozdelenie rúk v treťom ťahu. Pri štyroch kartách je úspešnosť citeľne nižšia, po voľbe veľkosti ruky treba prah prehodnotiť.

Ďalší krok po schválení je K1.4. V zostavách s rôznym prvým zachráneným hrdinom porovnať dostupnosť obrany, rýchlosť porážky bossa, počet prerušení štítu a to, či sa oplatí pri Nadčase rovnako často útočiť ako šetriť. Na overenie zrozumiteľnosti a obtiažnosti sú potrebné celé súboje.
