# B8.5.4 · Desať tajných trojkombinácií

Schválených desať tajných kombinácií pre simulátor. Meranie B8.5.5 používalo pôvodnú jednokolovú ochranu. Záznam je pre vývoj, v klientovi sa pred objavom nezobrazuje ani prázdna položka.

## Pravidlá návrhu

- V jednom ťahu zahraj tri uvedené karty v danom poradí. Iné karty medzi nimi neprekážajú. Stačí dokončenie postupu, bez ďalšej podmienky na odomknutie. Každá karta má svoj pôvodný účinok aj samostatne.
- Osobitný účinok trojice sa aktivuje najviac raz za súboj. Bežné dvojice zostávajú v platnosti s limitom dvoch obnovených energií za ťah. Trojica nevracia ďalšiu energiu. Do ceny sa počíta základná cena pred vrátením energie, zľavami a prirážkami.
- Pri prvom dokončení ukáž názov a následok až po tretej karte. Potom sprístupni zápis v knihe aj v ďalších kampaniach. Žiadne označenie kariet, počítadlo rozpracovanej trojice ani tip na ďalší ťah. Účinky viazané na zásah oznamuj podľa skutočného výsledku. Využi samostatné animácie kariet.
- Účinky platia pre živých hrdinov, HP sa nedopĺňajú nad maximum. Pri rovnosti rozhoduje poradie v tíme. Dobranie dodrží limit ruky aj pravidlá bossa. Dodatočný zásah neaktivuje ďalšie pasívky ani kombá. Všetky bežné ceny a postihy vrátane dlhu ostávajú.

## Návrhy

| Č. | Názov | Hrdinovia v poradí | Karty v poradí | Cena | Účinok navyše |
|---:|---|---|---|---:|---|
| 1 | Posledná minúta | Aegis → Ember → Chronos | Záložná kópia → Tepelná poistka → Absolútna hodnota | 4 | Po najbližšom útoku bossa v tomto kole premeň až 6 bodov nevyužitého štítu celého tímu na jeden zásah do bossa. Každý premenený bod spôsobí 1 poškodenie. |
| 2 | Koniec času | Hex → Ember → Chronos | Zápis do knihy → Prehriatie → Súčet hodnôt | 5 | Na začiatku ďalšieho ťahu zopakuj polovicu poškodenia z odpálených dávok ohňa, zaokrúhlene nadol, najviac 6 bodov cez štít. Neopakuj priamy zásah. |
| 3 | Audit budúcnosti | Oracle → Chronos → Aegis | Veštba → Požičaný čas → Úder štítom | 3 | Pozri si najviac tri vrchné karty balíka a urči ich poradie. Prvú hneď dober. Dlh za Požičaný čas ostáva. |
| 4 | Živý hromozvod | Elixir → Aegis → Volt | Prenos zostatku → Validácia dát → Hromozvod | 3 | Cieľ Hromozvodu po najbližšom útoku v tomto kole získa späť toľko HP, koľko poškodenia sám zablokoval, najviac 7 HP. |
| 5 | Chyba v matrici | Ember → Oracle → Hex | Chybná formula → Zlé znamenie → Putá | 4 | Po útoku bossa v tomto kole prenes oslabenie z Chybnej formuly aj na nasledujúci útok. Pri novom oslabení platí iba silnejšie. |
| 6 | Druhá šanca | Elixir → Aurora → Nexus | Delená dávka → Svetelné krídla → Pulz | 5 | Od B8.5.6 platí ochrana v ťahu aktivácie a v nasledujúcom ťahu. Prvý smrteľný zásah bossa ponechá hrdinovi 1 HP a ochrana zanikne pre celý tím. Pri plošnom zásahu rozhoduje poradie v tíme. |
| 7 | Čierny blesk | Hex → Volt → Nox | Pečať → Reťazový blesk → Obsidián | 4 | Obsidián odstráni bossovi až 6 bodov štítu. Za každé 2 nevyužité body tohto limitu spôsobí 1 priame poškodenie cez štít. |
| 8 | Úkryt pred úsvitom | Nox → Aurora → Nexus | Úkryt → Slnečný kotúč → Sieť | 4 | Po útoku bossa v tomto kole si každý hrdina ponechá do ďalšieho ťahu najviac 3 body vlastného zostávajúceho štítu. |
| 9 | Súhvezdie dýk | Oracle → Nox → Nexus | Súhvezdie → Dve dýky → Spojenie | 5 | Každá dýka, ktorá v tejto kombinácii ubrala bossovi HP, pridá najviac zranenému spojencovi 3 štítu. Spolu najviac 6. |
| 10 | Ranná infúzia | Aurora → Volt → Elixir | Úsvit → Výboj → Dvojité sérum | 4 | Po sére rozdeľ 8 HP postupne medzi zranených, od najväčšieho počtu chýbajúcich HP. Ak sa všetci doliečia, zvyšok prejde na štít Elixir. |

## Overenie pred ladením

Každá základná karta patrí k jedinej tajnej kombinácii a každý hrdina sa objaví trikrát. Všetkých desať postupov obsahuje aspoň jednu existujúcu dvojicu. Pri nezmenenom balíku, správnej ruke, základnej cene a voľnom limite dvojíc sa dajú zaplatiť zo štyroch počiatočných energií. Pri Konci času sa započítavajú najviac dve dvojice napriek trom možným väzbám. Výmena karty za odmenu môže postup zneprístupniť.

Test `node --test docs/simulations/b8-campaign/{combos,secret}.test.mjs` overuje zápis a ceny. V simulátore ešte preveriť frekvenciu objavu bez pomoci, súbeh s efektmi dvojíc, poradie pri vyradení a dostupnosť po výmene kariet. Prioritou je Druhá šanca pri plošnom útoku a Koniec času pri súbehu s horením.
