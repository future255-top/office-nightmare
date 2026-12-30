# A4.9 · Dva súboje v súkromnej PWA v16.0

Aktuálna verzia je [v17.0](PWA_V17.md). Postup s výberom trojice a skúšobným menu uvedený nižšie patrí k staršej verzii.

## Vstupy do hry

V Chrome na šírku skontrolovať označenie v16.0. Pri aktualizácii nechať hru pripojenú na internet. Staré okná môžu do zatvorenia používať predchádzajúci balík. Netreba odinštalovať aplikáciu ani mazať dáta. Uloženie je miestne, v tom istom profile a na rovnakej adrese ako vo v15.0.

| Cesta na pôvodnej súkromnej adrese | Použitie |
|---|---|
| `/hra-16.html` | Menu, pokračovanie v kampani, nová hra cez druhý prológ. Pre Elixir ju zvoliť pri prvej záchrane a potom zaradiť do trojice. |
| `/boj-16.html?test=arena` | Skúšobné menu. Oba súboje, premena, obe porážky, všetky štyri sady kúziel a meranie. Všetky skúšky prebiehajú mimo uloženej kampane. |
| `/boj-16.html?test=hydra` | Excel Hydra od 80 HP, pôvodná trojica, po boji záchrana Elixir a voľba zostavy. |
| `/boj-16.html?test=keeper` | Deadline Keeper od 136 HP. V pauze sa dá začať s inou z dostupných štyroch trojíc. |
| `/boj-16.html?test=faza` | Ukončiť tretí ťah. Posledný podpis zasiahne ešte pôvodnou silou. Po ňom sa pri 51 HP ohlási Tlak termínu za 18 a Keeper prejde do druhej fázy. |
| `/boj-16.html?test=kuzla` | Tréning 16 kariet na dvoch úrovniach, štyroch pasívnych schopností a štyroch ulti. |
| `/boj-16.html?test=fps` | Približne 80 sekúnd, 39 akcií na dvoch bojiskách, obe porážky a premena. |

V skúšobnom menu vybrať Pád Hydry alebo Pád Keepera, potom Absolútnu hodnotu a ťuknúť na bossa. Skratky vznikajú prehratím platných ťahov z rovnakého rozdania. Súperom zostáva 7 alebo 6 HP. Pri obmedzenom pohybe sa prechody skrátia. Automatické meranie vždy zapína plný pohyb.

## Čo sa vykresľuje

- Hydra má Chybu vzorca, Trojitý výdych a Ochranu dát vrátane prerušenia. Pád R2 zachová krky, hlavy aj oporu končatín. Prechádza do pôvodného výberu odmeny.
- Keeper má vlastnú zasadačku, Tlak termínu, Nadčas a Posledný podpis. Oba ciferníky zrýchlia, postoj sa zmení a červená vlna prejde po podlahe. Hranicu 68 HP určuje súboj pri novom avíze. Nevzniká nový výpočet poškodenia. Pri porážke ciferník praskne, ručičky sa zastavia, ruka klesne a silueta zhasne. Po odohraní sa otvorí víťazstvo.
- Spoločné [časovanie a vykreslenie](../v2/live/encounter.mjs) používa uzavretý výsledok akcie. Osobitne sleduje trvanie kúzla, zásah, zmenu fázy a koniec porážky. Vyradení zostanú na podlahe aj v ďalšom ťahu. Prehranie nič neodpočítava druhýkrát. Obnovenie kampane pokračuje z už vyriešeného stavu.
- Pohyby a projektily využívajú [spoločné kotvy](A45B_ANIMACIE.md). Masky Elixir a štyroch pádov hrdinov sú spoločné pre obe arény. Rám hodín sa predkreslí v dvoch farbách. Text a pohyb si ponechávajú samostatné rozlíšenie.
- Ak živé plátno zlyhá, zostáva dostupné zjednodušené zobrazenie cez obrázky. Efekty bossov sú v ňom obmedzené. Pri strate plátna sa zachová rozohraná akcia. Nový zvuk, dialógy a dejové scény nepatria do tejto verzie.

## Kontrola vydania

Vo `v2` spustiť `npm test` a zostaviť `KEEP_ART=1 node live/build.mjs <kópia súkromnej PWA>` s existujúcim manifestom, ikonami a zdrojmi. Nasledujúce kontroly používajú výstupný adresár PWA.

- `node live/check-encounter.mjs <PWA>` prejde obe výhry, všetky zostavy, avízo pri 69, 68 a 67 HP, zásahy pri posunutí v X a Y, oheň a odraz na konci oboch súbojov.
- `node lab/a47/check.mjs <PWA>/combat14` overí kĺby, celistvosť a presunuté kotvy.
- `node live/check-party.mjs <PWA>`, `node live/check-space.mjs <PWA>/combat14`, `node live/check-hud.mjs <PWA>`, `node live/check-spells.mjs <PWA>` a `node live/check-images.mjs` pokrývajú postavy, dotyk, karty, prenos efektov a záložné zobrazenie.

Na fyzickom telefóne porovnať dva behy za rovnakých podmienok. Prvý bez zásahov, druhý so systémovou snímkou obrazovky. Zaznamenať priemer, hranicu pre 95 % intervalov, počet intervalov nad 50 ms a konkrétny efekt. Ak zasiahne náhradný časovač, výsledok je v krokoch za sekundu. Také meranie nepotvrdzuje počet skutočne zobrazených snímok. Overiť aj návrat z pozadia a pokračovanie po opätovnom spustení PWA.
