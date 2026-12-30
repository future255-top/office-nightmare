# A4.10 · Office Nightmares v17.0

## Ako hrať

Na pôvodnej súkromnej adrese otvoriť `/hra-17.html` v Chrome na šírku. Pri prvom otvorení nechať zapnutý internet. Novú hru spúšťa hráč. Zostáva pôvodné miesto uloženia aj doterajší prológ. Staršie otvorené karty môžu do zatvorenia používať predchádzajúce vydanie.

Po páde Hydry nasleduje priamo schválený pás odmien. Ak hráč zachránil Elixir, jej karty nájde aj cez filter hrdinov. Kým odmenu nepotvrdí, môže výber zmeniť. Už potvrdená karta, balík a rozohraná druhá úroveň ostávajú zachované aj pri staršom uložení.

Pravidlo pre tento test pri výbere odmeny vychádza z dostupných zostáv K2.9. Ak môžu pokračovať pôvodní traja a bonus dostane jeden z nich, zostávajú v boji. Ak bonus dostane Elixir, nahradí padnutého hrdinu. Keď všetci prežili, odpočinie si hrdina s najnižším percentom HP pred liečením. Pri zhode rozhodne poradie v pôvodnej trojici. Ak niekto padol, platí pravidlo dostupného náhradníka a núdzovej pomoci. Každý ponúknutý príjemca môže nastúpiť s vybranou kartou.

Po Keeperovi alebo prehre sa výsledok zobrazí v priestore kariet. Meranie v boji je vpravo hore. Údaj „krokov/s“ označuje náhradný časovač alebo obrázkový režim. Meranie obnovovania plátna používa označenie FPS.

## Dĺžka a pohyb

[Spoločné časovanie](../v2/live/tempo.mjs) pracuje s už vyriešenou akciou. Predlžuje prípravu, rozvinutie efektu a dozvuk. Pri kontakte zachová pôvodnú rýchlosť. Pohyb voľných iskier, rotácie, plamene, dýchanie aj hodiny majú vlastné tempo. Ruka a cieľ sa pri vypustení a zásahu vyhodnotia v príslušnej póze. Preskočená snímka ani návrat z pauzy nespustia ďalší zásah.

| Udalosť | v16.0 | v17.0 |
|---|---:|---:|
| Aegis · ulti | 3,54 s | 7,08 s |
| Chronos · ulti | 3,20 s | 6,40 s |
| Ember · ulti | 3,73 s | 7,46 s |
| Elixir · ulti | 3,956 s | 7,912 s |
| Pád Hydry od smrtiaceho zásahu | 3,75 s | 7,50 s |
| Zmena fázy Keepera | 1,62 s | 3,24 s |
| Pád Keepera | 2,86 s | 5,72 s |
| Všetkých 39 akcií kontrolného súboja bez prestávok | 72,50 s | 145,00 s |

Všetky tri odpovede každého bossa sa počítajú z konkrétneho útoku vrátane horenia, odrazu a obnovy. Čas posledného kúzla sa s pádom čiastočne prekrýva. Obmedzený pohyb si zachováva krátke zobrazenie 0,14 s. Pauza, skrytá karta a načítavanie záložných snímok nemíňajú čas kúzla.

## Výkon

Pripravený obrázok obsahuje iba jednotlivé zásuvky servera, plamene a iskry. [Zostavenie](../v2/live/bake-fire.mjs) ich vypočíta pred vydaním. Pred bojom ich prehliadač načíta spolu s ostatnou grafikou. Geometria a pohyb častíc zostali relatívne k zdroju a cieľu. Bez obrázka vie pôvodný výpočet pokračovať. Viaceré úseky rovnakej farby sa kreslia spoločne. Pri zásahu a oboch dávkach horenia sa aktualizuje len dotknutá časť rozhrania, pokiaľ sa ruka, stav hrdinov a výber nezmenili. Staršie otvorené karty majú dostupné pôvodné atlasové súbory.

Pri porovnaní 152 zhodných časových bodov na pohyblivom plátne 1 116 × 628 klesol maximálny súčet volaní `fill`, `stroke` a `drawImage` v snímke z 2 839 na 556 a medián z 1 242 na 443. V kontrolnom behu vrátane načítania pixelov bol medián času snímky 40,06 ms a 34,43 ms. Počet volaní zachytáva iba tieto tri operácie. Meranie cez Node a Skia nepredpovedá snímkovú frekvenciu telefónu. Na zariadení zostáva overiť prvé zoslanie, ďalší súboj a návrat po snímke obrazovky.

## Overenie

Z priečinka `v2` spustiť `npm test` a `KEEP_ART=1 node live/build.mjs <kópia súkromnej distribúcie>`. Na test výkonu použiť `node live/check-fire.mjs <distribúcia>`. Pre porovnanie je možné pridať druhý argument s cestou k príslušnému staršiemu adresáru `v2` a použiť jeho distribúciu. Ďalšie kontroly sú v `live/check-*.mjs`.

- Prešlo 170 testov, 173 780 prechodov v 46 278 stavoch, 1 358 kontrol obrázkového režimu a 15 054 skúšobných zoslaní so 76 klipmi. Zostavenie overilo zhodu 82 strán so všetkými 2 951 neprázdnymi snímkami.
- Kontroly kreslenia prešli 893 snímok hrdinov, 73 volieb cieľa, 213 prechodov cez odmeny, 170 snímok presunutých kotiev a 154 snímok súbojov vrátane 10 odpovedí, premeny a dvoch porážok. Kontrola rozhrania potvrdila nulové prekreslenia ruky pri výbuchu a zásobách ohňa.
- V Chrome v skúšobnom režime prebehli pád Hydry, priama voľba Prenosu zostatku II pre Elixir, balík 9/9, vstup k živému Keeperovi, samostatné zoslanie Kolapsu serverovne (80 → 68 HP, horenie 4 + 4), pád Keepera a návrat do menu. Hudba sa dala zapnúť v menu. Pôvodný uložený postup sa testom nemenil.
- Vstup `/boj-17.html?test=ember` predvolí ulti na skúšku ťuknutím na bossa. Parametre `pad-hydry`, `pad-keepera`, `faza`, `hydra`, `keeper`, `kuzla` a `fps` sú oddelené od kampane. Test FPS trvá približne 2 minúty a 31 sekúnd vrátane prestávok, podľa výkonu aj dlhšie.
- Simulácia režimu bez siete overila 248 položiek vydania `v17.0-3c017b40aa87cc`. Nasadená súkromná revízia je `12e8a5acb832`. Predchádzajúca revízia `b805d8a817c4` ostala zachovaná. Verejný playtest 1.x a samostatný návrh príbehu R4 ostávajú oddelené.
