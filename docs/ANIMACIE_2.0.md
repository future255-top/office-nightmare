# Animácie súbojov 2.0 – pracovný plán

## 2026-12-30 – A4.5 · Nadčas B R1

[Nadčas B R1](../v2/lab/a45/README.md) čaká na posúdenie. Zdrojom je pohyblivý bod `watch` v pravej ruke. Po 0,228 s z neho vyrazia retiazky. Všetky závažia dopadnú 0,720 s od začiatku gesta. Očko každého kyvadla drží aj pri zmene smeru. Vzdialenejšie retiazky sú za štítmi. Každý odraz vychádza z miesta vlastného bloku a smeruje na `core`. Celková strata HP sa zobrazí raz.

Nulová energia určuje plošný útok aj pri poslednom žijúcom hrdinovi. Použiť skutočné ciele a umiestnenie každého z nich. Pri smrteľnom horení vynechať útok. Pri obmedzenom pohybe vynechať retiazky a častice. Po schválení pripraviť A4.6 · Posledný podpis.

## 2026-12-30 – A4.4 · Tlak termínu R1

Používateľ schválil [Tlak termínu R1](../v2/lab/a44/README.md). Ciferník sa po 0,266 s oddelí od ľavej dlane a po krivke preletí nad cieľ. Od začiatku gesta po zásah uplynie 0,720 s. Hrot ručičky sa zastaví na štíte alebo na pleci. Pri prelomení preskočí zvyšok energie na hrdinu. Pri úplnom bloku sa lúče rozptýlia, pri aktívnom odraze sa vrátia na pohyblivý bod `core`. V druhej fáze sa ciferník zväčší a jeho stred sčervenie.

Pri obmedzenom pohybe vynechať let aj častice. Pri smrteľnom horení vynechať aj gesto. Kamera na bojisku zostáva pevná. Pohybuje sa len v spomalenom detaile Tlaku termínu.

## 2026-12-30 – A4.3 · Deadline Keeper a zasadačka R1

Používateľ schválil [ukážku A4.3](../v2/lab/a43/README.md). V pokojovej póze zostávajú chodidlá ukotvené. Vreckové hodinky sa otáčajú okolo závesu v pravej ruke a ukazujú rovnaký čas ako ciferník na hrudi. Prstence sledujú ľavú dlaň. V režime obmedzeného pohybu sa zastavia aj ozubené kolesá a dážď.

Bod `palm` určuje zdroj kúzla z dlane a `core` určuje cieľ pre zásahy do hrude. Pri nasadení upraviť pôvodné súradnice dočasného ciferníka. Zatiaľ bez zmeny klienta.

## 2026-12-30 – A4.2b · Smrť Excel Hydry R2

[Pád Hydry R2](../v2/lab/a42b/README.md) je schválený. Samostatné dráhy hláv z R1 pôsobili ako odtrhnutie. V R2 ohyb postupuje od pliec k zátylku. Prasknutie znaku predchádza strate opory predných láb. Po dopade hrudníka v čase 1,914 s dosadnú hlavy v čase 2,090, 2,164 a 2,250 s a krídla v čase 2,342 a 2,411 s. Stredný krk pri predklone prekrýva pravý ramenný pancier. Začiatok oslavy ostáva na 2,76 s a celý výber odmeny na 3,75 s. Kamera aj mierka bojiska zostávajú pevné.

V A5 nadviazať iba raz na prvý zásah s výsledkom 0 HP. Pri smrteľnom horení pred útokom nevysielať výdych. Pri odplate alebo odraze počkať na zásah Hydry. V režime obmedzeného pohybu prejsť na výsledok hneď. Zatiaľ overené v samostatnej ukážke, nasadená verzia je stále v15.0.

## 2026-12-30 – A4.2 · Reakcie hrdinov R1

