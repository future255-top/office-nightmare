# B8.5.1a · Boss verí vlastnému výpočtu

Štyri schválené úrovne v skúšobnom simulátore. Boss môže spoznať hráča a aj tak zopakovať neúspešný postup. Žiadne učenie z prehier, čítanie ruky, zvyšovanie sily ani trvalý profil hráča.

1. Hydra ostáva pri pôvodnom scenári. Overená pevná voľba v teste a pôvodný vstup do kampaní.
2. Keeper, Inbox a Dashboard môžu zmeniť cieľ útoku na jedného hrdinu. Pri príležitosti skúšame 31 %, po úplnom bloku 46 %. Prednosť má najsilnejší iný hrdina podľa HP nad polovicou zdravia a nad avizovanou silou zásahu.
3. Query, SAS, Meeting a Auditor môžu nasledujúce kolo ešte raz sledovať rovnakého hrdinu, pokiaľ je vhodný. Potom príde prestávka. Bez hodnotenia budúcich ťahov.
4. Hallucination a Corporate majú rovnakú taktiku ako tretia úroveň. Pri opakovaní v rámci tej istej cesty dostanú informáciu, či hráč v minulom pokuse niečo úplne zablokoval. Ovplyvní iba úvodnú vetu. Návrh po bloku znie „Zase ten štít? Môj výpočet bol správny.“

Mení sa iba voľba cieľa cez existujúce presmerovanie pri avíze. Hráč sa rozhoduje podľa nového avíza. Poradie schopností ostáva pôvodné. Samostatná náhoda pre pokus nesúvisí s pamäťou. Prototyp nemá úložisko ani rozhranie v hre.

## B8.5.1a · Pôvodný výsledok z 56 kontrolných ciest

Osem semien × sedem prvých záchran. Pôvodná kampaň so záložnými stratégiami určuje dosiahnuteľné vstupy. Z každého vstupu idú samostatné súboje bez prenosu zmien do ďalšej kapitoly. Keeper iba priemerný štýl, ďalej aj začiatočník. Rovnaké vstupy sa môžu prekrývať. Výsledky neodhadujú úspešnosť ľudí.

| Štýl | Dvojice | Pôvodné prehry | Nové prehry | Výhra prešla na prehru | Prehra prešla na výhru |
|---|---:|---:|---:|---:|---:|
| Začiatočník | 416 | 205 | 195 | 12 | 22 |
| Priemerný | 472 | 127 | 129 | 17 | 15 |

V 401 z 888 dvojíc sa oproti pôvodnej verzii zmenil vykonaný útok alebo cieľ v spoločnej časti záznamu. Pri porovnaní dvoch nových pokusov s rovnakým rozdaním sa líšilo 486 z 888. Samotné predĺženie boja sa nepočíta.

Po 52 prehrách na posledných dvoch bossoch sme porovnali druhý pokus s pamäťou a bez nej pri rovnakej náhode. Zhodovali sa zásahy podľa kola, názvu a cieľa, bloky, počty krokov, konečné HP aj výsledok. V 44 prípadoch sa medzi prvým a druhým pokusom zopakoval úplný blok rovnakého útoku na toho istého hrdinu. Patrí sem aj plošný zásah. Nie je to meranie pocitu hráča.

Pred prípadným nasadením skúsiť menej presmerovaní na Meetingu (začiatočník 0 → 4 prehry z 56), Auditorovi (priemerný 34 → 37 z 56) a vo finále (priemerný 0 → 4 z 38). Hallucination má pre začiatočníka stále 36 prehier zo 42. Tlak v B9 skúšať oddelene.

## B8.5.1b · Miernejšie presmerovanie

Pri troch bossoch je nová šanca pri vhodnom cieli 26 % namiesto 31 %, po úplnom bloku 39 % namiesto 46 %. Pokračovanie plánu a pamäť ostali rovnaké. Porovnanie s B8.5.1a používa rovnaké vstupy, štýly a náhodné čísla po kolách. [Aktuálne výsledky](novice.json) uvádzajú v adjustment počet zmien pri avíze vrátane pokračovaní v prvom pokuse, pôvodné prehry a zmeny výsledkov.

| Boss | Súboje | Presmerovania pred → po | Prehry hráča pred → po |
|---|---:|---:|---:|
| Meeting | 112 | 138 → 121 | 4 → 3 |
| Auditor | 112 | 58 → 50 | 85 → 84 |
| Corporate (Architekt) | 76 | 93 → 82 | 4 → 4 |

V 300 porovnaniach ubudlo 36 z 289 presmerovaní. Dve prehry sa zmenili na výhry, opačne žiadna. Vo finále ostali rovnaké štyri prehry priemerného štýlu. Počet dvojíc s rozdielnymi zásahmi pri opakovaní klesol zo 166 na 157 z 300. Ostatné riadky merania sa zhodujú. V celej vzorke 888 dvojíc je teraz 322 prehier a 477 odlišných priebehov medzi pokusmi. Pamäť opäť neovplyvnila žiadny z 52 kontrolných pokusov. Bez zmeny klienta.

## Reprodukcia z koreňa repozitára

Použitý Node 24. Kontroly pôvodného priebehu porovnávajú výsledok, počet krokov a konečné HP. [Údaje po bossoch](novice-first.json) obsahujú aj počty zmien oproti základu (changed), rozdielov medzi pokusmi (variant), nadväzujúcich presmerovaní (follows), skúšok pamäte (memory) a opakovaných blokov (repeatBlock).

```sh
export B4_MODELS=docs/simulations/b4/v21
node docs/simulations/b8-campaign/novice.mjs
node --test docs/simulations/b8-campaign/{novice,play}.test.mjs
```
