# K2.4 · Elixir

29. 12. 2026 · Používateľ schválil sady [Ember](K2_3_EMBER.md) a Elixir vrátane Automatickej obnovy 4 + 4 → 5 + 5. Elixir zostáva v úvode zamknutá. Skúšky predpokladajú jej záchranu po Hydre. V klientovi sa nič neodomklo.

![Elixir, tri základné karty, odmena a postup na II](visuals/elixir-k24-board.webp)

## Čím sa hrá odlišne

Pri jednej zranenej postave sa hráč rozhodne medzi ochranou ihneď a liečením rozdeleným do dvoch ťahov. Keď tím ochranu nepotrebuje, Elixir využije horenie na silný zásah. Vlastný útok jej ostáva aj pri hre bez Ember.

| Stabilné ID | Karta | Energia | Cieľ | Základ → II |
|---|---|---:|---|---|
| `elixir-obnova` | Prenos zostatku | 1 | jeden živý hrdina vrátane Elixir | 7 → 9 HP, zvyšok na štít |
| `elixir-hodnoty` | Doplnenie hodnôt | 2 | živý tím | 3 → 4 HP každému |
| `elixir-korekcia` | Katalyzátor | 2 | boss | 8 → 10, pri horení 16 → 18 |
| `elixir-autoobnova` | Automatická obnova · NEW | 1 | jeden živý hrdina vrátane Elixir | 4 + 4 → 5 + 5 HP |

Prvé tri karty zaberajú tri miesta trojčlenného tímu v balíku deviatich kariet. Po výhre ponúknuť jednu II alebo výmenu Prenosu či Doplnenia za Automatickú obnovu. Katalyzátor zostáva ako posledný útok. Získanie novej karty nezahŕňa jej ďalšiu úroveň. V náhľade ukázať zvlášť okamžité HP, štít a predpokladanú neskoršiu obnovu pri ukončení ťahu.

- **Prenos zostatku** preberá ID Obnovy dát. Podľa [K1.4.1](K1_4_1_PRVA_VYMENA.md) lieči do maxima a prebytok sa stane štítom do konca ťahu. Pri 31 z 34 HP dá 3 HP a štít 4. Pri plných HP dá štít 7 bez aktivácie pasívky.
- **Doplnenie hodnôt** za 2 energie lieči všetkých živých naraz. Namiesto prototypových 5 HP používa simulácia 3, aby mal význam aj cielený Prenos. Prebytok zaniká.
- **Katalyzátor** nahrádza Korekciu výstupu. Cena sa mení z 1 na 2 a cieľ zo spojenca na bossa. Pri zásahu sa skontroluje prítomnosť aspoň jednej dávky ohňa. Pevný bonus 8 nemení počet ani silu dávok. Útok najskôr odčíta štít, horenie neskôr zníži HP cez štít. Ak Chronos už oheň odpálil, platí nižšie číslo.
- **Automatická obnova** z [K1.5](K1_5_ULTI_A_ODMENY.md) stojí 1 namiesto 2. Má jednu okamžitú a jednu neskoršiu dávku na začiatku ďalšieho ťahu. Plné HP pri prvej dávke nezrušia druhú. Po páde príjemcu ani po skončení boja sa už ďalšia dávka nepripíše. Pád Elixir nezruší naplánované liečenie preživšieho spojenca. Prebytok sa nemení na štít.

**Druhá dávka** prisúdi raz počas ťahu prvému skutočne liečenému hrdinovi +1 HP na začiatku ďalšieho ťahu, ak prežije. Pri spoločnom liečení rozhodne poradie v zostave. Bonus a odložená dávka sa sčítajú do maxima HP. Začiatok ťahu nespúšťa ďalšiu pasívku.

**Núdzová obnova** pri nabití 6 spotrebuje 2 energie a jedinú tímovú ulti. Doplní každému živému až 8 HP. Prebytok premení na štít najviac 5 na osobu. Padlých nevzkriesi. Obnova polovice stratených HP po výhre je samostatná.

## Overené poradie

- **Ember a Elixir.** Prehriatie a potom Katalyzátor proti Keeperovi so 136 HP bez štítu spôsobia 16 priamo a 5 ohňom vrátane Žeravého jadra. Zostane 115 HP. Opačne je to 8 + 5 a zostane 123 HP. V oboch prípadoch ostane jedna dávka.
- **Elixir pri 30 z 34 HP.** Doplnenie hodnôt pridá 3 HP, Prenos zostatku doplní 1 a vytvorí štít 6. Opačne vznikne štít 3 a spoločné liečenie už Elixir nezvýši HP. Pri oboch poradiach je naplánovaný jeden bod z pasívky.
- **Nebezpečný zásah.** Pri 6 HP a očakávanom zásahu 15 dostane cieľ z Automatickej obnovy 4 ihneď, ale padne. Náhľad ukáže nulu z ďalšej dávky. Kartu nemožno zahrať na padlého.

## Námety animácií A3

Vychádzať z pohybu dlane, smer lúča určí skutočný cieľ. Pod vybraným spojencom zvýrazniť iba kruh. Návrat má malý pohyb lakťa, bez presunu chodidiel. Časy sú návrhy od potvrdenia. Pri zníženom pohybe ponechať kontakt a výsledok.