[Excel Hydra A4.1](../v2/lab/a41/README.md) je schválená. [Reakcie A4.2](../v2/lab/a42/README.md) sú tiež schválené. Na zásah nadväzuje strata zvyšných HP, zhasnutie osobného kúzla, pokľaknutie a zotrvanie na mieste. Ďalšie útoky mieria iba na živých. Odplata z úplného bloku a odraz z pohltených bodov majú odlišný vzhľad. Druhú dávku obnovy podmieňuje výsledok ťahu. Na A4.2 nadväzuje pád Hydry a návrh druhého bojiska. Súkromná v15.0 ostáva bez zmeny.

### Porážka Hydry v A4 a A5

Staršia [póza porazenej Hydry](../v2/src/art/bosses/hydra-defeat.webp) je jeden obrázok. V15.0 po skončení poslednej akcie [vyhodnotí výsledok](../v2/live/controller.mjs) a zobrazí [víťaznú scénu R2.2](visuals/vitazstvo-R2.2.png), kde Hydra už leží. A4.1 pokrýva aj zastavenie útoku pri smrteľnom horení. A4.2 zobrazuje reakciu na zranenie a pády hrdinov. Prechod medzi zásahom a víťazstvom rieši samostatný návrh A4.2b.

## 2026-12-30 – A4.1 · Excel Hydra R1

Schválená bola [súkromná v15.0](PWA_V15.md) vrátane Veľkej uzávierky R2. [A4.1](../v2/lab/a41/README.md) je oddelená ukážka na posúdenie. Obsahuje Chybu vzorca z troch rôznych papúľ, Trojitý výdych a obidva výsledky Ochrany dát. Reakcie vrátane vyradenia zostávajú v A4.2.

## 2026-12-30 – A3.10 · Štyria hrdinovia v súkromnej PWA v15.0

[Stav sád, časovanie, skúšanie a hranice záložného prehrávania](PWA_V15.md). Schválené sú aj ukážky Elixir R1. R2 Veľkej uzávierky je nasadená na otestovanie. Schopnosť používa vlastnú pózu a bod cieľa. Počet spojencov určuje silu.

## 2026-12-30 – A3.5c · Živý boj a súkromná PWA v14

**Pravidlo pre celú hru.** Poradie kariet a kombinácie hrdinov môžu meniť účinok. Každé kúzlo vrátane ulti musí fungovať samostatne pri ľubovoľnej zostave aj pri páde spojenca. Efekt vychádza z vlastnej animovanej pózy, prostredia alebo skutočného cieľa. Pre bonus sa odovzdá číselná úroveň. Nezlučovať samostatné kúzla spojencov, nepožičiavať si ich farebné lúče, gestá či grafiku. Cielenú podporu viazať na aktuálneho príjemcu. Zdroj, gesto a odozvu prispôsobiť postave a fyzike konkrétnej karty. Toto pravidlo nahrádza staršie pokyny o prepájaní kúziel v A3.5b.

[Živá implementácia](PWA_V14.md) oddeľuje výpočet výsledku od kreslenia. Archív A3.5b slúži na porovnanie starého návrhu.


