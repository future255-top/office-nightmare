// The first field is a public topic, never a forecast of the next encounter.
export const gameplay=`
-|Aj počas prvého boja si môžeš dať čas na prečítanie karty.
-|Pri čítaní karty začni slovesom. Čo sa stane hneď po zahraní?
-|Pri dvoch podobných symboloch si over názov ich majiteľa.
hand|Karta na ruke patrí konkrétnemu hrdinovi. Jeho meno nájdeš v detaile.
detail|Slovo „ak“ oddeľuje podmienku od účinku, ktorý závisí od jej splnenia.
intent|Pri avíze s viacerými menami si prečítaj aj číslo pri každom z nich.
goal|Pri odhade zostávajúceho boja sleduj zdravie protivníka po vyhodnotení ťahu.
energy|Cenu si skontroluj pri potvrdení. Rozhoduje to, koľko má tím práve teraz.
loan|Pri pôžičke si pozri aj záznam o budúcom dlhu. Zostatok v tomto ťahu ho neukáže.
target|Ak sa cieľ nedá vybrať, pozri, komu karta vôbec povoľuje pomôcť.
ally|Vybraný príjemca a hrdina, ktorý kartu zahral, môžu byť dve rôzne osoby.
defend|Pri dvoch ohrozených hrdinoch posudzuj chýbajúcu ochranu každého zvlášť.
block|Aj pri nulovej strate zdravia môže byť v zázname potvrdený zásah.
fire|Pri horení porovnávaj počet dávok aj silu jednej dávky.
reflect|Pri odraze si over, akú časť úderu štít naozaj zachytil.
cost|Zľava z ceny môže zmeniť aj to, či ti po zaplatení zostane energia.
draw|Pred doberaním si over, koľko voľných miest máš v ruke.
cap|Plná ruka a prázdny balík sú dve rozličné príčiny, prečo preveriť doberanie.
discard|Keď hľadáš kartu, skontroluj aj kôpku odhodených kariet.
end|Pred ukončením ťahu sa dá avízo prečítať aj bez ďalšieho hrania.
charge|Pri sledovaní náboja si všímaj zmenu po zaplatení každej schopnosti.
ultCost|Plný ukazovateľ a dostatok energie sú dve samostatné podmienky.
ultAim|Niektoré ulti zasiahnu skupinu. Vtedy nemusíš vyberať každého člena zvlášť.
spent|Po použití spoločnej ulti sa pozri, ktoré jej účinky ešte trvajú.
rescue|Keď pribudne kolega, prečítaj si, či jeho schopnosti vyžadujú výber spojenca.
party|Pri porovnávaní trojíc si všimni, kto vie chrániť aj niekoho iného než seba.
bench|Pred výberom náhradníka porovnaj aj jeho aktuálne zdravie.
passive|Pasívna schopnosť môže reagovať na udalosť, ktorú vyvolal spoluhráč.
once|Pri účinku obmedzenom na prvý raz skontroluj aj začiatok ťahu.
delay|Obnova v budúcom ťahu ešte nepomôže pri dnešnom zásahu.
pair|Objavené poradie si môžeš po boji porovnať s tým, čo si naozaj zahral.
condition|Záznam o objave môže zostať aj vtedy, keď sa vedľajší účinok nespustil.
refund|Pri odmene za poradie hľadaj samostatný záznam o vrátení energie.
equip|Vlastnenú kartu mimo výbavy v aktuálnom balíku nenájdeš.
upgrade|Pred vylepšením porovnaj aj nenápadné slová ako „až“ a „každému“.
branch|Pri vetve so zmenenou podmienkou si prečítaj celý nový účinok.
required|Pri povinnej účasti si stále môžeš premyslieť, kto doplní zvyšok tímu.
power|Príbehová schopnosť má vlastný okamih použitia. Jej dostupnosť over v danej scéne.
arena|Pri zmene pravidiel arény skontroluj, dokedy platí oznámené obmedzenie.
kitchen|Po príchode do kuchynky si pred odchodom pozri zostavu aj výbavu.
personal|Ak si niekoho zachránil neskôr, jeho staršie rozhovory si môžeš čítať postupne.
ambient|Rozhovor medzi kolegami môžeš iba počúvať. Odpoveď od teba nepotrebujú.
wound|Pri ďalšej zostave sa riaď zdravím po obnove, nie údajom z posledného zásahu.
difficulty|Pred odchodom z kuchynky si over názov zvolenej zmluvy.
retry|Pri novom pokuse porovnávaj rovnaký okamih boja, napríklad prvý zásah do zdravia.
save|Po návrate skontroluj, ktorý krok už záznam potvrdil.
document|Nájdené dokumenty rozširujú príbeh. Na pochopenie hlavnej dejovej linky ich nepotrebuješ.
fragment|Pri fragmente si over, čo spustí jeho účinok a či ho máš vo výbave.
support|Vo finále odlišuj členov svojej trojice od kolegov poskytujúcich podporu.
book|Pri opätovnom čítaní hesla sa pozri aj na súvisiace pojmy.
`.trim().split('\n').map(l=>l.split('|'))
export const office=`
Ak sa ti kýve stôl, konečne sa zíde aj vytlačená výročná správa.
Odnes si z porady vlastný hrnček. Zápisnica sa k tebe už nejako dostane.
Na menovku na obede pridaj aj dátum. Uľahčíš prácu budúcim archeológom.
Požiadaj o stôl pri okne. Budeš presne vedieť, v akom počasí si dnes nebol vonku.
Pred sťahovaním kancelárie otvor poslednú zásuvku. Možno tam ešte niekto pracuje.
Ak je pri výťahu rad až ku schodom, budova ti práve navrhla osobný rozvoj.
Požičaj si zošívačku v pondelok. Do piatka spoznáš všetkých, ktorým patrí.
Na firemný beh sa dá trénovať aj ráno cestou od električky k dochádzkovému terminálu.
Nechaj v miske posledný cukrík. Má u nás štatút stáleho zamestnanca.
Pri pohovore sa opýtaj, kto polieva fikus. Zistíš, ako tu funguje zastupovanie.
Kancelársku stoličku nastavuj až po káve. Pred ňou sa ti môže zdať nízke úplne všetko.
Fotku na preukaz si dôkladne vyber. Prežije aj tri reorganizácie.
Ak dvere píšu „Ťahať“, skús to pred zvolaním pracovnej skupiny.
Najspoľahlivejšie miesto na dôverný rozhovor je pri zapnutom sušiči rúk. Ani vy sa nebudete počuť.
Pri výmene tonera si obleč niečo, v čom si vieš predstaviť aj čierne bodky.
Ak v kuchynke nájdeš vlastnú lyžičku, daj vedieť rodine. Stal sa zázrak.
Označ si nabíjačku. Na školení si potom môžeš pozrieť, v ktorom rade sedí.
Pri pokazenom turnikete sa usmej na recepciu. Niekto ťa dnes predsa len spoznal.
Na teambuilding si zober pohodlné topánky. Aj k odchodu sa občas ide cez les.
Na tabuľu píš len tým, čo ide zotrieť. Niektoré vízie tu už s nami ostali navždy.
Zasadaciu miestnosť rezervuj aj na čas, keď ju budeš hľadať.
Ak sa projekt volá Most, skús zistiť, či už má aj druhý breh.
Pred hlasovaním o obede si over, či ešte podávajú obed.
Do anonymného dotazníka nepíš „Ako jediný správca skladu si myslím…“
Ak dostaneš na výber z troch termínov, štvrtý si nechaj voľný. Tam to skončí.
Na školenie o pamäti si nastav pripomienku. Organizátor to pochopí.
Pri brainstormingoch si sadni ďalej od tabule. Najbližší človek sa mení na zapisovateľa.
Keď padne otázka, či je niekto proti, over si, či už všetkým funguje mikrofón.
Na rozlúčke s kolegom si vypýtaj recept na nátierku. Ostatné odovzdal včera.
Ak má oddelenie nový názov, skús starú klapku. Ľudia tam zvyknú ostať.
Papier na poznámky otoč. Možno tam už je riešenie z minulej porady.
Na zdieľanom disku skús hľadať aj priečinok „Sem už nič nedávať“.
Ponáhľaš sa domov? Počítač práve našiel ideálny čas na veľkú aktualizáciu.
Pri zmene hesla si najprv skontroluj jazyk klávesnice. Y a Z vedú dlhoročný spor.
Ak sa ti na hovore ozýva ozvena, konečne niekto zopakoval tvoj nápad aj s tvojím hlasom.
Pred odoslaním pozvánky vyskúšaj odkaz. Najlepšie z druhej strany vlastných oprávnení.
Keď ti niekto pošle snímku tabuľky, môžeš si na nej vyskúšať ručné počítanie.
Pri novom telefóne si over, či sa preniesol aj budík. Najlepšie pred pondelkom.
Ak si stratil kurzor, skús pohnúť myšou na vedľajšom stole. Možno ste si ich vymenili.
Po online školení ešte chvíľu nemávaj. Možno si iba prepol na inú kartu.
Ak máš v kalendári prázdne popoludnie, nemusíš to hneď hlásiť ako chybu.
Cez prestávku otvor knihu. Prvých päť strán sa zaobíde bez schválenia vedúceho.
Prvý deň po dovolenke vybaľ najprv spomienky. Kufor už vie čakať.
Na ceste z práce skús vystúpiť o zastávku skôr. Ak prší, túto radu sme nevydali.
Piatkový koláč nakrájaj na malé kúsky. Viac kolegov potom môže povedať, že si dali iba jeden.
Ak vidíš kolegu niesť dve kávy, najprv over, či sú naozaj pre dvoch.
Na vianočný večierok si zapamätaj aspoň jeden vtip bez názvu oddelenia.
Pracovné výročie môžeš osláviť aj tým, že si konečne nastavíš správny čas na stolových hodinách.
Ak ťa cestou po vodu napadne riešenie, dones aj vodu.
Západ slnka dnes prebehne bez pripomienok. Nikomu z vedenia neprišla pozvánka.
`.trim().split('\n')
