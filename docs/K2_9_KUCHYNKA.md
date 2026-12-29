# K2.9 · Kuchynka a návrat padlých

29. 12. 2026 · **Schválené pravidlá K2.9. Kuchynka je iba po 3., 6. a 9. bossovi.** Schválenie sa týka voľby namiesto odmeny, rozsahu liečenia, zranenia, povinnej prestávky a núdzového návratu za 4 HP. Pravidlá sú overené v simulátore. Bez nasadenia, zásahov do uložených hier, grafiky či zvuku.

## Jedna voľba na mape

| Po prvom víťazstve | Čo sa otvorí |
|---|---|
| 1, 2, 4, 5, 7, 8 | Bežná odmena [K2.7](K2_7_ODMENY.md). Nová karta výmenou za jednu pôvodnú alebo vylepšenie na II. |
| **3, 6, 9** | **Kuchynka** na ceste k 4., 7. alebo 10. bossovi. Jedna voľba na mieste bežnej odmeny. |
| 10 | Koniec testovanej trasy. Bez ďalšej kuchynky či platby za návrat do ďalšieho súboja. |

- **Oddych.** Celá odomknutá družina vrátane rezerv dostane plné HP. Zmiznú zranenia aj povinná prestávka. Možno nasadiť pôvodnú trojicu. Nikto neodovzdá HP. Hráč sa vzdá jedného vylepšenia.
- **Vylepšiť kartu.** Jedna karta nasledujúcej zostavy z I na II za rovnakú energiu. Ostáva bežná obnova, zranenia a povinná výmena. Napríklad štít Validácia dát sa zvýši z 8 na 10.

Kuchynka nemá vlastné číslo bossa a nespotrebúva prestávku zraneného. Na mape môže byť zamknutá, dostupná alebo vybavená. Nasledujúci boss sa otvorí po rozhodnutí. Voľbu nemožno odložiť do neskoršieho súboja ani získať druhý raz zopakovaním bossa. Prípadná záchrana nového hrdinu sa započíta pred zostavením tímu.

## Následky pádu

1. Počas súboja ostávajú pravidlá K2.8. Pri 0 HP padnú karty hrdinu z obehu. Pád všetkých troch je prehra bez novej odmeny, obnovy ani odpočtu prestávky.
2. Po víťazstve sa trojici raz obnoví polovica chýbajúcich HP zaokrúhlená nahor z pôvodného maxima. Padlý má zranenie a strop 75 % pôvodného maxima zaokrúhlený nahor. Chronos sa teda vracia so 16 z 24 namiesto 16 z 32. Liečenie v boji rešpektuje nový strop.
3. Pokiaľ je zaňho náhrada, padlý vynechá ďalšieho bossa. Po jeho porážke sa smie vrátiť. Zranenie pretrváva v rezerve. Zmizne po vyhratom súboji, ktorý hrdina osobne prežije, alebo pri Oddychu. Opakované zranenia neznižujú strop ďalej.
4. Ak sú dostupní menej ako traja, povolá sa len chýbajúci počet padlých. Pri dvoch padlých a jednom náhradníkovi rozhodne hráč, kto sa vráti. Núdzovo nasadený si nepresúva povinnú prestávku do budúcnosti.
5. Pri núdzovom návrate musí **4 HP z cieľovej obnovy** za každého navrátilca poskytnúť zvyšok nastupujúcej trojice. Chronos dostane 12 vlastných a 4 darované HP, spolu 16. Živí darcovia vrátane náhradníka sa delia rovným dielom. Hrdinovi musí zostať minimálne 1 HP. Pri nedostatku dostane príjemca len skutočne poskytnutý podiel. Energia na zahranie kariet sa nemení.

Pred potvrdením ukázať presné HP, stropy, darcov aj mená hrdinov, ktorí vynechajú súboj. Prehliadanie možností je bezplatné. Potvrdenie uzamkne zostavu, odmenu aj odpočty spolu. Opakovaný pokus začína z už potvrdeného stavu.

## Príklad po páde dvoch

Aegis prežila s 12 zo 48 HP, Chronos aj Ember padli. Po obnove má Aegis 30 HP.

| Dostupné náhrady | Kto nastúpi pri voľbe karty | Kto vynechá boj |
|---|---|---|
| 0 | Aegis 22/48, Chronos 16/24, Ember 14/21 | Nikto. Aegis dá 4 HP každému. |
| 1, zdravá Elixir | Aegis 28/48, Chronos 16/24, Elixir 32/34 | Ember. Aegis a Elixir dajú po 2 HP. |
| 1, zdravá Elixir | Aegis 28/48, Elixir 32/34, Ember 14/21 | Chronos. Aegis a Elixir dajú po 2 HP. |
| 2 alebo viac | Aegis 30/48 a dvaja náhradníci bez odpočtov | Chronos aj Ember. |
| Oddych v kuchynke | Možno hrať Aegis 48/48, Chronos 32/32, Ember 28/28 | Nikto. Hráč nezíska II. |