Schválené sú [bojisko R2.1](visuals/bojisko-R2.1.png) a [víťazstvo R2.2](visuals/vitazstvo-R2.2.png). A0 a [skúšobná animácia A1](../v2/lab/a01) sú schválené od 29. 12. 2026. [Ukážka A2](../v2/lab/a2) je schválená. Používateľ zvolil päť kariet. [K2.1 · Chronos](K2_1_CHRONOS.md) má schválenú sadu kariet. [K2.2 · Aegis](K2_2_AEGIS.md) je schválená. [K2.3 · Ember](K2_3_EMBER.md) aj [K2.4 · Elixir](K2_4_ELIXIR.md) sú schválené. [K2.5 · spoločný vizuál](K2_5_KARTY_NA_BOJISKU.md) je schválený. [K2.6 · pasívky a výber ulti](K2_6_ULTI.md) je schválený. [K2.7 · odmena po víťazstve](K2_7_ODMENY.md) je schválená. [K2.8](K2_8_KOMBINACIE.md) preveril kombinácie. Po schválení K2.9 je pripravená [ukážka A3.1](A3_1_ABSOLUTNA_HODNOTA.md) s úrovňami I, II a samostatným zásahom pasívky. Používateľ schválil [výraznejšiu A3.1 R2](A3_1_R2.md). Gradácia intenzity podľa sily útoku je schválená. Používateľ schválil [A3.2 · Požičaný čas](A3_2_POZICANY_CAS.md). Animácia [A3.3 · Súčet hodnôt](A3_3_SUCET_HODNOT.md) je schválená. Animácia [A3.4 · Časová ozvena](A3_4_CASOVA_OZVENA.md) je schválená. Používateľ schválil [A3.5 · Veľká uzávierka](A3_5_VELKA_UZAVIERKA.md). [Kontrola sady a zostáv](A3_5B_ZOSTAVY.md) prešla v ukážkach. Pre Ozvenu platí [K2.12d](K2_12D_LADENIE.md), pre výber ulti [K2.6](K2_6_ULTI.md). [Validácia dát](A3_6_VALIDACIA_DAT.md) aj [zvyšné animácie Aegis](A3_7_AEGIS.md) sú schválené. [Sada Ember](A3_8_EMBER.md) je schválená. [Sada Elixir](A3_9_ELIXIR.md) čaká na posúdenie. Pri integrácii A5 zachovať podklad R2.2, zväčšenie pri podržaní a jednorazovú obnovu HP. Zobrazenie výsledku a aktivácie pasívky v K2.6 je ukážkou rozhrania. Animácie konkrétnych kúziel vrátane trojfázovej ulti patria do A3. Pohyby kariet sú námety pre A3. Bez nasadenia, zmien zvukov, pravidiel, sily kariet alebo uložených kampaní.

## Technický základ

Východisko 039a2ee9 na v2-3d. Canvas 2D v illustrated-renderer.js prekresľuje aktívnu akciu. r8-motion.js používa pre tri postavy 16 snímok a jeden bod kúzla na postavu. battle-presentation.js oddeľuje herné udalosti od vykreslenia. Zachovať túto hranicu. Zaznamenať polohu oboch dlaní, chodidiel, hrude, papúľ a zásahu pre každý relevantný záber. Všetky body prevádzať rovnakou transformáciou ako kresbu, vrátane zrkadlenia. Zásah synchronizovať s udalosťou poškodenia.

## Poradie a podmienky postupu

