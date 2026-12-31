# B4.1 · Postup modelovania bossov

## 31. 12. 2026 · B4.1 · Záverečný audit a odovzdanie

**Všetkých desať modelov je pripravených na prevzatie.** [Odovzdanie hlavnému agentovi](ODOVZDANIE.md) obsahuje príkazy, rozdiely oproti v21, vstupy jednotlivých bossov a otvorené úlohy. Zmeny zostávajú na `b4-bosses`. Spoločné uzavretie B4.1 po prevzatí patrí hlavnému agentovi.

Prešlo 181 miestnych testov B4 a 36 testov B1 a B2. S modulmi hlavného agenta v pamäti prešlo spolu 295 testov a samostatne aj kampaň. V 63 838 porovnaných ťahoch Hydry a Keepera sa po použití názvov v21 zhodovali všetky kontrolované výstupy. [Úvodné situácie s B3](PROGRESS_2.0.md#audit) preverili 59 040 kombinácií. Obťažnosť bossov 3 až 10 zatiaľ čaká na meranie.

Pri porovnaní s pôvodnou kampaňou použi `docs/simulations/b4/v21`. Pri práci s príbehom používaj [schválené názvy](PROGRESS.md#nazvy).

<a id="nazvy"></a>

## 31. 12. 2026 · B4.1j.1 · Názvy schopností podľa príbehu

**Ľudská chyba** je Architektov verdikt nad posledným hrdinom, ktorý konal. **Chyba modelu** je jeho vlastný omyl pri Druhých dverách. Vie, že Ember prešla prahom. Z toho vyvodí, že na druhej strane už nikto nemôže byť. Chronos sa tentoraz pozrie cez sklo.

V modeloch sa zmenilo 20 z 35 názvov. Tabuľka uvádza poradie bežných avíz a osobitne uvádza zmenu fázy alebo jednorazovú voľbu. Odkazy vedú na príslušné scény.

| Boss | Názvy v B4 | Súvis s príbehom a účinkom |
|---|---|---|
| [Excel Hydra](../../8A_SCENAR_KAMPANE.md#1-the-excel-hydra) | Chyba vzorca · Trojité hodnotenie · Ochrana dát | Tri hlavy posudzujú užitočnosť, potrebu pomoci a osobné väzby. Pri spoločnom hodnotení zasiahnu celý tím. |
| [Deadline Keeper](../../8A_SCENAR_KAMPANE.md#2-the-deadline-keeper) | Tlak termínu · Nadčas · Časová pečiatka | Pečiatku získa posledný aktívny hrdina. Aj panel pri dverách si pamätá posledný prechod. |
| [Inbox Overlord](../../8A_SCENAR_KAMPANE.md#3-the-inbox-overlord) | Duplicitné správy · Odpovedať všetkým · Hlásenie o incidente | Znova a znova sa šíri rovnaký úryvok záznamu. Správy zaplnia ruku, hlásenie označí jediného hrdinu. |
| [Dashboard Colossus](../../8A_SCENAR_KAMPANE.md#4-the-dashboard-colossus) | Filter ohrozených · Miera rizika · Obnova dát / Prerušený vzťah | Systém ráta každého slobodného človeka medzi ohrozených. Filter vyberie jedného, miera zasiahne všetkých. Prerušený vzťah v druhej fáze potlačí bonus spolupráce. |
| [Query Architect](../../8A_SCENAR_KAMPANE.md#5-the-query-architect) | INNER JOIN · DELETE · ROLLBACK | Správca dopytov spája záznamy, vyraďuje výnimky a obnovuje pôvodný stav. V boji spojí dve obete, odloží kartu a pokúsi sa vrátiť stratené HP. |
| [SAS Necromancer](../../8A_SCENAR_KAMPANE.md#6-the-sas-necromancer) | Opakovaný výpočet · Chýbajúca hodnota · Spojenie tabuliek · Obnovené záznamy · Celkový súčet | Pri opakovaní rána chýba spomienka na chybu. Z archívu sa vracajú záznamy v podobe prisluhovačov. Každý živý pridá 6 k poslednému zásahu. |
| [Meeting Puppeteer](../../8A_SCENAR_KAMPANE.md#7-the-meeting-puppeteer) | Tichý súhlas · Povinná účasť · Zamietnutá námietka | Chýbajúci hlas sa počíta ako súhlas. Ak tím nezíska dosť hlasov, zamietnutie príde ešte pred kontrolou účasti. |
| [Grand Auditor](../../8A_SCENAR_KAMPANE.md#8-the-grand-auditor) | Záznam o pochybení · Nedostatok dôkazov · Záverečná správa | Opakovania zostanú v knihe. Tri rôzne schopnosti ochránia štíty. Správa spočíta pochybenia za celý cyklus. |
| [Hallucination Engine](../../8A_SCENAR_KAMPANE.md#9-the-hallucination-engine) | Falošný odraz · Naučený vzorec · Cena ilúzie. Zmena fázy ⇒ Dvojitá projekcia | Oracle odhalí ilúziu podľa hodín. Model sa naučí opakované útoky, zdraží prvú kartu a v druhej fáze dokáže premietnuť až dve kópie. |
| [Corporate Nightmare](../../8A_SCENAR_KAMPANE.md#10-the-corporate-nightmare) | Ľudská chyba · Prepočet rizika · Ochranný protokol. Pri druhých dverách ⇒ Chyba modelu | Architekt označí človeka a ďalej sa riadi záznamom aj pri presmerovaní útoku. Pri dverách hráč posúdi aktuálny stav tímu a zvolí obranu. |

[Porovnanie s pôvodnými názvami a skúšky](PROGRESS_2.0.md#nazvy) · [Ďalší krok](BACKLOG.md). Hrateľná kampaň má zatiaľ pôvodné názvy Trojitý výdych a Posledný podpis.

## 31. 12. 2026 · B4.1j · Corporate Nightmare

Na vetve `b4-bosses` má **10 z 10** bossov samostatný model a testy. [Corporate Nightmare](corporate.mjs) má v pracovnom návrhu 192 HP. Architekt si zapamätá posledného aktívneho hrdinu a pri ďalšom útoku sa drží svojho záznamu, aj keď zásah prevzal niekto iný.

| Poradie a avízo | Fáza I · 97–192 HP | Fáza II · 1–96 HP |
|---|---|---|
| 1. Ľudská chyba | 18 na posledného aktívneho | 21 na posledného aktívneho |
| 2. Prepočet rizika so zvyšnou energiou | 14 na zaznamenaného hrdinu | 17 na zaznamenaného hrdinu |
| 2. Prepočet rizika bez energie | 8 každému živému | 10 každému živému |
| 3. Ochranný protokol | Štít aspoň 11 | Štít aspoň 14 |
| Chyba modelu · raz pri vstupe do finále | — | 24 na vybraného hrdinu alebo 10 každému živému |

Tabuľka uvádza základné sily. Pri Prepočte rizika bez energie stúpne sila **ďalších** útokov o 2, spolu najviac o 4. Pri Ochrannom protokole Architekt neútočí. Ak v tomto ťahu stratí aspoň 18 HP vrátane horenia, nezíska nový štít a bonus KPI sa vynuluje.

**Druhé dvere.** Po poklese na 96 HP alebo menej sa dokončí avizovaný ťah. Ak boj pokračuje, nasleduje Chyba modelu. Hráč si vyberie, ako tím zadrží náraz, kým Ember prejde dverami. Potom začne nový cyklus útokom Ľudská chyba. [Dva príklady s rovnakými kartami](PROGRESS_2.0.md#corporate) ukazujú, prečo môže väčšia celková strata HP zachrániť dvoch hrdinov.

[Testy](corporate.test.mjs) overujú pravidlá modelu. Cieľ 20–35 % výhier na prvý pokus zatiaľ čaká na meranie.

**Ďalej** nasleduje [kontrola a odovzdanie desiatich modelov](BACKLOG.md). Hlavný chat uzavrie B4.1 až po prevzatí a kontrole na spoločnej pracovnej kópii.

## 31. 12. 2026 · B4.1i · Hallucination Engine

[Hallucination Engine](hallucination.mjs) má v pracovnom návrhu 176 HP. Pred prvým ťahom každého cyklu hráč porovná údaj na hodinách s jeho odrazom. Na kópii odraz zaostáva o sekundu. Po označení podvrhov dostane hráč vždy celú pôvodnú ruku.

| Poradie a avízo | Fáza I · 89–176 HP | Fáza II · 1–88 HP |
|---|---|---|
| 1. Falošný odraz | 16 alebo 21 na jedného | 19, 24 alebo 29 na jedného |
| 2. Naučený vzorec | 8 každému živému | 10 každému živému |
| 3. Cena ilúzie | 18 na jedného | 21 na jedného |

- **Falošný odraz.** Každá prehliadnutá kópia pridá 5 k sile útoku. V prvej fáze pribudne najviac jedna kópia, po prechode do druhej fázy najviac dve. Každá musí mať iný originál.
- **Naučený vzorec.** Boss odolá polovici priameho poškodenia z bežnej útočnej karty, ktorú videl v prvom ťahu cyklu. Pri nepárnom poškodení získa bod navyše hráč. Odolnosť trvá iba druhý ťah.
- **Cena ilúzie.** Prvá bežná karta stojí o jednu energiu viac. Ulti príplatok neplatí ani neruší.
- **Dvojitá projekcia.** Keď bossovi ostane najviac 88 HP, druhá fáza začne platiť od nasledujúceho avíza. Poradie útokov pokračuje.

[Príklad z rozdania 1](PROGRESS_2.0.md#hallucination) · [Testy](hallucination.test.mjs). Cieľ 30–45 % výhier na prvý pokus zatiaľ čaká na meranie.

**Ďalej** nasleduje [B4.1j · Corporate Nightmare](BACKLOG.md).

## 31. 12. 2026 · B4.1h · Grand Auditor

[Grand Auditor](auditor.mjs) má v pracovnom návrhu 168 HP. Sleduje posledné dve schopnosti celého tímu aj cez hranicu ťahu. Ak hráč zopakuje jednu z nich, Auditor zapíše jeden prehrešok. V jednom cykle sa počítajú najviac tri.

| Poradie a avízo | Fáza I · 85–168 HP | Fáza II · 1–84 HP |
|---|---|---|
| 1. Záznam o pochybení | 16 na jedného, pri opakovaní 20 | 19 na jedného, pri opakovaní 23 |
| 2. Nedostatok dôkazov | 8 každému živému | 10 každému živému |
| 3. Záverečná správa | 18 až 30 na jedného | 21 až 33 na jedného |

- **Záznam o pochybení.** Ak sa v tomto ťahu zopakuje schopnosť, sila zásahu vzrastie o 4 iba raz. Každé opakovanie sa však počíta do správy až po strop troch prehreškov.
- **Nedostatok dôkazov.** Auditor pred zásahom odoberie každému živému až 5 bodov štítu. Tri rôzne schopnosti v tomto ťahu ochránia všetky štíty. Môže ich použiť aj jediný hrdina.
- **Záverečná správa.** Každý prehrešok pridá 4 body poškodenia. Po správe sa počet prehreškov vynuluje. Posledné dve schopnosti zostanú v pamäti pre ďalšiu kontrolu.

[Príklady z rozdaní 28 a 2](PROGRESS_2.0.md#auditor) · [Testy](auditor.test.mjs). Cieľ 35–50 % výhier na prvý pokus zatiaľ čaká na meranie.

**Ďalej** nasleduje [B4.1i · Hallucination Engine](BACKLOG.md).

## 31. 12. 2026 · B4.1g · Meeting Puppeteer

[Meeting Puppeteer](meeting.mjs) má v pracovnom návrhu 152 HP. Každé tri ťahy sa začínajú hlasovaním o programe porady.

| Avízo | Fáza I · 77–152 HP | Fáza II · 1–76 HP |
|---|---|---|
| Tichý súhlas | 14 na jedného | 16 na jedného |
| Povinná účasť | 11 každému živému, účastníkovi 6 | 13 každému živému, účastníkovi 8 |
| Zamietnutá námietka | 16, 19 alebo 22 na jedného | 18, 21 alebo 24 na jedného |

- **Tichý súhlas.** Ak zahrajú kartu alebo ulti dvaja rôzni hrdinovia, zabránia zmene poradia. Nasleduje Povinná účasť a potom Zamietnutá námietka. Pri nedostatku hlasov je poradie opačné. Poslednému živému hrdinovi stačí jedna akcia.
- **Povinná účasť.** Prednosť má každý, kto tento ťah ešte nehral a má dostupnú akciu. Ak už nikto taký nie je, môže znova hrať ktokoľvek s dostupnou akciou. Vlastná karta alebo ulti zníži hrdinovi zásah o 5 iba raz.
- **Zamietnutá námietka.** Ak štít nepokryje celý zásah, ďalší takýto zásah zosilnie o 3, spolu najviac o 6. Úplný blok tento bonus vynuluje.

[Príklady z rozdaní 4 a 2](PROGRESS_2.0.md#meeting) · [Testy](meeting.test.mjs). Pásmo 45–60 % výhier na prvý pokus je cieľ. Skutočnú obťažnosť po druhom oddychu treba zmerať.

## 31. 12. 2026 · B4.1f · SAS Necromancer

[SAS Necromancer](sas.mjs) má v pracovnom návrhu 160 HP. Prvé dve akcie môžu na jednom hrdinovi zanechať dva negatívne účinky. Ak ich boss spojí, privolá o jedného prisluhovača viac a záverečný útok sústredí na označeného hrdinu.

| Poradie a avízo | Fáza I · 81–160 HP | Fáza II · 1–80 HP |
|---|---|---|
| 1. Opakovaný výpočet | 13 na jedného | 16 na jedného |
| 2. Chýbajúca hodnota | 6 každému živému | 8 každému živému |
| 3. Spojenie tabuliek | 12 na jedného | 15 na jedného |
| 4. Obnovené záznamy | 5 každému živému | 7 každému živému |
| 5. Celkový súčet | 16, 22 alebo 28 na jedného | 19, 25 alebo 31 na jedného |

Opakovaný výpočet pridá zasiahnutému hrdinovi po 3 body poškodenia v druhom a treťom ťahu. Ak štít pri útoku Chýbajúca hodnota pokryje priamy zásah, hrdinove karty nezdražejú a boss účinky nespojí. Platí to aj vtedy, keď opakovaný výpočet ešte spôsobí zranenie.

Po štvrtej akcii hráč pozná cieľ aj silu útoku Celkový súčet. Každý živý prisluhovač má na začiatku 6 HP a posilňuje útok o 6. Hráč ho môže zničiť, chrániť ohlásený cieľ alebo doraziť bossa.

[Príklad načasovania obrany](PROGRESS_2.0.md#sas) · [Testy](sas.test.mjs). Cieľ 40–55 % výhier na prvý pokus zatiaľ čaká na meranie.

## 31. 12. 2026 · B4.1e · Query Architect

[Query Architect](query.mjs) má v pracovnom návrhu 156 HP. Hráč sa pri druhom útoku rozhoduje, či štítom ochráni aj nasledujúcu ruku. Pri treťom útoku rozhoduje poradie kariet.

| Poradie a avízo | Fáza I · 79–156 HP | Fáza II · 1–78 HP |
|---|---|---|
| 1. INNER JOIN | 22 rozdelených medzi dvoch | 26 rozdelených medzi dvoch |
| 2. DELETE | 16 na jedného | 19 na jedného |
| 3. ROLLBACK | 12 na jedného, vráti si najviac 10 HP | 15 na jedného, vráti si najviac 14 HP |

INNER JOIN spája dvoch živých hrdinov s najviac HP. Osamelý hrdina dostane iba svoj podiel. Pri DELETE musí príjemca zablokovať aspoň 8 bodov, inak hráč v ďalšom ťahu príde o kartu úplne vpravo. Jediná karta je chránená.

Pri ROLLBACK hráč zastaví liečenie, ak boss stratí HP pri dvoch akciách za sebou. Boss stále zaútočí. V [skúške poradia](PROGRESS_2.0.md#query) zostalo bossovi 81 HP pri zahratí štítu pred oboma útokmi a 91 HP pri zahratí štítu medzi nimi. [Testy](query.test.mjs) overujú pravidlá modelu. Cieľ 45–60 % výhier na prvý pokus zatiaľ čaká na meranie.

## 31. 12. 2026 · B4.1d · Dashboard Colossus

[Dashboard Colossus](dashboard.mjs) má pracovný návrh 150 HP a dva dátové kryštály po 8 HP. Každý funkčný kryštál poskytuje na začiatku ťahu 2 body štítu a posilňuje vlastný útok.

| Poradie a avízo | Fáza I · 61–150 HP | Fáza II · 1–60 HP |
|---|---|---|
| 1. Filter ohrozených | 14 na jedného, s Filtrom 20 | 17 na jedného, s Filtrom 23 |
| 2. Miera rizika | 7 každému živému, s DAX 10 | 10 každému živému, s DAX 13 |
| 3. Obnova dát / Prerušený vzťah | 14 na jedného, oprava kryštálu a −1 energia v ďalšom ťahu | 17 na jedného, bez opravy, blok prvého bonusu kombinácie v ďalšom ťahu |

Jednotlivý zásah mieri na najvyššie HP pri avíze. Rozbitie príslušného kryštálu ihneď oslabí avizovaný útok. Ak oba padnú, tretí útok už iba zraní cieľ. Kým jeden funguje, môže pri Obnove dát opraviť aj rozbitý druhý kryštál. Pri prvom avíze so 40 % HP alebo menej sa brána vypne. Poradie útokov pokračuje, ďalšia oprava už nepríde.

[Príklad voľby cieľa a výsledky](PROGRESS_2.0.md#dashboard) · [Testy](dashboard.test.mjs). Čísla sú pracovné. Cieľ 50–65 % výhier na prvý pokus zatiaľ čaká na meranie.

## 31. 12. 2026 · B4.1c · Inbox Overlord

[Inbox Overlord](inbox.mjs) je prvý pracovný návrh mimo hrateľnej kampane. Všetky jeho hodnoty majú stav `provisional`. Navrhovaných 144 HP delí hranica 72 HP pri novom avíze.

| Poradie a avízo | Fáza I · 73–144 HP | Fáza II · 1–72 HP |
|---|---|---|
| 1. Duplicitné správy | 15 na jedného, 1 spam do ďalšej ruky | 17 na jedného, 2 spamy |
| 2. Odpovedať všetkým | 7 každému živému a ďalšie 3 za každý zvyšný spam | 8 každému živému a ďalšie 3 za každý zvyšný spam |
| 3. Hlásenie o incidente | 20 na označeného, po odhodení jeho karty 15 | 22 na označeného, po odhodení jeho karty 17 |

Duplicitné správy zasiahnu hrdinu s najviac HP. Spam obsadí voľné miesta až po rozdaní bežných kariet. Pred prvou akciou môže hráč za každú odhodenú kartu odstrániť jeden spam. Zvyšok vyprší po plošnom útoku. Hlásenie o incidente označí hrdinu s najviac kartami v úvodnej ruke. Pri zhode rozhodujú HP a potom poradie v tíme.

[Príklad obrany a výsledky](PROGRESS_2.0.md#inbox) · [Testy](inbox.test.mjs). Cieľ 60–70 % výhier na prvý pokus zatiaľ čaká na meranie.

## 31. 12. 2026 · B4.1b · Deadline Keeper

[Keeper](keeper.mjs) začína so 136 HP. Fázu určí počet HP pri avíze. Pokles na 68 HP počas ťahu zvýši silu až od ďalšieho avíza.

| Avízo | Fáza I · 69–136 HP | Fáza II · 1–68 HP |
|---|---|---|
| Tlak termínu | 15 na jedného | 18 na jedného |
| Nadčas pri zostatku energie | 9 na jedného | 12 na jedného |
| Nadčas pri nule | 5 každému živému | 8 každému živému |
| Časová pečiatka | 16 držiteľovi, 8 ostatným | 19 držiteľovi, 11 ostatným |

Tlak mieri na najvyššie HP. Nadčas s energiou vynechá skutočného príjemcu Tlaku, ak má iný živý cieľ. Časovú pečiatku má najprv živý hrdina s najviac HP. Po každej karte alebo ulti ju preberie jej používateľ. Držiteľ dostane jediný silnejší zásah. [Príklad zmeny poradia, vstupy a testy](PROGRESS_2.0.md#keeper).

## 31. 12. 2026 · B4.1a · Excel Hydra

[Hydra](hydra.mjs) počíta z dodaného stavu avízo a výsledok jedného ťahu. Má 80 spoločných HP a jednu fázu.

| Poradie | Avízo | Účinok a obrana |
|---|---|---|
| 1 | Chyba vzorca | 13 na živého hrdinu s najviac HP. Pri zhode má prednosť skoršie miesto v zostave. Štít 5 ponechá 8 poškodenia. |
| 2 | Trojité hodnotenie | 8 každému živému raz. Oslabenie o 3 a tímový štít 5 pokryjú celý zásah. |
| 3 | Ochrana dát | Bez útoku. Ak Hydra od avíza stratí menej než 18 HP, doplní štít aspoň na 11. Inak jej ostane iba zvyšok starého štítu. |

Cyklus sa opakuje od Chyby vzorca. Smrteľné horenie pred akciou zastaví aj obnovu štítu.

[Skúšky a rozhranie](PROGRESS_2.0.md#hydra) · [Zmeny](CHANGELOG.md) · [Zadanie](README.md)
