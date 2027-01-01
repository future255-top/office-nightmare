import {cast} from './room.mjs'

// The owner opens. Alternate with one guaranteed companion.
const arcs=[
[2,'Minúta navyše','Odíde načas','Do kalendára som si dal aj cestu domov.',`
Presnosť|Vieš, koľko trvá zatvoriť tie dvere?|Povedzme, že dosť na zlý nápad.|Sekundu a osem desatín. Meral som to.|A koľko trvá zavolať na človeka za nimi?|To som nemeral.
Rezerva|V rozvrhu mám vždy päť minút navyše.|Tých päť, čo nám zješ pred obedom?|Niekto musí dohnať sklz.|A vždy sme to my. Nikdy tá porada predtým.|Tú som zvolal ja.
Budík|Nastavil som si upozornenie na koniec práce.|A čo spravíš, keď zazvoní?|Posuniem ho. Teda… teraz som sa počul.|Výborne. Aj ja som sa konečne dostala k slovu.|Prepáč. Bral som ti čas, ktorý nebol môj.
O piatej|O piatej mi ostal v kalendári prázdny riadok.|Hlásim sa za dobrovoľníčku. Vyplním ho ničím.|Skoro som tam dal krátke zhodnotenie dňa.|Môžeme ho zhodnotiť vo výťahu.|Dohodnuté. O piatej už budem pri tlačidle.
`],
[0,'Druhý koniec','Prijme pomoc','Keď sa chytíme obaja, mám voľnú ruku.',`
Ťažká tácka|Podaj mi aj tie šálky z kraja.|Už sa ti trasie zápästie.|Vyvážim to. Dve na každú stranu.|Tácka má dve uchá.|Vidím. Jedno sa mi zle drží.
Dvojitá služba|Na chodbe si vezmem prvú aj druhú službu.|Obe? Kedy si sadneš?|Keď budem vedieť, že ste v bezpečí.|Ak zaspíš postojačky, kto mi to povie?|Včera som sa oprela o stenu len na chvíľu…
Prekážka|Pamätáš si ten raz, keď som ti zakryla výhľad?|Snažil som sa ukázať ti schod.|Myslela som, že ma voláš na pomoc.|Volal som ťa po mene.|Skočila som pred teba skôr, než si dopovedal.
Dve uchá|Chytíš druhý koniec?|Áno. Kam to nesieme?|Len po stôl. A potom si na chvíľu sadnem.|Prepočítal som trasu. Zvládneme to aj pomaly.|Pomaly mi dnes vyhovuje.
`],
[1,'Rozpísaná správa','Odloží nahnevanú správu','Koncept prežil noc. Nadávky nie.',`
Predmet|Mám rozpísaný mail. Predmet je krátky.|Ako krátky?|Tri výkričníky.|A čo je vnútri?|Zatiaľ ďalších osem. Rozbieham sa.
Odpovedať všetkým|Dám do kópie celé oddelenie.|Aj tých, čo pri tom neboli?|Aspoň sa dozvedia, ako sa so mnou jedná.|Čo chceš, aby urobili?|Chcem, aby mi konečne niekto odpovedal.
Podpis|Prečítala som si ho nahlas. Znel ako on.|Ktorý riadok?|„O ďalších návrhoch sa nebude diskutovať.“|Ten by si odo mňa nechcela dostať.|A ja som ho skoro poslala aj tebe.
Koncept|Stráž mi na chvíľu prst.|Ktorý?|Ten nad odoslaním. Vieš čo? Už netreba.|Čo si tam nechala?|„Zajtra si to prejdeme?“ Zvyšok nechám vychladnúť.
`],
[1,'Čaj pre jednu','Dopraje si oddych','Tento hrnček je môj. Aj kým je plný.',`
Objednávka|Dve kávy, voda a čaj. Na koho som zabudla?|Čo piješ ty?|Ja dopijem, čo zostane.|Minule zostala voda na kvety.|Tak preto mi odvtedy tak dobre rastú vlasy.
Prestávka|Vždy si sadnem, keď už všetci odchádzajú.|Môžem tu chvíľu zostať.|Nemusíš. Ešte mám umyť lyžičky.|Jedna je čistá. Presne toľko potrebujeme.|Skúsim ju nepoužiť na prácu.
Studená voda|Trochu sa mi točí hlava.|Odkedy?|Od rána. Hovorila som si, že to prejde.|Mne by si čo povedala?|Sadni si. Napi sa. Hm. Dosť presvedčivé.
Vylúhovať|Tri minúty. Kým sa vylúhuje, nikam nejdem.|Mám niečo prevziať?|Áno. Ak ma bude niekto hľadať, som na prestávke.|A keď sa budú pýtať, kde si?|Povedz im pravdu. Sedím hneď tu.
`],
[0,'Prázdne políčko','Prestane predvídať všetky problémy','Zajtrajšok môže mať aj vlastné plány.',`
Dážď|Na stole vidím tri kruhy po pohároch.|Sú tu len dva.|Tretí tu býva, keď niekto príde s mokrým dáždnikom.|Mám ho odložiť pri dverách?|Už som tam dala vedro.
Predstih|Raz som sa ospravedlnila za rozbitú šálku ešte pred raňajkami.|A potom spadla?|Nie. Celý deň ju nikto nevzal do ruky.|To je úspech?|Večer sme pili z odmerky.
Pozvánka|Vravela som si, že ťa na obed nepozvem.|Mám taký zlý výhľad na popoludnie?|V duchu som už počula tvoje odmietnutie.|Dnes mám čas.|Vzala som ti odpoveď. Prepáč.
Voľné miesto|Na zajtra som nechala v diári jedno prázdne políčko.|Čo sa vtedy stane?|To zistíme pri obede. Prídeš?|Áno. Mám niečo priniesť?|Prekvapenie. Tentoraz sa nepozriem.
`],
[2,'Malé písmo','Opraví smernicu','Výnimku smie navrhnúť aj ten, komu pravidlo ublížilo.',`
Odsek štyri|Podľa odseku štyri sa tu nesmie jesť pri práci.|Konečne dobrá smernica.|Odsek päť považuje žuvanie za prácu čeľuste.|Takže hladujeme?|Len kým nenájdem prílohu.
Výnimka|Požiadala som o výnimku na používanie lyžičky.|A čo ti napísali?|Že si ju mám schváliť sama.|No vidíš. Vybavené.|Na druhej strane je kolónka pre ľudí bez pečiatky. Je prečiarknutá.
Rukopis|To prečiarknutie poznám.|Nehovor, že…|Ja. Chcela som skrátiť formulár na jednu stranu.|Podarilo sa. Polovica ľudí ho teraz ani nevypĺňa.|Mala som škrtnúť vlastný podpis.
Nové znenie|Prečítaš si jednu vetu?|Ak v nej nebude „v zmysle vyššie uvedeného“.|Kto narazí na chybu, môže požiadať o opravu.|Aj bez pečiatky?|Dobrá poznámka. Dopisujem tie tri slová.
`],
[0,'Mimo grafu','Odmietne skresliť report','Pod grafom je miesto aj na nepríjemnú vetu.',`
Farby|Keď má niekto zlý týždeň, dám mu v grafe svetlejšiu farbu.|Aby sa menej trápil?|Aby mal chuť skúsiť to znova.|Čo ak potrebuje pomoc už dnes?|Dúfala som, že si ju vypýta.
Os|Pozri, aký pekný rast.|Kde sa začína zvislá os?|Tesne pod najnižšou hodnotou. Je to viditeľnejšie.|Rozdiel je jeden telefonát.|Jeden človek. To predsa stojí za zmienku.
Pod čiarou|Našla som poznámku od kolegyne. Prosila o druhý pár rúk.|V ktorom riadku?|Pod grafom. Pri tlači som ho odrezala.|Kvôli miestu?|Chcela som, aby odchádzali z porady spokojní. Ona odišla sama.
Celá strana|Už sa mi to zmestí na stranu.|Zmenšila si písmo?|Vyhodila som ozdobný nadpis. Jej poznámka je hore.|A ak ju budú chcieť dať preč?|Poviem, že bez nej report nepodpíšem. Potom si prisadnem k nej.
`],
[2,'Ticho v zásuvke','Vypne','Nie každé svetielko je volanie o pomoc.',`
Vibrácie|Počuješ to? Zase mi píšu!|To je lyžička na chladničke.|Fíha. A ja som jej už skoro odpísala.|Čo také?|Jasné, hneď som tam!
Pohotovosť|Viem si naraz čítať správy, miešať kávu a počúvať ťa.|Čo som povedala?|Že… Počkaj, ešte mi tu niečo bliká.|Povedala som, že mi chýbaš.|Veď som predsa celý čas tu.
Batéria|Keď vypnem zvuk, mám pocit, že niekoho sklamem.|Mňa si včera nechala uprostred vety.|Prepáč. Zodvihla som telefón aj pri tvojom stole.|A kto volal?|Automat. Chcel vedieť, či som spokojná.
Päť minút|Vypínam. Tri, dva…|Môžem to stlačiť za teba?|Už je to. Aké je tu zrazu ticho.|A čo teraz?|Dopovieš mi včerajšok? Od tej časti pri okne.
`],
[1,'Jeden stôl','Zvolá spoločný obed','V pozvánke je len čas a číslo stola.',`
Prostredník|Každý mi povedal, kde chce sedieť.|A ty?|Ja budem chodiť medzi stolmi. Aby sa nikto necítil sám.|A kde budeš jesť?|To som do plánu nezahrnula.
Odkaz|Mám ti odkázať, že tá poznámka nebola myslená zle.|Kto mi to chcel povedať?|Sľúbila som, že nepoviem.|Tak komu mám odpovedať?|Zase mne. Už vidím, kam to vedie.
Spojenie|Vždy, keď sa dvaja pohádajú, sadnem si medzi nich.|Niekedy cez teba ani nevidím na druhú stranu.|Bála som sa, čo si poviete.|Možno len „prepáč“.|To by ste mali počuť jedna od druhej.
Pozvanie|Zajtra obed. Jeden stôl. Kto môže, príde.|Bez programu?|Jediný bod je polievka. Aj ten je dobrovoľný.|Nechám ti miesto uprostred?|Radšej na kraji. Tentoraz sa aj ja najem.
`],
[2,'Vlastným písmom','Predstaví vlastný nápad','Pod návrhom je môj podpis. Prvýkrát.',`
Podpis|Kto tu nechal ten nákres?|Ty. Videla som ťa.|Pýtam sa, kto ho tu nechal na očiach.|Ja. Páči sa mi.|To je nepríjemné.
Tieň|Ak sa spýtajú, je to tvoj nápad.|A načo mi bude plán tichého kúta?|Vieš ho predať.|Ty vieš, prečo ho potrebujeme.|Pretože ľudia ako ty vedia všetko predať. Nahlas.
Guma|Zmazala som svoje meno.|Bála si sa, že sa im to nebude páčiť?|Horšie. Že budú chcieť ďalší nápad.|Jeden už máš. To na dnes stačí.|V tieni sa ľahko kritizuje. Aj vlastná práca.
Prvý bod|Daj mi pero.|Chceš tam vrátiť meno?|Už tam je. Chcem si napísať prvú vetu.|Skús ju na mne.|Mám návrh. A rada by som ho vysvetlila sama.
`]
]
export const stories=arcs.map(([other,title,epilogue,note,body],i)=>{
  const hero=cast[i]
  return {hero,title,epilogue,note,illustration:'portrait-'+hero,chapters:body.trim().split('\n').map((row,j)=>{
    const [name,...lines]=row.split('|')
    return {id:'P-'+hero+'-'+(j+1),visit:j+1,hero,name,
      lines:lines.map((text,k)=>({speaker:k%2?cast[other]:hero,text}))}
  })}
})
