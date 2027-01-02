# BD19 · Čo skutočne vyberá D5

Referencia `ff5d6e79`. Čítaj [dáta](behaviour.json) v poradí D4. Číslo v kóde obmeny je ID modelu. KPI je desiaty, model 11. Archivár je jedenásty, model 10. Každý profil preberá aj nasledujúce spoločné pravidlá.

- A, B, C sú opakujúce sa pozície od prvého ťahu. Základ beží povinne, ak neprejde obmena. Pri `one` zasahuje spravidla hrdinu s najviac HP, pri `area` všetkých na B. Modely 8, 10–13 menia opakovaný základ medzi one a area. Predvoľba obmeny je najzdravší alebo prví dvaja podľa HP, pokiaľ pravidlo neurčuje inak. Oslabenie a štíty upravujú zásah, zvolený útok ostáva. Pri plošnej sile sa miera bloku vyhodnocuje po cieľoch.
- Percentá sú vstupy do `pick` pred násobiteľmi. V D5 light násobí nepovinnú šancu 0,35 na modeloch 2, 4, 5, 8, 11–14. Výber vynecháva poslednú rovnakú obmenu. Ak sa opakuje základ, dostupnú obmenu môže vynútiť aj bez úspechu hodu. Ani 100 % neprerazí prázdnu množinu prípustných akcií. Čísla účinkov v tabuľke sú pred prídavkami D5.
- Úroveň 1 nemení cieľ cez `aim`. Úrovne 2 až 4 pri jednom cieli skúšajú zdravšieho kandidáta nad polovicou vlastného maxima a nad silou útoku, 31 % alebo 46 % po úplnom bloku. Modely 7, 9 a 15 používajú 26/39 %. Od 3 je možný jeden následný pokus sledovať cieľ a prestávka. Zmena musí zachovať názov a silu. `2a,3a,6a,11d` majú vlastné ciele. Plocha sa nepresmerúva cez `aim`.
- Po každej prehre sa vynuluje taktika, predchádzajúca akcia aj rozrobená mechanika. Nový pokus dostane samostatné rozdanie a pomoc D. Pri nepárnom opakovaní s úžitkom aspoň 8 HP liečenie, pri druhom či piatom inak karta, vo zvyšku energia. V D5 aj rada Auditora po dvoch prehrách. Pamäť predchádzajúceho bloku majú len 14 a 15 na úvod. Zostavu a štýl mení automat hráča, boss sa netrénuje.

## 1. hydra · inteligencia 1 · I

Chyba vzorca · Trojité hodnotenie · Ochrana dát. 1a Kruhový odkaz.

Najviac HP, všetci, vlastný štít. Od druhého cyklu na A ponuka 1a (55 %). Zbor opakuje výpočet. Úplný blok 1a ho stojí 5 HP. Súčet strát 18 preruší ochranu. Kombá iba cez účinky.

## 2. keeper · inteligencia 2 · ≤68

Tlak termínu · Nadčas · Časová pečiatka. 2a Predčasná uzávierka.

Najviac HP. Nadčas obíde predošlého príjemcu, pri prázdnej energii zasiahne všetkých. Pečiatka zvýrazní posledného aktéra. II B s dvomi živými ponúkne 2a (80 %). Nalieha na rýchlosť. Tri bežné karty znížia 2a z 12 na 6 aj bez komba. Tlak série možno kryť štítom.

## 3. inbox · inteligencia 2 · ≤72

Duplicitné správy · Odpovedať všetkým · Hlásenie o incidente. 3a Nesprávny adresát.

Značka zo správ alebo najviac HP, stred je plošný. C s dvomi živými ponúka 3a (55 %). Adresát 3a má najviac HP so štítom, môže sa zmeniť v ťahu. Bežný útok zohľadňuje spam. Recept sám nemení voľbu.

## 4. dashboard · inteligencia 2 · ≤60

Filter ohrozených · Miera rizika · Obnova dát · Prerušený vzťah. 4a Skreslená mierka.

Najviac HP, plošne, obnova iba v I, namiesto nej v II vzťah. A pri živom kryštáli 4a (65 %, pri jednom 90 %). Zrkadlí stav kryštálu. Zásah do označeného znižuje 4a na 8, rozbitie na 0. Prepojenie v II nesie príznak blokovania prvého komba.

## 5. query · inteligencia 3 · ≤78

INNER JOIN · DELETE · ROLLBACK. 5a DISTINCT.

JOIN delí silu medzi dvoch s najviac HP. Ďalšie dva mieria na jedného. A s dvomi živými 5a (55 %). DELETE preruší blok 8. ROLLBACK skúma rozdelenie škody medzi akcie. DISTINCT odráta 2 za každého rôzneho aktéra, bez požiadavky na recept.

## 6. sas · inteligencia 3 · ≤80

Opakovaný výpočet · Chýbajúca hodnota · Spojenie tabuliek · Obnovené záznamy · Celkový súčet. 6a Dedičstvo starej verzie.

Päť krokov, druhý a štvrtý plošné. Najviac HP alebo označený cieľ, živé záznamy pridávajú zásahy. Piaty v II 6a (80 %). Vracia staré dáta. Zničené záznamy oslabia 6a a vracajú po 4. Kryť označeného, kombo pomáha cez odstránenie záznamu.

## 7. meeting · inteligencia 3 · ≤76

Tichý súhlas · Povinná účasť · Zamietnutá námietka. 7a Skákanie do reči · 7b Jednomyseľne schválené.

Hlasovanie upraví poradie ďalších dvoch. Najviac HP alebo všetci pri účasti. Dvaja živí umožnia 7a namiesto účasti (65 %), v II aj 7b namiesto námietky (75 %). Manipuluje poradím. Úplný blok námietky zastavuje rast. Po označenom nech zahrá kolega pri 7a. Dvojica chráni oboch pri 7b.

