# Office Nightmares 2.0 – ilustrovaná kartová hra

## Schválený plán z 31. 12. 2026

**Po [B7.9f](docs/AUDIT_21.md#b79f--výhra-vo-finále-a-uzavretie-kampane) pokračovať na `v2-3d` krokom [B8.1](BACKLOG.md#b8).** Q0.1 až [Q0.3](docs/AUDIT_21.md#kontrola-q03), B1.1–B1.2 a [B2.1–B2.3](docs/AUDIT_21.md#kontrola-b23) prešli kontrolou na vývojovej vetve. V simulátore sú opravené HP, kontrola siedmich záchran a údaje kariet podľa kampane. Hodnoty rezerv aj III ostávajú pracovné. [B3.1](docs/BALANS_2.0.md#b31) doplnil 10 pasívnych schopností a 10 ulti v simulátore. [B3.2](docs/BALANS_2.0.md#b32) preveril 45 dvojíc, 120 trojíc a výber pred Keeperom. [Audit](docs/AUDIT_21.md) · [Aktívne úlohy](BACKLOG.md#aktuálny-plán) · [Checkpoint](PROGRESS_2.0.md) · [História zmien](CHANGELOG.md)

**[B4 uzavretý](CURRENT_STATE.md#stav-po-b4).** Prevzatých desať [modelov B4.1](https://github.com/future255-top/office-nightmare/commit/4e36872aa58b55672e8992879be9c630c03a64ab) a 35 príbehových názvov. [B4.2](docs/AUDIT_21.md#porovnanie-ťahov-s-modelmi) overil Hydru a Keepera v 63 838 ťahoch. B3 a B4 majú spoločný výpočet konca ťahu. Pre bossov 3 až 10 zatiaľ chýbajú merania obťažnosti. Kompletnej kampani vrátane osobitných pravidiel a efektov počas hrania kariet sa venuje B7.

**[B5 prevzatý](docs/AUDIT_21.md#prevzatie-b5).** Všetkých 9 podblokov [0a6d8b6](https://github.com/future255-top/office-nightmare/commit/0a6d8b6a5dc18d58e76e0544c98098ed5e418301) je v simulátore. Počas integrácie sme zjednotili kontrolu pozícií pri výbere odmeny a štarte Keepera. Ceny 1/2/2, šetrenie a sprístupnenie III čakajú na merania. Kuchynka má schválený základ liečenie alebo vylepšenie kariet. Rozšírenia ostávajú otvorené.

**Práca v samostatných vetvách.** Druhý chat pokračuje v [B6](docs/simulations/b6/README.md) na `b6-fragments`. V [B6.1n](https://github.com/future255-top/office-nightmare/commit/61428d2738c2cf967f16a8410db99522b96fd5f6) overil aj Dashboard v kombinácii s fragmentmi Hydry a Keepera. V [B6.1o](https://github.com/future255-top/office-nightmare/commit/4220e2842549584124efa2ca445f7a7673c19abf) pribudla skúška fragmentu Inbox vo viacerých pozíciách. [B6.1p](https://github.com/future255-top/office-nightmare/commit/abf88e09223ed5cad20d7ba44a940eb72c012415) rozšírilo skúšky o Query. V [B6.2a](https://github.com/future255-top/office-nightmare/commit/208693d3be2e938b7ce13520654031745554e7a8) sú na samostatnej vetve prvé tri výzvy Hydry. V [B6.2b](https://github.com/future255-top/office-nightmare/commit/08976b5a7778f52cc21ed02ee2b50261e2c42d1d) pribudli tri výzvy Keepera a voľba ťahu pre energiu. Tri výzvy Inboxu v [B6.2c](https://github.com/future255-top/office-nightmare/commit/659e68a3156978cf81acf04fa566bb645617c5f6) sme overili v oddelenej kópii s výsledkami B7.2d. Na prevzatie čakáme do dokončenia celého B6. Po [prevzatí šiestich stratégií Hydry](docs/AUDIT_21.md#prevzatie-b8-pre-hydru) a [dávok D1 až D3](docs/AUDIT_21.md#prevzatie-dávok-b8) je prevzaté [B8.2b · využitie kariet a ulti](docs/AUDIT_21.md#prevzatie-b82b). Na 300 rozdaniach sme pôvodným bojovým systémom potvrdili 40 156 rozhodnutí. [B8.2c · načasovanie ulti na Hydre](docs/AUDIT_21.md#prevzatie-b82c) je prevzaté. V T1 až T3 sme odlíšili nabitie od použiteľnej príležitosti a zaznamenali, koľko bojov už vtedy končilo. B8.1 aj B8.2 zostávajú otvorené. Ďalšie súboje, experimentátora, odmeny a zranenia porovnať až so spoločnou kampaňou B6 a B7.

**Hlavný chat.** [B7.1a · prehratie Hydry](docs/AUDIT_21.md#b71a--prehratie-hydry) prešlo na 1 600 súbojoch a [B7.1b · vstup ku Keeperovi](docs/AUDIT_21.md#b71b--vstup-ku-keeperovi) na 36 580 kombináciách. [B7.1c](docs/AUDIT_21.md#b71c--keeper-s-pôvodnou-trojicou) preveril 6 300 bojov s Keeperom pre pôvodnú zostavu s kartou II. [B7.1d](docs/AUDIT_21.md#b71d--výmeny-proti-keeperovi) preveril všetkých osem výmen kariet v 5 600 bojoch. [B7.1e](docs/AUDIT_21.md#b71e--elixir-proti-keeperovi) preveril Elixir na každom z troch miest v 21 365 bojoch. [B7.1f](docs/AUDIT_21.md#b71f--opakovanie-keepera) overil 391 opakovaní a 567 výberov po prehre, aj samostatný návrat po remíze 47. [B7.2a](docs/AUDIT_21.md#b72a--vstup-do-tretieho-boja) overil 25 422 vstupov s druhou odmenou, prvou rukou a avízom Inbox Overlorda. [B7.2b](docs/AUDIT_21.md#b72b--prvý-cyklus-inbox-overlorda) overil úvodný cyklus, spam a odhadzovanie. [B7.2c1](docs/AUDIT_21.md#b72c1--hex-a-aurora) pridal do tretieho boja šesť základných kariet Hex a Aurory. [B7.2c2](docs/AUDIT_21.md#b72c2--volt-nexus-a-nox) doplnil deväť kariet Volt, Nexus a Nox. V prvom cykle sú tak dostupné všetky základné karty. [B7.2d](docs/AUDIT_21.md#b72d--celý-súboj-s-inbox-overlordom) overil celý tretí súboj. [B7.2e](docs/AUDIT_21.md#b72e--opakovanie-inboxu) overil opakovanie po prehre a remíze. [B7.2f](docs/AUDIT_21.md#b72f--výhra-nad-inboxom) spracuje tretiu výhru podľa poslednej bojujúcej trojice, obnoví zdravie a oslobodí ďalšieho hrdinu. [B7.2g](docs/AUDIT_21.md#b72g--prvá-kuchynka) ponúkne po tretej výhre oddych celej družiny alebo vylepšenie jednej oprávnenej karty na II. Obe voľby rešpektujú poradie nasledujúcej trojice. [B7.3a](docs/AUDIT_21.md#b73a--vstup-do-štvrtého-boja) prenesie potvrdenú voľbu v kuchynke do štvrtého boja. Zostava, zdravie a karty určia prvú ruku a avízo Dashboard Colossa. [B7.3b](docs/AUDIT_21.md#b73b--cielenie-na-kryštály-a-bossa) pri každom priamom zásahu prepočíta zdravie cieľa, štít a avízo. Prebytok po rozbití kryštálu sa neprenesie na bossa. [B7.3c](docs/AUDIT_21.md#b73c--prvý-cyklus-útokov) po troch odpovediach Dashboard Colossa zachová preživších, poradie kariet a stav kryštálov do štvrtej ruky. [B7.3d](docs/AUDIT_21.md#b73d--celý-súboj-s-dashboard-colossom) dokončí štvrtý súboj vrátane druhej fázy, odrazu a súčasného vyradenia oboch strán. [B7.3e](docs/AUDIT_21.md#b73e--opakovanie-štvrtého-boja) po remíze obnoví boj automaticky. Po prehre umožní návrat z menu aj výziev, zmenu zostavy a nový pokus. [B7.3f](docs/AUDIT_21.md#b73f--výhra-nad-dashboard-colossom) po výhre nad štvrtým bossom obnoví zdravie tímu, oslobodí štvrtého hrdinu a otvorí jednu voľbu odmeny. [B7.4a](docs/AUDIT_21.md#b74a--vstup-do-piateho-boja) po výbere odmeny a tímu rozdá prvú ruku proti Query Architectovi. INNER JOIN označí dvoch hrdinov s najvyšším aktuálnym zdravím. [B7.4b](docs/AUDIT_21.md#b74b--karty-proti-query-architectovi) prehrá všetkých 40 kariet a pri každej akcii zaznamená skutočnú stratu HP bossa. [B7.4c](docs/AUDIT_21.md#b74c--prvý-cyklus-query-architecta) vyhodnotí prvé tri odpovede Query Architecta a rozdá štvrtú ruku. [B7.4d](docs/AUDIT_21.md#b74d--celý-súboj-s-query-architectom) dokončí piaty súboj vrátane druhej fázy, výhry, prehry a remízy. [B7.4e](docs/AUDIT_21.md#b74e--opakovanie-piateho-boja) po prehre umožní opakovanie, zmenu zostavy alebo návrat cez menu a výzvy. Remíza hneď obnoví rovnaký boj. [B7.4f](docs/AUDIT_21.md#b74f--výhra-nad-query-architectom) po výhre nad Query Architectom obnoví zdravie tímu a oslobodí piateho hrdinu podľa trasy. [B7.5a](docs/AUDIT_21.md#b75a--vstup-do-šiesteho-boja) vyberie piatu odmenu, pripraví prvú ruku proti SAS Necromancerovi a určí cieľ Opakovaného výpočtu. [B7.5b](docs/AUDIT_21.md#b75b--karty-proti-sas-necromancerovi) započíta prirážku označenému hrdinovi a umožní zamerať útok aj na samostatný obnovený záznam. [B7.5c](docs/AUDIT_21.md#b75c--prvý-cyklus-sas-necromancera) prehrá prvých päť ťahov šiesteho boja vrátane makra, prirážky, spojenia účinkov a útoku Celkový súčet. [B7.5d](docs/AUDIT_21.md#b75d--celý-súboj-so-sas-necromancerom) prehrá šiesty boj až po výsledok vrátane druhej fázy a opakovaných cyklov. [B7.5e](docs/AUDIT_21.md#b75e--opakovanie-šiesteho-boja) po prehre v šiestom boji obnoví pôvodný pokus alebo prepočíta piatu odmenu pre zmenený tím. Remíza automaticky spustí rovnaké rozdanie. [B7.5f](docs/AUDIT_21.md#b75f--výhra-nad-sas-necromancerom) po šiestej výhre obnoví zdravie poslednej víťaznej trojice, oslobodí šiesteho hrdinu a otvorí druhú kuchynku. [B7.5g](docs/AUDIT_21.md#b75g--druhá-kuchynka) po šiestej výhre ponúkne oddych všetkých deviatich hrdinov alebo jedno oprávnené vylepšenie na II. [B7.6a](docs/AUDIT_21.md#b76a--vstup-do-siedmeho-boja) prenáša výber z druhej kuchynky do siedmeho boja a určí cieľ Tichého súhlasu. [B7.6b](docs/AUDIT_21.md#b76b--karty-proti-meeting-puppeteerovi) počíta jeden hlas za každého hrdinu, ktorý zahral kartu alebo ulti. Pri Povinnej účasti prepočítava poradie po každej akcii. [B7.6c](docs/AUDIT_21.md#b76c--prvý-cyklus-meeting-puppeteera) spája karty a ulti s hlasovaním, poradím útokov a úľavou za účasť. [B7.6d](docs/AUDIT_21.md#b76d--celý-súboj-s-meeting-puppeteerom) prehrá poradu až po výhru, prehru alebo remízu a ukáže dôsledok každej dostupnej akcie oproti ukončeniu ťahu. [B7.6e](docs/AUDIT_21.md#b76e--opakovanie-siedmeho-boja) po prehre obnoví siedmy boj, umožní zmeniť zostavu v rámci zaplatenej voľby a po remíze rovno zopakuje rozdanie. [B7.6f](docs/AUDIT_21.md#b76f--výhra-nad-meeting-puppeteerom) uzavrie siedmy boj, oslobodí posledného hrdinu a ponúkne odmenu podľa pokračujúcej zostavy. [B7.7a](docs/AUDIT_21.md#b77a--vstup-do-ôsmeho-boja) po siedmej záchrane pripraví odmenu, zostavu a prvú ruku proti Grand Auditorovi. [B7.7b](docs/AUDIT_21.md#b77b--karty-proti-grand-auditorovi) zapisuje do auditu jednu potvrdenú schopnosť za každú kartu alebo ulti. Zohľadní aj predchádzajúce dve schopnosti. [B7.7c](docs/AUDIT_21.md#b77c--prvý-cyklus-grand-auditora) prehrá všetky tri útoky auditu, odstránenie štítov a zosilnenie Záverečnej správy. [B7.7d](docs/AUDIT_21.md#b77d--celý-súboj-s-grand-auditorom) prehrá ôsmy boj až po výsledok a porovná dostupné akcie s okamžitým ukončením ťahu. [B7.7e](docs/AUDIT_21.md#b77e--opakovanie-ôsmeho-boja) po prehre umožní návrat k ôsmemu boju aj zmenu zostavy so siedmou odmenou. Remíza hneď spustí rovnaké rozdanie. [B7.7f](docs/AUDIT_21.md#b77f--výhra-nad-grand-auditorom) po ôsmej výhre prepočíta zdravie, zachová desať hrdinov a umožní vybrať ôsmu odmenu. [B7.8a](docs/AUDIT_21.md#b78a--vstup-do-deviateho-boja) po ôsmej výhre pripraví odmenu, zostavu a prvý Falošný odraz proti Hallucination Engine. [B7.8b](docs/AUDIT_21.md#b78b--karty-proti-hallucination-engine) vyžiada potvrdenie odrazu pred kartou a pri ďalších ťahoch zohľadní odolnosť a príplatok. [B7.8c](docs/AUDIT_21.md#b78c--prvý-cyklus-ilúzií) vyrieši Falošný odraz, Naučený vzorec aj Cenu ilúzie a pripraví štvrtý ťah. [B7.8d](docs/AUDIT_21.md#b78d--celý-súboj-s-hallucination-engine) prehrá celý deviaty boj vrátane druhej fázy, porovná karty po potvrdení odrazu a rozlíši tri výsledky. [B7.8e](docs/AUDIT_21.md#b78e--opakovanie-deviateho-boja) po prehre obnoví pôvodnú zostavu aj hádanku alebo prepočíta zmenu ôsmej odmeny. Remíza hneď otvorí ďalší pokus. [B7.8f](docs/AUDIT_21.md#b78f--výhra-nad-hallucination-engine) po deviatej výhre obnoví zdravie účastníkov a otvorí tretiu kuchynku. Ďalší hrdina už nepribudne. [B7.8g](docs/AUDIT_21.md#b78g--tretia-kuchynka) po deviatej výhre ponúkne oddych všetkých desiatich hrdinov alebo jedno oprávnené vylepšenie na II. [B7.9a](docs/AUDIT_21.md#b79a--vstup-do-finále) prenesie potvrdenú voľbu z tretej kuchynky do boja s Corporate Nightmare. [B7.9b](docs/AUDIT_21.md#b79b--karty-proti-corporate-nightmare) pri každej potvrdenej karte a ulti zmení avízo Ľudskej chyby podľa posledného aktéra. [B7.9c](docs/AUDIT_21.md#b79c--prvý-cyklus-finále) vyhodnotí Ľudskú chybu, Prepočet rizika a Ochranný protokol aj s horením a štítmi. [B7.9d](docs/AUDIT_21.md#b79d--celý-súboj-s-corporate-nightmare) pri prechode na 96 HP alebo menej otvorí Druhé dvere a po obrane začne nový cyklus Ľudskou chybou. [B7.9e](docs/AUDIT_21.md#b79e--opakovanie-finále) obnoví finále po remíze alebo prehre a pri výmene členov zachová druh voľby z tretej kuchynky. [B7.9f](docs/AUDIT_21.md#b79f--výhra-vo-finále-a-uzavretie-kampane) uzatvára kampaň po desiatom bossovi a zachová výsledok každej zo siedmich trás. Nasleduje [B8.1](BACKLOG.md#b8) pre krok „Párované meranie stratégií“. Po prevzatí B6 overiť spoločné uloženie ekonomiky, fragmentov a rozrobeného súboja.

Nasadená ostáva súkromná [v21.0](docs/PWA_V21.md) cez druhú odmenu. Schválenie tohto plánu nemení klienta. Na vetve `v2-3d` platí poradie **Q0 → B1–B8 → diskusia B8.5 → B9–B10 → potvrdenie mechaník → voľba štýlu → Q1–Q14 → pokračovanie kampane**. Staršie poradia a zrušená 3D výroba sú historické.

1. **Q0.** Zabezpečiť vstup, výsledok súboja a uloženie pred zásahmi do ekonomiky.
2. **B1–B8.** Prepočítať celý rozsah desiatich hrdinov a desiatich bossov, po malých overiteľných častiach. V simulátore bez grafickej výroby či nasadenia porovnať v21 s novými odmenami, zraneniami, výzvami a návratmi.
3. **[B8.5 · Herný dizajn a vyhodnotenie simulácií](docs/BALANS_2.0.md#b85--herný-dizajn-a-vyhodnotenie-simulácií).** Po výpočtoch zastaviť postup do B9. Spolu prejsť výsledky, počet ulti, [mapu odomykania](docs/BALANS_2.0.md#postupné-odomykanie-možností) a otázky pre hráčov. Dohodnúť varianty na porovnanie a zapísať rozhodnutia.
4. **B9–B10.** Porovnať vybrané varianty, overiť ich na nezávislých rozdaniach a znovu sa zastaviť na spoločné potvrdenie herných mechaník.
5. **[Q1.0 · voľba vizuálneho štýlu](docs/KVALITA_2.0.md#rozhodnutie-o-vizuálnom-štýle).** Po B10, prípadne ešte pred skorším zásahom do vzhľadu, sa zastaviť. Spolu s používateľom posúdiť polygonálny štýl aj iné návrhy. Výroba čaká na výslovné rozhodnutie o smere a rozsahu.
6. **Q1.1 až Q8.** Najprv originálne predlohy a zdieľané komponenty. Pripraviť ucelenú cestu od prvého otvorenia cez menu, výber Elixir, Hydru a Medzičas po Keepera.
7. **Q9–Q10.** Najprv skúška jednej záchrany s Elixir a nadväznosti do oboch častí Keepera. Ďalších šesť oslobodení vyrábať až po kontrole tejto cesty. Na všetkých siedmich vetvách overiť aj druhú záchranu.
8. **Q11–Q14.** Zladiť zvyšné rozhranie, zvuk, offline režim a výkon. Každú oblasť dostať samostatne aspoň na 9,5/10. Prvá kapitola sa po overení stane vzorom pre ďalšie. Až potom vyrábať 05 s tretím bossom podľa [plánu 19 častí](docs/8A_PLAN_SCEN.md).

### Poradie a odkazy

Kliknutím na číslo bloku sa otvorí kontrolný zoznam. Názov vedie na súvisiace pravidlá. Stav sa označuje v [backlogu](BACKLOG.md#aktuálny-plán).

| Blok | Čo pripraviť | Úlohy |
|---|---|---:|
| [Q0](BACKLOG.md#q0) | [Stabilita a obnova kampane](docs/AUDIT_21.md) | 3 |
| [B1](BACKLOG.md#b1) | [Desať hrdinov](docs/BALANS_2.0.md#hrdinovia) | 2 |
| [B2](BACKLOG.md#b2) | [Karty I–III](docs/BALANS_2.0.md#príklady-tretieho-stupňa) | 3 |
| [B3](BACKLOG.md#b3) | [Pasívne schopnosti, ulti a súhra](docs/BALANS_2.0.md#hrdinovia) | 2 |
| [B4](BACKLOG.md#b4) | [Desať bossov](docs/BALANS_2.0.md#bossovia) | 2 |
| [B5](BACKLOG.md#b5) | [Ekonomika Medzičasu](docs/BALANS_2.0.md#medzičas) | 3 |
| [B6](BACKLOG.md#b6) | [Fragmenty a 30 výziev](docs/BALANS_2.0.md#fragmenty-a-výzvy) | 2 |
| [B7](BACKLOG.md#b7) | [Simulátor celej kampane](docs/BALANS_2.0.md#overovanie) | 2 |
| [B8](BACKLOG.md#b8) | [Porovnanie stratégií](docs/BALANS_2.0.md#overovanie) | 2 |
| [B8.5](BACKLOG.md#b85) | [Spoločná diskusia o hrateľnosti](docs/BALANS_2.0.md#b85--herný-dizajn-a-vyhodnotenie-simulácií) | 1 |
| [B9](BACKLOG.md#b9) | [Vyváženie](docs/BALANS_2.0.md#overovanie) | 1 |
| [B10](BACKLOG.md#b10) | [Kontrola modelu](docs/BALANS_2.0.md#overovanie) | 1 |
| [Q1](BACKLOG.md#q1) | [Rozhodnutie o štýle](docs/KVALITA_2.0.md#rozhodnutie-o-vizuálnom-štýle) a [výtvarné predlohy](docs/KVALITA_2.0.md#q1-výtvarné-predlohy) | 2 |
| [Q2](BACKLOG.md#q2) | [Dizajnový systém](docs/KVALITA_2.0.md#q2-spoločný-vizuálny-katalóg) | 2 |
| [Q3](BACKLOG.md#q3) | [Úvod a živé menu](docs/KVALITA_2.0.md#q3-spustenie-a-menu) | 3 |
| [Q4](BACKLOG.md#q4) | [Réžia a prvá záchrana](docs/KVALITA_2.0.md#q4-od-filmu-k-rozhodnutiu) | 2 |
| [Q5](BACKLOG.md#q5) | [Hydra a prechod do boja](docs/KVALITA_2.0.md#q5-hydra) | 2 |
| [Q6](BACKLOG.md#q6) | [Súboje, náhľady a humor](docs/KVALITA_2.0.md#q6-čitateľnosť-súboja) | 3 |
| [Q7](BACKLOG.md#q7) | [Kontextový tutorial](docs/KVALITA_2.0.md#q7-výučba) | 1 |
| [Q8](BACKLOG.md#q8) | [Medzičas a porážka](docs/KVALITA_2.0.md#medzičas) | 3 |
| [Q9](BACKLOG.md#q9) | [Sedem nových oslobodení](docs/KVALITA_2.0.md#q9-sedem-oslobodení) | 2 |
| [Q10](BACKLOG.md#q10) | [Keeper 04a a 04b](docs/KVALITA_2.0.md#q10-deadline-keeper) | 2 |
| [Q11](BACKLOG.md#q11) | [Profily a Postup](docs/KVALITA_2.0.md#q11-postup-a-profily) | 1 |
| [Q12](BACKLOG.md#q12) | [Zvuk](docs/KVALITA_2.0.md#q12-až-q14-zvuk-výkon-a-vydanie) | 1 |
| [Q13](BACKLOG.md#q13) | [Výkon, Android a offline](docs/KVALITA_2.0.md#q12-až-q14-zvuk-výkon-a-vydanie) | 2 |
| [Q14](BACKLOG.md#q14) | [Výstupná kontrola](docs/KVALITA_2.0.md#kritériá-prijatia) | 2 |

### Podmienky postupu

- Oddeliť schválený návrh, implementáciu, výsledok testu a nasadenie. Nevyrábať celý backlog v jednom kroku.
- Pred zásahom záloha. Po podbloku testy a opakovaná kontrola v kontexte hry. Zapísať výsledok, neoverené miesta a ďalší krok. Pridať commit.
- Po poslednom overenom podbloku každého hlavného bloku priložiť [súhrn pre používateľa](AGENTS.md#súhrn-po-dokončení-hlavného-bloku) s tabuľkami, posunom oproti minulému stavu a ďalšou prácou.
- Zachovať existujúci engine, príbeh 8A, súkromie podkladov, poradie záchran v uloženiach a samostatný playtest 1.x. 01 a R6 sú podklady na porovnanie pri Q1.0. Samostatné návrhy neznamenajú schválenie nového štýlu.
- Rozsah B zahŕňa model všetkých 10 súbojov. Rozsah výroby Q sa sústredí na prvé dve kapitoly. Poradie nasadenia sa určí osobitne.

---

## Východisko 8A.2 a história

K 30. 12. 2026 je nasadená [súkromná v21.0](docs/PWA_V21.md). Prvé dve kapitoly majú filmy, mapu, uloženie, zostavy a archív. Po prechode na telefóne vyhodnotiť offline prehrávanie a pripomienky. Po Q14 sa kampaň vráti k časti 05 podľa [plánu 19 častí](docs/8A_PLAN_SCEN.md). Rozpracovať bojové sady šiestich postáv v zálohe samostatne. Bez zmeny poradia ešte neodohraných záchran v už uloženej kampani.

## Staršie poradie po v14.5

Predchádzajúci stav je v [súkromnej v20.0](docs/PWA_V20.md). Obe strany majú dlhšie bojové animácie. Rozpis zahŕňa karty, ulti a odmeny. Tlačidlo Pasívky vysvetľuje schopnosti tímu. Priama odmena po Hydre vychádza z hrdinov odomknutých pred záchranou. Opravené sú výrezy Keepera a príprava bojiska. Pred A5 preveriť plynulosť a návrat po snímke na telefóne.

### Poradie vývoja

| Krok | Blok | Čo pripravíme a overíme |
|---|---|---|
| 1 | Animácie hrdinov · A3 | [A3.10](docs/PWA_V15.md) je nasadený a schválený vrátane Veľkej uzávierky R2. Na telefóne ostáva meranie výkonu. |
| 2 | Animácie bossov · A4 | [Hydra A4.1](v2/lab/a41/README.md) je schválená. [Reakcie hrdinov A4.2](v2/lab/a42/README.md) sú schválené. Schválený je aj [pád Hydry A4.2b R2](v2/lab/a42b/README.md). Používateľ schválil [Keepera a zasadačku A4.3 R1](v2/lab/a43/README.md). [Tlak termínu A4.4 R1](v2/lab/a44/README.md) je schválený. Pri každom ďalšom návrhu použiť [spoločné pohyby a aktuálne kotvy A4.5b](docs/A45B_ANIMACIE.md). Používateľ schválil [Nadčas B A4.5 R1](v2/lab/a45/README.md). [A4.6 · Posledný podpis R1](v2/lab/a46/README.md) je schválený. [A4.9](docs/PWA_V16.md) obsahuje premenu, útoky a obe porážky. [A4.10](docs/PWA_V17.md) upravuje tempo a prechod k odmene. Ostáva meranie na telefóne. |
| 3 | Víťazstvo a odmeny · A5 | Na pád Hydry nadväzuje priama odmena v spodnom páse bez výberu zostavy. Po Keeperovi nasleduje výsledok dvoch súbojov. Overiť jednu voľbu odmeny, novú kartu alebo vylepšenie, prehru, opakovanie a uloženie. |
| 4 | Zvuk · A5 | Zladiť zvuky, hlasy a hudbu s pohybom, zásahmi, pauzou a návratom do menu. |
| 5 | Výkon a načítavanie · A6 | [Prvá časť prednačítania](BACKLOG.md#prednačítanie-súboja) je v hre od v18.0. [OPT.7](docs/PWA_V19.md) rozširuje prípravu o ďalšie kúzla počas nečinnosti. Zmerať na rovnakom zariadení prvé a opakované zoslanie, čas do prvého ťahu, pamäť a zotavenie po prerušení. Po doplnení zvukov zopakovať pre oboch bossov, rôzne zostavy, dlhé hranie a režim s obmedzeným pohybom. Cieľ v akcii je do 60 FPS pri zachovaní čitateľnosti a odozvy. |
| **5A** | **[Vizuál všetkých obrazoviek](BACKLOG.md#vizuál-všetkých-obrazoviek)** | Začať sekciami Hrdinovia a Mapa. Skontrolovať všetky ďalšie obrazovky, okná a prechody podľa schváleného menu R6 a bojiska R2.1. Úpravy schváliť a otestovať na mobile pred krokom 6. |
| 6 | Prvá kompletná verzia · I5 | Prejsť cestu od menu a prológu cez Hydru, odmenu, prvú záchranu a zmenu trojice až po Keepera. Overiť mapu, detaily hrdinov, všetky štyri trojice zo štyroch hrdinov, 16 kariet, uloženie a pokračovanie. Vyskúšať Chrome aj nainštalovanú PWA na Androide, celú obrazovku, dotyk a hranie bez siete. Vyhodnotiť spätnú väzbu pred rozšírením. |
| 7 | Ďalší hrdinovia · I6 | Po schválení prvej verzie postupne pripraviť Oracle, Hex, Auroru, Volt, Nexus a Nox. Pri každej postave prejsť návrh kariet, pasívnu schopnosť, ulti, ilustrácie, pózy, animácie, zvuky, zostavy a výkon. Umožniť všetkých sedem volieb [prvej záchrany](PROLOGUE_2.0.md). Poradie ďalších záchran bez duplicít ešte schváliť. |
| 8 | Kampaň · I6 | S novými hrdinami postupne dopĺňať [bossov 3 až 10](BOSSES.md), arény, vlastné útoky, povinnú animáciu porážky každého bossa, miesta pre príbehové scény, odmeny a mapu so skrytými ďalšími súpermi. Po 3., 6. a 9. bossovi zaradiť [kuchynku](docs/K2_9_KUCHYNKA.md) s voľbou medzi úplným uzdravením tímu a vylepšením jednej karty. Skontrolovať zranenia, návrat padlých, uloženie a dokončenie kampane. |
| **8A** | **[Príbehové scény v kampani](BACKLOG.md#príbehové-scény-v-kampani)** | [Scenár a dialógy](docs/8A_SCENAR_KAMPANE.md) sú schválené vrátane zmien po prvom návrhu. [Prológ V4 R4](PROLOGUE_2.0.md) ostáva bez zmien. Prvá záchrana má nové znenie iba v scenári. Výroba scén a prepojenie s kampaňou ostávajú otvorené. Do overenia všetkých siedmich záchran účinkujú za hrdinov iba Chronos, Aegis a Ember. |
| 9 | Finálne ladenie | Preveriť náročnosť, dostupné zostavy, všetky animácie, pamäť a prechody naprieč kampaňou. Overiť nadväznosť scén pri rôznom poradí záchran, preskočení a pokračovaní. Zopakovať testy po aktualizácii a bez siete. |
| 10 | Vydanie | Na priebežné hranie ponechať súkromnú PWA cez Chrome. Pre [Android](docs/ANDROID_APP_2.0.md) samostatne preveriť aktualizáciu testovacieho APK a zachovanie postupu. Pred prípadným vydaním cez Google Play skontrolovať práva ku grafike a zvukom, podpis a balík AAB. |

### Animácie hrdinov v kroku 1

- **Aegis.** Schválené sú štyri karty, Pamäť kryštálu a ulti Nedobytný archív. Zastupovanie II je zatiaľ iba v simulácii. Pri zapojení overiť aj iné zostavy a prechod do ďalšieho ťahu.
- **Ember.** Schválené sú štyri karty, Žeravé jadro a ulti Kolaps serverovne. Krycí oheň II je iba v skúšobnej ukážke. Pri zapojení overiť súhru s ostatnými kartami.
- **Elixir.** Posúdiť Prenos zostatku, Delenú dávku, Dvojité sérum, Automatickú obnovu, ulti Núdzová obnova a odozvu Druhej dávky v troch zostavách. Automatická obnova II je v simulácii. Skontrolovať pokrytie všetkých 16 kariet prvých štyroch hrdinov vrátane vylepšení. Elixir je prvá skúška štvrtej postavy. V kampani sa jej záchrana po Hydre viaže na hráčovu voľbu v prológu č. 2.

Rozšírenia I7 ako výbava, ďalšie režimy náročnosti, kombá a štatistiky ostávajú na samostatné rozhodnutie. Tento plán nemení pravidlá hry ani neschvaľuje nové nasadenie.

### Ako budeme postupovať pri každej zmene

Nový [typ efektu](docs/ANIMACIE_2.0.md) ukázať raz. Pri ďalších kartách a bossových útokoch ho znovu použiť podľa významu účinku. Zdroj, cieľ aj reakcia musia fungovať pri zmenenom rozostavení a po vyradení spojenca. Po schválení vzhľadu a zálohe zapojiť efekt do existujúcej hry. Otestovať obe úrovne, dotyky, zhodu účinku s animáciou aj bez nej a výkon. Po každom podbloku uložiť výsledky, otvorené body a commit na GitHub. Nasadenie súkromnej verzie riešiť osobitne po dohode.

## 2026-12-30 – A3.5c · Živý boj a súkromná PWA v14

Na pôvodnej súkromnej adrese je nasadená [PWA v14](docs/PWA_V14.md). Vstupy Súboj a Test FPS používajú rovnaké kreslenie a pravidlá. Nová hra zachováva prológ č. 2. Zostavenie pre v14 je v `v2/live`. Pôvodný profil zostáva dostupný cez `?classic=1`. Režim merania nezapisuje do kampane.

Ďalej preveriť meranie na reálnom Androide v Chrome aj po inštalácii. Zamerať sa na snímky nad 50 ms a návrat hudby do menu. Samostatne pripraviť Aegis a Validáciu dát, dotiahnuť efekty Ember, overiť výtvarnú podobu Keepera a ďalšie zostavy. Zatiaľ sú hrateľní dvaja bossovia s úvodnou trojicou.


## 2026-12-30 – A3.5b · Chronos v rôznych zostavách

Používateľ schválil [A3.5 · Veľká uzávierka](docs/A3_5_VELKA_UZAVIERKA.md). [Kontrola Chronosovej sady a zostáv](docs/A3_5B_ZOSTAVY.md) prešla v samostatných ukážkach. Pri pokračovaní A3 používať vlastné gesto a miesto vzniku pre každú schopnosť. Pri nových postavách overiť napojenie na príspevky Chronosovej ulti, počnúc vlastnými pózami Aegis. Výkon živého boja a integrácia zostávajú samostatné.

## 2026-12-30 – A3.5 · Chronos a Veľká uzávierka

Používateľ schválil [A3.4 · Časová ozvena](docs/A3_4_CASOVA_OZVENA.md). Samostatná ukážka [A3.5 · Veľká uzávierka](docs/A3_5_VELKA_UZAVIERKA.md) čaká na posúdenie. Chronos má schválené animácie troch štartovných kariet a odmeny. Po schválení ulti preveriť pokrytie celej sady a pripraviť Validáciu dát ako prvú ukážku Aegis. Integráciu a nasadenie riešiť samostatne.

## 2026-12-30 – A3.4 · Chronos a Časová ozvena

Používateľ schválil [A3.3 · Súčet hodnôt](docs/A3_3_SUCET_HODNOT.md). Samostatná ukážka [A3.4 · Časová ozvena](docs/A3_4_CASOVA_OZVENA.md) čaká na posúdenie. Chronos má schválené animácie troch štartovných kariet. Po posúdení odmeny nasleduje A3.5 · Veľká uzávierka podľa [K2.1](docs/K2_1_CHRONOS.md) a [K2.6](docs/K2_6_ULTI.md). Pripraviť dlhšie nabíjanie z okolia, zoslanie a zásah. Integrácia a nasadenie ostávajú oddelené.

## 2026-12-30 – A3.3 · Chronos a Súčet hodnôt

Schválená [A3.2 · Požičaný čas](docs/A3_2_POZICANY_CAS.md). Ukážka [A3.3](docs/A3_3_SUCET_HODNOT.md) uzatvára návrhy troch štartovných kariet Chronosa a čaká na schválenie. Ďalšia je odmena Časová ozvena z [K2.12d](docs/K2_12D_LADENIE.md). Samostatné ukážky sa zatiaľ neprenášajú do klienta.

## 2026-12-30 – A3.2 · Chronos a Požičaný čas

Po schválení [K2.12d](docs/K2_12D_LADENIE.md) vznikla samostatná ukážka [A3.2](docs/A3_2_POZICANY_CAS.md) pre úrovne I a II. Ďalší návrh po schválení je A3.3 · Súčet hodnôt. Odmenou Chronosa pre samostatnú animáciu je Časová ozvena. Pri budúcej integrácii preveriť možné rozloženia ruky aj zobrazenie dlhu. Prehrávanie videa nenahrádza meranie hry na zariadení.

## 2026-12-30 – Android aplikácia · schválená ikona R5/1

Používateľ výslovne schválil [ikonu Architekta R5 č. 1](docs/visuals/office-nightmares-icon-r5-1.png) a požiadal uložiť ju do GitHubu spolu s požiadavkou na Android aplikáciu. [Samostatný plán Android](docs/ANDROID_APP_2.0.md) počíta s Capacitorom, inštalovateľným APK na priame testovanie a neskôr AAB pre Google Play. Nejde o schválenie nasadenia ani zmenu herného klienta; zachovať aktuálne herné checkpointy a pauzu nasadenia.

## 2026-12-29 – K2.12d · Načasovanie a náročnosť po zranení

[K2.12d](docs/K2_12D_LADENIE.md) ukončuje aktuálne porovnanie štyroch hrdinov v simulátore. Pred prechodom na ilustrácie a animácie dotknutých kariet treba odsúhlasiť výsledný návrh. Po rozšírení ponuky bossov zopakovať test pri nízkych HP a skontrolovať nové interakcie. Bez zmeny náročnosti Hydry a Keepera.

## 2026-12-29 – K2.12c · Návrhy na výmenu piatich kariet

[K2.12c](docs/K2_12C_NAHRADY.md) porovnal alternatívy na oboch úrovniach. Pred animáciou dotknutých kariet vybrať mechaniky a preveriť náročnosť zranených zostáv aj tímu bez Aegis. Výsledky simulátora nie sú súhlasom so zmenou hry.

## 2026-12-29 – K2.12 · Užitočnosť a rozmanitosť kariet

Medzi návrh schopností a A3 zaradiť [K2.12](docs/K2_12_KONTROLA_KARIET.md). Najprv 16 súčasných kariet, potom každá ďalšia sada v porovnaní s celým zoznamom. Kontrolu všetkých desiatich hrdinov zopakovať pred finálnym vyvážením. Návrhy na výmenu riešiť pred animáciou dotknutej karty.

## 2026-12-29 – K2.11 · Požičaný čas I a II

[A3.1 R2](docs/A3_1_R2.md) schválená. Pre A3.2 uprednostniť po potvrdení pravidiel druhej karty [Požičaný čas](docs/K2_11_POZICANY_CAS.md). Zatiaľ overené iba v simulátore.

## 2026-12-29 – A3.1 · Chronos a Absolútna hodnota

[A3.1](docs/A3_1_ABSOLUTNA_HODNOTA.md) čaká na schválenie. Ďalšou navrhnutou kartou je Náhodná vzorka. Zapojenie do živého boja a nasadenie sú samostatné kroky.

## 2026-12-29 – K2.9 · Kuchynka a návrat padlých

[K2.9](docs/K2_9_KUCHYNKA.md) modeluje na desaťbossovej trase presne tri kuchynky po 3., 6. a 9. výhre nad novým bossom. Používateľ schválil následky pádu aj voľbu v kuchynke namiesto bežnej odmeny. Grafický návrh mapy, ostré ukladanie a vyváženie ďalších bossov zostávajú samostatné kroky. A3 patrí vlastným animáciám kariet.

## 2026-12-29 – K2.8 · Súhra kariet a bossov

K2.7 je schválený. [K2.8](docs/K2_8_KOMBINACIE.md) uzatvára internú kontrolu kariet, pasívok, ulti a odmien proti obom bossom. A3 začne samostatnou pohybovou ukážkou jednej karty. Navrhujeme Absolútnu hodnotu I a II. Zachovať R2.1, výsledok R2.2 a oddeliť schvaľovanie animácií od integrácie. Bez nasadenia.

## 2026-12-29 – K2.7 · Odmena po víťazstve

K2.6 je schválený. [K2.7](docs/K2_7_ODMENY.md) čaká na posúdenie. K2.8 preverí súhru kariet, pasívok, ulti a odmien s oboma bossmi. Zdieľané animácie kúziel zostávajú v A3, prechod z boja na víťaznú scénu v A5.

## 2026-12-29 – K2.6 · Pasívky a ulti

K2.5 je schválený. [K2.6](docs/K2_6_ULTI.md) čaká na posúdenie. Ďalší je K2.7 podľa víťazstva R2.2 s presným rozdielom hodnôt pri vylepšení a označením NEW pri novej karte. Potom K2.8 pre kontrolu kombinácií. Samostatné animácie kúziel zostávajú v A3.

## 2026-12-29 – K2.5 · Karty na bojisku

[K2.5](docs/K2_5_KARTY_NA_BOJISKU.md) obsahuje spoločné vizuály prvých štyroch schválených sád. Nasleduje K2.6 – pasívky a ulti, K2.7 – odmeny a výmeny, K2.8 – interná kontrola kombinácií. A3 začne samostatnými ukážkami pohybu jednotlivých kúziel. Bez nasadenia.

## 2026-12-29 – K2.4 · Elixir

Pri prechode do K2.5 bola schválená [sada Ember](docs/visuals/ember-k23-board.webp) aj [sada Elixir](docs/visuals/elixir-k24-board.webp). Prvá štvorica má 16 návrhov. Ďalšie sady riešiť podľa úloh hrdinov. Animácie A3 vyrábať iba pre schválené karty, samostatne od nasadenia.

## 2026-12-29 – K2.3 · Ember

Po schválení Aegis používateľ žiada pripraviť [Ember K2.3](docs/K2_3_EMBER.md) a Elixir K2.4 počas jedného kola. Každú sadu vyhodnotiť a uložiť samostatne. Obe ukázať naraz pred nasadením.

## 2026-12-29 – K2.2 · Aegis

Schválený [Chronos K2.1](docs/K2_1_CHRONOS.md) určuje spoločný vzhľad. [Aegis K2.2](docs/K2_2_AEGIS.md) má pripravené návrhy a interné testy. Po vizuálnom schválení pokračovať K2.3 Ember, potom K2.4 Elixir. Pre každú sadu posúdiť účinky, výmeny a odlíšiteľné pohyby. Samostatné animácie A3 a nasadenie zostávajú ďalšími krokmi.

## 2026-12-29 – K2.1 · Chronos a obnova zdravia

Rozhodnutia o piatich kartách, Keeperovi a obnove polovice straty HP sú uzatvorené. [K2.1 · Chronos](docs/K2_1_CHRONOS.md) má návrh kariet a interné testy. Nasleduje K2.2 Aegis a ďalšie sady po jednom hrdinovi. Na vizuálne posúdenie posielať najmä obrázky a ukážky pohybu. Výroba bojových animácií A3 a nasadenie sú osobitné kroky.

## 2026-12-29 – K1.6.1 · päť kariet a Keeper

Hráč rozhodol pre 5 kariet. [K1.6.1](docs/K1_6_1_KEEPER.md) presúva ladenie náročnosti na jednotlivých bossov. Používateľ schválil 136 HP a Posledný podpis pre Keepera. Obnova HP je potvrdená v K2.1. V ďalších súbojoch používať zrozumiteľné špeciálne akcie a avízo následkov. K2 a príprava finálnych animácií ostávajú samostatné kroky. Bez nasadenia.

## 2026-12-29 – K1.6 · vyváženie súbojov

[K1.5](docs/K1_5_ULTI_A_ODMENY.md) je schválené. [K1.6](docs/K1_6_VYVAZENIE.md) má výsledky simulácií a samostatný tréning pripravený pre hráčov. Nasleduje vyhodnotenie hrania, výber počtu kariet, liečenia a sily druhého bossa. K2 až po výbere mechaník, každá finálna karta používa vhodný spoločný efekt. Pauza nasadenia ostáva v platnosti.

## 2026-12-29 – K1.5 · pasívky, ultimátky a odmeny

[K1.5 · Pasívky, ulti a odmeny](docs/K1_5_ULTI_A_ODMENY.md) je pripravený na vyskúšanie. Schválený variant Nadčasu B ostáva základom testov druhého bossa. Nasleduje K1.6 s rôznymi veľkosťami ruky, zostavami a vplyvom odmeny. Obťažnosť merať aj podľa ceny chýb a strát hrdinov. K2 až po výbere mechaník. Bez nasadenia.

## 2026-12-29 – K1.1 · poradie kariet, pasívky, ulti a odmeny

[K1.1 · Kniha kúziel](docs/K1_1_KUZLA.md) je návrh v rámci K1. Záväzné je taktické poradie a vlastná ultimátka každého hrdinu. Poradie musí byť odvoditeľné z textu kariet a zámeru bossa. Pred K2 vybrať efekty a voľby postupu kampaňou, potom v rovnakých situáciách porovnať rôzne veľkosti ruky. Všetky konkrétne hodnoty čakajú na schválenie.

## 2026-12-29 – Schválené A0 a A1, plán kariet pre všetkých hrdinov

Používateľ schválil bojisko A0 a ukážku A1 s Chronosom a Excel Hydrou. Samostatná [ukážka A2](v2/lab/a2) je schválená. [K1 – možnosti kartového boja](docs/K1_MOZNOSTI.md) sú podkladom na diskusiu. Najprv vybrať mechaniky kariet, až potom rozhodnúť o veľkosti ruky (4, 5 alebo 6) a balíka. Všetkých 16 kariet zostáva testovacích. Bez nasadenia a zmien zvuku. [Plán kariet a animácií](docs/ANIMACIE_2.0.md#karty-vsetkych-hrdinov) vkladá po A2 bloky K1 a K2. Všetkých 16 kariet prototypu slúži iba na vyskúšanie hry. Používateľ zatiaľ finálne neschválil ani jednu z nich. V K1 možno nahradiť aj celý testovací katalóg. V A3 vybrať pre každú hrateľnú kartu opakovane použiteľný efekt.

1. **A2** – pokojový pohyb nezávislý od výberu kariet.
2. **K1** – navrhnúť a odsúhlasiť rozdelenie kariet medzi všetkých 10 hrdinov vrátane štartovných a získateľných kariet.
3. **K2** – po hrdinoch navrhnúť herné účinky, vylepšenia, vyváženie a priebeh animácie každej karty. Pred výrobou schváliť príslušnú sadu.
4. **A3** – pripraviť, predložiť a po schválení zapracovať animácie po typoch pohybu. Skontrolovať pokrytie každej sady a pred vydaním aj celého katalógu. A4 až A6 zachovávajú pôvodný rozsah.

## 2026-12-29 – Víťazstvo R2.2 a plán animácií
[Schválené odmeny R2.2](docs/visuals/vitazstvo-R2.2.png) nadväzujú na bojisko R2.1 bez zmeny mierky. Vylepšenia ukazujú pôvodnú a novú hodnotu, nové karty nesú NEW. [Plán A0 až A6](docs/ANIMACIE_2.0.md) čaká na realizáciu. Iba dokumentácia, zvuky a súkromná verzia 13 bez zmien. Nasadenie pozastavené.

## 2026-12-29 – Schválená šablóna všetkých súbojov
[Bojisko R2.1](docs/visuals/bojisko-R2.1.png) je finálna predloha R2 s kryštálom priamo v dlani Aegis. Nahrádza návrh R1. Nasadenie pozastavené na pokyn používateľa. Súkromný playtest zostáva vo verzii 13.

Pri každom bossovi zachovať väčšiu arénu, kompaktný spodný panel približne vo štvrtine výšky, menšie karty v jednom rade, ukazovatele životov, avízo útoku a tmavomodré tlačidlá so zlatým rámovaním podľa menu R6. Prostredie a boss sa menia podľa súboja. Kúzla ukotviť v dlaniach postáv.

## 2026-12-29 – P12.3 · Prológ č. 2 v súkromnej verzii 12
R2 je súčasťou novej hry. Ďalej otestovať Android a postupne doplniť zostávajúcich šesť bojových postáv.

**I4.R8** – schválené a nasadené vo v11, vrátane stabilnej mierky bojiska pri odmenách. Overiť výkon na Androide.

**Prioritná vizuálna revízia I4.R3 (29.12.2026):** používateľ neschválil efekty, víťazný panel a Hydra intent vo v10. I4.R3.0 – návrhy + tri pohybové štúdie predložené; po schválení I4.R3.1 Chronos, .2 Aegis, .3 Ember, .4 Hydra HUD, .5 odmeny, .6 vizuálne a funkčné testy/deploy. Ďalšie rozširovanie vizuálov až po tejto revízii. Samostatná vetva príbehu pokračuje nezávisle.

## Príbehová vetva P (29.12.2026)
Samostatné podbloky podľa [PROLOGUE_2.0.md](PROLOGUE_2.0.md): P1 scenár a P2 soundtrack schválené; P3 storyboard (najbližší story krok), P4–5 živý 2.5D prototyp, P6–9 produkčné zábery po dávkach, P10 synchronizácia, P11 regresie/integrácia, P12 príbehovka 02 a záchrana. Ďalšie hrdinské produkčné assety až podľa existujúceho MVP gate. I4.V4/I4.2a pokračujú nezávisle. Menu audio zachovať.

**28.12.2026: používateľ zrušil model-first a skutočný 3D smer.** Záväzný cieľ je posledný obraz boja s Excel Hydrou, Aegis/Chronos/Ember a piatimi ilustrovanými kartami. Presný vzhľad je dôležitejší než skutočná 3D geometria a pohyb postáv. Zachovať engine a existujúci postup. Staré 3D plány sú archivované na `backup/v2-before-illustrated-20261228`; ďalej ich nerealizovať.

## Aktívne bloky
| Blok | Úloha | Stav |
|---|---|---|
| I1 | Záloha, zmena smeru, Excel Hydra arena, 4 idle + 4 cast ilustrácie, 16 jedinečných kariet, 2D renderer a HUD podľa predlohy, hrateľná offline ukážka | implementované/testované; smer používateľom potvrdený |
| I1.1 / Blok 1 | Karty/HUD: konštantné veľkosti, 0–7, texty, samostatná cena a status, fullscreen, mobilný rail, iba landscape, samostatný privátny playtest | implementované/testované; fyzický Android a spätná väzba otvorené |
| I2 / Bloky 2–3 | Konzistentné kľúčové pózy hrdinov, jednotlivé kúzla, reakcie, HP stav, VFX (čísla/štít/oheň/heal), animácie | I2.3: 9 póz pre každého zo 4 hrdinov, 3.2 s ulti a tematické VFX; implementované/testované, ďalší I3 |
| I3 / Blok 4 | I3.1 Excel Hydra: oddelenie, 4 pózy, výdych a ochrana; I3.2 Deadline Keeper + rokovacia aréna | I3.1 implementované/testované, I3.2 otvorené |
| I4 | I4.1 menu R5; I4.1a R3 výber postáv, formácia a menu audio; I4.1b vzhľad menu, proporcie arény a štíty; I4.2 odmeny, mapa/detail/výsledky; I4.3 prechody | I4.1/I4.1a/b implementované, unit/build a browser PASS, používateľský retest otvorený; I4.2/I4.3 otvorené |
| I5 | Kompletný playtest 4 hrdinov/2 bossov, dotyk, reálne Android zariadenie, offline, balans iba po súhlase | otvorené |
| I6 | Po schválení MVP postupne ďalších 6 hrdinov, 8 bossov a karty | odložené |

## Vizuálna schvaľovacia brána I4.V (29.12.2026)
- I4.1c: technická menu audio korekcia nasadená. Štyri návrhy v `v2/design/drafts/I4.1c/` sú podklady na schválenie, nie aktívne herné assety.
- I4.1d/e: dokončené návrhy na vizuálne schválenie v `v2/design/drafts/I4.1d/`: bojové karty a iba intenzívne modré kruhy pod spojencami, nový víťazný panel s odmenami, tri 3,2 s animácie (Chronos R2 s príveskom vo všetkých 16 snímkach). Žiadna runtime implementácia. Starý ally square a Chronos R1 zamietnuté; ostatné návrhy následne výslovne schválené 29.12.2026.
- **29.12.2026 všetky aktuálne návrhy výslovne schválené.** I4.V1 R6 menu implementované/testované. I4.V2 jednotné rámy kariet implementované/testované (mobil a rank II retest otvorený). I4.V3 targeting a Hydra ward implementované/testované. I4.V4 Chronos/Aegis/Ember a I4.2a odmeny implementované/testované v managed Chromium; mobilný retest, Elixir polish a I4.2b ďalšie. Herné hodnoty, ceny a efekty z engine sa nemenia podľa makiet.

## Poradie najbližších podblokov po mobilnom playteste 29.12.2026
1. I4.1a/b – korekcie podľa používateľa: R3/formácia/hudba, zladenie R5 príručky, prirodzené proporcie a väčšia hĺbka arény a bossa, nový štítový efekt. Implementované, 105/105 unit + browser/offline QA; mobilný retest otvorený.
2. Po schválení I4.V dizajnu kariet: I4.2a – samostatný víťazný panel s reálne ilustrovanými odmenovými kartami (schválený R1): odomknutie alebo rank II, porovnanie numerického účinku, potvrdiť presne jednu voľbu.
3. I3.2 – Deadline Keeper: schválený vizuál, rokovacia aréna, 4 pózy, fázy/útoky a špeciálne efekty; reálny druhý súboj.
4. I4.2b – schválená mapa kampane R2, detaily hrdinov a ich karty, výhra/prehra/retry a dokončenie kampane. Zamknutí bossovia anonymní.
5. I4.3 – príbehový úvod a prechody; ucelený vizuálny a zvukový flow. Bez nových rozsiahlych mechaník.
6. I5 – komplet MVP 4 hrdinovia, 2 bossovia, 16 kariet, všetky 4 zostavy, odomknutie/upgrade a zachovanie progresu, fyzický Android, výkon, čitateľnosť, balans po spätnej väzbe a schválenie.
7. I6 – až po schválení MVP postupne ďalších 6 hrdinov a 8 bossov s vlastnými arénami, kartami a trojfázovými ulti. Najprv jedna postava/boss na podblok, ďalšie po testoch.
8. I7 – samostatný návrh rozšírených mechaník (kombá/pasíva, výbava a progres, obtiažnosti, príbeh/epilóg a štatistiky), po odsúhlasení. 1.x zostáva oddelená.

## Nemenné pravidlá
- Výhradne landscape (portrait gate, manuálne otočenie ak browser odmietne lock), 16:9, pohľad zozadu, boss veľký v centre, nočná kancelária, 3 hrdinovia, 5 kariet na prvý ťah, dramatické svetlo, polygonálna ilustrovaná 3D estetika. Vizuálnu podobnosť posudzovať proti používateľovej predlohe, nie proti starým modelom.
- Hrdinovia 4 v MVP, roly tank/fighter/support; 12 štartovných + 4 odomykateľné karty. Trojica do boja, 4 energia/ťah. Kartový engine, ciele, HP, odmeny, ranky, retry a izolovaný profil nezmenené. Podrobnosti GAMEPLAY_2.0.
- Všetky karty unikátna výtvarná ilustrácia a funkčný text; farby hrdinov konzistentné. Pri animáciách postačujú kvalitné kľúčové obrázky a samostatné efekty, nie povinný pohyb či stovky snímok.
- Pokračovať po malých blokoch a predložiť fungujúce výrezy, bez platených assetov a 3D modelovania. Vizuálne novinky schvaľovať podľa skutočného výstupu, ďalšie veľké bloky až po spätnej väzbe.
- Nemení sa verejná hra 1.x ani jej záloha. Vetva `v2-3d` ostáva názvom existujúcej 2.0 vetvy pre kontinuitu.
