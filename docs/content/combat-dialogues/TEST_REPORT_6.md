# BD56–BD67 · Výsledky kontroly

Linux x86_64, Node.js v24.24.0, Bash, bez balíčkov npm. Samostatné čítané stromy z GitHubu, bez importu produkčného klienta, bez zápisu do referencií. Vstupy sú pripnuté počas celej skúšky.

|Obsah|Vetva|Commit|
|---|---|---|
|B11.12c|v2-3d|`f795b2eeb784fd656679a77e83feb14f14278df1`|
|BD55|content-combat-dialogues|`60870bee90af2542062d8fceb50fe6fac75c6398`|
|KS60|content-kitchen-story|`794b0d9ac511cc5da30bfb07bd2a813938a962b8`|
|MP66|content-meta-progression|`29f16424ea208f09081177fea7ca3366a715d98f`|

## Reprodukcia v čistej kópii

Z priečinka `docs/content/combat-dialogues/` na konci balíka. Štyri argumenty sú korene nezávislých kópií repozitára na uvedených SHA, v poradí tabuľky. Potrebné sú aj importované pravidlá, dokumenty simulátora a dáta, preto pri reprodukcii odporúčam celé stromy. Nepoužívaj v2 z pracovnej vetvy BD ako náhradu za referenciu.

```sh
bash verify6.sh /cesty/B11.12c /cesty/BD55 /cesty/KS60 /cesty/MP66
```

Skript použije nový dočasný priečinok, vypíše ho v prvom riadku a po dobehnutí ho ponechá na kontrolu. Pri chybe skontroluj log príslušnej dávky, oprav príčinu a zopakuj celý príkaz. Pevné testovacie importy MP4 smeruje `mp6.mjs` cez lokálny Node hook do čítaných stromov. Nevyžaduje zápis do MP.

Pri samostatnom prehratí po úspešnej skúške nastav `BD_DATA` na ten istý vypísaný priečinok. `B11_ROOT` musí smerovať na B11.12c. Ukážka nečíta KS ani MP.

```sh
export B11_ROOT=/cesty/B11.12c BD_DATA=/cesta/k/vypisanemu/priecinku
node example6.mjs compare
node example6.mjs off
node example6.mjs on
node campaign6.mjs 1
node sample6.mjs 1
node report6.mjs
```

## Výsledok behu

Čistý beh príkazu `verify6.sh` skončil s kódom 0 a značkou `PASS BD56–67`. Testy sa spustili na zhodných zdrojových moduloch a kontrolných dátach ako v odovzdaní.

|Skúška|Prešlo|Zlyhalo|Vynechané|
|---|---:|---:|---:|
|Bojové dialógy vrátane starších etáp|136|0|0|
|Kampaň B11.12c|199|0|0|
|Spolu|335|0|0|
|Navyše pôvodná sada fair5 z BD55 na novom zbere|3|0|0|

Tri referenčné kontroly opakujú časť sady, preto ich do 335 nepripočítavam. `test.mjs` načítava `test-saves.mjs` iba raz. Samostatne prešiel `check-platform.mjs` na troch zmluvách a ukážka v oboch režimoch. Na 42 bodoch Pracovného dňa zhodné všetky stavy až po free7, vrátane obnovy po štvrtej akcii. Bez hlasu nula viet, pri zapnutí tri vety predsedajúceho a dve odpovede tímu. Novovytvorené `trace6.jsonl`, `validation6.json` a `TRANSCRIPTS_6.md` boli zhodné po bajtoch. Šesť čiastkových dátových súborov B03–B06 z nového zberu sa tiež zhodovalo so samostatným zberom cez BD55.

## Potvrdené kampane

Vstupom boli tri trasy s Elixir a seedom 47. `route5.mjs` pripraví room2 po šiestom víťazstve. Každá obsahuje deväť dostupných postáv, štyri zvolené vylepšenia a 84 trojíc. `campaign6.mjs` na jednej kópii vôbec nevolá BD. Druhej odovzdáva potvrdený výsledok. Na každom bojovom kroku kontroluje zhodu kompletných stavov, primárneho zápisu a `currentMeeting` vrátane náhodného stavu, ruky a poradia kariet, cien, životov, štítov, avíza, výsledku, cieľov, odmien aj objavov. Serializované vstupy porovnáva pred a po volaní BD. Zakázaný prístup k balíku a RNG pri projekcii vynúti výnimkou. Kontrola revízie a `readSave` zostala zapnutá.

