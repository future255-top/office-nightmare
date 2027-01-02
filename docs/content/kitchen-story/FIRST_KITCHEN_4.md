# Prvá kuchynka · od výsledku Inboxu po Dashboard

Toto je integračný scenár. Referenčné B11.6a poskytuje prvé avízo Inboxu. Víťazstvo nad Inboxom je v skúške samostatný potvrdený vstup do B11.5. V hre neotvárať kuchynku pri vstupe do boja.

## Príchod

1. Po skutočnej tretej výhre KS20 prehrá B03-win vrátane druhej kamery, uvoľní tretiu postavu a po voľbe continue dohrá TO-C2-1. Prvýkrát je jasné, že Ember išla zachrániť Aegis. Zaznamenaj presnú víťaznú trojicu, nasadené karty, seed, zmluvu a výsledok dvoch predchádzajúcich odmien. Tretia oslobodená postava v tomto boji ešte nemohla byť.
2. Priprav kitchenPort s win=3, before z openingProgress(p).book pred výhrou, team a inactive z potvrdenej prípravy Inboxu. Použi rovnaký run ako v KS20 a slot profilu. Pri prvom vstupe založ K.create(run,difficulty). Zavolaj advance so vstupom enter. Po overení revízie ulož výsledok ako checkpoint. Potom prijmi práve jednu udalosť kitchen v MP37.
3. V miestnosti je pôvodná trojica a prvé tri mená v route(first). Pri záchrane Nox ako prvej prídu aj Elixir a Oracle. Všetci šiesti vrátane vyradených majú plné zdravie bez zranení. Osobné druhé výhry môžu odomknúť štvrtú kartu. Vybavené trojice sa nemenia. Žiadny výber II, III ani odmena rezervy za tretiu výhru.
4. K.view(s).active vlastní IN-1. Šálky, Emberino poranenie a rozhovor o dverách patria scéne. Ticho pri Chronosovej odpovedi nevyplniť radou. Po každom next uložiť revíziu. Skip ukončí iba vstup. Obnova z K.restore načíta kurzor bez opätovného liečenia alebo spustenia druhého úvodu.

## Voľný pohyb

Čakaj na manage. Prvým vysvetlením môže byť kitchen. Pri už zobrazenej informácii o obnove nepúšťaj ďalšiu kópiu. Výklad ovládania až pri potrebe. Zoznam šiestich postáv, 15 predmetov, 18 otázok a prvých osobných kapitol čítaj z view. Hráč si môže vybrať aj okamžitý odchod. Rozhovor pause pozastaví, rovnaké ID v chapter pokračuje od uloženej vety. Pri prvom voľnom tichu po 12 sekundách povoľ ambient s relationships=true. Druhý rozhovor najskôr po ďalších 30 sekundách. Počas panela, výučby, príbehu alebo vypnutého hovoru nežrebuj.

Vľavo je kávovar, skrinka a chladnička. Pri stole je príručka, nástenka, okno a hrnčeky. Vpravo notebook, tlačiareň, automat a dvere. Súradnice a zoznam pre alternatívnu navigáciu dodá room.mjs. Pan zachová šírku a stred. Inspect môže odhaliť odkaz na dokument. Až document po preskúmaní môže poslať udalosť do profilu.

## Odchod a návrat

Zmluvu meň len vo voľnej miestnosti cez difficulty. Výber tímu potrebuje tri rôzne prítomné osoby. Výbavu overí B11.5 aj pre rezervu. Pri canLeave pošli leave. Ulož finálny tím, inactive, výsledok postupu, najnižšiu zmluvu a snímku. Príkaz KS20 exit musí dostať túto snímku s rovnakým run. Ďalší krok je výber pred Dashboardom. Pri návrate cez previewReturn ukáž stratený postup, po potvrdení spracuj return s rovnakou revíziou. Starý vstup enter nikdy neopakuj. Obnov aj zhodný stav kampane z checkpointu a zachovaj trvalé objavy profilu.