| Animácia | Príprava a kontakt | Návrat a odlíšenie II |
|---|---|---|
| `elixir-transfer` | Nad dlaňou sa nakloní ampulka. V 0,46 s prúd doplní zdravie. Iba skutočný prebytok obopne príjemcu ako krátky smaragdový štít. | Do 0,83 s sa prúd uzavrie a ruka klesne. Pri II má prúd zlatý okraj. |
| `elixir-refill` | Elixir otvorí dlaň a po podlahe vyšle vlnu. Pri živých postavách stúpne hladina v priehľadných bunkách. V 0,52 s sa pridajú HP naraz. | Do 0,92 s bunky zmiznú. II ukáže ďalší svietiaci diel na ich hrane. |
| `elixir-catalyst` | Elixir vystrelí z dlane ostrý kryštál. V 0,38 s sa roztriešti na štíte alebo na znaku bossa. Iba pri existujúcom horení vyšľahne oranžový plameň. | Do 0,72 s sa po miernom spätnom ráze upokojí. II má dvojitú zelenú stopu, jeden kontakt. |
| `elixir-restore` | Dve kvapky vyletia k spojencovi. Prvá sa vstrebe v 0,40 s, druhá ostane pri ukazovateli HP a uvoľní sa až na začiatku ďalšieho ťahu. Pri páde zmizne. | Ruka sa vráti do 0,76 s. Pri II majú obe kvapky žiarivé jadro. |

## Kontrola náročnosti

Po 200 základných a 100 kontrolných miešaniach na kombináciu. Celkom 900 úvodných bojov a 27 000 pokračovaní s Elixir. Úvod vždy hrá pôvodná trojica a všetky stratégie prešli Hydrou. Zostávajú 4 energie, 5 kariet na začiatku ťahu, 9 v balíku, Hydra 80 HP, Keeper 136 HP. Po Hydre každý z pôvodnej trojice získa polovicu chýbajúcich HP zaokrúhlenú nahor. Elixir vstupuje s 34 HP.

Najväčší rozdiel nastal v tíme Elixir, Chronos a Ember bez Aegis. Čísla sú výhry z 300 nad Keeperom. Posledný stĺpec uvádza, v koľkých plánovaných výhrach prežili všetci traja.

| Voľba | Prvá dostupná | Po jednej | Celý ťah | Všetci prežili |
|---|---:|---:|---:|---:|
| Bez odmeny | 1 | 36 | 259 | 29 |
| Prenos II | 5 | 108 | 287 | 84 |
| Doplnenie II | 4 | 65 | 269 | 44 |
| Katalyzátor II | 4 | 52 | 281 | 58 |
| Obnova za Prenos | 2 | 26 | 240 | 22 |
| Obnova za Doplnenie | 35 | 109 | 295 | 69 |
| Za Doplnenie, skúška 5 + 5 | 54 | 170 | 299 | 136 |
| Za Doplnenie, skúška 6 + 6 | 72 | 250 | 299 | 212 |

Pri výmene Prenosu môže tím bez Aegis stratiť spoľahlivý zdroj štítu. V náhľade odmeny preto ukázať aj odchádzajúcu schopnosť. V tíme s Aegis a Ember pri plánovaní obidve základné výmeny vyhrali 300-krát. Navrhujeme nechať základ 4 + 4 a zvoliť II na 5 + 5. Skúška 6 + 6 už príliš pomáha aj pri hraní po jednej karte. II bola porovnávacia simulácia, nie druhá odmena za Hydru. Úspešnosť automatických postupov nepredpovedá výsledky ľudí.

## Stav a pôvod

30. 12. 2026 · Vyššie zostáva pôvodný návrh K2.4. V [aktuálnom výbere K2.12d](K2_12D_LADENIE.md) nahradila Delená dávka Doplnenie hodnôt a Dvojité sérum nahradilo Katalyzátor. [A3.9](A3_9_ELIXIR.md) zahŕňa tiež pasívnu Druhú dávku a ulti Núdzová obnova. Všetky zábery predstavujú skúšku po záchrane Elixir.

| Karta | Ilustrácia | Interná skúška | Vizuálny súhlas | A3 | Klient |
|---|---|---|---|---|---|
| Prenos zostatku | hotová | prešla | schválené | [A3.9 R1 schválená](A3_9_ELIXIR.md) | [v15.0](PWA_V15.md) |
| Delená dávka | hotová | prešla | schválené | [A3.9 R1 schválená](A3_9_ELIXIR.md) | [v15.0](PWA_V15.md) |
| Dvojité sérum | hotová | prešla | schválené | [A3.9 R1 schválená](A3_9_ELIXIR.md) | [v15.0](PWA_V15.md) |
| Automatická obnova | hotová | prešla | schválené | [A3.9 R1 schválená](A3_9_ELIXIR.md) | [v15.0](PWA_V15.md) |

[Atlas](visuals/elixir-k24.webp) je pôvodný generovaný návrh projektu podľa štylistiky [Aegis](visuals/aegis-k22.webp). Bez nových externých assetov. Zdrojový PNG 1536 × 1024, SHA-256 `6bb9213578175d2cf8cbefa8ee5fb2a3218170d0772e2473c070933d74c7237d`. FFmpeg, WebP kvalita 96 bez zmeny rozmerov. Čítať po riadkoch. Rámy a texty sú v spoločnej šablóne. Kľúče l, t, x, E sú iba interné. Historické súboje ponechať pri pôvodných pravidlách a ID.

```sh
cd docs/simulations
node k24-check.mjs
node k24-study.mjs 200 0
node k24-study.mjs 100 31000
node k24-board.mjs
```

Skontrolovaných 5 940 kombinácií náhľadu a zahrania, navyše prenos štítu, pád príjemcu alebo zosielateľky, odložené liečenie, pasívka, ulti a poradie s Ember. Vykreslenie používa @napi-rs/canvas, Liberation Serif a Noto Sans. Všetky štyri výstupy boli opakovane zhodné po bajtoch. Štúdia neobsahuje skúšku na telefóne ani nasadenie.
