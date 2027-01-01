# B11.6 · Inbox Overlord

## B11.6a · Od druhej odmeny po prvé avízo

V [novej kampani](../v2/campaign/path.mjs) ostáva starý koniec po druhej odmene ako bod na výber zostavy. Z tohto miesta pokračuje iba kampaň so zapnutými pravidlami D5, V3 a novými odmenami. [Príprava](../v2/campaign/inbox-opening.mjs) používa trvalé identity a skutočné poradie víťazného tímu.

1. `inboxTeams(p)` vráti povolené trojice. Z piatich dostupných hrdinov treba pri výbere vynechať tých, ktorí padli u Keepera. Staršie zranenie obmedzí HP, samo osebe nebráni výberu.
2. `previewInbox(p, team, inactive)` skontroluje poradie, životy, tri vybavené karty na osobu a vplyv zmeny na známe kombinácie. Výber ešte neobsahuje náhodné rozdanie. Mapa neaktívnych kariet používa ID hrdinu a kľúč karty.
3. `confirmInbox(storage, p, team, inactive)` uloží výber aj fázu `inboxOpening` v jednom zápise. Staršia obrazovka s výberom nesmie vrátiť potvrdenú kampaň pred rozhodnutie.
4. `inboxEntry(p)` po potvrdení pripraví päť kariet v ruke, štyri v zásobe, 4 energie, 0 nabitia a avízo Duplicitných správ. Zostava, výbava, úrovne a vstup pre generátor stačia na opätovné zostavenie rovnakého otvorenia.

| Zmluva | HP Inboxu | Zásah pred blokom |
|---|---:|---:|
| Home Office | 130 | 12 |
| Pracovný deň | 144 | 14 |
| Nadčasy | 148 | 15 |

Vývojová cesta zatiaľ končí pred prvou hráčskou akciou. V ďalšom kroku prepojiť rozhodnutia o spame, zmeny avíza po zahraní kariet a odpoveď bossa cez spoločné pravidlá B3 a B4. Pri Nadčasoch použiť maximum zmluvy aj pri odpovedi. Zachovať pôvodný limit 144 pre staré záznamy. V tomto otvorení sa nevybavuje fragment z výziev.

## Overenie

