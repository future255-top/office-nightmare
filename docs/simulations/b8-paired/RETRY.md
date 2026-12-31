# B8.2f · Druhý pokus proti Keeperovi

Na rozdaniach 1 až 100 a potom 10 001 až 10 200 hrá priemerná stratégia za Aegis, Chronosa a Ember proti Hydre aj Keeperovi. Po záchrane Elixir si vyberie **Absolútnu hodnotu II**. Rovnako ako v B8.1f vyhrala prvý pokus 28-krát v prvej a 39-krát v druhej vzorke. Po každej z 233 prehier sme z toho istého záznamu spustili šesť samostatných druhých pokusov.

| Jedna zmena po prehre | Výhry zo 72 | Výhry zo 161 | Výhry z 233 | Prejdené do dvoch pokusov z 300 |
|---|---:|---:|---:|---:|
| Zopakovať rovnaké ťahy | 0 | 0 | 0 | 67 |
| Hrať ako obranca | 51 | 96 | 147 | 214 |
| Časová ozvena za Absolútnu hodnotu | 3 | 7 | 10 | 77 |
| Zastupovanie za Záložnú kópiu | 58 | 130 | 188 | 255 |
| Elixir za Aegis | 11 | 12 | 23 | 90 |
| Elixir za Ember | 49 | 100 | 149 | 216 |

Pri výmene hrdinu ostáva odmena Chronosovi. Pri výmene karty sa pôvodná odmena ruší. Zastupovanie teda mení aj príjemcu odmeny. Tieto dve výmeny kariet sme vybrali po výsledkoch B8.2d. Meranie ukazuje, komu z pôvodne neúspešných rozdaní by zmena pomohla. Odhad správania ľudí ani nezávislé potvrdenie najlepšej odmeny z neho nevyplýva.

Záznam B5/B7 po načítaní z JSON zachová vstup, cenu návratu a jedinú odmenu. Opakované rovnaké rozhodnutia dali vždy zhodný priebeh. Každú odlišnú sériu krokov sme prehrali aj v bojovom jadre v21. Zmenu odmeny po prehre sme v ňom overili opätovnou voľbou po tej istej výhre nad Hydrou. V21 hráčovi takúto voľbu po prehre zatiaľ neponúka. V meraní nebola remíza ani prekročenie limitu 40 ťahov alebo 240 akcií. Samostatná kontrolná remíza na rozdaní 47 automaticky obnovila pôvodný vstup, limity v testoch výpočet zastavili.

## Oddelená kontrola zranení

Na rozdaniach 1 001 až 2 000 použije `firstTwo` proti Hydre najviac dve akcie za ťah. Z 1 000 pokusov postúpilo 200. Pre každý sme zvolili prvú dostupnú trojicu v poradí v21 a Absolútnu hodnotu II, pri neprítomnosti Chronosa Validáciu dát II. Rovnakú trojicu, odmenu a poradie kariet dostala kontrola po bežnej Hydre. Proti Keeperovi hrá vždy priemerná stratégia.

| Padlí po obmedzenej Hydre | Páry | Výhry po bežnej Hydre | Výhry po obmedzenej Hydre | Zranení v aktívnej trojici po obmedzení |
|---|---:|---:|---:|---:|
| 0 | 51 | 14 | 1 | 0 |
| 1 | 67 | 28 | 12 | 0 |
| 2 | 82 | 17 | 4 | 82 |
| **Spolu** | **200** | **59** | **17** | **82** |

V 49 pároch vyhrala iba bežná cesta, v siedmich iba obmedzená, v desiatich obe. Rozdiel zahŕňa aj zostávajúce HP. Samotné zranenie nevysvetľuje všetky prehry. Na rozdaní 1 027 ostal zranený Chronos mimo tímu, no trojica vstúpila do boja s 26, 34 a 18 HP oproti 40, 34 a 24 HP v kontrole. Na 1 028 musela nastúpiť zranená Ember s limitom 21 HP. Elixir a Chronos odovzdali po 2 HP. Takýto presun 4 HP nastal vo všetkých 82 dvojiciach s dvomi pádmi.

## Reprodukcia z koreňa repozitára

```sh
export B4_MODELS=docs/simulations/b4/v21
node --test docs/simulations/b8-paired/retry.test.mjs
node docs/simulations/b8-paired/retry.mjs
node docs/simulations/b8-paired/retry-injuries.mjs
```

[Opakovania](retry.json) a [zranenia](retry-injuries.json) uchovávajú vstupy a súhrny. Prepínač `--records` vypíše aj jednotlivé záznamy pokusov vo formáte JSONL.
