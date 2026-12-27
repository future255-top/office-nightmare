# Office Nightmares 2.0 – návrh animácií B1 (2.01.3c3c3a)

Stav: **B1 a B1.1-R1 výslovne SCHVÁLENÉ používateľom 27.12.2026**. Nejde o hotové 3D modely, finálne motion klipy, implementáciu ani test animácií. Vychádza z výslovne schváleného HUD A2 (16:9). Skutočná produkcia kostrových modelov GLB a rigov až v 2.03–2.04; do tej doby s neutrálnou technickou geometriou.

## Prvý storyboard (Hydra, 2 × 3 zábery)
- Chronos – útok `Súčet hodnôt` / matematický vizuálny jazyk: mierne pokrčenie kolien a krok, zhromaždenie červených čísel a znamienok, vystretie rúk a koncentrovaná stopa k cieľu, boss reaguje, návrat. Žiadne časové motívy. Civilný odev, mladšia tvár, plné vlasy, okuliare a brada.
- Aegis – `Validácia dát`, vybraný spojenec Ember: otočenie tela a predpríprava malej modrej dátovej mriežky, odovzdanie, priehľadný ochranný štít len na vybranom živom hrdinovi. Žiadne liečenie pri štíte. Ostatní hrdinovia nemenia pozíciu.
- Sekvencie sú ilustračné pózy, nie hotová animácia. Mená/koncepty a reálne hodnoty sa načítavajú z katalógu; ilustračné detaily v mockupe nie sú záväzné pre hodnoty. Generované malé HUD údaje, výber karty a počet/pozície HP sa môžu líšiť od skutočného enginu; schvaľuje sa princíp pohybu, nie tieto detaily.

## Druhý storyboard (Hydra + nový ťah, 2 × 3 zábery)
- `Chyba vzorca`: príprava (hlava/krk sa sklonia), Hydra sa nakloní k skutočnému cieľu, zelený sústredený výdych len na cieľ, reakcia podľa `damage` vrátane absorpcie, zotavenie. Pri `Trojitý výdych` budú zasiahnutí iba skutoční živí adresáti udalosti; `Kruhový odkaz` používa štít, nie výdych. Druhý boss má neskôr vlastnú schválenú animáciu.
- `turnEnded`: zostávajúce karty vizuálne odídu do odkladu. Po bossovej akcii a jej dôsledkoch `draw` rozloží len skutočne ťahané karty (0 až limit hry) po krátkych dráhach z balíka do stabilného tray, `turnStarted` dokončí stav nového ťahu. Samotné efekty kariet typu draw využívajú tú istú animáciu bez ukončenia ťahu. Pri terminálnom stave sa nič nedoťahuje.
- Kontinuita: pri všetkých sekvenciách stabilná aréna a HUD; prioritou je viditeľnosť všetkých živých aktérov a rozpoznateľný cieľ. Bez silného trasenia kamery, bez fullscreen zábleskov, bez animovania starého screenshotu.

## Predbežný časový návrh (upraviť podľa reálneho testu)
| Fáza | Trvanie |
|---|---:|
| Príprava a vyslanie útoku hrdinu | 0.35–0.55 s |
| Zásah, krátka reakcia a návrat | 0.25–0.40 s |
| Support gesto, prenos a štít/heal | 0.45–0.75 s |
| Boss telegraph a útok | 0.60–0.85 s |
| Reakcia na zásah | 0.20–0.30 s |
| Odklad a nové karty | 0.30–0.55 s podľa počtu |

