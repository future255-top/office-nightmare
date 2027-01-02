# MP80–MP93 · Skúšky z 2. januára 2027

Linux, Node 24.24.0, Python 3.12, Bash. Izolované dáta. Žiadny klient, produkčný kľúč ani zmena pravidiel. Testovacie vstupy sa overujú cez Git identifikátory a SHA-256. Časy sú v [meraniach](PERFORMANCE_7.md).

## Výsledok

| Beh | Úspešné | Neúspešné | Vynechané |
|---|---:|---:|---:|
| MP79, pôvodné jadro B11.12c | 200 | 0 | 0 |
| MP79, staršie moduly vrátane MP52 | 158 | 0 | 0 |
| MP79, MP5 a MP6 | 31 + 24 | 0 | 0 |
| B11.14e, campaign/test*.mjs | 225 | 0 | 0 |
| Spoločné B07 v novom hostiteľovi | 3 | 0 | 0 |
| Ďalšie skúšky MP7 a opakované importy a čítania MP4 a MP6 | 32 | 0 | 0 |
| **Spolu Node test runner** | **673** | **0** | **0** |
| Samostatné browser6.py a browser7.py | 0 | 0 | 2 |

Počty predstavujú spustenia v uvedených sadách. Zahŕňajú rovnaké staršie pravidlá na viacerých revíziách. Predbežné opakovania, samostatné skripty, kroky, merania a poruchy k súčtu nepripočítavam. Z posledných 35 prípadov je 28 nových a 7 zo starších súborov import6, cache6 a imports4. Pôvodný run6 navyše úspešne dokončil historické simulácie, tri trasy s BD55 a KS60, demo6, 155 bodov trace6, samostatných 10 000 porúch a 100 konfliktov. Nezmenený check-slot-story.mjs hlavného stromu prešiel na B11.14e s tamojším MP a KS.

## Čo sa skutočne vykonalo

- Pôvodný run6 z MP79 v čistej kópii s kontrolovanými mp4 a series4. Ďalšie behy boli rozdelené na samostatné procesy. Osem uložených vstupov súhlasilo bajt po bajte aj s novým behom MP79. [fixtures7.sha256](fixtures7.sha256) umožní obnoviť rovnaký štart.
- Zostava overila 503 súborov B11.14e, 167 BD67 a 111 KS72. Prvý pracovný výber dvoch pomocných testov verify-meeting6 a verify-source5 pochádzal z KS72. Pre manifest hlavného stromu boli doplnené presné verzie z B11.14e. Nejde o moduly načítané bojom.
- Trasy, príprava troch slotov, pôvodné testy, B11.14e, demo7, poruchy a merania bežali po častiach. V záverečnej čistej kópii prebehli oba bloky 3 + 32 testov nad pripravenými checkpointmi a porovnanie znovu vytvoreného trace7 so zhodou bajtov. Samostatne boli spustené režimy inputs a browser skriptu run7.sh. Spoločný príkaz so všetkými krokmi naraz a vetva prípravy MP52 priamo cez git show neboli opätovne spustené. Na skúšku boli použité overené pôvodné vstupy MP52.
- Žiadne nové dialógy alebo udalosti B08 a B09 z BD67 ani KS72. Na týchto fázach bežali skutočné príkazy B11.14e so zachovaným pozastaveným denníkom. [bridge7.test.mjs](bridge7.test.mjs) pokračuje z výsledku joint7 cez oba súboje až po obnovu room2. Neoverené sú budúce revízie voliteľných modulov.
- Samostatný pokus browser7 prešiel prípravou prize8 a skončil 77. Playwright nenašiel chromium-1234/chrome-linux64/chrome. Pokus s lokálnym grafickým serverom zlyhal na zákaze vytvorenia lokálneho socketu. Oddelený prehliadač nedosiahol na skúšobný pôvod cez 127.0.0.1. Testy na skutočnom IndexedDB, výkon zariadenia ani fyzický telefón tým nie sú potvrdené. [mobile7.test.mjs](mobile7.test.mjs) overil len náhradu v pamäti vrátane dvoch relácií, abortu, konfliktu, zatvorenia, nového otvorenia, návratu a zmeny verzie.

## Priame trasy a odbočky

Všetky priame trasy začínajú semenom 47, prvou voľbou Elixir a samostatným slotom 1. Vstupy free7 vytvoril MP79 z B01–B07. Poradie príkazov je v route5, route6 a [route7](route7.mjs) s externými meetingLines, firewallLines a auditorLines. Porovnanie po každom vstupe a pohybe zahŕňa celý obnovený Path aj odvodený boj. Pri výbere B08 sa výsledok porovnával navyše. Počty stavov nezahŕňajú ručný výber.

| Obťažnosť | B07 a výber | B08 a výber | B09 a rezerva | B08 + B09 |
|---|---|---|---|---:|
| Home Office | Chronos, Elixir, Nexus · a III-B | Chronos, Elixir, Nox · r III-A | Aegis, Elixir, Hex · Volt-0 | 26 + 44 |
| Pracovný deň | Chronos, Ember, Nexus · h III-B | Aegis, Ember, Elixir · v III-A | Oracle, Hex, Volt · Nox-0 | 153 + 29 |
| Nadčasy | Chronos, Volt, Nexus · a III-B | Chronos, Aegis, Aurora · r II | Ember, Elixir, Hex · Nox-0 | 59 + 47 |

