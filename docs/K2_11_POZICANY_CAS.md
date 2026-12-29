# K2.11 · Požičaný čas I a II

**Schválené pre návrh hry na oboch úrovniach.** [Kontrola všetkých sád](K2_12_KONTROLA_KARIET.md) nasleduje pred animáciami. Bez nasadenia.

29. 12. 2026 · Skúška návrhu druhej karty Chronosa po [K2.10](K2_10_ENERGIA.md). Iba simulátor. Klient, profil, zvuk, ilustrácia a nasadenie ostali bez zmeny.

**Na oboch úrovniach sa oplatí kartu niekedy vynechať.** Pri prvej úrovni stálo bezmyšlienkové použitie viac životov ako jej ignorovanie. Na druhej úrovni bolo hranie pri každom dobraní úspešnejšie ako vynechanie všetkých príležitostí. Selektívne hranie dopadlo ešte lepšie aj tam.

## Testované pravidlá

| Úroveň | Cena | Vrátená energia | Zisk teraz | Štart ďalšieho ťahu |
|---|---:|---:|---:|---:|
| I | 1 | 2 | +1 | 3 zo 4 |
| II | 1 | 3 | +2 | 3 zo 4 |

Na rozdiel od Časovej rezervy z K2.10 sa dá hrať pri ľubovoľnej kladnej energii. Zo 4 možno dočasne dosiahnuť 5 alebo 6. Dlh za tento ťah platí tím len v nasledujúcom ťahu, aj keby Chronos padol. Pri ďalšom použití sa splatnosť opäť týka najbližšieho ťahu. Pokiaľ sa karta znova nezahrá, energia sa následne vráti na 4. Po konci súboja sa dlh neprenáša. Tieto predpoklady boli rovnaké pre obe úrovne.

Zaplatenie a vrátenie sú jedna akcia. Požičaný čas nezapne Presný súčet pri dočasnej nule a nedoberá karty. Počíta sa 1 do nabitia ulti a prevezme Posledný podpis. Nadčas B sa riadi energiou na konci ťahu. Na nabitie 6/6 aj použitie ulti stále platí [K2.6](K2_6_ULTI.md).

## Výsledok proti Deadline Keeperovi

Trojica Aegis, Chronos a Ember má na začiatku 40, 31 a 27 HP. Keeper má 136 HP. V 1 000 párových súbojoch na stratégiu je rozdielom medzi úrovňami iba Požičaný čas. Pre I nebola pridaná iná odmena. V stĺpcoch sú výhry z 1 000 a z nich výhry s celou trojicou nažive.

| Stratégia | Výhry I | Všetci živí I | Výhry II | Všetci živí II |
|---|---:|---:|---:|---:|
| Nikdy nehrať, kartu ponechať v balíku | 995 | 738 | 995 | 738 |
| Zahrať ihneď ako prvú | 988 | 633 | 995 | 797 |
| Zahrať vždy, poradie vybrať podľa situácie | 984 | 610 | 992 | 801 |
| Selektívne, prah 6 | 1 000 | 777 | 1 000 | 858 |
| Selektívne, prah 4 | 998 | 763 | 1 000 | 871 |
| Selektívne, prah 8 | 998 | 781 | 1 000 | 855 |

V porovnaní s povinným hraním vo voliteľnom poradí priniesol stredný prah na I o 167 a na II o 57 viac výhier bez pádu. Na I sa zlepšilo 269 rozdaní a 102 sa zhoršilo, na II sa zlepšilo 133 a 76 sa zhoršilo. Výhoda zostala aj medzi druhými 500 rozdaniami (391 oproti 309 a 437 oproti 405). Kartu hral tento automat pri 1 302 zo 4 601 príležitostí na I a 2 089 zo 4 308 na II. To je pozorované správanie jednej stratégie, nie optimálna frekvencia.

**Dlh má merateľný následok.** Pri každej dostupnej karte na ceste strednej stratégie sme vyskúšali obe vetvy. V tej so zahranou kartou sme pri pokračovaní vytvorili aj kontrolnú kópiu ďalšieho ťahu. Dostala rovnakých hrdinov, HP, karty, bossa, náhodný generátor a stav ulti, menila sa iba energia z 3 na 4. Na I v 29 zo 4 067 a na II v 15 z 3 808 takýchto situácií so splatným dlhom neexistoval pri troch energiách žiadny spôsob, ako udržať všetkých živých do konca ťahu, pri štyroch existoval. Test zahŕňa aj prípady, v ktorých by sa automat rozhodol kartu vynechať. Ide o opakované príležitosti v súbojoch.