|Zmluva|Bojových potvrdení v pároch|Výhry|Prehry|Začaté úseky bez dohrania|Nezlučiteľná trojica pri novej výhre|
|---|---:|---:|---:|---:|---|
|Home Office|118|3|1|2|Aegis, Volt, Nexus|
|Pracovný deň|135|3|3|2|Elixir, Hex, Volt|
|Nadčasy|109|3|1|2|Aegis, Hex, Volt|
|Spolu|362|9|5|6|Bez rozdielu medzi režimami|

Počíta sa každý úvod a reset, bez dvojitého započítania vypnutej kópie. Šesť čiastkových úsekov cielene končí po prvej akcii po zmene zmluvy alebo po poslednom retry. Deväť výhier zahŕňa opakovania po návrate. Samostatne sa kontrolovali príkazy kuchynky, voľby a zamietnuté zápisy. Čísla nevyjadrujú úspešnosť ľudí.

- Vstup cez `meetingOpening`, priebeh cez `meeting`. Pri poslednom kroku bol najprv vynútený neúspech primárneho zápisu. Uložený stav ostal platný, hlas mlčal. Po výhre vo `free7` bolo sedem rôznych záchran, desať hrdinov a stále štyri voľby.
- Na každej zmluve samostatné kópie pre II, III-A, III-B. Každá mala v `meetingDone` päť nárokov a odmietla ďalšiu voľbu. Po návrate pred aj po voľbe ostali objavy. Zrušenie ani druhé použitie starého potvrdenia nespôsobili ďalší návrat.
- Po ďalšom víťazstve s oprávnenou trojicou prišlo priamo `meetingDone`. Bez vlastníka pôvodnej karty `a` ostali štyri nároky a nová ponuka vo `free7`. Zmena obťažnosti po návrate bola cyklická v poradí tabuľky.
- Pokus s energiou zmenil trojicu. Na Pracovnom dni prebehli tri retry. V teste reči sa samostatne opakovala rovnaká postupnosť so zmeneným číslom pokusu a dvoma identitami kampane. Tento kontrolovaný zásah sa nepočíta ako nová kampaň.
- Automatická remíza bola vyvolaná na riadenej pozícii v skutočných pravidlách. Aegis na 1 HP obrátil útok proti 3 HP bossa. Obal následného resetu je modelový. Z posledného úderu sa nevyvodzuje zásluha. V nezávislej vzorke nebola prirodzená remíza.

## Kontrolná vzorka B07

Ladenie prebehlo na fixných víťazných príkazoch, riadených pozíciách a dlhom rozdaní 70003. Kontrola používa `simulateMeeting` so štýlom `average` a následné prehratie každého prefixu cez `replayMeeting`. Overuje rovnaký výsledok aj nezmenené vstupy. Zostavy a pôvodný seed sa môžu prekrývať s prípravou, preto ide o kontrolu inej rozhodovacej politiky, nie o nezávislý nábor hráčov. Do merania nevstupujú opakované pokusy z ladiacej sady.

Pre každú z troch zmlúv všetkých 84 legálnych zostáv zo skutočnej druhej kuchynky pri 47. Navyše zostavy s indexmi 0, 11, 22, 33, 44, 55, 66, 77 na 40001 aj 60001. Pri ďalších rozdaniach sa mení iba vstup pravidiel B07. Týchto 300 prehratí nepredstavuje 300 uložených kampaní. Záznam [validation6.json](validation6.json) uvádza pri každom prípade kľúč zmluva/seed/trojica, počet snímok, ťahy, výsledok, počet viet bossa, tímu, výmen a najmenší odstup. Zmluvy 0, 1, 2 sú v poradí tabuľky.

|Zmluva|Výhry na 47 z 84|Výhry zo 100|Snímky|Boss 3–4|Výmeny|Boje s 7a / 7b|
|---|---:|---:|---:|---:|---:|---:|
|Home Office|80|96|4 271|95|4|92 / 42|
|Pracovný deň|64|73|4 610|96|4|92 / 47|
|Nadčasy|38|44|4 593|99|5|100 / 86|
|Spolu|182|213|13 474|290|13|284 / 175|

|Dĺžka v ťahoch|Počet|Boss 2 / 3 / 4 vety|Tím 0 / 1 / 2 vety|Oba ciele naraz|
|---|---:|---:|---:|---:|
|5–6|43|3 / 40 / 0|17 / 22 / 4|23|
|7–12|194|7 / 122 / 65|21 / 78 / 95|166|
|13–18|63|0 / 15 / 48|0 / 0 / 63|63|
|Spolu|300|10 / 177 / 113|38 / 100 / 162|252|

