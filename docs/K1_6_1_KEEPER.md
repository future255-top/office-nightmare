# K1.6.1 · Päť kariet a Deadline Keeper

29. 12. 2026 · Hráč si vybral **5 kariet na začiatku každého ťahu**. Toto rozhodnutie má prednosť pred odporúčaním štyroch v [K1.6](K1_6_VYVAZENIE.md). Dobratím možno prekročiť päť až po strop sedem. Po páde hrdinov môže v balíku zostať menej ako päť kariet. **Zmeny Keepera sú skúšobné.** Bez nasadenia.

## Návrh pre druhý boj

Odporúčam vyskúšať **136 HP a Posledný podpis**. Pri rovnakom počte kariet núti hráča rozhodnúť, kto dokončí ťah. Alternatívou je Povinná porada, ktorá lepšie brzdí čisto útočnú hru. Vždy sa používa iba jedna z týchto schopností. Prvý boj s Excel Hydrou ostáva výučbový na 80 HP. Zo skúšky K1.6 preberáme 4 energie, 9 kariet, obnovu polovice straty HP nahor po Hydre a zo schváleného K1.5 jednu ulti na tím za 2 energie po nabití 6.

| Variant | 1. Tlak termínu | 2. Nadčas B | 3. Útok na všetkých |
|---|---|---|---|
| Uzávierka | 15 na jedného | 9 alebo 5 | 11 každému |
| Silnejší úder | 18 na jedného | 9 alebo 5 | 13 každému |
| Povinná porada | 15 na jedného | 9 alebo 5 | 15 každému, aktívnemu hrdinovi iba 9 |
| Posledný podpis | 15 na jedného | 9 alebo 5 | 8 každému, poslednému aktívnemu hrdinovi spolu 16 |

- Pri Nadčase B dostane jeden hrdina za 9, ak zostala energia. Pri nule dostane každý živý za 5. Štíty, oslabenie a cielenie z K1.5 platia.
- Fáza II sa určí pri oznámení útoku na začiatku ťahu, keď HP klesnú na polovicu alebo nižšie. Pri 136 HP je to 68. Všetky zásahy sú od tejto chvíle o 3 silnejšie. Ohlásená fáza sa uprostred ťahu nemení.
- **Podpis** drží na začiatku živý hrdina s najviac HP. Po každej zahranej karte alebo ulti ho preberá jej používateľ. Pri štíte a liečení teda rozhoduje pôvodca. Pokiaľ nikto nič nezahrá, ostáva pôvodný držiteľ. Ide o jediný silnejší zásah, účinky úplného bloku sa nespustia dvakrát.
- **Na porade** stačí hrdinovi jediná vlastná karta alebo ulti, aby znížil svoju ujmu o 6 pred štítom. Opakované zahranie sa nesčítava. Pasívky, odplata a doznievajúci oheň nemenia účasť ani podpis.
- Rozhranie ukáže držiteľa, účasť a očakávanú stratu HP už počas výberu karty. Zrušenie náhľadu vráti pôvodný stav. Ak bossa dorazí horenie, nekoná.

## Skúška poradia v tréningu

V súbore **K1_6_1_Keeper.html** otvor **Skúška poradia** a potom **Zahrať tento ťah**. Výsledky oboch možností počíta simulátor. Úvodné dva ťahy sa skutočne prehrajú podľa pravidiel nad modelovými HP. Rozdanie 6, pôvodný tím, Absolútna hodnota II, Posledný podpis. Keeper pri 136 HP začína tretí ťah s 97 HP.

Zahraj Validáciu dát na Chronosa a Absolútnu hodnotu II. Zostávajú dve energie.

| Posledné dve karty | Podpis | Aegis | Chronos | Ember | Strata Keepera |
|---|---|---:|---:|---:|---:|
| Kontrola duplicít → Tepelná poistka | Ember | 10 | 20 | 0 | 23 |
| Tepelná poistka → Kontrola duplicít | Aegis | 2 | 20 | 8 | 23 |

Chronos v oboch prípadoch zablokuje 8, čo aktivuje odplatu za 4. Tím stratí v oboch prípadoch rovnaký súčet HP, no druhé poradie zachová všetkých troch hrdinov aj ich karty.

V nastaveniach možno nezávisle zvoliť 112, 128, 136, 144 alebo 160 HP a jeden zo štyroch variantov. **Zopakovať Keepera** zachová zostavu, odmenu, vstupné HP a číslo rozdania. Rýchly vstup bez odohratia Hydry používa vzorové HP 39, 31, 27 po obnove, odvodené z rozdania 9 pri hraní po jednej karte. Skúška poradia má vlastný príklad 38, 25, 21 pred prvým ťahom Keepera. Pri riadnom prechode z Hydry sa vždy použije výsledok hráča. Posledných osem výsledkov je dostupných počas otvorenia súboru.

## Čo ukázali simulácie

Rovnaké stratégie ako v K1.6, pôvodná trojica, odmena Absolútna hodnota II. Pre každú kombináciu 500 rozdaní. Rovnaký postup hrá Hydru aj Keepera, takže výhry zohľadňujú aj stratené HP v prvom boji. Všetky štyri postupy vyhrali proti Hydre v každom z 500 rozdaní. V tabuľke sú výhry proti Keeperovi v percentách. Posledné dva stĺpce patria plánovaniu celého ťahu.

