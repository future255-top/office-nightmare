# B11.4 · Kombinácie v bojovom jadre

## B11.4a · Poradie a kniha

[Základné dvojice](simulations/b8-campaign/KOMBA.md), [tajné trojice](simulations/b8-campaign/TAJNE.md) a [odmenové dvojice](simulations/b8-campaign/ODMENOVE_KOMBA.md) určujú názov a poradie. Identifikátory 1–45, 46–55 a 56–85 zodpovedajú simulátoru. Po úprave tabuliek spustiť z koreňa `node v2/campaign/build-recipes.mjs`. Kontrola cez `--check` nič neprepíše. Klient nepotrebuje načítať súbory Markdown.

[Vyhodnotenie](../v2/live/combinations.mjs) používa skutočnú kartu v aktívnej pozícii. Dvojice odmeňuje v poradí prípravy najviac raz za dvojicu a spolu dvakrát za ťah. Prvá tajná trojica v súboji má samostatný účinok bez ďalšej energie. História ťahu je prenosná cez JSON. Výpis objavov má stále poradie a nečíta ruku ani zásobu. Neodhalenú trojicu nepomenúva.

`node --test v2/campaign/test-combinations.mjs` overuje všetkých 85 postupov vrátane opačného poradia a neúplných vstupov. Toto je kontrola rozpoznania. Rozsah účinkov v klientovi sa sleduje oddelene od pokrytia simulátora.

## B11.4b · Prvé dva súboje

Začiatok vývojovej kampane je `startCampaign(previous, difficulty)` v [path.mjs](../v2/campaign/path.mjs). Funkcia `fresh` naďalej vytvára porovnávacie verzie v21, B11.1 a B11.3. Rozbehnutá staršia pozícia nemení pravidlá. Predvolenú voľbu v menu tento krok nemení.

| Poradie v katalógu enginu | Vyhodnotenie |
|---|---|
| 1, 2, 3, 18 | Štít pre Aegis, zásah po odpálení, liečenie pri poslednej energii a liečenie najviac zraneného |
| 10, 11 | Protiútok pri úplnom bloku a premena nevyužitého štítu na zdravie |
| 46 | Posledná minúta premení po zásahu až 6 bodov nevyužitého štítu na útok, raz za súboj |
| 60, 62, 63 | Liečenie po prevzatí útoku, prierazný zásah a dodatočný štít |

Prvá a druhá výhra používajú zostavy dostupné v doterajšom klientovi. Tri odmenové postupy v tabuľke majú kontrolované vstupy s vybavenou odmenou. Dostupnosť kariet v kampani určuje osobitne B11.5. Ostatných 75 účinkov zostáva v simulátore, kým nebudú pripojení ďalší hrdinovia.

V3 vyhodnotí bežnú kartu a poslednú energiu pred vrátením bodu. Vrátenie nenabíja ulti, neprenáša sa ani nevymaže dlh. Náhľad neukazuje pokračovanie. Výsledok `action` obsahuje záznam `combinations` až po potvrdení, pri čakajúcich účinkoch až odpoveď bossa určuje skutočné čísla. Ochrana dát a smrť pred útokom neúčtujú oneskorený zásah.

`node --test v2/campaign/test-opening-combos.mjs` skúša desať účinkov, vrátane nižšieho alebo nulového bonusu, obnovu medzi kartami, načítanie zálohy, nový pokus a odovzdanie objavov nasledujúcej kampani. Plné prepojenie troch pozícií na spoločný profil a vykreslenie knihy zatiaľ chýbajú.