V 194 bežných bojoch splnil boss cieľ v 187 prípadoch (96,4 %), tím v 173 (89,2 %) a spolu v 166 (85,6 %). Výmena sa ráta do limitu tímu. Žiadny úplne tichý boj so zapnutým výberom. V 38 prípadoch tím mlčal. Nepridávať nútenú vetu pri konci.

Odstupy medzi oknami v ťahoch a ich počet boli 2 × 819, 3 × 127, 4 × 19, 5 × 14, 6 × 6, 7 × 3, 8 × 2 a 12 × 1. Najdlhší odstup sa dá zopakovať na Pracovnom dni s Elixir, Oracle a Aurora pri 47. Hodí sa na hráčsky test. Pri 6 182 snímkach s viacerými kandidátmi nevznikla kolízia okien. Povolená dvojvetová výmena je jedno okno. Nula opakovaní presného textu aj významu v jednom boji. Význam sa meria značkou situácie alebo udalosťou spolu s usporiadanou množinou hovoriacich. Táto metrika nezachytí voľnú parafrázu medzi rôznymi značkami.

Meranie pri paralelnom behu v Node, jednotkou je milisekunda na potvrdenie alebo snímku. Ide o čas na hodinách vrátane čakania na procesor. Hodnoty sa medzi behmi menia a nevstupujú do porovnania JSON.

|Rozsah|Počet|Priemer|Medián|95. percentil|
|---|---:|---:|---:|---:|
|Izolované prijatie a výber|13 474|0,317|0,076|0,787|
|Po zápise Path vrátane opätovného overenia|362|91,067|49,058|245,342|

Prvý riadok meria `encounter5.accept` a odobratie replík cez `next`. Druhý začína pred `readCommit` po oboch herných zápisoch. Zahŕňa opätovné čítanie a overenie kampane, projekciu, kontrolu identity udalosti, prijatie a potvrdenie, pri vstupe aj konštrukciu a kontrolu chybných snímok. Nezahŕňa čas samotného príkazu hry. Nedá sa z neho odvodiť samostatná cena textového výberu ani výkon telefónu. Pri integrácii profilovať najmä duplicitné čítanie histórie. Ak hostiteľ poskytne rovnocenný overený výsledok tej istej transakcie, spracovať ho raz a zachovať kontrolu revízie.

## Staršie boje a cudzie rozhrania

- Hydra a Keeper cez `play-client.mjs`, rozsah 72 až 143 pre každú obťažnosť. 216 trás, 519 pokusov, 15 528 snímok. Každý variant páruje rovnaké príkazy s vypnutou a zapnutou rečou. Výstup BD55 a tohto balíka porovnaný po bajtoch.
- Inbox, Dashboard, Query a SAS cez `collect5.mjs`. Po 60 priebehov, spolu 240, postupne 1 975, 2 704, 2 431 a 3 318 príkazov. Každý stav porovnaný s pravidlami. Výber off, salient a reserve nad tým istým vstupom. Výsledok porovnaný s pôvodnými `validation5.json` a `TRANSCRIPTS_5.md` aj testom z referencie BD55. Vlastné očakávania BD55 ostali zachované.
- KS60 plus BD55, potvrdené tri trasy. 487 bodov, 31 okien výučby, 12 záchran, 26 doručených viet, žiadna kolízia. Trikrát obnovená 05b.K2 a odmietnutý starý krok. MP66 samostatne potvrdil priechod od Inboxu po obe voľby vo free6. Na úvodnej hre navyše potvrdil skutočné doručovanie, poradie, opakovanie a poruchu zápisu. MP66 neukladá pozíciu v texte 05b.K2 ani boj B07. Spoločný dôkaz B03–B06 používa samostatné kópie s prekrývajúcimi sa kontrolnými bodmi.
- Vypnutá reč nemení výsledok. Pri porušenej snímke, cudzom slote, inom pokuse, neznámej revízii alebo oneskorenom potvrdení sa neobnoví neplatná ponuka. Obnova B07 používa modelové metadáta hostiteľa pri skutočnom postupe jadra.

## Čo nebolo skúšané

Žiadna živá integrácia KS72 a MP79, klient, PWA, telefón, ľudské hodnotenie, obraz, zvuk, trvalá databáza, zlúčenie ani nasadenie. Skúška platformy používa náhrady závislostí prehliadača v Node. Výsledky na B11.12c sa automaticky neprenášajú na novšiu hlavnú vetvu.
