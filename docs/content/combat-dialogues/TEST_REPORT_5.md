# BD43–55 · Správa o overení

Linux, Node.js v24.24.0, vstupy len na čítanie. Výsledky starších balíkov ostávajú na pôvodných referenciách.

|Vstup|Overená revízia|
|---|---|
|v2-3d B11.11a|`c6bd011be48d781e6c62a2b661a81a288692c8c8`|
|content-combat-dialogues BD42, záloha|`5721890501a9951bd4156a5e78f2819127b8a3e5`|
|content-kitchen-story KS47|`152eb3c304656f6c4e713eedc37ee05de511c69c`|
|content-meta-progression MP52|`732db929518bd40efd15467368b7af3fc13357f6`|

SHA-256 lokálnej zálohy 145 súborov pred prvým zásahom je `053195fb1da2abf3f4e8f8470c69ca014848a3c52f5004adc6a1ef990009a428`. Záloha bola opätovne skontrolovaná. Na obnovu zdrojov stačí čítanie stromu BD42 na uvedenom SHA. Všetky závislosti testu sú mimo zapisovanej vetvy.

## Reprodukcia

Z čistej kópie tohto odovzdania v `docs/content/combat-dialogues/`. Argumenty sú absolútne cesty ku koreňom troch samostatných kópií repozitára na pripnutých SHA. Je potrebný Node 24, bez npm inštalácie.

```sh
node verify5.mjs /cesta/B11 /cesta/KS47 /cesta/MP52
```

Príkaz vytvorí nový dočasný priečinok, spustí trasu, testy kampane vrátane `test.mjs` (ten sám načíta `test-saves.mjs`), platformovú skúšku, nezávislú vzorku, celú sadu BD a ukážku obnovy. Pri chybe ponechá vypísaný dočasný priečinok. Na osobitné zopakovanie alebo preskúmanie použi po nastavení troch koreňov toto poradie.

```sh
export B11_ROOT=/cesta/B11 KS_ROOT=/cesta/KS47 MP_ROOT=/cesta/MP52
export BD_DATA="$(mktemp -d)"
node route5.mjs "$B11_ROOT" "$BD_DATA"
for i in 0 1 2 3; do node collect5.mjs "$i" || exit 1; done
node --test *.test.mjs *.spec.mjs
node example5.mjs "$B11_ROOT"
node traces5.mjs
node metrics5.mjs
node report5.mjs
node report5.mjs text
```

## Čo sa počíta

- **Trasa kampane.** Elixir, 47, Home Office 130 príkazov, Pracovný deň 178, Nadčasy 167. Celkom 475 príkazov plus 12 potvrdených vstupov. Záznam [routes5.json](routes5.json) rozlišuje poradie v žurnále od čísla ťahu. Pre každý bod sa porovnával neprerušený stav so stavom po JSON obnove. Hrdinovia sa vrátili do prvej kuchynky so 6 dostupnými a 20 trojicami, neskôr do druhej s 9 a 84. Po B01, B02, B04 a B05 ostali štyri bežné nároky. V druhej vetve náhľad a zrušenie nezmenili free6. Potvrdenie vzalo výhry 4–6, nechalo dva nároky a oneskorený krok bol odmietnutý. Z room2 už nie je návrat do prvej.
- **Ladenie.** [tuning5.json](tuning5.json) meria tri režimy nad rovnakými dvanástimi výhrami. Všetky mali 7–12 ťahov. Salient dosiahol pásmo v 11, reserve v 10. Pri Inboxe na Home Office skončil boj na siedmom ťahu po výmene na šiestom. V reserve skončili Inbox a Query na Pracovnom dni na deviatom ťahu po výmene na ôsmom. Záver nedostal výnimku z odstupu.
- **Nezávislá kontrola.** [validation5.json](validation5.json) uvádza presnú bunku pre každý režim, bossa, zmluvu a dĺžku. `bins` znamená počty 0, 1–2, 3–4 a 5+ viet bossa. Každý podiel je počet delený `n`. Pri každej dvojici boss a zmluva je 20 rozličných dokončených žurnálov, s vylúčením ladiacej línie. Ide o 240 bojov a 720 vyhodnotení. Nie sú to ďalšie celé kampane. Fixné rozdanie, tím a výbava zo spoločnej trasy. Odvodený seed vyberá povolené príkazy z aktuálneho zoznamu vrátane možnosti odhodiť. Výber má sklon k útoku. Vzorka neodhaduje úspešnosť ľudí.
- **Porovnanie stavu.** Každý prefix kontroluje nezávislé prehratie `replay*` bez hlasov proti `current*` po živom `commit*`. Všetky polia prehratia zahŕňajú HP, energiu, štít, ciele, legálne vstupy, ruku, balík, RNG, kombinácie a výsledok. Tri pozorovania zdieľajú tú istú potvrdenú snímku. Po každom sa kontroluje nezmenený obsah snímky aj kampane, primárny zápis, žurnál a nároky. Prijatie odmeny po víťazstve patrí do spoločnej trasy. Nezávislé boje končia výsledkom. Nejde o tri samostatné zápisy do klienta.
- **Izolované situácie.** Potvrdené odbočky na odhodenie, presmerovanie, príplatok, výmenu tímu, pomoc a remízu sú samostatné od meranej vzorky. Odraz na Dashboarde, zvolený variant 5a, pripravená ulti pri prirážke a skúšky identít používajú pripravené stavy alebo riadené udalosti. Osem hrdinov v 24 pozíciách má v teste potvrdené zostavy. Zvyšných šesť pozícií pre Nexus a Nox je izolovaných. Samotná skúška hlasu ulti je vo všetkých prípadoch riadená. Hodnotenie KS47 používa skutočné pravidlá na zostavenom kontexte. MP52 sa overuje na úrovni čítania snímky.
- **Modelové situácie.** Syntetické vstupy výberu, simulácie a archívne merania BD42 sa do počtu 240 nezarátavajú. Nový balík neobsahuje ľudský test ani spustenie produkčného klienta.

