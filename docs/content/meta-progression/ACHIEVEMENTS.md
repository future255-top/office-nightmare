# Osobný spis zamestnanca

Tento katalóg obsahuje spojlery. V klientovi čítaj iba už odhalené položky a viditeľný postup z evaluate. Zamknuté tajné úspechy nesmú prezradiť názov, recept ani čiastkový pokrok. Prvé udelenie vloží stabilné ID do množiny profilu. Ikona je výtvarný námet. Pri dávke zobraz krátku pečiatku so zvukom podľa nastavení bez pozastavenia súboja.

Zdroje pravidiel sú [achievements.mjs](achievements.mjs) a [profile.mjs](profile.mjs). Počítaj iba potvrdené udalosti príslušného režimu. Stav je minimum hodnoty a cieľa. Najlepší výkon v jednom súboji alebo ťahu je maximum, rôzne prvky sa rátajú ako množina, ostatné počítadlá sú kumulatívne. Cieľ je vždy dolná hranica.

| ID | Skupina | Názov | Farba | Podmienka | Metrika | Pečiatka |
| --- | --- | --- | --- | --- | --- | --- |
| ACH-01 | Príbeh | Prvý prepočet | strieborná | Vyhraj v kampani súboj č. 1 (Excel Hydra). | boss.hydra ≥ 1 | spis s číslom 1 |
| ACH-02 | Príbeh | Termín dodržaný | strieborná | Vyhraj v kampani súboj č. 2 (Deadline Keeper). | boss.keeper ≥ 1 | spis s číslom 2 |
| ACH-03 | Príbeh | Nula neprečítaných | strieborná | Vyhraj v kampani súboj č. 3 (Inbox Overlord). | boss.inbox ≥ 1 | spis s číslom 3 |
| ACH-04 | Príbeh | Graf bez filtra | strieborná | Vyhraj v kampani súboj č. 4 (Dashboard Colossus). | boss.dashboard ≥ 1 | spis s číslom 4 |
| ACH-05 | Príbeh | Vrátený riadok | strieborná | Vyhraj v kampani súboj č. 5 (Query Architect). | boss.query ≥ 1 | spis s číslom 5 |
| ACH-06 | Príbeh | Koniec makra | strieborná | Vyhraj v kampani súboj č. 6 (SAS Necromancer). | boss.sas ≥ 1 | spis s číslom 6 |
| ACH-07 | Príbeh | Porada sa skončila | strieborná | Vyhraj v kampani súboj č. 7 (Meeting Puppeteer). | boss.meeting ≥ 1 | spis s číslom 7 |
| ACH-08 | Príbeh | Priechod povolený | strieborná | Vyhraj v kampani súboj č. 8 (Firewall Guardian). | boss.Firewall ≥ 1 | spis s číslom 8 |
| ACH-09 | Príbeh | Nález uzavretý | modrá | Vyhraj v kampani súboj č. 9 (Grand Auditor). | boss.auditor ≥ 1 | spis s číslom 9 |
| ACH-10 | Príbeh | Ľudia za číslami | modrá | Vyhraj v kampani súboj č. 10 (KPI Devourer). | boss.KPI ≥ 1 | spis s číslom 10 |
| ACH-11 | Príbeh | Pečať minulosti | modrá | Vyhraj v kampani súboj č. 11 (Archivár). | boss.Archivist ≥ 1 | spis s číslom 11 |
| ACH-12 | Príbeh | Jediný originál | modrá | Vyhraj v kampani súboj č. 12 (Replikátor). | boss.Replicator ≥ 1 | spis s číslom 12 |
| ACH-13 | Príbeh | Plný prístup | modrá | Vyhraj v kampani súboj č. 13 (Administrátor). | boss.Admin ≥ 1 | spis s číslom 13 |
| ACH-14 | Príbeh | Vlastné oči | fialová | Vyhraj v kampani súboj č. 14 (Hallucination Engine). | boss.hallucination ≥ 1 | spis s číslom 14 |
| ACH-15 | Príbeh | Povoliť chyby | zlatá | Vyhraj v kampani súboj č. 15 (Architekt). | boss.corporate ≥ 1 | spis s číslom 15 |
| ACH-16 | Boj | Čistá dochádzka | strieborná | Vyhraj s tromi živými hrdinami. | intact ≥ 1 | tri preukazy |
| ACH-17 | Boj | Prvý podpis | strieborná | Použi ulti. | ults ≥ 1 | pero |
| ACH-18 | Boj | Neplatené nadčasy | strieborná | Vyhraj bez použitia ulti. | noUlt ≥ 1 | preškrtnuté hodiny |
| ACH-19 | Boj | Skúšobná doba | strieborná | Vyhraj päť súbojov. | wins ≥ 5 | päť zárezov |
| ACH-20 | Boj | Plná agenda | modrá | Zahraj aspoň štyri karty v jednom ťahu. | peakCards ≥ 4 | vejár |
| ACH-21 | Boj | Striedanie služieb | modrá | Zahraj v jednom ťahu kartu každého člena tímu. | peakActors ≥ 3 | tri šípky |
| ACH-22 | Boj | Druhá zmena | modrá | Vyhraj dvadsať súbojov. | wins ≥ 20 | dva mesiace |
| ACH-23 | Boj | Nad rámec povinností | modrá | Vyhraj súboj na Nadčasoch bez zníženia obťažnosti v danom behu. | hardWin ≥ 1 | nočný ciferník |
| ACH-24 | Boj | Pasívny príjem | fialová | Zasaď víťazný zásah pasívnou schopnosťou. | passive ≥ 1 | minca |
| ACH-25 | Boj | Bezpečnostný incident | fialová | Obíď tri rôzne ochranné mechanizmy v jednom boji. | bypasses ≥ 3 | otvorený zámok |
| ACH-26 | Kombinácie | Podané ruky | strieborná | Dokonči dvojicu. | pairs ≥ 1 | podanie rúk |
| ACH-27 | Kombinácie | V kópii | strieborná | Dokonči tri rôzne dvojice. | pairs ≥ 3 | kópia |
| ACH-28 | Kombinácie | Spoločný projekt | strieborná | Dokonči päť dvojíc aj s opakovaniami. | pairUses ≥ 5 | spinka |
| ACH-29 | Kombinácie | Medzi oddeleniami | modrá | Objav desať dvojíc. | pairs ≥ 10 | most |
| ACH-30 | Kombinácie | Príloha navyše | modrá | Aktivuj dvojicu s odmenovou kartou. | rewardPairs ≥ 1 | obálka |
| ACH-31 | Kombinácie | Dvojitý podpis | modrá | Aktivuj dve rôzne dvojice v jednom súboji. | battlePairs ≥ 2 | dvojité pero |
| ACH-32 | Kombinácie | Metodická príručka | fialová | Objav dvadsať dvojíc. | pairs ≥ 20 | zakladač |
| ACH-33 | Kombinácie | Sieť kontaktov | fialová | Objav päť rôznych odmenových dvojíc. | rewardPairs ≥ 5 | päť uzlov |
| ACH-34 | Hrdinovia | Nová posila | strieborná | Zahraj kartu štvrtého rôzneho hrdinu. | actors ≥ 4 | plus |
| ACH-35 | Hrdinovia | Zasadací poriadok | strieborná | Vyskúšaj dve rôzne trojice bez ohľadu na poradie. | teams ≥ 2 | stoličky |
| ACH-36 | Hrdinovia | Zmena náplne | strieborná | Zahraj odmenovú kartu. | extras ≥ 1 | otvorená zásuvka |
| ACH-37 | Hrdinovia | Výmena skúseností | modrá | Použi ulti piatich rôznych hrdinov. | casters ≥ 5 | päť hviezd |
| ACH-38 | Hrdinovia | Rotácia | modrá | Vyskúšaj šesť rôznych trojíc. | teams ≥ 6 | kolotoč |
| ACH-39 | Hrdinovia | Dve kariéry | modrá | Zahraj tú istú kartu III v oboch špecializáciách naprieč bojmi. | bothPaths ≥ 1 | vidlica |
| ACH-40 | Hrdinovia | Celé oddelenie | fialová | Zahraj kartu každého z desiatich hrdinov. | actors ≥ 10 | desať bodov |
| ACH-41 | Výzvy | Dobrovoľník | strieborná | Dokonči jednu špeciálnu výzvu. | challenges ≥ 1 | fajka |
| ACH-42 | Výzvy | Denná norma | strieborná | Vyhraj dennú výzvu. | days ≥ 1 | východ slnka |
| ACH-43 | Výzvy | Krátky proces | modrá | Vyhraj Krátku uzávierku. | rush3 ≥ 1 | tri listy |
| ACH-44 | Výzvy | Bez výhovoriek | fialová | Dokonči päť rôznych špeciálnych výziev. | challenges ≥ 5 | päť pečiatok |
| ACH-45 | Výzvy | Stály inventár | zlatá | Vyhraj denné výzvy v siedmich rôznych dňoch. | days ≥ 7 | týždeň |
| ACH-46 | Humor | Mohol to byť e-mail | fialová | Poraz Meeting Puppeteer do piatich ťahov. | shortMeeting ≥ 1 | obálka s hodinami |
| ACH-47 | Humor | Kolektívna vina | strieborná | V jednom súboji nechaj padnúť všetkých troch hrdinov. | wiped ≥ 1 | tri prázdne stoličky |
| ACH-48 | Humor | Interné školenie | strieborná | Otvor Kancelársku príručku počas súboja. | guide ≥ 1 | učebnica |
| ACH-49 | Humor | Kávová závislosť | strieborná | Navštív kuchynku desaťkrát naprieč kampaňami. | visits ≥ 10 | šálka |
| ACH-50 | Humor | Toner má názor | strieborná | Vyžiadaj si sťažnosť tlačiarne. | egg.EGG-26 ≥ 1 | kazeta |
| ACH-51 | Tajné | Opäť pondelok | strieborná | Odhaľ týždeň plný pondelkov. | egg.EGG-02 ≥ 1 | sedem jednotiek |
| ACH-52 | Tajné | Zakázaná spolupráca | modrá | Objav prvú tajnú trojkombináciu. | triples ≥ 1 | trojuholník |
| ACH-53 | Tajné | Založené bokom | modrá | Získaj tri tajné dokumenty. | docs ≥ 3 | sivá zložka |
| ACH-54 | Tajné | Nikto nie je dokonalý | modrá | Po porážke Architekta vyvolaj dve opakovania tej istej chyby. | repeats ≥ 2 | slučka |
| ACH-55 | Tajné | Za okrajom | modrá | Odhaľ päť tajomstiev prostredia. | eggs ≥ 5 | lupa |
| ACH-56 | Tajné | Tichá dohoda | fialová | Objav tri rôzne tajné trojkombinácie. | triples ≥ 3 | vosk |
| ACH-57 | Tajné | Druhé dno | fialová | Získaj desať tajných dokumentov. | docs ≥ 10 | zásuvka |
| ACH-58 | Tajné | Chyba v systéme | zlatá | Poraz Architekta s jediným bodom zdravia celého tímu. | lastHP ≥ 1 | prasknuté srdce |
| ACH-59 | Tajné | Pôvod Architekta | zlatá | Získaj všetkých pätnásť dokumentov. | docs ≥ 15 | odtlačok |
| ACH-60 | Tajné | Nočný vrátnik | zlatá | Objav všetkých tridsať tajomstiev mimo kuchynky. | eggs ≥ 30 | zväzok kľúčov |

