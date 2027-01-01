import {cast} from './room.mjs'
import {ambient} from './ambient.mjs'

// Shared habit, friction and a comic detail. Editorial annotations stay private.
const rows=`
01 Porada pri dverách|odchod verzus posledná kontrola|Aegis drží výťah aj harmonogram
02 Obed o dvanástej|odhad verzus hlad|Ember meria sklz vychladnutými rezňami
03 Dve šálky čaju|termín verzus prestávka|každý meria lúhovanie inak
04 Plán služieb|istota verzus odhad|v kalendári ostáva miesto na prekvapenie
05 Uzávierka|presnosť času verzus platnosť výnimky|pečiatka mešká o deň
06 Ranné výkazy|rýchlosť verzus úplnosť|vynechaný riadok má vlastnú stoličku
07 Prvý príchod|hodiny verzus neustály pohyb|súťažia s upratovacím vozíkom
08 Organizovanie porád|pevný čas verzus každý hlas|v oboch diároch je tá istá medzera
09 Zamykanie poschodia|počítanie verzus nenápadnosť|Nox odchádza skôr než jej tieň
12 Služba pri tlačiarni|opatrnosť verzus skratka|papier sa vraj potí
13 Nosenie tácok|obe by niesli všetko|posledné voľné ucho je na šálke
14 Obchôdzka|ochrana verzus nejasné riziko|istia aj padajúci cukor
15 Kontrola dverí|bezpečie verzus predpis|dvere už majú druhého svedka
16 Zoznam prítomných|ochrániť meno verzus uviesť ho|na zmazateľnej tabuli zostala bodka
17 Spoločný výťah|držať dvere verzus utekať|poschodie navyše
18 Firemná fotka|kto zostane pri dverách|samospúšť stihne len prázdny rad
19 Večerná služba|pomoc verzus súkromie|dva páry kľúčov cinkajú rovnako
23 Chladnička|ochutnať verzus preveriť|jogurt pamätá nástup
24 Návrhy na zlepšenie|skúsiť hneď verzus počkať|prorocký fľak na stole
25 Reklamácie|hnev verzus presná formulácia|výkričník má vlastnú prílohu
26 Obhajoba projektu|povedať všetko verzus doložiť každé slovo|horúci graf potrebuje podložku
27 Súťaž v rýchlosti|kto začne a kto dokončí|hrnček sa nabíja namiesto telefónu
28 Odpovedať všetkým|počet adresátov verzus dohoda|na obed príde celé poschodie
29 Spoločný nápad|hlasitosť verzus autorstvo|podpis väčší než titulok
34 Čajový kút|pomôcť teraz verzus pripraviť zajtra|veštenie z vrecúška
35 Kontrola zásob|spotrebovať verzus označiť|odtlačok lyžičky ako podpis
36 Obedová pauza|postarať sa verzus priznať únavu|tabuľka nevie, čo je hlad
37 Nočná služba|spomaliť verzus zavibrovať|voda lieta s hroznom
38 Chystanie stolov|obslúžiť všetkých verzus sadnúť si|príbor navyše pre organizátorku
39 Tichá prestávka|otázka verzus priestor|druhý hrnček bez vysvetlenia
45 Čítanie zmlúv|odhad verzus dôkaz|budúci čas v starej smernici
46 Hlásenie odchýlok|prognóza verzus meranie|špongia ako poistka
47 Poradie pri automate|predvídať verzus predbiehať|minca na šnúrke
48 Dohadovanie termínu|neistota verzus spoločný plán|pozvánka bez dátumu
49 Pamäť chodby|predstava verzus spomienka|ozvena s nesprávnym prízvukom
56 Oprava výkazu|platnosť kolónky verzus pravda|poznámka prerastie tabuľku
57 Revízia spotrebičov|výstraha verzus zvedavosť|odlúpnutá nálepka žiada svedka
58 Zápisnica|formálna zodpovednosť verzus zdieľaná|pero putuje okolo stola
59 Pripomienkovanie|ochrana autora verzus vlastný hlas|čierna fixka hľadá uzáver
67 Kontrola prepočtu|čakať na dáta verzus obnovovať|tlačidlo dostalo dovolenku
68 Osadenie stola|úplný zoznam verzus improvizácia|miesto pre človeka, čo ráta miesta
69 Podpis grafu|zviditeľnenie verzus súhlas|odraz sa nezmestí do rámčeka
78 Dohovor v skupine|okamžitá správa verzus vypočutie|tri bodky blikajú od rána
79 Zdieľaná zásuvka|neustále spojenie verzus ticho|tichý režim sa naučí šepkať
89 Posledná stolička|prizvať verzus rozhodnúť sa sama|dve menovky na jednom mieste
`.trim().split('\n')
export const exchanges=`
1 04 Stále máš v piatok o tretej prázdne miesto?|Odvtedy, čo si tam napísal „nečakané“.|A prišlo niečo?|Ty. O pol štvrtej.
2 17 Podržala som ti výťah.|Veď som išla po schodoch.|Ako každý utorok. Nesiem ti ním tašku.
3 19 Mám ťa odprevadiť ako minule?|Minule si dvakrát obišla blok.|Nechcela som sa pýtať, či ešte chceš hovoriť.|Dnes stačí raz. Ale pomaly.
4 29 Pamätáš ten návrh na tichú miestnosť? Vykričala som ho cez celé poschodie.|Pamätám. Bol môj.|Dnes to povieš ty.|A ty mi podržíš dvere.
1 34 Vylúhujem ti ho ako vždy?|Počkaj, najprv sa pozriem, čo ma čaká.|Cez vrecúško nič neuvidíš.|Preto si dávam čaj u teba.
2 47 Vieš, čo sa stane, keď stlačíš obe naraz?|Už áno.|Zas kakao do polievky?|Ty si tu bola aj vlani?
3 48 Kedy pošleš tú pozvánku?|Keď budem vedieť, že prídu všetci.|Toto si povedala aj pred prvým obedom.|A ty si vtedy prišla bez nej.
3 56 Tvoj dodatok sa mi nezmestí pod graf.|Viem. Vždy mi tam nechávaš dva riadky.|Tentoraz ti nechám celú stranu.|Tak to zvládnem jednou vetou.
4 59 Mám tvoje meno začierniť? Tak ako pri tej sťažnosti?|Vtedy som ťa o to prosila.|Preto sa pýtam.|Tentoraz ho podčiarkni.
2 67 Koľkokrát si už obnovila ten výkaz?|Odkedy sa pýtaš?|Odkedy čakáme na dáta.|Tak dlho to tlačidlo nepočíta.
`.trim().split('\n').map(l=>{
 const [v,key]=l.split(' '),requires=[...key].map(i=>cast[i])
 return {id:'S-R-'+key,visit:+v,requires,lines:l.slice(5).split('|').map((text,i)=>({text,speaker:requires[i%2]}))}
})
export const relationships=rows.map(l=>{
 const key=l.slice(0,2),pair=[...key].map(i=>cast[i])
 const [habit,conflict,humor]=l.slice(3).split('|')
 const existing=ambient.filter(a=>pair.every(h=>a.requires.includes(h))).map(a=>a.id)
 const extra=exchanges.find(a=>a.id.endsWith(key))
 return {pair,habit,conflict,humor,existing,extra:extra?.id??null}
})
