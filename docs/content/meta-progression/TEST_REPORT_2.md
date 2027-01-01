# Kontroly MP13 až MP24

Node v24.24.0. V spoločnom behu prešlo 126 zo 126 testov, bez preskočenia. Počet zahŕňa 60 vnorených skúšok po jednom na každý úspech. Spolu 79 v meta.test.mjs, 8 v reliability.test.mjs, 5 v real.test.mjs a 34 z odovzdaných balíkov KS9 a BD9. Nepočítať ich ešte raz ako samostatný prírastok.

## Overené

- Klient v21. Po serializácii je rovnaký stav RNG, balík, výsledok karty a nasledujúci ťah. Strata odpovede po zápise nepoužila tú istú kartu druhý raz. Test pôvodných troch kľúčov prešiel aj pri postupnom poškodení.
- KS9. Štyri vstupy, 12 dokumentov, osem zmien obťažnosti a zhodné voľby bez udalosti. Overená rozčítaná replika, pauza, pokračovanie, kapitoly Chronosa, dva bonusy rezervy, zmenená karta, opakovaný nález a návrat. Aj pôvodné testy dostupnosti osobných kapitol všetkých desiatich postáv prešli.
- B10 steady 40001 elixir. Reálny priebeh všetkých 15 kapitol vrátane 8 → 9 → kuchynka → 10. Simulátor vygeneroval výsledok vopred. Hostiteľský test odovzdal jeho tímy, poradie, ťahy a koncové HP. Chýbajúce detailné polia pre profil boli testovacie. Rozhodnutia z kuchynky neovplyvnili vopred vygenerované boje. Dôkazy z 168 simulácií sú [oddelene](EVIDENCE.md).
- BD9. Zhoduje sa všetkých 15 ID po preklade. Uloženie a obnova poslednej skupiny, história ďalšieho pokusu, rovnaký rámec bez repliky aj bez ďalšieho úspechu, odmietnutý konfliktný rámec a neporušené RNG Hydry. Pôvodný test BD9 navyše prehral 3 600 histórií.
- Úspechy. Pre každé ID pozitívna, negatívna, hraničná, duplicitná a obnovovacia skúška. Všetkých deväť odmien, pätnásť dokumentov aj tri scény s dodatočným odomknutím po titulkoch.
- Archív. Každá zo 40 výziev má reset, uloženie, obnovu, neúspech, opakovanie a úspech so syntetickým výsledkom. Rovnaká kontrola pre dennú výzvu, 1 096 dní reprodukovateľnosti a všetky kolá Uzávierok 3/5/15. Skutočná herná náročnosť ostáva otvorená.
- Ochrana zápisu. Súbeh dvoch relácií, oneskorenie, opakované doručenie, odmietnuté konflikty, poškodený alebo nadlimitný import a nedostupné úložisko. Prerušenia sú injektované zlyhania v pamäti.

## Záťaž

[Strojový výstup](stress-results.json) zachytáva posledný beh. 125 samostatných sérií po 80 operáciách, spolu 10 000. Z nich 5 000 rozhodnutí, 2 000 importov, 2 000 návratov a 1 000 doručení. Okrem toho 1 250 úplných načítaní. Spolu 5 000 injektovaných výpadkov, z toho 1 000 pri čítaní, 1 000 pred prípravou zápisu, 2 000 počas prípravy a 1 000 po zápise pred potvrdením. Každá séria zachovala presný počet prijatých rozhodnutí a jediný očakávaný úspech. Žiadny predpoklad nebol porušený v dokončenom behu.

| Počet krátkych udalostí | Bajty | Export medián v ms | Obnova medián v ms | Obnova p95 v ms |
|---:|---:|---:|---:|---:|
| 0 | 4 546 | 0,064 | 0,442 | 1,796 |
| 100 | 16 426 | 0,892 | 3,999 | 6,292 |
| 500 | 64 826 | 1,797 | 12,221 | 18,741 |
| 1 000 | 125 326 | 4,052 | 19,465 | 48,996 |

Časovanie používa dve zahrievacie a 21 meraných opakovaní. Ide o krátke udalosti príručky s potvrdeniami, bez plného boja a dlhej histórie C2. Medián obnovy pri 1 000 bol pri prvom dokončenom behu 43 ms a v poslednom 19,465 ms. Veľkosť zostala rovnaká. V poslednom behu hlavná slučka trvala 16,671 s. Nie sú to výsledky telefónu. Nevyvodzovať z nich pravidelnú snímkovú frekvenciu ani maximálnu veľkosť reálnej kampane.

## IndexedDB

Spustený test s náhradou rozhrania IndexedDB overil transakčný adaptér vrátane dvoch zápisov s rovnakou revíziou a opätovného otvorenia. V tomto prostredí chýba cieľový program pre /usr/bin/chromium a lokálny WebKit nemal dostupný displej. Pokus spustiť virtuálny displej zlyhal pri vytváraní lokálneho spojenia. Skutočný prehliadač ani telefón sa preto neuvádzajú medzi úspešnými testami. Modul idb-probe.mjs možno importovať v testovacom prostredí klienta a zavolať await probe(). Vytvorí vlastnú náhodne pomenovanú databázu a odstráni iba túto skúšobnú databázu.

## Reprodukcia v repozitári

Všetky tri referenčné commity musia byť dostupné v miestnej histórii Git. Pri overovaní v tomto prostredí boli zdroje načítané priamo cez GitHub a kontrolované cez --check-local. Skript pre lokálny checkout používa git show. Nevytvára vetvy. Vstupy v .inputs sú ignorované.

```bash
cd docs/content/meta-progression
python3 prepare_inputs.py
node example-save.mjs
export B4_MODELS=.inputs/engine/docs/simulations/b4/v21
node --test meta.test.mjs reliability.test.mjs real.test.mjs .inputs/ks/kitchen.test.mjs .inputs/bd/catalog.test.mjs .inputs/bd/selector.test.mjs
node stress.mjs
(
  cd .inputs/engine
  export B4_MODELS=docs/simulations/b4/v21
  for policy in steady rotate
  do
    node docs/simulations/b8-campaign/b10-run.mjs "$policy" 40000 > "../$policy.jsonl"
  done
)
node evidence.mjs .inputs/steady.jsonl .inputs/rotate.jsonl
```

Pri prvej rozpracovanej skúške návratov vychádzal previous z kapitoly pred kuchynkou. Právom zrušil neskorší checkpoint. Test má odvtedy oba počiatočné body v rovnakej kapitole. Iné návraty do skoršej kapitoly ostávajú v samostatnej kontrole MP16.
