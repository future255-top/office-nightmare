# A3.5b · Chronos v rôznych zostavách

30. 12. 2026 · Používateľ schválil [Veľkú uzávierku](A3_5_VELKA_UZAVIERKA.md) a požaduje rozmanité spôsoby čarovania. Preverené sú samostatné ukážky Chronosa. Živý klient a súkromné nasadenie ostali bez zmeny.

## Kto prispieva k ulti

Chronos použije spoločné nabitie. Prúdy znázorňujú bonus za karty zahrané v tomto ťahu. Spojencom neodčítajú HP ani energiu a nezopakujú ich útok.

| Kto pred ulti zahral kartu | Prúdy | Sila pred štítom |
|---|---|---|
| Nikto alebo iba Chronos | žiadny | 14 |
| Jeden spojenec, aj opakovane | iba od neho | 18 |
| Obaja spojenci | od každého jeden | 22 |

Pôvodná kresba A3.5 rozlišovala len Aegis a Ember. Pri inom ID by kreslila prúd z dlane Ember. [Nové prepojenie](simulations/a35-links.mjs) prečíta záznam o zahraných kartách v poradí herného tímu. Vyberie prispievateľov podľa ID a až potom priradí vstupy na ciferníku podľa rozostavenia zľava doprava. Poradie v súboji ani v uloženej hre sa nemení.

Zoznam prispievateľov platí od potvrdenia po koniec animácie. Zdroj lúča sa vzorkuje v každej snímke z aktuálnej pózy. Aegis a Ember používajú pôvodné body na dlaniach. Ďalšie postavy dodajú bod `channel` v súradniciach scény po zrkadlení, napríklad na predmete. Ak bod chýba, prúd sa vynechá. Bonus sa zachová a kresba si nepožičia cudziu ruku. Pre inú zostavu musí vykresľovanie dodať jej vlastné pózy, poradie na ploche a body kúziel.

## Ako odlíšiť kúzla

Pravidlo pre všetky ďalšie ukážky A3 platí aj bez viditeľného názvu alebo farby. Pred animáciou určiť, kde efekt vznikne, ako sa pohne a čo sa pri kontakte zmení. Nevytvárať automaticky rovnaký obrazec nad hlavou. Odstupňovanie účinku, zásah, spätný pohyb a návrat sa môžu riadiť spoločnými pravidlami.

Pracovné príklady, ktoré ešte vyžadujú vizuálne posúdenie

- **Aegis** môže pri Validácii dát rozvinúť kryštál z dlane do ochranných plôch okolo cieľa. Pri Údere štítom má váhu preniesť dopredu.
- **Ember** môže vyslať plameň švihom ruky a horenie ukázať priamo na zasiahnutom mieste.
- **Elixir** môže viesť liečenie z fľaštičky k zranenej postave.
- **Nox** môže kresliť stopu ostriami dýk. Pri podpore Chronosa stačí krátky záblesk na vlastnom predmete.

## Kontrola Chronosovej sady

| Platné použitie | Stabilný slot alebo udalosť | Návrh |
|---|---|---|
| Absolútna hodnota | `chrono-rez` | A3.1 R2, útok 8 alebo 10 |
| Požičaný čas | `chrono-posun` | A3.2, zaplať 1, vráť 2 alebo 3, ďalší ťah o 1 menej |
| Súčet hodnôt | `chrono-prepocet` | A3.3, útok 10 alebo 12, odpálenie horenia |
| Časová ozvena | `chrono-uzavierka` | A3.4, útok 8 alebo 10 a bonus najviac 5 |
| Veľká uzávierka | výber Chronosa v spoločnej ulti | A3.5, 6 nabitia a 2 energie |

Pozor pri integrácii. Slot `chrono-uzavierka` patrí odmenovej karte. Veľká uzávierka je samostatná akcia mimo balíka. Historické názvy Náhodná vzorka a Maticový súčin v klientovi sa pri tejto kontrole nemenili. Zvuky a uložené kampane vyžadujú vlastné overenie pri integrácii.

## Rozsah testov

- [Test prepojenia](simulations/a35-links-check.mjs) skúša 36 dvojíc z deviatich spojencov, 6 poradí herného tímu, 6 poradí na obrazovke a 8 kombinácií odohratých kariet. Spolu 10 368 prípadov vrátane situácie, keď sú obaja spojenci na jednej strane. Používa syntetické pohyblivé body. Nejde o odohraté kampane ani hotové grafické pózy desiatich hrdinov.
- Osobitne prešlo 24 kontrol nad tromi aktuálnymi tímami K2 s Chronosom vrátane Elixir po záchrane. Jestvujúce scény A3.5 zobrazujú iba Aegis, Chronosa a Ember. Ich 24 kontrolných JPEG a 3 WebP je po úprave zhodných po bajtoch so schválenými zábermi.
- [Kontrola sady](simulations/a35-chronos-check.mjs) overila štyri rozličné karty, oba stupne, oddelenú ulti a päť samostatných funkcií kresby v návrhoch. Prešli aj jednotlivé kontroly A3.1 R2 až A3.5 a 120 lokálnych testov klienta.
- Zostáva doplniť skutočné body a overiť prekrytia pri každej novej póze, zrkadlení a rozostavení. Farebné nastavenia pre postavy mimo záberov sú pracovné. Pri integrácii napojiť živé udalosti, odomknutia, zdroje, ciele, obmedzený pohyb a kontrolu výkonu na telefóne.

V priečinku `docs/simulations` použite prostredie [A3.5](A3_5_VELKA_UZAVIERKA.md).

```sh
node a35-links-check.mjs
node a35-chronos-check.mjs
node a35-check.mjs
node a35-film.mjs /tmp/office-a35b --preview
```