Na rozdaní 47 prešli tri kontrolné priebehy cez oboch bossov so všetkými siedmimi prvými záchranami. Pri troch preživších bolo pre každú trasu otestovaných desať trojíc. Spolu 210 technických prechodov. V 70 prípadoch na Pracovnom dni sa porovnával stav hrdinov, ruka, poradie zásoby, stav generátora a prvé avízo s modelom D5. Samostatný priebeh s dvomi vyradenými overil jedinú povolenú trojicu. Bez merania na telefóne.

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test v2/campaign/test-*.mjs
node v2/campaign/test.mjs
node --test docs/simulations/b4/inbox.test.mjs
node --test docs/simulations/b8-campaign/*.test.mjs
node v2/campaign/build-recipes.mjs --check
node v2/campaign/build-mastery.mjs --check
```

## B11.6b1 · Spoločný výpočet útokov a kariet

Po poslednom bode B11.6a preberajú súboj [pravidlá Inboxu](../v2/live/inbox-rules.mjs). Profil používa spoločné [akcie B7](simulations/b7-inbox-actions.mjs) aj pri ukončení ťahu. Pôvodný simulátor si ponecháva maximum 144, klient používa maximum svojej zmluvy. Hranica druhej fázy je stále 72 na začiatku ťahu. Oslabenie a zaokrúhlenie sa uplatnia pred štítom. Smrteľné horenie zruší útok aj ďalšiu vlnu.

- Po Duplicitných správach zaberie spam jedno alebo dve miesta. Odhodenie rovnako veľkej časti pôvodnej ruky je voliteľné. Každá ponechaná správa pridá 3 k plošnému zásahu. Prvá karta či ulti uzavrie voľbu.
- Hlásenie o incidente si pamätá pôvodné rozdanie. Odhodenie jednej oprávnenej karty zníži silu o 5. Alternatívny útok 3a sleduje najvyšší súčet HP a štítu, pri zmene štítov sa jeho cieľ môže presunúť. Pri 3a nie je možné zaplatiť kartou.
- Hráč pred odpoveďou vidí prepočítané avízo. Náhodná voľba alternatívy aj prípadné presmerovanie sa vykonajú iba raz pri otvorení ťahu.

[Testy prvého cyklu](../v2/campaign/test-inbox-rules.mjs) overujú 210 priebehov bez hrania kariet po otvorenie štvrtého ťahu. Z ich jednotlivých pozícií sa vetvia samostatné skúšky kariet a odpovedí. Na každej zmluve pokrývajú 30 základných kariet a 10 ulti s pripraveným nabitím. Sú to technické skúšky pravidiel, bez hodnotenia úspešnosti hráčov.

## B11.6b2 · Celý súboj a kombinácie V3

[Prehratie akcií](../v2/live/inbox-combat.mjs) používa [spoločné účinky kombinácií](simulations/b8-campaign/combo-effects.mjs). Historický simulátor naďalej načítava svoje tabuľky pri štarte. Klient berie iba vygenerovaný katalóg a rozhodnutia hráča. V3 vracia najviac dve energie za ťah. Prvá tajná trojica v súboji má vlastný účinok bez ďalšej energie. Výsledok obsahuje iba dokončené objavy. Zásoba sa odhaľuje iba v rozsahu schopnosti.

[Testy súboja](../v2/campaign/test-inbox-combat.mjs) na rozdaní 47 prehrali tri víťazné postupy od prvého súboja a tri prehry pri vynechávaní ťahov. Každý prefix víťazného záznamu prešiel prevodom cez JSON a porovnaním s priebežným výpočtom. Ďalších 85 riadených situácií skontrolovalo napojenie všetkých postupov do ďalšej ruky vrátane odložených účinkov. Používajú aj dočasne doplnenú energiu a zostavy z neskorších bojov. Kontrola zhody spoločného kódu nevypovedá o tom, koľko týchto kombinácií možno odohrať pri treťom bossovi.

## B11.6c · Uloženie a tretia záchrana

Vstupom pre vývojového klienta je [path.mjs](../v2/campaign/path.mjs). Funkcia `currentInbox(p)` rekonštruuje stav z potvrdenej úvodnej voľby a záznamu rozhodnutí verzie 1. Pri zmene pravidiel zachovať starý výpočet alebo záznam verziovať. Odovzdávať iba potvrdené ťahy cez `commitInbox(storage, p, move)`. Zmena je dostupná až po úspešnom zápise. Pri výsledku `null` obnoviť poslednú platnú pozíciu. Uloženie zostáva súčasťou vývojového slotu v21.

- Záznam obsahuje karty s ich cieľom, ulti, odhodenie, ukončenie ťahu a opakovanie. Obnova z neho odvodí aj oheň, štíty, náhodný stav, zostávajúci spam a odložené kombinácie. Po remíze sa automaticky vráti rovnaké rozdanie. Objavy zostávajú.
- Výber po prehre sprístupňuje `retryOptions(p)`. Zmenenú zostavu a kartu možno overiť pred rozdaním cez `retryOptions(p, team, inactive)`. Potvrdenie má tvar `['retry', team, inactive, help]`. Pomoc je dobrovoľná podľa [B9.1](simulations/b8-campaign/DISKUSIA.md). Možnosti sú `'none'`, `'hp'` podľa zmluvy, `'energy'` pre +1 v oboch prvých ťahoch alebo `['card', key]` na jednu vybavenú kartu medzi piatimi. Pri výbere sa neukazuje budúca ruka. Výbava aj pomoc sa viažu na aktuálny pokus.
- Po výhre nastane fáza `free3`. Funkcia `inboxVictory(p)` overí víťaznú zostavu a tretiu záchranu. Životy, účasť a odomknutia sa počítajú z víťazného pokusu. Pri treťom víťazstve nepribudne platené vylepšenie.

[Kontroly zápisu](../v2/campaign/test-inbox-path.mjs) zahŕňajú 21 prechodov do tretej záchrany, zmenu zostavy po prehre, výpadok úložiska pri víťazstve, stratený primárny zápis, oneskorený vstup, neplatnú históriu a súčasné vyradenie oboch strán skutočným odrazom Aegis. Zatiaľ bez prehliadača a merania na zariadení.