## Odmeny

| ID | Počet | Názov | Použitie | Prezentácia |
| --- | --- | --- | --- | --- |
| RWD-05 | 5 | Vybavené | equip/reset | Krátky odtlačok v rohu spisu so zvukom papiera. |
| RWD-10 | 10 | Po daždi | equip/reset | Pokojný variant pozadia pod pôvodnými tlačidlami. |
| RWD-15 | 15 | Na druhej strane | open/close | List sa otočí na popísanú stranu. |
| RWD-20 | 20 | Uhlový papier | equip/reset | Náhľad otočením bez zásahu do čela a čitateľnosti. |
| RWD-25 | 25 | Nočná linka | equip/reset | Zachovať pôvodné číslo aj kontrast prázdnych polí. |
| RWD-30 | 30 | Obed pre desať ľudí | open/close | Tri zábery z bežného dňa, ruch ulice a šuchot nôh stoličky. |
| RWD-40 | 40 | Modrá hodina | equip/reset | Meniť iba vzdialené pozadie za oknami arény. |
| RWD-50 | 50 | Zlatý osobný spis | equip/reset | Lesk pri otvorení, statická verzia pri obmedzení pohybu. |
| RWD-60 | 60 | Posledný odchádza | open/close | Samostatná scéna v menu po titulkoch, bez ďalšej voľby. |

