# B11.4 · Kombinácie v bojovom jadre

## B11.4a · Poradie a kniha

[Základné dvojice](simulations/b8-campaign/KOMBA.md), [tajné trojice](simulations/b8-campaign/TAJNE.md) a [odmenové dvojice](simulations/b8-campaign/ODMENOVE_KOMBA.md) určujú názov a poradie. Identifikátory 1–45, 46–55 a 56–85 zodpovedajú simulátoru. Po úprave tabuliek spustiť z koreňa `node v2/campaign/build-recipes.mjs`. Kontrola cez `--check` nič neprepíše. Klient nepotrebuje načítať súbory Markdown.

[Vyhodnotenie](../v2/live/combinations.mjs) používa skutočnú kartu v aktívnej pozícii. Dvojice odmeňuje v poradí prípravy najviac raz za dvojicu a spolu dvakrát za ťah. Prvá tajná trojica v súboji má samostatný účinok bez ďalšej energie. História ťahu je prenosná cez JSON. Výpis objavov má stále poradie a nečíta ruku ani zásobu. Neodhalenú trojicu nepomenúva.

`node --test v2/campaign/test-combinations.mjs` overuje všetkých 85 postupov vrátane opačného poradia a neúplných vstupov. Toto je kontrola rozpoznania. Rozsah účinkov v klientovi sa sleduje oddelene od pokrytia simulátora.