Opakovanie znamená rovnakú udalosť alebo mechaniku s tými istými hovoriacimi v jednom boji, bez ohľadu na variant vety. Úspech a zmarenie sú oddelené. Nejde o posúdenie podobnosti voľného textu. Odstup sa počíta medzi oknami s replikou. Dve vety v jednom okne sú jedna výmena. Podpichovanie je výmena typu `pair`.

## Výsledok čistého behu

|Sada|Úspešné|Zlyhané|Vynechané / zrušené / TODO|
|---|---:|---:|---:|
|BD, 72 pôvodných a 34 nových|106|0|0|
|Kampaň vrátane starého vstupu a test-saves|189|0|0|
|Spolu|295|0|0|

Mimo súčtu prešli `check-platform.mjs`, generovanie a kontrola troch trás, opätovný zber celej vzorky a `example5.mjs`. Ukážka prerušila Inbox po 12. z 25 krokov, odmietla duplicitný callback a skončila vo free3 s tromi počutými skupinami. Druhý zber v čistom dočasnom priečinku reprodukoval výsledky. Opakovanie sa do veľkosti vzorky nepočíta.

Kontrola obsahuje 10 428 potvrdených príkazov a 240 vstupov, 101 výhier a 139 prehier. Rozsah 5–21 ťahov. Žiadny rozdiel herného stavu pri pozorovaní. Žiadny text z odmietnutia ani zo skúšobného príkazu. Na spoločnej trase bol navyše zakázaný prístup projekcie k budúcej kope a RNG pomocou výnimky pri čítaní. Vstupný kód testu používa skutočné príkazy. Generátor nemá informáciu o ďalšom rozdaní. Simulované zlyhania primárneho zápisu vo všetkých 12 vstupoch nezmenili ani čakajúcu repliku.

|Režim a dĺžka|Bojov|0|1–2|3–4|5+|Vety bossa / tímu|Podpichnutia|
|---|---:|---:|---:|---:|---:|---:|---:|
|Vypnuté, všetky|240|100 %|0 %|0 %|0 %|0 / 0|0|
|salient, do 6|12|0 %|58,3 %|41,7 %|0 %|28 / 11|0|
|salient, 7–12|182|0 %|2,7 %|97,3 %|0 %|579 / 235|6|
|salient, 13+|46|0 %|0 %|100 %|0 %|177 / 89|3|
|salient, celé|240|0 %|5 %|95 %|0 %|784 / 335|9|
|reserve, do 6|12|0 %|91,7 %|8,3 %|0 %|20 / 16|0|
|reserve, 7–12|182|0 %|25,3 %|74,7 %|0 %|534 / 296|0|
|reserve, 13+|46|0 %|0 %|100 %|0 %|180 / 91|0|
|reserve, celé|240|0 %|23,75 %|76,25 %|0 %|734 / 403|0|

|Výber|3–4 v salient|3–4 v reserve|Podpichnutia v salient|
|---|---:|---:|---:|
|Inbox|53/60|39/60|0|
|Dashboard|58/60|53/60|1|
|Query|57/60|36/60|6|
|SAS|60/60|55/60|2|
|Home Office|79/80|62/80|1|
|Pracovný deň|72/80|54/80|5|
|Nadčasy|77/80|67/80|3|

Najkratší odstup v oboch režimoch boli dve očíslované okná ťahov. Prechod do novej fázy môže otvoriť ďalšie okno pri poslednej akcii predchádzajúceho ťahu. Počet opakovaných významov podľa uvedenej definície bol nula. Podpichovanie v salient sa objavilo v 3,75 % bojov. V bežných bojoch tím mlčal 18-krát, odpovedal raz v 93 a dvakrát v 71 prípadoch. Pri reserve boli počty 2, 64 a 116.

Odporúčaný `salient` zachytáva mechaniky a necháva priestor na neskoršie udalosti. V piatich bežných prípadoch pod cieľom nastala jedna výhra v siedmom ťahu hneď po šiestom okne (301747) a štyri prehry v 7.–8. ťahu (402553, 502165, 502359, 502844). Prehra nepridáva povinné ukončenie. Reserve púšťa aj skoršie bežné odpovede tímu, ktoré využijú voľné okno pred dôležitou udalosťou. Výber treba hodnotiť aj po skutočnom zapnutí výučby, ktorá má prednosť.

V kontrolnej sade zaznelo v salient 33 zo 48 nových viet, v 13 zo 16 situácií. Samostatný výber prešiel všetkými 48. Pri `beamOff`, `distinctOwner` a `rebound` táto vzorka nepreukázala počuteľnú vetu. Vzácne mechaniky sa kvôli počtom nevynucovali. [Prepisy](TRANSCRIPTS_5.md) vyberajú po jednom informatívnom príklade, vrátane prehry.

Doplnková ručná sonda mimo súčtu overila aj `beamOff`. Reprodukcia v `dashboard-fixtures.position` na Pracovnom dni s `{turn:4,beam:true,hand:['d','a','A','w','u']}`. Vykonať `['d','filter']` a `['a','filter']`. Pri následnom `['end']` projektovať posledný prechod podľa `dashboard5.spec.mjs`. Výsledkom je `4a` s tromi nulovými silami, nulovou stratou a faktom `beamOff`. Samotné zhasnutie lúča negarantuje otvorené okno na text.
