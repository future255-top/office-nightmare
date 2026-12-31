# B8.2b · Ako stratégie využívajú karty a ulti proti Hydre

**Samostatná úloha pre tretí vývojový chat.** Predošlá kontrola potvrdila, že všetkých šesť stratégií na Hydre vyhralo 100 zo 100 rozdaní. Výhra sama o sebe neukáže, či niektorá karta ostáva v ruke aj pri dostatočnej energii. Zisti, aké možnosti mala každá stratégia a čo si vybrala. Priprav podklady pre [B8 a B9](../../BALANS_2.0.md#overovanie). [B8.1 a B8.2](../../../BACKLOG.md#b8) ostávajú otvorené.

## Pokyn pre tretí chat

```text
Si tretí vývojový agent Office Nightmares 2.0 v future255-top/office-nightmare.
Pracuj iba na vetve b8-card-usage v docs/simulations/b8-card-usage/.
Cez GitHub konektor over koniec svojej vetvy a prípadnú rozrobenú prácu.
Z jedného SHA načítaj AGENTS.md, PROGRESS.md, ROADMAP.md, BACKLOG.md
a docs/simulations/b8-card-usage/README.md. Ak máš miestne záznamy,
pokračuj najbližším otvoreným krokom. Začni U1. Jeden podblok na beh.
Pred úpravou vytvor a over zálohu svojho SHA na GitHube.
Implementuj, otestuj a aktualizuj miestne PROGRESS.md, PROGRESS_2.0.md,
BACKLOG.md a CHANGELOG.md. Pri U1 ich vytvor vo svojom priečinku.
Over rozsah a aktuálne SHA. Jeden commit na podblok, iba bezpečný posun
s expected_sha a force=false. Pri zmene načítaj novú revíziu a over znova.
Potvrď na GitHube SHA aj zmenené súbory. Bez zlúčenia a mazania vetiev.
Približne každú minútu stručný stav. Na konci po slovensky pošli odkaz
na commit, počty skúšok, limity a nasledujúci krok. Po U3 odovzdaj výsledky.
```

## U1 · Možnosti a rozhodnutia v jednom boji

- Vytvor čistú funkciu pre jeden úplný záznam Hydry. Prehraj ho cez [replayHydra](../b7-hydra.mjs). Použi stav **pred** každou skutočnou akciou, vrátane rozhodnutia `end`. Ponuku získaj cez [observe](../b8/run.mjs) a [legalMoves](../b8/strategies.mjs). Nevkladaj rozhodnutia zo skúšobných výpočtov ani predpovede ďalšej ruky. Platnosť výsledku, stratégie, verzie, ruky a rozdaní pri dávkach už kontroluje D2.
- Použi stabilné ID z [B2](../b2-cards.mjs). Pre deväť základných kariet rozlišuj počet ťahov, keď boli v ruke, ťahov s aspoň jednou platnou možnosťou zahrať kartu a ťahov so zahraním. Tú istú kartu počítaj v každom ukazovateli najviac raz za ťah aj pri troch cieľoch alebo opakovanej dostupnosti. Počet skutočných použití rátaj aj osobitne. Sleduj tiež, kto bol cieľom Validácie dát.
- Pre tri ulti urč vlastníka podľa pozície v okamihu rozhodnutia. Vykáž počet bojov s aspoň jednou príležitosťou, počet ťahov s príležitosťou a skutočné použitia. Vysvetli zdieľané nabitie a limit jednej ulti na boj. Zaznamenaj ukončenia ťahu s voľnou energiou oddelene podľa toho, či ešte existoval hrateľný ťah. Smrteľná karta nevytvára ďalšie rozhodnutie.
- Kontrolný príklad experta na rozdaní 47 má 22 rozhodnutí vrátane 5 ukončení, 16 zahraných kariet a jednu ulti Ember. V 2. ťahu má Validácia dát tri ciele, ale len jednu príležitosť za ťah. Pred 7. rozhodnutím sú dostupné tri ulti a expert volí `!2`. V 5. ťahu zvýši Požičaný čas energiu zo 4 na 5. Boj končí v 6. ťahu s 33/21/17 HP. Otestuj aj odmietnutie chybného alebo nedokončeného prehratia, nedostatok energie, zmenu dostupnosti v rámci ťahu a nemennosť vstupov.

## U2 · Výsledky po častiach pre šesť stratégií

- Čítaj overené časti cez [openMeasurement](../b8-batches/checkpoints.mjs) a [checkCoverage](../b8-batches/batches.mjs). Pracuj po jednej časti, vlastné dočasné merania mimo zdrojov. Zachovaj rovnaké rozdania a poradie rozhodnutí. Výsledok má byť zhodný pri inom poradí častí a po obnove. Medzery, prekrývanie, duplicity, nesprávny rozsah a neplatné údaje musia výpočet zastaviť.
- Za každú stratégiu vykáž počty U1 aj podiel ťahov s použitím z ťahov s príležitosťou. Pri nulovom menovateli uveď `null`. Počítaj z celkov. Nevytváraj priemer percent z jednotlivých častí. Úspech, prehru a remízu eviduj oddelene. Šesť [kontrolných rozdaní](../b8/run.mjs) nechaj mimo hlavnej vzorky aj pri zhode čísla rozdania.
- Na 1–100 porovnaj po jednotlivých kľúčoch nezávislý súčet priamo z `record.moves` s počtami použití. Karty + ulti + `end` majú dať 13 301 rozhodnutí v 600 bojoch. Kontroly samostatne 889 rozhodnutí v 36 bojoch. Otestuj pôvodný aj opačný smer, neúplnú poslednú časť, veľkosti 7 a 37 a opakovanie bez dvojitého započítania.

## U3 · Nezávislá vzorka a odovzdanie

- Zopakuj meranie na rozdaniach 10 001–10 200 (1 200 súbojov) oddelene od 1–100. Skontroluj zhodu so súhrnom D3 pre počty bojov a výsledky. Porovnaj aspoň dve karty, ktorých využitie sa medzi stratégiami výrazne líši. Pri malej vzorke alebo zhode údajov to priznaj. Ku každej ukáž reprodukovateľné rozhodnutie so stratégiou, rozdaním, ťahom, rukou, energiou a vybranou akciou. Pri rovnosti výsledkov použi stabilné poradie.
- Do `ODOVZDANIE.md` daj príkazy, verzie, tabuľky pre obe vzorky, limity a návrhy na overenie v B9. Nízke využitie samotné nedokazuje slabú kartu. Záver platí pre tieto stratégie na Hydre. Neodhaduj správanie ľudí a neupravuj balans. Pošli hlavnému chatu finálne SHA a výsledky.

## Regresie a hranice

Pracuj v samostatnej kópii. Pôvodné B1–B8, [dávky](../b8-batches/ODOVZDANIE.md), oba spoločné audity, klienta a centrálne dokumenty iba čítaj. Bez zásahu do B6, opakovania Keepera v B7, grafiky a nasadenia. Bez nových automatizácií, skutočných pozícií, osobných údajov alebo výsledkových súborov v repozitári. Ak nájdeš chybu mimo svojho priečinka, odovzdaj reprodukciu hlavnému chatu. Experimentátor, ďalší bossovia, odmeny, zranenia aj kampaň čakajú na zapojenie B6 a B7.

Node.js 24.24.0, Bash, z koreňa repozitára. Pri vývoji testuj cielene. Pred každým odovzdaním spusti tieto príkazy. Spoločný základ má pri vytvorení vetvy 523 testov, navyše pribudnú vlastné.

```bash
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-card-usage/*.test.mjs
node docs/simulations/b8-audit.mjs
node docs/simulations/b8-batches-audit.mjs
node --test docs/simulations/b[12347]-*.test.mjs docs/simulations/b{4,5,8,8-batches,8-card-usage}/*.test.mjs
node v2/campaign/test.mjs
```