## Integrácia po schválení (menšie podbloky)
1. 2.01.3c3c3b: presentation adaptér nad existujúcim `present(event, context)`; budúci rig adaptér, neutrálny proxy pohyb. `cardPlayed` → aktér/príprava, `damage`/ `shield`/ `heal` → cieľ/dôsledok; `bossAction` → boss; `turnEnded`/ `draw`/ `turnStarted` → karta a stav ťahu. Neprepočítavať damage v prezentácii. Zobrazovanie prechodného read modelu synchronizovať s udalosťami, nemeniť už commitnutý engine ani storage.
2. 2.01.3c3c3c: QA sekvencie, busy/lock vstupov, skip, reduced motion, timeout 2500 ms na udalosť, zrušenie pri pagehide/novom pokuse/WebGL loss, garantované upratanie transientných objektov. Žiadne extra damage ani duplicitná odmena; porovnať finálny read model a replay s okamžitým režimom. Myš, simulovaný dotyk, fallback a regresia.
3. Po schválení model sheets a skutočných modelov prepojiť animácie na rigy. Unikátne vizuály každého spellu a druhého bossa schvaľovať samostatne. Tento B1 schvaľuje iba smer týchto konkrétnych sekvencií.

Záloha pred dokumentačným checkpointom: `Office_Nightmares_v2_before_2.01.3c3c3a.tar.gz` (45 súborov; SHA256 ad8039e2190865dc14896979720d14d05d092e2f5a605da4a3bef88d39ed7f08); parent 5b35c4a3f38909b2a8d66a40ce5ee847880a95ee. Kód ponechaný; `npm test`: 78/78 PASS. Nejde o test nových animácií. Verejná 1.x nezmenená.

## Evidencia vizuálov B1 (27.12.2026)
Obidva storyboardy (1672 × 941 px) generované ako vizuálne návrhy a predložené priamo v chate; uložia sa v súkromnej Library používateľa. Nie sú produkčnými aktívami a nevkladajú sa do verejného repozitára.
- B1.1 CHRONOS • ÚTOK / AEGIS • PODPORA, SHA256 46361cf3dbd39c4b7783278f3534d920a766c8c15afdb936af96e58be1b46cd7.
- B1.2 HYDRA • ÚTOK A ZÁSAH / NOVÝ ŤAH • ŤAHANIE KARIET, SHA256 3d3baefa44944d0dc209ab0a674ec69859f82cd1b5ba1fd0f70942b2519b69b7.
V B1.2 sú v poslednom zábere ilustračné generované názvy a čísla kariet, ktoré nie sú novými kartami ani zmenou balansu. Finálne UI vždy čerpá z reálneho katalógu a stavu.

## Revízia B1.1-R1 – Ember pri prijatí ochrany (27.12.2026)
Používateľ upozornil na príliš otočenú hlavu Ember v spodnom pravom zábere B1.1. Predložený upravený jednotlivý záber v chate: Ember ostáva čelom k bossovi a prirodzene prijíma ochranu, bez otočenia hlavy ku kamere. SHA256 8c129bf1b5e5d3e3e190274fcefede33a9c02d33b9ab9d9da7c4151b919f4596. Ide len o revíziu pohybu; ilustračný HUD/štít nie sú finálne assety. Realistická anatómia pohybu je záväzná aj pri štylizovaných polygonálnych postavách: rotácie hlavy, krku, ramien, trupu a končatín musia byť prirodzene koordinované. Pri prijatí support kúzla sa príjemca iba jemne natočí/oznámi reakciu postojom, nemusí pozerať na sesielateľa ani kameru, kým čelí bossovi. Žiadne neprirodzené pretáčanie kĺbov, hlavy proti trupu alebo skokové zmeny póz; pri potrebe väčšej rotácie sa plynulo zapojí trup a chodidlá. Zachovať čitateľnosť súboja a pôvodný štýl. Používateľ výslovne schválil B1 vrátane B1.1-R1 27.12.2026.

## Technická implementácia 2.01.3c3c3b
Presentation adaptér a proxy integrácia implementované a otestované: 84/84 unit, Vite multi-entry build, 2/2 nové presentation browser, 5/5 battle UI + 5/5 kalibračné smoke, 2/2 celé kampane s prezentáciou PASS. [v2/PRESENTATION_BASELINE.md](v2/PRESENTATION_BASELINE.md). Nie sú to skutočné finálne rigy ani unikátne finálne spell efekty. Ďalší checkpoint 2.01.3c3c3c.