Spolu 238 stavov B08 a 120 B09. Tretie úrovne B07 vyberá offer7. Pri Pracovnom dni ide výslovne o h, v ukážke troch slotov už existuje a. Pre B08 sa berie prvá platná ponuka. Všetky tri trasy došli do auditorDone. Pri 33 ťahoch na Pracovnom dni boli samostatné prerušenia pri zmene protokolu v pohybe 4, horení v 6, oprave v 22 a druhej fáze v 78. Prehra a pomoc sú vetvy Home Office. Reálna remíza na Nadčasoch používa [samostatnú postupnosť](draw7.json) s Aegis, Volt a Nox. Odraz vyvolal interné draw a rovnakú ruku bez ďalšej pomoci. Klient nemôže odoslať ručný draw.

Na Home Office prešli všetky ponuky prize8, odlišné III-A a III-B pri rovnakej revízii, strata odpovede a opakovanie. Pôvodná zostava obnovila odmenu bez ponuky. Ember, Volt a Nox dostali iba náhradu na šieste miesto, pričom postupnosť pre tento tím navrhol externý simulateFirewall a potvrdil Path. Pri B09 prešli tri pozície Hex, odmietnutie tímu bez nej, [výhra s vyradenou Hex](fallen7.json), obnova na 15 HP a kontrola pôvodných údajov ôsmej výhry. Trvalá Hex-0 II v druhom slote vylúčila dočasnú II. Ďalšia skúška zmenila neaktívnu kartu Chronosa pri oboch vstupoch.

Námietka Hex bola prijatá na všetkých troch priamych trasách. Vetva z Home Office ju porovnáva s obyčajným koncom ťahu, odmietnutím, opakovaním, prerušením aj novým pokusom. Zostávajú 7 záchran a 6 potvrdených štandardných nárokov. Bonus rezervy je výstup jadra. Nová inštancia pamäťového úložiska ho zachovala bez ďalšej žiadosti.

[trace7.jsonl](trace7.jsonl) obsahuje 30 riadkov a 13 caseId. Priame trasy majú po sedem bodov. Štyri ďalšie zachytávajú prehru a retry v dvoch odbočkách. Dva patria návratu a opätovnej výhre v slote 2. Posledné tri sú chyba pred zápisom, úspešné potvrdenie a opakované ID bez zápisu. Owner MP označuje zapisujúceho hostiteľa. Step je poradie príkazov vrátane úvodnej histórie, v technickej odbočke zahŕňa aj požiadavky bez zápisu. Revision patrí celému koreňu vrátane doručenia profilu. EventId je lokálne ID príkazu. Porovnávať najprv verziu, routeId, zmluvu, tím, vetvu a poradie. Samotné ID ani číslo kroku medzi trasami neznamená zhodu.

## Poruchy a prenos

[stress7.mjs](stress7.mjs) a [výsledok](faults7.json) používajú seed 7072027. Päť operácií na B08 a päť na B09, každá po 200 výpadkov na read, before, checked, staged a after. Každý bod raz cez celé rozhranie príkazu a 199-krát nad už pripraveným koreňom. To dáva 50 prípadov cez príkaz, 9 950 pripravených a 0 rozporov. Pri read príkaz skončí pred výpočtom. After znamená stratenú odpoveď po zápise. Kontrola porovnáva celý koreň. Pri plných prípadoch sa po obnove overuje aj oneskorená požiadavka a dvojité doručenie frontu. V ďalších 50 dvojiciach odmien a 50 dvojiciach námietka verzus obyčajný koniec ťahu vždy uspel iba jeden príkaz. Simulované chyby úložiska nevypovedajú o fyzickej odolnosti zariadenia.

Šesť návratov zo začiatkov B08 a B09 kontroluje všetky sloty, chybný, cudzí a starý náhľad, zrušenie, čas, najnižšiu obťažnosť, objavy, nároky, profil a nemennosť ostatných slotov. Úplná ukážka v slote 2 využíva [samostatné trasy](lines7.json), výber a III-B a Hex-0 II. Opäť získala presne Aurora-0 pre rezervu, rovnako ako pred návratom. Zachovala oba susedné sloty a profil. Čistý prenos full mal 166 387 bajtov. Prešli aj samostatný profil, tri kampane a jednotlivý slot.

Vzorka meetingDone0 má v samples6 pracovné označenie MP75, pochádza zo spustenia odovzdaného MP79. Pri MP52, MP66, MP79 aj B09 sa overujú štyri rozsahy a opakovaný import. Cudzí slot, zmenený beh, porušený odtlačok, chýbajúci koniec, iné poradie výbavy, neúplný súbor a budúca verzia boli odmietnuté. Chybné záznamy sa skúšali aj s novým kontrolným súčtom. Po odmietnutí aj prerušení ostal pôvodný koreň rovnaký.

## Prvé neúspechy a opravy

- Kombinácia pôvodného content6 z MP79 bez BD a aktuálneho check-slot-story padla pri očakávanom 05a s prázdnym kurzorom. B11.14e už má podmienené volanie BD. Prevzatá ochrana a opakovaná skúška s KS bez hlasov prešli.
- Prvá skúška reči nesprávne očakávala dve rôzne ponuky na jednej trase. Reálna ponuka bola jedna. Z rovnakého potvrdeného stavu sa teraz oddelene overuje pád po take aj úspešné ack a jeho opakovanie. Okno ostáva obsadené aj po ďalšom pohybe. Pri chybe projekcie existujúceho denníka zostane celý pôvodný stav.
- Pri kontrole dočasnej II bol pôvodne vybraný identifikátor Hex-2. Správna karta Hex-0 je hex-zapis-do-knihy. Opravená kontrola porovnáva trvalú I, dočasnú II aj prípad skutočnej trvalej II. Pri skrátenej histórii sa navyše najprv overí posledný príkaz oproti poslednej hernej účtenke. Úplné prehratie platnej histórie ostalo povinné.
