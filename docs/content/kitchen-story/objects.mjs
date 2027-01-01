import {cast,objects} from './room.mjs'

// A row per visit: inspect, inspect again, optional third inspection with a witness.
const details={
coffee:`
Pod tryskou čakajú dve šálky. Stroj eviduje jednu.|Druhá dostane penu bez kávy.|2Tú penu reklamujem. Je príliš pokojná.
Kávovar žiada odvápnenie do včerajška.|Z útrob sa ozve urazené odkašľanie.|5Lehota uplynula pred podaním žiadosti.
Na displeji sú dva rôzne počty vydaných káv.|Pod počítadlom visí ručný zoznam čiarok.|6Na tomto zozname je aj tá rozliata.
Tlak klesol. V kanvici zostala posledná porcia.|Pomaly sa naplní viečko termosky.|3Rozdelím ju. Jednu polovicu si nechám.
`,
cupboard:`
V skrinke je sedem vrchnákov a jediná dóza.|Ani jeden na ňu nesedí.|9Ten najmenší má na sebe odtlačok zuba.
Dvierka visia na dolnom závese.|Za utierkou sa kotúľa skrutka.|1Chytím dvierka. Ty skús nájsť závit.
Na polici stojí rad pohárov s rôzne vysokou hladinou.|Na každom je tá istá značka plného objemu.|0Odmerku si požičiam. Toto mi nevychádza.
Páska drží dvierka pokope.|Zo štrbiny vykúka papierový roh.|5Papier má jednu výhodu. Vidno na ňom gumovanie.
`,
board:`
Dashboard. Na fotke je dokonale prázdna chodba.|Pod fotografiou visí príprava zostavy.|0V zábere chýba priestor za dverami.
Meeting. Pozvánka sa nedá odmietnuť.|V ráme je voľné miesto na pripomienky.|8Skúsme si ich vypočuť ešte tu.
KPI. Aurora má pripravené oba výpisy.|Vedľa jej mena zostali dve voľné políčka.|6Napíš tam, kto pôjde so mnou.
Administrátor. Nexus čaká pri čítačke.|V rohu je posledná výzva skontrolovať zostavu.|8Keď budeme traja, skúsime to spolu.
`,
laptop:`
Inbox je prázdny. Ventilátor tomu neverí.|Kurzor krúži nad prázdnou plochou.|7Skúsim ho predbehnúť!
Panel obnovy ponúka jedinú staršiu verziu.|Náhľad sa pri priblížení stratí.|4Pozri na čas uloženia. Aj ten cúvol.
Na ploche sú dve okná s rovnakým názvom.|Zarovnané riadky majú rozdielnu dĺžku.|6Takto ich viem porovnať aj bez farieb.
Batéria ukazuje odhad dve minúty až tri hodiny.|Počítač čaká na potvrdenie prístupu.|8Nechaj ho otvorený. Odnesiem ho k dverám.
`,
manual:`
Príručka sa otvára pri záložke Prvé kroky.|Na okraji je krúžok po espresse.|3Praktická ukážka práce s tekutinou.
Strany o poradách sú zlepené.|Medzi nimi trčí nepoužitý hlasovací lístok.|2Ani za svet im ho neodovzdám prázdny.
Z príručky vypadne priesvitné pravítko.|Položené na výpis ukáže posunutý stĺpec.|5Tak predsa má paragraf rovný chrbát.
Pod núdzovým svetlom mizne červené písmo.|Biela stránka v odraze monitora znova ožije.|9Skús ju nakloniť ku mne.
`,
door:`
Kľučka je teplá. Spoza dverí svieti zelená.|Na prahu leží drobný úlomok hodín.|2Tentoraz sa pozrieme aj za roh.
Na dverách je menovka celej skupiny.|Za menovkou šuští zložený lístok.|1Zatiaľ nikam nemusíme.
Cesta von je otvorená. Vedľa je smerovka ku KPI.|Z ulice na chvíľu zacítiť mokrý asfalt.|3Dobre, že ich nikto nezamkol.
Čítačka pri dverách čaká na prístup.|Ozve sa krátky tón bez odozvy zámku.|8Toto je len skúška spojenia. Ešte nejdeme.
`,
fridge:`
Vnútri je šalát s menovkou Oddelenie.|Pod vekom je jediná oliva.|5Navrhujem rozdeliť ju podľa počtu úväzkov.
Tesnenie nedolieha. Voda steká do misky.|V zásuvke na zeleninu leží suchá ponožka.|7Aha! Tak tam je tá druhá.
Na polici stoja dve rovnaké dózy.|Po otvorení jednej sa v druhej pohne želé.|9To druhé jesť nebudem.
Motor stíchol. Ľad sa pomaly uvoľňuje.|Zo zadnej steny skĺzne magnet s morom.|4Prvýkrát sa tu niečo roztopilo samo.
`,
microwave:`
Na displeji zostáva jedna sekunda.|Pod tanierom sa točí osamelá fazuľa.|0Stačí jej ešte jedna otočka.
Dvierka sa otvárajú len do polovice.|Niekto cez škáru vyťahuje vidličku z plastu.|3Za ten plast som úprimne vďačná.
Rovnaké jedlo, dva odhady času.|Tlačidlo Rozmraziť je prelepené.|7Nedávaj mi nápady.
Tmavé sklo odráža svetlo z chodby.|V odraze prejde po skle pás červenej.|9Ten pohyb je náš.
`,
bin:`
Kôš je plný obálok označených ako dôležité.|Jedna sa vyklopí naspäť.|2Ani tu sa nedá odhlásiť z odberu.
Pod košom leží celý kotúč lepiacej pásky.|Páska sa prilepí na podrážku.|1Podaj ju sem. Tá skrinka sa ešte zíde.
Medzi ústrižkami trčí rovný okraj listu.|Na dne zostala polovica zošívacej sponky.|5Niekto oddelil prílohu veľmi narýchlo.
Pod vekom sa ozve duté klopkanie.|Kvapka trafí prázdnu plechovku.|0Aspoň jeden pravidelný signál.
`,
window:`
Hrad sa rozplýva za jemným dažďom.|Medzi kvapkami presvitnú svetlá mosta.|6Na sekundu to vyzerá ako retiazka.
Kvapky na skle sú sivé od sadzí.|Na ľavej tabuli zostala suchá silueta obálky.|4Vietor sa otočil.
V odraze sa prekrývajú dve ciferníkové ručičky.|O krok ďalej už vidno iba jednu.|4Jedna patrí hodinám na chodbe.
Vietor ženie vodu vodorovne cez výhľad na vežu.|V jednom z okien sa pohne žalúzia.|2Dúfam, že má niekto lepší večer.
`,
vendor:`
Posledná tyčinka visí na rohu obalu.|Špirála sa otočí o milimeter.|7Vydrž! Už ideš!
Displej ponúka občerstvenie na poradu.|Z výdajného okienka vypadne obrúsok.|8Začneme prestieraním.
Všetky priehradky hlásia vypredané.|Na dne ležia tri balíčky keksov.|6Odfotím si to ako príklad.
Automat beží na záložný zdroj.|Vypne sa reklamný nápis, kontrolka zostane.|7Už len ticho svieti. Skúsim to tiež.
`,
clock:`
Sekundovka na dvanástke trochu zaváha.|Z druhej strany steny jej odpovie tiknutie.|0Poznám ten zvuk. Dnes mi nelezie na nervy.
Sklo puklo cez číslicu šesť.|Odlomený kúsok sa zachytil v ráme.|1Zložím to skôr, než spadne.
Hodiny na chodbe idú o minútu popredu.|Oba ciferníky vidno v okne naraz.|4Teraz už viem, odkiaľ prišla tá druhá ručička.
Ručičky sa zastavili v okamihu výpadku.|Kyvadlo sa ešte raz pohne.|0Túto minútu nechám tak.
`,
table:`
Na stole sú kruhy od horúcich hrnčekov.|Dva kruhy spolu vyzerajú ako okuliare.|0Chýba im ľavé sklo. Ako tým mojim zo školy.
Pod kratšou nohou stola je poskladaný výkaz.|Zo spodnej strany sa dá nahmatať obálka.|8Najprv podložme nohu niečím iným.
Na stole sa leskne fialový úlomok.|Vedľa pribudol mokrý krúžok po čaji.|3Ten krúžok tam nechám. Viem, kedy vznikol.
Na doske vidno otlačené písmo.|Pri bočnom svetle vystúpi ryha po podpise.|9Niekto na pero poriadne tlačil.
`,
cups:`
Všetky ušká smerujú doľava.|Jeden hrnček má uško namaľované.|2Ten darujem človeku, čo objednával riad.
Pri malej šálke stojí obrovský hrnček.|Na dne oboch je rovnaké množstvo kávy.|3Na veľkosti porcie sme sa zhodli.
Desať rôznych hrnčekov na jednom podnose.|Dajú sa zoradiť podľa obitých okrajov.|8Každý pozná svoj. To stačí.
Porcelán pri hrmení jemne zacinká.|Utierka medzi hrnčekmi ich utíši.|1Teraz budeme počuť aj kroky.
`,
printer:`
Tlačiareň hlási, že nemá papier.|Na výstupe leží hárok s tým istým oznamom.|5Aspoň to máme písomne.
V zásobníku uviazol program porady.|Po uvoľnení sa vytlačí iba bod Rôzne.|2Takže ako obvykle.
Dve kópie majú rovnaké poradové číslo.|Pod druhým listom zostal pruh tonera.|6Daj pozor na prsty. Ešte to schne.
Kontrolka zhasla uprostred tlače.|Posledný hárok drží v zuboch valček.|9Nechaj ho. Raz ho bude musieť pustiť.
`
}
const sources=['board','cupboard','manual','table','laptop','door','board','bin','laptop','manual','cupboard','table']
export const documents=Array.from({length:15},(_,i)=>({
  doc:'DOC-'+String(i+1).padStart(2,'0'),source:i<12?'kitchen':'archive',
  visit:i<12?1+Math.floor(i/3):null,object:sources[i]??null
}))
export const interactions=objects.flatMap(({id:object})=>details[object].trim().split('\n').map((row,i)=>{
  const visit=i+1
  const [text,again,special]=row.split('|')
  const link=documents.find(d=>d.visit===visit&&d.object===object)
  return {id:'O-'+visit+'-'+object,visit,object,text,again,
    reaction:{speaker:cast[Number(special[0])],text:special.slice(1)},doc:link?.doc??null}
}))