## 8. firewall · inteligencia 3 · < polovica

one · area. 8a Karanténa · 8b Otvorený port · 8c Núdzové vypnutie.

Protokol ochrany, útoku alebo opravy. II C bez útoku ponúka 8c naisto. Inak 8a a pri ochrane s dvoma živými dvakrát vážená 8b (53 %). Kontroluje priechod. Štít 5 znižuje 8a. Zrušenie jeho štítu odoberie druhý cieľ 8b. Strata 12 vrátane horenia tlmí 8c. Bez testu receptu.

## 9. auditor · inteligencia 3 · ≤84

Záznam o pochybení · Nedostatok dôkazov · Záverečná správa. 9a Krížová kontrola · 9b Chýbajúci podpis.

Najviac HP alebo plošná kontrola. B s dvoma živými ponúkne 9a, A v II 9b (obe 65 %). Pamätá dve posledné schopnosti. Opakovanie pridáva nález, obranu môže skrátiť kontrola. Pri 9a pomôžu obaja označení, pri 9b posledný podpis. Hex ruší príplatok.

## 10. kpi · inteligencia 3 · < polovica

one · area. 11a Naháňanie plánu · 11b Úsporné opatrenia · 11c Plošné hodnotenie · 11d Červená hranica.

V dvojťahovom okne strata 11a (45/85 %), prežitie 11b (48 %), nezranení 11c (85 %), značka na konci II 11d naisto. Bez obmeny počas opravy. Sleduje čísla. Krytie bráni plneniu cieľa, 11d slabne od 75 % HP cieľa. Aurora ruší získaný štít. Kombo mení merané hodnoty.

## 11. archivist · inteligencia 3 · < polovica

one · area. 10a Krehký zväzok · 10b Výpožičná lehota · 10c Uzavretý fond.

Mimo oddychu s pečaťou II C 10c naisto. Inak 10b a dvakrát vážená 10a s pečaťou (55 %). Chráni zväzky. Rozbitie oslabí 10a/c, blok pri 10b môže dobrať kartu. Neporušená pečať dáva 12 štítu na ťah. Kombo sa hodnotí podľa účinkov.

## 12. replica · inteligencia 3 · < polovica

one · area. 12a Spätný úder · 12b Dutý pancier · 12c Zle skopírovaná pomoc · 12d Rozladený duet.

Na konci neprerušenej analýzy podľa prvej uloženej vzorky útoku, štítu alebo liečenia 12a/b/c (85 %). Dvaja sledovaní v II C 12d naisto. Napodobňuje. Zničenie 12b vracia 5. Dvojica otočí liečenie pri 12c. Prerušenie analýzy dvojicou alebo trojicou má prednosť. Nox môže zrušiť kopírovanie.

## 13. admin · inteligencia 3 · < polovica

one · area. 13a Odmietnutý prístup · 13b Odhlásenie · 13c Zmena oprávnení · 13d Nútený reštart.

Pri zámku 13a, dvoch živých 13b, v II so zámkom bez štítu 13c (62 %). V II C so zámkom alebo tromi kľúčmi 13d naisto. Lipne na právach. Otvorenie zámku oslabí a alebo zruší štít c. Pri b pomôže hra oboch označených, pri d aj kľúče. Nexus vracia kartu.

## 14. hallucination · inteligencia 4 · ≤88

Falošný odraz · Naučený vzorec · Cena ilúzie. 14a Prasknuté zrkadlo · 14b Dvojitá expozícia · 14c Neexistujúca chyba.

Najviac HP, všetci, najviac HP. B po uzavretej úlohe ponúka 14a, pri dvoch živých b a pri dvoch kópiách c (76 %). Zneisťuje. Pozorovať hodiny. Správna odpoveď oslabí útok, pri c pridá energiu. Obmena čistí naučené karty, reakcia sa viaže na výsledok úlohy.

## 15. architect · inteligencia 4 · ≤144 a ≤96

Ľudská chyba · Prepočet rizika · Ochranný protokol · Chyba modelu · Posledný protokol. 15a Jediná správna cesta · 15b Izolácia premennej · 15c Dokonalý výpočet · 15d Neprípustná odchýlka.

Posledný aktér, potom uložený aktér alebo plocha pri 0 energie. Vlastný protokol. Dvere majú prednosť. Pri dvoch živých mimo A chyba ponúka 15a (80 %), prepočet b alebo b/a mimo A (58 %). II obrana c (80 %), opakovanie predpovede d naisto. Neprizná omyl. Dvojica znižuje b, vyčerpanie štítu c vracia 7. Opakovaný omyl oslabí d. Dvere rieši jednotlivec alebo tím. V III iba trojťahový protokol, prerušia ho dve rôzne dvojice alebo prvá tajná trojica.

## Rozdiely voči návrhu

`UTOKY_PRIBEH` predchádza výmene poradia D4. Štyri obmeny a 31 nových akcií majú spolu 35 ID. Hydra je pevná iba pri výbere cieľa, D5 už používa 1a. 3a prepočítava HP so štítom, preto sa adresát môže zmeniť bez zmeny taktiky. KPI 11d kontroluje zostávajúci ťah cieľa v II, nekontroluje poradové číslo druhého okna. Pri 12d stačia dva ciele aj bez dvoch vzoriek. 15a sa testuje podľa pozície cyklu, 15d podľa príznaku opakovania, nie podľa následného výsledku. `finish` má vlastné pravidlá. Pred vstupom beží interná os 192 → 96 → 48, po prepočte D5 ide o 240 → 144 → 96. `B11_CONTRACTS` pokrýva v klientovi zatiaľ len prvé dva súboje.