| Variant | Prvá hrateľná | Len útok | Po jednej karte | Plánovanie | Výhra s tromi živými | Ťahy za výhru |
|---|---:|---:|---:|---:|---:|---:|
| Uzávierka 112 HP | 42,6 | 48,2 | 96,2 | 100 | 99,4 | 6,52 |
| Uzávierka 136 HP | 5,0 | 0 | 65,0 | 99,2 | 81,8 | 8,10 |
| Silnejší úder 112 HP | 12,8 | 45,6 | 68,4 | 99,4 | 85,8 | 6,57 |
| Silnejší úder 136 HP | 0,4 | 0 | 16,4 | 82,8 | 17,8 | 8,21 |
| Povinná porada 136 HP | 13,4 | 0,4 | 77,6 | 100 | 89,0 | 7,97 |
| Posledný podpis 136 HP | 7,6 | 6,0 | 70,8 | 100 | 85,0 | 8,07 |

**Prečo 136 HP.** Pri Podpise a hraní po jednej karte v porovnaní 250 rozdaní na každý počet HP klesala úspešnosť postupne zo 99,6 % cez 84,4 %, 73,2 %, 53,2 % až na 19,2 %. Súčasné zvýšenie bežných útokov a HP na 136 by príliš trestalo aj premyslenú obranu. V samostatnej kontrole na 250 ďalších rozdaniach vyšlo pri Podpise so 136 HP hranie po jednej karte na 66,8 %, plánovanie na 100 % a výhra s celou trojicou pri plánovaní na 84,8 %.

### Kde môže byť boj stále príliš ľahký alebo ťažký

- **HP z Hydry výrazne menia výsledok.** Keď Hydru vždy hral plánujúci postup a až pri Keeperovi sa zmenila stratégia na čisto útočnú, pri Podpise na 136 HP bolo 76,8 % výhier s Absolútnou hodnotou II. Pri Porade za rovnakých podmienok 8,4 %. Obe hodnoty sú z 250 rozdaní. Údaj 6,0 % z hlavnej tabuľky preto nevystihuje útok po veľmi dobre zvládnutej Hydre.
- **Odmena.** Pri výmene Náhodnej vzorky za Maticový súčin vyhral postup len s útokmi v oboch bojoch proti Podpisu v 50,2 % z 500 rozdaní. Pri Porade v 0,6 %. Pred finálnym rozhodnutím skúsiť rovnaký tím aj s touto odmenou.
- **Zostavy.** Pri Podpise 136 HP bez Aegis a s Absolútnou hodnotou II dosiahlo plánovanie 94,4 % výhier, ale iba 22,4 % výhier s tromi živými. Pôvodný tím v tej istej sérii dosiahol 100 % a 84 %. Bez Chronosa s Kontrolou duplicít II to bolo 100 % a 98,4 %, bez Ember s Absolútnou hodnotou II 100 % a 96 %. Rozdiely zahŕňajú odmeny aj príchod plne zdravej Elixir.
- **Všetkých 66 legálnych volieb odmeny a zostavy** sa preverilo na 100 rozdaniach pre každý zo štyroch postupov pri Podpise na 136 HP. Najslabšia voľba pri plánovaní bez Aegis bola výmena Absolútnej hodnoty za Maticový súčin so 69 výhrami zo 100. Rozdiel v cene karty môže znížiť možnosti obrany.

Simulácie opisujú správanie konkrétnych algoritmov. O náročnosti pre ľudí rozhodne až hranie. Pred ďalším zvyšovaním poškodenia porovnať Podpis a Poradu s tou istou odmenou a vstupnými HP. Všímať si, či hráč sám postrehne zmenu držiteľa a či má rozumnú možnosť zachrániť ohrozeného hrdinu.

## Reprodukcia

Z koreňa repozitára v Node. Každý príkaz pre štúdiu vypíše JSON po riadkoch. Sady zahŕňajú opakované kontrolné kombinácie, nesčítať ako nezávislú vzorku.

```sh
cd docs/simulations
node k15-check.mjs
node k16-check.mjs
node k161-check.mjs
node k161-study.mjs 500 0 core
node k161-study.mjs 250 20000 core
node k161-study.mjs 250 0 teams
node k161-study.mjs 250 0 fixed
node k161-study.mjs 250 0 hp
node k161-study.mjs 100 10000 rewards
```

[Profily](simulations/k161-keeper.mjs) · [Štúdia](simulations/k161-study.mjs) · [Testy](simulations/k161-check.mjs) · [Zdroj tréningu](simulations/k161)

Varianty majú indexy 0 až 3 v poradí prvej tabuľky. Druhý číselný parameter je posun pred prvým rozdaním. Séria fixed používa pri Hydre vždy plánovanie. V ostatných sériách hrá rovnaký algoritmus celý priechod. Výhry a výhry s tromi živými sa delia všetkými pokusmi danej konfigurácie.

Na zostavenie samostatného HTML v priečinku docs/simulations/k161 spusti `node bundle.cjs /cesta/K1_6_Vyvazenie.html` a následne `node check.cjs`. Zostavenie použije 22 existujúcich ilustrácií z overenej kópie predošlého tréningu. Predchádzajúci HTML súbor ostáva súkromný. Do repozitára nepatria fotografie, nové binárne dáta ani výstupný súbor.

Kontroly overili všetkých 20 kombinácií útoku a HP vrátane oboch fáz, zachovanie Nadčasu B, presun pri ulti, typy cieľov, štíty aj smrteľný zásah ohňom. Prepočet pôvodnej hlavnej série K1.6 dal zhodný výstup. Kontrola tréningu prešla 5 280 bojov, 114 625 zahraní, 39 930 ťahov a 850 simulovaných stlačení v HTML. Skontrolované aj vykreslené obrazovky. Pôvodná hra prešla 120 testami, zostavená verzia je bezo zmien. Skúška na fyzickom telefóne a s hráčmi zostáva otvorená.