Pri piatich odomknutých hrdinoch po páde dvoch zostane jeden preživší a dvaja náhradníci. Náročnosť preto neskôr vytvára najmä strata zohranej zostavy a pretrvávajúce zranenie. HP sa neodoberajú, ak netreba nikoho núdzovo vrátiť.

## Čo sa preverilo

[Simulátor mapy](simulations/k29-map.mjs) nadväzuje na katalóg K2 a na [pravidlá zranenia](simulations/k29-injury.mjs). Osem priechodov pokrylo všetky kombinácie voľby liečenia a vylepšenia v troch kuchynkách. Overené aj kratšie trasy dĺžky 1 až 10, dvojité potvrdenie, staré potvrdenie po presune, opakovaný boj, prehra, znovunačítanie modelu cez JSON, výmena NEW a neskoršie vylepšenie, zotavenie v rezerve aj v boji. Pri 3 až 10 miestach v družine prešlo 4 050 kontrol prechodu s rôznymi cenami. Ďalších 3 408 prípadov preverilo výber z dvoch padlých s jednou rezervou.

V [kontrole K2.8](K2_8_KOMBINACIE.md) s pôvodnou trojicou a Validáciou dát II porazila stratégia plánovania celého ťahu Keepera v 499 z 500 súbojov, z toho v šiestich s dvoma padlými. Pri výbere vždy jednej akcie vyhrala 324-krát, z toho 144-krát s dvoma padlými. Pád dvoch je teda možný už pred prvou kuchynkou.

### Záťažová skúška

Rovnakých 500 miešaní pre každý variant, ako protivník slúžil už overený Keeper so 136 HP. Vstupy po dvoch pádoch sú umelo pripravené. V príklade bez rezervy sa pri plánovaní viditeľného ťahu dosiahli tieto výsledky.

| Pravidlo pre príklad s Aegis | HP pri nástupe | Výhry z 500 |
|---|---|---:|
| Predchádzajúce pravidlá K2.8 | 30 / 16 / 14 | 222 |
| Obnova zo zníženého maxima a prenos 4 za každého | 22 / 12 / 11 | 53 |
| **Obnova z pôvodného maxima a prenos 4 za každého** | **22 / 16 / 14** | **96** |
| Obnova z pôvodného maxima a prenos 6 za každého | 18 / 16 / 14 | 66 |
| Oddych bez vylepšenia karty | 48 / 32 / 28 | 499 |

Schválená cena je 4 HP za jedného hrdinu. Rozdiel 222 oproti 96 je už veľký. Pri jedinej preživšej Ember s 1 HP jej z 15 po obnove zostane 7, pri cene 6 by jej ostali iba 3. S Elixir v zálohe, navrátilcom Chronosom a cenou 4 vyhralo plánovanie 489 z 500. Takú zostavu sa môže oplatiť nasadiť aj bez Oddychu.

[Výsledky](simulations/k29-results.csv) zahŕňajú päť situácií a sedem variantov. A12, C12 a E1 sú preživší Aegis s 12, Chronos s 12 a Ember s 1 HP. Pri A12+C a A12+E je k dispozícii Elixir a vracia sa Chronos alebo Ember. Old znamená pôvodné HP, stack4 a stack6 zníženú obnovu, číslo samotné zachovanie pôvodnej obnovy s daným prenosom, heal plné HP bez karty. Ostatné vetvy používajú Validáciu dát II. Greedy hodnotí jednu akciu, plan dostupný ťah. Posledný stĺpec počíta výhry plánovania s tromi živými.

**Hranice merania.** Trasy po druhom bossovi používajú zadané výsledky súbojov. Pravidlá pre väčšie rezervy majú skúšobné HP. Nejde o meranie úspešnosti ľudí ani obtiažnosti bossov 4 a 5. Otvorená je najmä otázka, či sa pri dvoch pádoch bez rezervy oplatí vzdať sa Oddychu. Zopakovať s reálnymi balíkmi a útokmi po vytvorení ďalších bossov. Prešli aj kontroly K1.5 až K2.8 a 120 testov klienta. Mapu v hre, skutočné ukladanie a grafické stavy zatiaľ neprepájame.

## Opakovanie

Z prostredia K2.8 s Node.js 24 a závislosťami pre katalóg kariet.

```sh
cd docs/simulations
node k29-check.mjs
node k29-map-check.mjs
node k29-study.mjs > /tmp/office-k29-study.txt
tail -n +3 /tmp/office-k29-study.txt | cmp - k29-results.csv
```