1. A0 – Záloha, snímky v13 a samostatná skúšobná scéna R2.1. Oddeliť pozadie, tiene, postavy, mágiu a rozhranie. Porovnať mierku, siluety, farby a polohu chodidiel oproti predlohe. Pri chýbajúcich vrstvách schváliť čistý statický záber pred pohybom.
2. A1 – Chronos a Hydra. Pripraviť slučku dýchania, obojručný útok, kontakt s hrudným znakom, reakciu a návrat. Blender pre priestorové pózy, oporu nôh a trajektórie. Ručne skontrolované kreslené medzifázy v pôvodnom štýle. Prehrať normálne, spomalene aj po snímkach. Pred rozšírením schváliť ukážku.
3. A2 – Pokojový pohyb tímu a bossa. Nezávislé rytmy dýchania, šatka, pohyb rúk, oddelené krky, oči a krídla. Stabilná kamera a ukazovatele. Pozastaviť mimo záberu, v pauze a pri skrytej karte prehliadača.
4. K1 a K2 – [rozdelenie kariet a návrh každej schopnosti](#karty-vsetkych-hrdinov). Pred A3 preveriť v [K2.12](K2_12_KONTROLA_KARIET.md) prínos karty aj podobnosť s ostatnými hrdinami a schváliť príslušnú sadu.
5. A3 – Vlastná animácia každej karty. Zámer, príprava, vypustenie, let, dopad a návrat. Chronos používa obe ruky a matematické obrazce, Aegis kryštál a lomené plochy štítu, Ember plameň a žeravé úlomky. Elixir po odomknutí. Ultimátky majú tri kľúčové pózy spojené medzifázami, východiskové trvanie 3,2 s.
6. A4 – Hydra útočí z konkrétnej papule, pri plošnom útoku zasiahne správne ciele. Odlišné reakcie na plný blok, čiastočný prienik, zásah, prelomenie štítu, liečenie, priebežný efekt a vyradenie. Skontrolovať aj zelený štít a prerušovanie akcií.
7. A5 – Porážka bossa, víťazstvo a odmeny R2.2 bez zmeny mierky alebo polohy hrdinov. Pôvodná hodnota → zelená nová hodnota, NEW len na novej karte. Zachovať filtrovanie, listovanie a jedno potvrdenie.
8. A6 – Testy v prehliadači aj na Samsungu A36. Cieľ 60 snímok/s, pri záťaži najprv obmedziť sekundárne častice. Skontrolovať pamäť, dlhé zápasy, pauzu, návrat, znížený pohyb a rôzne pomery strán. Až po schválení preniesť systém na ďalších bossov a postavy.

<a id="karty-vsetkych-hrdinov"></a>
## Karty všetkých hrdinov

### K1 – Rozdelenie kariet po A2

**Všetkých 16 kariet prototypu slúži iba na vyskúšanie hry. Nové sady K2 majú samostatné schválenia.** Súpravy navrhnúť podľa potrieb hrdinov. Možno nahradiť aj všetkých 16 kariet. Počet troch štartovných a jednej získateľnej karty na hrdinu patrí iba k testu.

Pred výrobou ďalších kúziel určiť, čím sa každý hrdina hrá inak. Pre každého navrhnúť počet a skladbu štartovných kariet, ďalšie karty dostupné ako odmeny, spôsob ich odomykania a prípadnú špeciálnu schopnosť. Vyriešiť aj to, či majú mať hrdinovia rovnaké počty, ako sa skladá balík trojice a či majú existovať spoločné karty. Pri rozdielnych počtoch preveriť pravdepodobnosť potiahnutia kariet jednotlivých postáv. Rozdelenie predložiť na schválenie.

Prehľad [aktuálneho prototypu](../v2/src/game/catalog.js) k 29. 12. 2026 obsahuje 12 štartovných a 4 získateľné karty. Pomlčka znamená, že hrdina zatiaľ v tomto katalógu nemá karty. Posledný stĺpec uvádza stav nových sád K2.

| Hrdina | Testovacie štartovné karty | Testovacie získateľné karty | Finálne rozdelenie |
|---|---|---|---|
| Chronos | Absolútna hodnota, Náhodná vzorka, Súčet hodnôt | Maticový súčin | [K2.1 · schválené](K2_1_CHRONOS.md) |
| Aegis | Validácia dát, Kontrola duplicít, Záložná kópia | Ochrana dátového skladu | [K2.2 · schválené so Zastupovaním](K2_2_AEGIS.md) |
| Ember | Kritická odchýlka, Preťaženie výpočtu, Chybná formula | Zlyhanie makra | [K2.3](K2_3_EMBER.md) · [Krycí oheň podľa K2.12d](K2_12D_LADENIE.md) |
| Elixir | Obnova dát, Doplnenie hodnôt, Korekcia výstupu | Automatická obnova | [K2.4](K2_4_ELIXIR.md) · [Delená dávka a Dvojité sérum podľa K2.12d](K2_12D_LADENIE.md) |
| Oracle | — | — | otvorené |
| Hex | — | — | otvorené |
| Aurora | — | — | otvorené |
| Volt | — | — | otvorené |
| Nexus | — | — | otvorené |
| Nox | — | — | otvorené |

### K2 – Návrh každej karty

Pracovať po jednom hrdinovi. Pri existujúcich kartách odporučiť ponechanie, úpravu alebo vyradenie s dôvodom. Zachovať väzby na uložené hry. Ku každej navrhnutej karte zapísať tieto údaje.

- Stabilné ID, hrdina, slovenský názov, úloha v balíku, získanie a cena energie.
- Platný cieľ, poradie účinkov, hodnoty, trvanie, interakcie so štítmi a ďalšími kartami. Pri vylepšení uviesť presný rozdiel pred a po.
- Vlastná ilustrácia a stručný opis animácie. Kto ju spúšťa, odkiaľ vychádza, ako sa pohybuje, kedy sa účinok prejaví a ako sa postava vráti do postoja.
- Spolu so zostavou tímu preveriť využiteľnosť, cenu, tempo a kombinácie. Stav návrhu, schválenia, animácie, integrácie a testov sledovať osobitne pre každé ID.

### A3 – Jedna karta, jedna rozpoznateľná animácia

Pre každé kúzlo určiť miesto vzniku, pohyb, kontakt a odozvu. Tvorba nad hlavou patrí k vybraným kúzlam Chronosa. Ďalšie postavy používajú podľa účinku napríklad dlaň, predmet, podlahu alebo priestor pri cieli. Pri tímových väzbách čítať aktuálny bod konkrétnej postavy. [Pravidlá a príklady](A3_5B_ZOSTAVY.md) platia pre všetky budúce ukážky.

Rozlíšiť aj karty s rovnakým typom efektu. Zdieľať možno pokojový postoj, kontaktné body a technické vrstvy. Samotné prefarbenie, iná hodnota alebo rovnaký útok pre celého hrdinu nestačí. Karta musí mať vlastný priebeh čitateľný aj so skrytým názvom. Platí to aj pre štíty, liečenie, zmenu stavu, ťahanie kariet a odmenové karty. V K2 rozhodnúť, ako animácia ukáže vylepšenie konkrétnej karty.

1. Pre každé schválené ID pripraviť samostatnú ukážku. Schválená A1 určuje kvalitu pohybu, načasovania a efektu. Tri štartovné animácie Chronosa sú schválené. K štartovnej sade patrí aj Požičaný čas. Odmenou za výhru je Časová ozvena. Pri karte bez útoku smerovať pohyb k skutočnému príjemcovi účinku, napríklad z balíka do ruky pri ťahaní.
2. Po vizuálnom schválení napojiť animáciu na ID karty a udalosti súboja. Skontrolovať načasovanie každého účinku, správne ciele a návrat do pokoja. Opakovaná kópia rovnakej karty používa tú istú animáciu.
3. Pre každú sadu porovnať zoznam kariet s animáciami. Test musí odhaliť chýbajúcu väzbu, rovnakú sekvenciu pre dve rôzne karty aj všeobecnú náhradu. Vizuálne porovnať podobné kúzla. Overiť základné aj vylepšené karty, znížený pohyb a zhodu herného výsledku pri zapnutých aj vypnutých animáciách. Pred vydaním musí kontrolou prejsť celý hrateľný katalóg.

## Kontrola kvality

Snímkové hárky WebP s priehľadnosťou a samostatné efekty. Podľa meraní zvážiť WebGL len pre svetlo a častice. FFmpeg na kontrolné videá, Playwright na opakované rovnaké herné situácie. Ručne preveriť každú novú snímku, najmä ramená, lakte, zápästia, účes, okuliare, prívesok, kontakt s podlahou a zdroje kúziel. Bez naťahovania celej ilustrácie. Porovnať výsledok rovnakého súboja so zapnutým a vypnutým pohybom. Pred každým zásahom záloha, po podbloku testy a záznam. Nasadenie len na samostatný pokyn.