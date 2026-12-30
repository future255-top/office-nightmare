# A4.3 · Deadline Keeper v zasadačke R1

Používateľ schválil samostatnú výtvarnú ukážku z 30. 12. 2026. Zobrazuje prvý ťah druhého súboja a pokojový postoj Keepera. [Schválená porážka Hydry R2](../a42b/README.md) uzatvára predchádzajúci súboj. V [súkromnej v15.0](../../../docs/PWA_V15.md) sa naďalej zobrazuje fialový ciferník. Nový vzhľad ani pohyb nie sú nasadené.

![Celé bojisko druhého súboja v R1](battle.webp)

## Čo sa zobrazuje

[Scéna](scene.mjs) nadväzuje na rozdanie 47, v ktorom Chronos porazí Hydru v šiestom ťahu. Pre túto ukážku je cieľom prvej záchrany Elixir. Z pôvodnej trojice zostávajú Aegis a Chronos. Po výmene Ember za Elixir a potvrdení odmeny Absolútna hodnota II rozdá [herný klient](../../live/combat.mjs) prvých päť kariet. Hrdinovia majú 31, 27 a 34 HP. Strážca má 136 HP. Avízo Tlak termínu ukazuje 15 bodov proti Elixir. V rámci tejto ukážky hráč nezahrá žiadnu kartu. Odmena aj zmena zostavy platia len v pamäti počas skúšky.

- [Keeper](keeper.mjs) stojí na hodinovom kruhu. Nohy zostávajú na mieste. Pri jemnom prenesení váhy sa pohne trup, hlava, ľavé predlaktie a dlaň. Vreckové hodinky sa kývajú zo závesu v pravej ruke. Hlava hrdinu v strede môže prekrývať časť cípu kabáta a jeho ruka časť topánky. Prsty sa pri úchope prekrývajú.
- [Hodiny](clock.mjs) používajú rovnaký čas pre kovový ciferník na hrudi aj svetlý vo vreckových hodinkách. Sekundové ručičky tikajú spoločne. Rozlomený jantárový oblúk, tri otáčajúce sa kolesá a prstence nad ľavou dlaňou sú samostatné vrstvy. Neskracujú ťah, nezvyšujú poškodenie a nemajú zvuk.
- [Zasadačka](room.mjs) má jemný pohyb dažďa iba za sklom, odraz topánok na podlahe a svetlo pozdĺž hodinového kruhu. Kamera, postavy, karty aj výber cieľa dotykom vychádzajú z R2.1. Výrezy nôh Aegis a Ember v tejto scéne už neobsahujú modrú podlahu spod Hydry.
- Pri obmedzenom pohybe sa zobrazí pevná poloha všetkých vrstiev. Priblížený záber bez hrdinov a rozhrania slúži iba na posúdenie detailov.

## Pôvod grafiky

Podľa [záznamu schválených predlôh](../../../BOSSES.md) sa pred prácou zhodovali všetky tri pôvodné kontrolné súčty. Súkromný koncept, šesť pohľadov aj pôvodná zasadačka ostali mimo repozitára. Novú samostatnú pózu podľa nich vytvoril ImageGen. [Bojisko R2.1](../../../docs/visuals/bojisko-R2.1.png) určilo výtvarný štýl. V repozitári sú iba odvodené herné textúry, kód skúšky a náhľad.

| Súbor | Rozmery | SHA-256 |
|---|---|---|
| Pôvodná priehľadná ilustrácia R1 | 1 254 × 1 254 | `f12c54d6a974b86177bdbd33b69d2309ea038118c6b95541b81f9b286ade3f4e` |
| [Keeper](keeper.webp) | 1 254 × 1 254 | `825497e28882317b9183fabf73d1b8471a507d8638109973bc9c8f2fe1d2e37f` |
| [Zasadačka pre boj](room.webp) | 1 672 × 621 | `2456e5ff4d480e8d425a96a3cd3dcff48b84525cd520f60b4da740d927dbbfe9` |
| [Náhľad bojiska](battle.webp) | 1 672 × 941 | `97cf8fa98239b49ca652067553fab1cadf01a001af452a7a63ccc296c35a4856` |

Pôvodný PNG postavy bol zakódovaný do WebP pomocou ImageMagick s voľbami `-define webp:method=6 -quality 96`. [Príprava textúry](prepare.mjs) premietne schválenú miestnosť do bojovej kamery. Vstupom je cesta k pôvodnému PNG, ktorého súčet sa overí ešte pred spracovaním. Na zopakovanie ukážky postačia priložené textúry.

## Skúšky a pokračovanie

[Kontrola](check.mjs) sleduje spojenie siluety od hrudníka po hlavu, lakeť, obe ruky, záves, hodinky a chodidlá na 480 snímkach bez pozadia a kúziel. Sleduje aj dĺžky úsekov ruky, ukotvenie topánok a súlad oboch hodín. V štyroch zostavách porovnáva 64 záberov s rovnakým pohľadom bez hrdinov. V 256 oblastiach tváre, ciferníkov a dlane skontrolovala prekrytie aj prijatie výberu útočnej karty na daných súradniciach. Ide o skúšku funkcie spracovania vstupu. Nezahŕňa fyzický telefón ani meranie jeho výkonu. Pri opakovanom vykreslení sa uložený priebeh nezmenil. Prešla kontrola nehybného režimu, 156 testov klienta a opakovaná skúška A4.2b.

Príkazy pre adresár `v2`. Použiť `combat14` z v15.0 alebo [prípravu podľa A4.2](../a42/README.md#overenie-a-zopakovanie). Premenná `OUT` je absolútna cesta k rodičovskému priečinku. Závislosti sú rovnaké ako pri A4.2.

```sh
npm test
node lab/a42b/check.mjs "$OUT/combat14"
node lab/a43/check.mjs "$OUT/combat14"
cd lab/a43
bash export.sh "$OUT/combat14" "$OUT/keeper"
```

[Export](export.sh) používa [spoločný záznam](film.mjs) pre dve osemsekundové videá pri 60 snímkach za sekundu. Celé bojisko má 1 600 × 900 bodov, samostatný detail 1 440 × 810 bodov. Snímka bojiska má 1 672 × 941 bodov. GIF opakuje prvých šesť sekúnd detailu a pri opakovaní sa ručičky vrátia na začiatok. Obe videá aj GIF prešli úplným dekódovaním. Prehľad všetkých 960 snímok videí prešiel vizuálnou kontrolou.

Prvé gesto a smerovanie Tlaku termínu zachytáva [A4.4](../a44/README.md). Pre hráčove útoky použiť pohyblivý bod `core` na hrudi, pri kúzlení ľavou rukou vychádzať z `palm`. Dnešné súradnice zástupného ciferníka v klientovi sa líšia. Osobitne vyriešiť zásah, Nadčas podľa energie, Posledný podpis, prechod do druhej fázy, porážku a napojenie na ostávajúce efekty. Zachovať [schválené hodnoty](../../../docs/K1_6_1_KEEPER.md). Pri integrácii overiť aj náhradné zobrazenie bez plátna, ukladanie a Android.
