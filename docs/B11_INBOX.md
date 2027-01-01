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