### Dve opačné rozhodnutia

- **Zahrať I.** V 7. ťahu rozdania 30019 mal Keeper 27 HP a mieril na Aegis za 18. Požičaný čas, Prehriatie, Súčet hodnôt a Absolútna hodnota ukončili boj bez pádu. Pri zvolenom postupe bez karty Aegis padla.
- **Vynechať II.** V 6. ťahu rozdania 30161 bolo lákavé zahrať všetky karty. Po využití Požičaného času mal Keeper v 7. ťahu ešte 19 HP. Aegis ostávalo 6 HP a štít 1 proti úderu za 18. Pri troch energiách Aegis padla pri každom poradí. S rovnakou rukou a štyrmi energiami stačilo Prehriatie a Súčet hodnôt. Pri skutočnom vynechaní v 6. ťahu sa vývoj balíka líšil, no automat vyhral v 7. ťahu so všetkými tromi nažive.

## Kontroly a interpretácia

- Na Hydre so základnou kartou prežili všetci v každom z 1 000 bojov pri všetkých stratégiách. V samostatnej sade s odmenou Validácia dát II a Požičaným časom I prežili všetci Keeperov boj 884-krát pri prahu 6 a 763-krát pri povinnom hraní.
- Pri umelom vstupe do boja s 22/16/14 HP a stropmi 48/24/21 vyhral automat s prahom 6 na I 136 súbojov, pri povinnom hraní 56. Na II to bolo 221 a 182. Tento test neurčuje náročnosť zatiaľ nenavrhnutých bossov.
- Po každom dobraní plánovač prejde dostupné poradia, ciele, ukončenie ťahu aj ulti. Vyberá pomocou hodnotenia z K1.6 bez prístupu k budúcim kartám. Hráčske stratégie hodnotia len aktuálny ťah. Pri selektívnom hraní sa uprednostní výhra bez pôžičky, dorazenie bossa a záchrana hrdinu. Inak musí zisk v hodnotení dosiahnuť prah. Body zohľadňujú poškodenie, stratu HP, štít bossa, horenie a nabitie. Prah nie je nové pravidlo pre hráča. Silnejšia okamžitá voľba nemusí byť lepšia v ďalších ťahoch.
- Z každej série 500 počiatočných rozdaní sa porovnávajú tie isté pozície pred prvou akciou. Rôzne poradia menia odklad aj budúce miešanie. Iba izolovaná kontrola splátky fixuje všetko ostatné aj v ďalšom ťahu. Počty sú výsledky simulátora, ľudské rozhodovanie a ostatné zostavy s Elixir ostávajú na ďalšie overenie.

## Reprodukcia

V Node.js 24 spustiť z priečinka `docs/simulations` príkaz `bash k211-test.sh`. Šesť prípadov × šesť stratégií × 1 000 súbojov predstavuje 36 000 behov na jedno meranie bez dodatočných vetiev. Prvá séria používa 30001–30250 a 50001–50250, druhá rovnaké rozsahy posunuté o 60000. Pri opakovaní nastala presná zhoda oboch CSV a príkladov. Prešli aj 120 testov klienta a kontroly K2.1, K2.5 a K2.6.

- [Pravidlá a výber ťahu](simulations/k211-loan.mjs), [párový test](simulations/k211-run.mjs) a [kontroly](simulations/k211-check.mjs).
- [Výsledky](simulations/k211-strategy.csv) používajú `intact` pre výhry bez pádu, `seen` pre ťahy s kartou a `uses` pre jej použitia. `always` je povinné zahranie vo voliteľnom poradí, `first` je okamžité zahranie. Riadky `all` sú súčty oboch sérií.
- [Vetvy rozhodnutí](simulations/k211-pairs.csv) porovnávajú použitie s vynechaním a účinok splátky. `forcedLoss` označuje neodvratný pád pri 3 energiách odvrátiteľný pri 4. [Príklady](simulations/k211-cases.json) obsahujú presné ruky, ciele a akcie.
