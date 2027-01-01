# Odovzdanie BD30–BD42 · Bojové reakcie, inteligencia a férovosť

**Na izolované zapojenie Hydry a Keepera odporúčam `client.mjs` s časovaním `salient` za vypínačom.** Ponechať možnosť ticha a pôvodný režim `reserve` na porovnanie. Nasadenie, zlúčenie, herné pravidlá aj ukladanie kampane ostávajú v kompetencii hlavného agenta.

Vetva `content-combat-dialogues`. [Východisko BD29](https://github.com/future255-top/office-nightmare/commit/3e47353d673adac900126a2bd5fc2f657616993c) a [záloha](https://github.com/future255-top/office-nightmare/tree/backup/content-combat-dialogues-bd29-3e47353d). Referenčný [engine d8b87ad0](https://github.com/future255-top/office-nightmare/commit/d8b87ad0c7073d55166387aa1cd4c12b87b10a69). Prevziať súbory z revízie BD42 obsahujúcej tento dokument. [Posledný checkpoint meraní BD41](https://github.com/future255-top/office-nightmare/commit/2a2c99cd5202a388ca29ea7740f71c36f898ff42).

## Čo prevziať

[INTEGRATION_4.md](INTEGRATION_4.md) uvádza presný zoznam 18 povinných a dvoch voliteľných modulov, postup zápisu, obnovu aj príkazy. [example-4.mjs](example-4.mjs) ukazuje overený prechod od potvrdeného začiatku cez obnovenie po prvú kartu. Všetky zmeny sú v `docs/content/combat-dialogues/`. Na hlavnej vetve sa nič nezapínalo.

| Bloky | Výsledok | Doklad |
|---|---|---|
| BD30–32 | Mapovanie akcií a následkov, potvrdenie po zápise, 518 párov v prvej sade | [Klient](ENGINE_4.md) |
| BD33–34 | Tri časovania, 48 skupín ID medzi kampaňami, bez prístupu k RNG | [Časovanie](TIMING_4.md) · [Opakovanie](OPAKOVANIE.md) |
| BD35 | Desať osobných reakcií na ulti za samostatnou voľbou, overenie podľa identity vo všetkých troch pozíciách | [Hlasy](HLASY_4.md) |
| BD36 | V3 rozpoznávanie, hlas a ticho pri 45 + 30 dvojiciach a 10 trojiciach. Desať osobitných účinkov v úvodnom klientovi | [Pokrytie](V3.md) |
| BD37 | Päť zastavených ciest, 36 pôvodných pokusov, osem podmienok vrátane kontroly | [Inbox](INBOX_4.md) |
| BD38–39 | Pätnásť bossov, štyri úrovne, 97 730 porovnateľných avíz bez rozporu, tri nastavenia pozdravu bez zmeny boja | [Férovosť](FAIRNESS_4.md) · [Inteligencia](INTELIGENCIA_4.md) |
| BD40–41 | 2 473 obnovení, 11 630 modelových bojov a osobitne 1 037 párov klientskych bojov s ďalšou vzorkou | [Výsledky](TEST_REPORT_4.md) |
| BD42 | Hranica prevzatia a overenie kompatibility | [Integrácia](INTEGRATION_4.md) · [Porovnanie](compatibility-4.json) |

## Čo musí vyriešiť hostiteľ

1. Zavolať príjem len po potvrdení zápisu. Doplniť identitu konkrétneho zápisu, poradové číslo a evidenciu remíz mimo mechaník boja. Zastaranú odpoveď vynechať, pri chybe neblokovať hru.
2. Prvé dva boje používajú `action`. Neskoršie súboje majú odlišný formát. Pri zmene zostavy vytvoriť novú konfiguráciu a neposielať cudzie udalosti. Pri kombách čakať na uložený objav a rozlišovať aktiváciu od výsledku.
3. Pred zapnutím otestovať reálne tempo a zrozumiteľnosť na hráčoch. Na ďalších seedoch vyšlo v bežnom boji priemerne 3,41 hlášky bossa a 1,48 tímu. Oba ciele splnilo 213 z 236 pokusov. Pri diagnostickom extréme Architekta zostalo 92 celých ťahov bez hlasu. Najskôr preveriť príčinu dlhej slučky.
4. Pri zmene cieľa vysvetliť pravidlo posledného aktéra. Všetkých 17 prvých KO malo alternatívu bez vyradenia. V 16 zostala určitá strata HP aj pri najlepšom nájdenom postupe. Kontrola pôvodného a konečného cieľa je dôležitejšia ako samotný počet presmerovaní.
5. Preveriť nástup na Inbox bez Aegis aj Ember. Všetkých päť zastavení na Nadčasoch malo túto situáciu. Overiť pochopenie zahadzovania a zloženia tímu pred úvahou o zmene sily vlny. Žiadny variant experimentu nepreberať automaticky.
6. Doslovných návratov rovnakej vety ubudlo zo 694 na 175. Podobných preformulovaní však pribudlo zo 70 na 95. Humor hodnotiť zvlášť. Z automatických počtov sa nedá určiť, či hráča pobaví.

## Kompatibilita pri odovzdaní

Na novšej revízii [c990a006](https://github.com/future255-top/office-nightmare/commit/c990a006135c2834d07074fb90b8c7c4016a7d9a) sme prehrali tie isté vstupy. Zhodovali sa všetky výstupy dialógového adaptéra aj priebeh prvých dvoch bojov po zjednotení poradia kľúčov. Surová serializácia medzi verziami sa líši. Pri 216 vstupoch Inboxu pribudlo `battle.tactics`. Po oddelení tohto poľa sa zhodoval zvyšok vstupu vrátane ruky, balíka, RNG a avíza. Prešlo aj 12 volieb pomoci po prehre s Hydrou. Ide o dodatočnú kontrolu tých istých prípadov, bez zvýšenia počtu súbojov v regresii.

Novšia verzia už má `commitInbox` a prehrávanie Dashboardu. Pre tieto dva boje sú v integračnom návode popísané hranice budúceho napojenia. BD42 ich do dialógov nepripája. Modelové výsledky o férovosti sú viazané na d8b87ad0.