Úplný obsah poznámky a scenárov je v [rewards.mjs](rewards.mjs). Vzhľad sa aktivuje výslovne, vypnutie vráti pôvodný variant. Pri obnove sa vráti iba posledný platný výber. Poznámku a scény hráč otvorí v menu a môže ich zavrieť či zopakovať. Nevynucuj prehratie po importe. Žiadny variant sa nezapočítava do bojových parametrov.

## Kontrola náročných podmienok

- Pri ACH-24 pripíš posledný bod podľa zdroja poškodenia, napríklad samostatného zásahu Presného súčtu. Vizuálny efekt sám nestačí.
- ACH-25 umožňuje Administrátor. Tri rôzne prekonané zámky spočítaj aj cez viac cyklov. Pri Firewalle počítame iba prerušenú opravu.
- ACH-40 vyžaduje viacero behov. Stačí napríklad 4 + 4 + 2 rôznych návštev. Načítanie tej istej kuchynky sa neráta.
- ACH-46 a ACH-58 majú otvorený test na piatom ťahu Meetingu a pri koncovom súčte HP 1. Skúšať vo voľnom súboji bez príbehových zámkov aj na Home Office. Žiadne garantované rozdanie.
- ACH-54 vychádza z opakovaní výpočtu v Poslednej chybe. Hráč ho spustí výhrou, bez novej voľby v závere. Pri preskočení scény odovzdaj jej kanonický výsledok.
- Pri ACH-60 stačí dokončiť tridsať sekvencií. Špeciálna scéna má samostatný prah všetkých šesťdesiatich úspechov.

