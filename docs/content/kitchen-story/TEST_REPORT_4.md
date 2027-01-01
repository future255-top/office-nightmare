# Regresia KS47 · 1. 1. 2027

Node.js v24.24.0, izolované moduly ES. Obe sady prešli bez preskočených, zrušených alebo neúspešných testov. Čísla sú počty testov hlásené Node, nie súčty kombinácií vo vnorených cykloch.

| Sada | Výsledok | Čo dokladá |
|---|---:|---|
| KS1–47 | 63/63 | Pôvodných 44 testov a 19 ďalších kontrol vrátane adaptérov |
| Pôvodná kampaň B11 | 63/63 | Záchrany, odmeny, výmena, priebeh, kombinácie, obnova, poruchy zápisu a vstup do Inboxu |
| Súbory mjs | 54/54 | Kontrola syntaxe |
| Zdrojové dáta | prešlo | B1–B3, 630 zostáv, 80 vetiev, 85 kombinácií a 300 tipov. Označenie MP24 vo výpise pôvodnej kontroly patrí schéme receptov. Import sa vykonal z MP37. |

## Pokrytie

- Sedem prvých záchran × tri obťažnosti. Na každej trase sa odohrali dva boje, obe voľby odmeny a potvrdenie trojice pred Inboxom. Priebeh používa víťazné vstupy B11 pre seed 47. Trasy overujú poradie a prítomnosť postáv. Nejde o meranie vyváženia všetkých tímov. Na samostatnej kópii pred Keeperom sa overila výmena jedného miesta a odmietnutie druhej výmeny. Víťazná línia ponechala ruku.
- Každý potvrdený krok kontroluje jednoduchý tutor aj spoločné priority, odmietnutie opakovanej revízie a obnovenie stavu. Na 42 vstupoch do boja bol pripojený skutočný dialogueBridge. Test spracovania hlasov preskakuje dostupný text. Ďalší test obnovuje päť variantov súbehu z uloženého hlasu. Osobitne prešiel prvý ťah bez zahrania karty, skorý objav dvojice a tri porážky za sebou na každej zmluve.
- Kontinuita pokrýva 105 vstupov do kapitol, 2 100 zmien zdravia, 28 zostáv v miestnosti, svedkov a čítanie dokumentov. Overené sú všetky dvojice, dosiahnuteľnosť desiatich doplnení, desať osobných línií a podmienky zápisníka.
- Samostatný postup B11.5 vytvoril 84 návštev (7 × 3 × 4). Po každom príkaze sa snímka obnovila a prešla kontrolou ks9 z MP37. Overili sa rozhovory, pozastavenie, návrat, zmluva, zmeny vetiev, rezerva, aktívne karty a zhodný výsledok odchodu. Víťazstvá od tretej kapitoly vstupujú ako údaje.
- Dva plné cykly tipov, po 150 rôznych položiek v oboch zásobách. Ďalších 16 275 výberov pri obmedzenom postupe. Kontrola titulov, pripravenosti, potvrdenia a obnovy. Jazyková kontrola zahŕňa slovník, kontaktné formáty, rozdelenie strán po 96 znakoch a duplicity dlhých replík hlavnej sady.
- [Tempo](PACE_4.md) je model D5. Čitateľnosť na zariadení, reálne časy, vykreslenie, súbežné zápisy do produkčného profilu a živé dohranie od Inboxu sú mimo týchto testov.

## Zopakovanie

Použi tri samostatné pracovné stromy iba na čítanie s týmito revíziami. Premenné prostredia majú obsahovať absolútne cesty ku koreňom stromov. Testy potrebujú aj ich priečinky docs. V priečinku KS spusti uvedené príkazy.

| Premenná | Revízia |
|---|---|
| KS_MAIN | [d8b87ad0c7073d55166387aa1cd4c12b87b10a69](https://github.com/future255-top/office-nightmare/tree/d8b87ad0c7073d55166387aa1cd4c12b87b10a69) |
| KS_BD | [3e47353d673adac900126a2bd5fc2f657616993c](https://github.com/future255-top/office-nightmare/tree/3e47353d673adac900126a2bd5fc2f657616993c) |
| KS_MP | [4b112de3363762dcb20778a1cddb3513252f50b0](https://github.com/future255-top/office-nightmare/tree/4b112de3363762dcb20778a1cddb3513252f50b0) |

```bash
set -e
for f in *.mjs
do
  node --check "$f"
done
node --test *.test.mjs verify-*4.mjs
node pace4.mjs --check --report
(cd "$KS_MAIN" && node --test v2/campaign/test*.mjs)
```

Pri samostatnej kontrole bez ďalších stromov možno spustiť node --test *.test.mjs. Plná regresia vyžaduje všetky tri revízie.