## Tajomstvá prostredia

Každý prvok postupnosti znamená potvrdené preskúmanie prístupného bodu na danej obrazovke. Poradie je súvislé v jednom otvorení. Nová obrazovka volá enterView nanovo. Reakcia najviac raz za otvorenie, zápis ID do profilu iba raz navždy. Na bojisku použi oddelenú obhliadku počas rozhodovania bez spotreby ťahu. Kancelária znamená chodbu alebo recepciu dostupnú aj po titulkoch. Žiadne miesto tabuľky nepatrí do kuchynky.

| ID | Miesto | Názov | Poradie bodov | Reakcia |
| --- | --- | --- | --- | --- |
| EGG-01 | menu | Výťah bez poschodia | lift → lift → lift | Na displeji sa rozsvieti poschodie mínus pondelok. |
| EGG-02 | menu | Nekonečný týždeň | calendar → next → next | Všetkých sedem dní kalendára sa zmení na pondelok. |
| EGG-03 | menu | Druhá zmena | moon → lamp → moon | V protiľahlej budove rozsvietia okná písmeno F. |
| EGG-04 | menu | Vrátený pozdrav | bell → bell | Z reproduktora sa ozve nesmelé tretie cinknutie. |
| EGG-05 | menu | Prievan | blinds → window → blinds | Papierové lietadlo pristane na tlačidle pokračovania. |
| EGG-06 | battle | Náhradný plán | exit → map | Evakuačný plán ukáže cestu k najbližšiemu výťahu pre papier. |
| EGG-07 | battle | Malá rezonancia | glass → glass → glass | Voda v pohári sa zavlní do tvaru troch hláv. |
| EGG-08 | battle | Služobná cesta | train → bridge | Malý svetelný bod prejde cez most a na konci zatrúbi. |
| EGG-09 | battle | Pracovné osvetlenie | lamp → switch → lamp | Tieň lampy predvedie úklon. |
| EGG-10 | battle | Nemý svedok | plant → soil | Z hliny vykukne lístok s nápisom „Aj ja tu rastiem“. |
| EGG-11 | file | Na vlastný účet | stamp → corner | Odtlačok si vypýta podpis na vlastné schválenie. |
| EGG-12 | file | Pod čiarou | margin → margin | Na okraji pribudne karikatúra spinky v kravate. |
| EGG-13 | file | Dierkovač | hole1 → hole2 → hole1 | Dierkami na okamih preletia dve rozličné súhvezdia. |
| EGG-14 | file | Dvojité občianstvo | photo → clip → photo | Za preukazom sa objaví členská karta stolného futbalu. |
| EGG-15 | file | Odložené | tab → back → tab | Zo záložky sa vysunie pokrčené potvrdenie o čakaní. |
| EGG-16 | manual | Poznámka pod čiarou | footnote → footnote | Drobný text odkáže sám na seba. |
| EGG-17 | manual | Pravidlo nula | index → cover | Z vnútornej strany obalu vykukne veta „Najprv sa nadýchni“. |
| EGG-18 | manual | Vyškolená záložka | ribbon → ribbon → ribbon | Záložka sa zvinie do tvaru otázniku. |
| EGG-19 | manual | Zmenšené vydanie | spine → spine | V chrbte knihy sa otvorí miniatúrna príručka pre spinky. |
| EGG-20 | manual | Tichá oprava | pencil → typo | Ceruzka opraví slovo preklepp a spokojne sa odkotúľa. |
| EGG-21 | result | Mimo pracovného času | clock → clock | Hodinová ručička si rozloží ležadlo. |
| EGG-22 | result | Doručenka | envelope → seal | Z obálky vykĺzne menšia obálka so slovom „Prijaté“. |
| EGG-23 | result | Zaokrúhlenie | total → line → total | Pod čiarou sa objaví nula s poznámkou „Za snahu“. |
| EGG-24 | result | Neodovzdaná medaila | ribbon → medal → ribbon | Stuha sa uviaže na mašľu a medaila sa otočí na hranu. |
| EGG-25 | result | Posledná bodka | dot → dot → dot | Bodky odídu z obrazovky v zástupe. |
| EGG-26 | office | Papierový odpor | copier → tray → copier | Tlačiareň na chodbe vytlačí sťažnosť na priveľa vytlačených sťažností. |
| EGG-27 | office | Patová situácia | pc → deck → ace | Na počítači recepcie sa dohrá Solitaire, posledná karta zaspí. |
| EGG-28 | office | Cena za dochádzku | trophy → year | Vo vitríne sa otočí hrnček s nápisom „Best Employee 1998“. |
| EGG-29 | office | Poštový šprint | tube → send → tube | Pneumatická pošta vráti papierik „Skús pešo“. |
| EGG-30 | office | Rezervované | seat → sign | Na operadle vznikne menovka „Človek, ktorý to opraví“. |
