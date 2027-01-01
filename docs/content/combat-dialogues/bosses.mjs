import {line,rows} from './lines.mjs'
const events='open firstHit strike blocked mechanic denied combo ultimate heavy phase critical defeated retry'.split(' ')
export const bossLines=[]
function boss(id,mechanic,source){
 rows(source,13,3).forEach((group,i)=>group.forEach((text,j)=>{
  const event=id==='hydra'&&events[i]==='phase'?'cycle':events[i]
  const phase=['open','retry'].includes(event)?1:event==='phase'?2:0
  const extra=['mechanic','denied'].includes(event)?{mechanic}:{}
  bossLines.push(line('b.'+id+'.'+event+'.'+(j+1),'boss',id,event,phase,[id],[text],extra))
 }))
}
boss('hydra','dataProtection',`
Otvorte hárok. Všetky tri naraz.|Prvá hlava ráta. Ostatné prikyvujú.|Na kontrolu máme ďalšie dve hlavy.
Kto prepísal prvú bunku?|V súčte nám čosi chýba.|Jedna hlava hlási mínus. Prehlasovaná.
Zaokrúhlili sme vás nadol.|Takto vyzerá odpočet v praxi.|Zásah potvrdený tromi podpismi.
Tri výpočty a samá nula?|Ten štít patrí do iného stĺpca.|Ktorá z nás zabudla na zátvorku?
Hárok je chránený proti opravám.|Vzorce ostanú pod zámkom.|Naše bunky sú už v bezpečí.
Kto povolil úpravy hárka?|Zámok sme vložili do zlej bunky.|Ochranu sme nestihli uložiť.
Vy ste si prepojili hárky?|Dva vstupy do jednej bunky?|Túto väzbu sme nepotiahli až dole.
Toľko funkcií v jednom vzorci?|Taký rozsah presahuje náš hárok.|Všetky tri sme prestali rátať.
Kam zmizol celý stĺpec?|Súčet sa nám prepadol pod tabuľku.|Jedna z nás chce obnoviť zálohu.
Prepočítať celý zošit. Znova.|Druhý hárok preberá slovo.|Odteraz počítame aj skryté riadky.
Ostala nám posledná desatinná čiarka.|Už sa nezmestíme ani do päty.|Ktorá hlava drží posledný riadok?
Tretia hlava mala pravdu.|Zošit sa zatvára bez uloženia.|Výsledok je… prázdna bunka.
Znovu ten istý hárok?|Dnes začína prostredná hlava.|Otvorili sme poslednú uloženú verziu.
`)
boss('keeper','overtime',`
Zadanie dostanete po uzávierke.|Už pri pozdrave máte sklz.|Odovzdajte to, kým vysvetlím zadanie.
Prvý zárez na ciferníku.|Kto mi odhryzol minútu?|Toto v harmonograme nebolo.
Minúta nepozornosti vás vyšla draho.|Doručené presne po termíne.|Za toto meškanie účtujem prirážku.
Štít prišiel o sekundu skôr.|Obrana načas? To mi kazí priemer.|Aj reklamácie štítov majú uzávierku.
Večerná zmena sa práve začala.|Domov pôjdete až po uzávierke.|Nadčas zapisujem celému oddeleniu.
Ako ste sa vyhli nadčasu?|Večer vám tentoraz nezaberám.|Tú voľnú hodinu mi vysvetlíte.
Dve úlohy v tej istej minúte?|Spoločný termín ste zobrali doslovne.|Kto vám zosúladil kalendáre?
Na taký výkon ste mali týždeň!|Toto ste stihli cez prestávku?|Ručička ten pohyb ani nezachytila.
Pol dňa práce je preč!|Tento sklz už večer nedoženiem.|Vypadol mi celý blok stretnutí.
Skracujem lehotu na námietky.|Odteraz sa ráta aj cesta k stolu.|Obed presúvam na neurčito.
Počkajte, ešte nemám pečiatku!|Stačila by mi minútka navyše.|Prosím o nepatrný posun termínu.
Nestihol som vlastnú uzávierku.|Hodiny sa zastavili pri mojom mene.|Odovzdávam to po termíne.
Prišli ste skôr. Ja tiež.|Váš ďalší pokus už mešká.|Kalendár som vám opäť zaplnil.
`)
boss('inbox','spam',`
Dostali ste správu o mojej správe?|Pre istotu pridávam celé oddelenie.|Prosím potvrďte, že ma počujete.
Prišla mi prvá sťažnosť.|Toto malo ísť do konceptov!|Kto mi poslal takú ostrú odpoveď?
Doručenka! Konečne sa mi uľavilo.|Tak predsa máte správnu adresu.|Vidím, že ste správu otvorili.
Vrátené odosielateľovi? Zasa?|Aj prílohu vám zachytil filter?|Môžem to poslať na inú adresu?
Radšej som pridal pár kópií.|Už vám to určite nezapadne.|Každá kópia má vlastnú pripomienku.
Kam ste odložili moje upozornenia?|Ani jedna kópia sa neujala?|Nemažte mi celé vlákno!
Dvaja odosielatelia s rovnakým predmetom?|Odpovedáte spolu? Koho mám pridať do kópie?|Už sa mi krížia odpovede.
Taká veľká príloha bez varovania?|Toto cez poštový server neprejde!|Prosím, nabudúce to rozdeľte na správy.
Práve mi zmizol celý priečinok.|Zostal mi len úvodný pozdrav!|Ešte som to nestihol preposlať.
Pridávam červený výkričník. Aj druhý.|Odteraz žiadam potvrdenie ku každej prílohe.|Označím to ako veľmi súrne.
Mám miesto už len na podpis.|Kde je tlačidlo odvolať správu?|Počkajte, dopíšem aspoň predmet.
Správa ostala v konceptoch.|Odhlasujem sa z vlastného odberu.|Konečne žiadna nová pošta.
Opäť otvárate staré vlákno?|Vítam vás v ďalšej kópii.|Minule sme zabudli na prílohu.
`)
boss('dashboard','refresh',`
Z tejto strany vyzerám výkonnejšie.|Prosím zhasnúť. Vyniknú mi grafy.|Najprv vám ukážem svoj lepší profil.
Prvá škvrna na prezentácii.|Tú bodku pri osi tam nechcem.|Kto siahal na leštený povrch?
Pozrite, aká nádherná krivka poklesu.|Tento záber pôjde na titulnú stranu.|Červená vám na grafe pristane.
Štít mi zakryl celý výhľad.|Nulu pred vedením ukazovať nebudem.|Skúsim to zobraziť bez obrany.
Čerstvé dáta, bez jedinej šmuhy.|Obnova mi prospela, však?|Zase sa v tom vidím.
Obnova uviazla na úvodnom obrázku.|S týmto náhľadom mám vystúpiť?|Vráťte mi pôvodný lesk!
Dve krivky sa práve pretli.|Takú väzbu som v legende nemal.|Kto vám povolil spoločné zobrazenie?
To svetlo mi prepálilo projekciu!|Takto sa preberá pozornosť publika?|Chcem ten efekt do prezentácie.
Toto radšej ukážem v percentách.|Potrebujem oveľa dlhšiu zvislú os.|Prepnite na priaznivejšie obdobie.
Teraz ten istý príbeh v inej mierke.|Zhasnite všetko okrem výsledkov.|Pristúpte bližšie k projekcii.
Zmenšite okno, nech to nevidno.|Ešte chvíľu podržte titulný obrázok.|Z môjho grafu ostáva bodka.
Vypnite projektor, prosím.|Takto vyzerám bez filtra?|Posledná snímka mala byť zelená.
Dnes mám krajšiu šablónu.|Včerajší pokles som vystrihol.|Vitajte na opravnej prezentácii.
`)
boss('query','rollback',`
Uveďte účel svojho výberu.|Kto z vás spĺňa podmienku vstupu?|Vašu požiadavku spracujem doslovne.
Zmenil sa jeden riadok.|Tento zápis neobsahoval podmienku.|Našiel som prvú odchýlku v údajoch.
Dotaz vrátil bolestivý výsledok.|Podmienka zásahu bola splnená.|Záznam upravený na mieste.
Počet ovplyvnených riadkov je nula.|Obrana vylúčila všetky zhody.|Váš štít nespĺňa podmienku odstránenia.
Vraciam sa k pôvodným hodnotám.|Rozpracované zmeny som odvolal.|Posledný zápis už neplatí.
Na návrat nezostal platný bod.|Kto potvrdil tú transakciu?|Zmeny už nedokážem odvolať.
Spojenie prebehlo bez môjho súhlasu.|Dva kľúče ukazujú na rovnaký cieľ.|Váš spoločný dotaz má zvláštny výsledok.
Taký príkaz som v zozname nenašiel.|Rozsah operácie prekročil zadanie.|Tento dotaz zaťažil celý server.
Chýba mi súvislý rozsah riadkov.|Túto stratu nevysvetlí ani filter.|Kto vypustil podmienku z výmazu?
Výber teraz obmedzím prísnejšie.|Prechádzam na vnorené dotazy.|Pridávam ďalšiu podmienku spracovania.
Zostávam v poslednom riadku.|Bez kľúča sa už nevrátim.|Ešte môžem zrušiť… čo presne?
Výsledná množina je prázdna.|Môj vlastný záznam sa nenašiel.|Spojenie so serverom skončilo.
Opakujete pôvodnú požiadavku?|Parametre prijaté na ďalší beh.|Dotaz poznám. Zadanie stále platí.
`)
boss('sas','records',`
Pamätáte si ešte nočné dávky?|Tento program bežal už pred sťahovaním.|Našiel som kópiu spred veľkej opravy.
Prvé varovanie v denníku.|Túto chybu naposledy hlásil starý server.|Z dávky mi vypadol riadok.
Aj po rokoch trafí presne.|Starý postup ma opäť podržal.|Takto sme to robievali v piatok.
Kedysi by ten zásah prešiel.|Taký štít stará verzia nepoznala.|Skúsim starší ovládač.
Vitajte späť, moje drahé záznamy.|Aj vymazané riadky majú domov.|Predsa sa niečo zachovalo.
Kto vyčistil pracovnú knižnicu?|Po záznamoch zostali len dátumy.|Ani záloha ich neudržala.
Takto sme kedysi spájali tabuľky.|Dva procesy si podali ruky.|To spojenie som roky nevidel.
Takú dávku sme púšťali cez víkend.|Celý výpočet v jedinom kroku?|Pamäť si túto noc zapamätá.
Zmizli mi roky spracovania.|V denníku ostala diera do januára.|Polovica knižnice je nečitateľná.
Načítam ešte staršiu verziu.|Prišiel čas na zdedené postupy.|Vytiahnem pásky zo suterénu.
Aspoň poznámky mi nechajte.|Ešte mám jednu starú disketu.|Záloha zálohy sa nehlási.
Dávka skončila s chybou.|Tak predsa to už nedobehne.|Všetky tie roky bez komentára…
Znova spustíme osvedčený postup.|Minulý beh som si odložil.|Ach, táto zostava príkazov mi chýbala.
`)
boss('meeting','silence',`
Prvý bod už máme schválený.|Môžeme začať tým, že skončíme neskôr?|Prizval som vás k hotovému rozhodnutiu.
Prvá pripomienka je dosť ostrá.|Tento bod v programe chýbal.|Kto vám zapol mikrofón?
Môj návrh mal citeľný dosah.|Konečne sa diskusia pohla správnym smerom.|Zapíšte si ten dôraz.
Môj argument narazil na odpor.|Takto sa blokuje konštruktívna debata?|Štít v rokovacom poriadku nemáme.
Ticho beriem ako súhlas.|Výborne, nenamietate včas.|Do zápisnice uvediem jednohlasné prijatie.
Prečo sa zrazu hlásite o slovo?|Kto znovu otvoril hlasovanie?|Tento nesúhlas sa mi nezmestí do zápisnice.
Vidím, že ste mali vlastnú poradu.|Koordinované vystúpenia mi hláste vopred.|Dvaja k jednému bodu? Zaujímavé.
Také vystúpenie si vyžaduje samostatný termín.|Váš príspevok prekročil všetky limity.|Zapisovateľ práve odložil pero.
Vyškrtli ste mi polovicu programu.|Potrebujem prestávku na úpravu záverov.|Tá pripomienka zmenila rozsah stretnutia.
Ďalšie otázky presúvam pred úvod.|Budem hovoriť aj za neprítomných.|Zmením poradie, kým máte slovo.
Ešte jeden drobný bodík.|Nevypínajte mi zdieľanie obrazovky!|Kde sú všetci, čo mi prikyvovali?
Kto ukončil schôdzu pre všetkých?|Zápisnicu dopíšem niekedy inokedy.|Návrh na odchod prešiel.
Vitajte na pokračovaní krátkej porady.|Obnovujem prerušené rokovanie.|Dnes si prejdeme aj minulú zápisnicu.
`)
boss('firewall','protocol',`
Preukazy ukážte aj zozadu.|Váš príchod vyhodnocujem ako podozrivý.|Pred vstupom odložte všetky výnimky.
Prvý pokus o narušenie obvodu.|Kto nechal pootvorené dvere?|Na plášti evidujem cudzí odtlačok.
Zásielka prešla výstupnou kontrolou.|Varovanie sa vás už priamo týka.|Toto je preventívny zásah.
Váš štít nemá kontrolnú nálepku.|Kto vám povolil vlastnú bránu?|Cez tento materiál nevidím.
Protokol prešiel kontrolou.|Pravidlo zostáva v platnosti.|Zásah podľa smernice vykonaný.
Porucha pri overovaní pravidla.|Protokol neprešiel vlastnou kontrolou.|Túto výnimku preverím osobne.
Dva preukazy na jeden priechod?|Niekto vám podržal dvere.|Spoločný vstup vyžaduje sprievod.
Takú premávku som ešte nezachytil!|Všetky kontrolky svietia naraz.|Zadržte ten prúd pri bráne!
V obvode vznikla veľká medzera.|Chýba mi kus bezpečnostnej steny.|Toto už ohlásim ako prienik.
Zatváram aj služobný vchod.|Druhá kontrola platí aj pre stráž.|Sprísňujem režim na všetkých poschodiach.
Posledné dvere držím osobne.|Aj hlásič poruchy je podozrivý.|Komu mám hlásiť vlastný výpadok?
Brána zostala otvorená.|Službu už nemá kto prevziať.|Môj preukaz prestal platiť.
Zase vy pri turnikete?|Preukazy predložte ešte raz.|Minulá kontrola vás neospravedlňuje.
`)
boss('auditor','finding',`
Začneme kontrolou vašich vysvetlení.|Doklady predložte v poradí pochybení.|Každý úkon potrebuje vlastnú prílohu.
Prvý škrabanec označím písmenom A.|Zásah zakladám do spisu.|Kto podpísal toto poškodenie?
Dôsledky vám doručujem osobne.|Prikladám názorný príklad sankcie.|Účinok opatrenia je preukázateľný.
Krytie máte nepríjemne dôkladné.|Škodu sa nepodarilo preukázať.|Štít prešiel aj druhou kontrolou.
Do správy pribudol nález.|Túto položku zvýrazním červenou.|Mám podklad na ďalší odsek.
Nález musím vyškrtnúť.|Chýba mi podklad k výhrade.|Tento bod pri kontrole neobstál.
Spoločný úkon, dve zodpovedné osoby.|Podpisy sú podozrivo blízko seba.|Vašu súčinnosť preverím osobitne.
Na taký rozsah nemám tlačivo.|To vydá na mimoriadnu kontrolu.|Pripájam samostatný zväzok dôkazov.
Kto vytrhol stránky z posudku?|Rozsah škody presahuje môj mandát.|Budem potrebovať väčšiu pečiatku.
Začnem skúmať aj podpisy pod čiarou.|Otváram druhé kolo námietok.|Preverím aj samotnú kontrolu.
Zostal mi jediný voľný okraj.|Stačí podpis a môžem… počkať.|Posledný list je bez čísla.
Správu už nepodpíšem.|Spis končí uprostred vety.|Proti tomuto nemám námietky.
Opakovanú kontrolu vediem pod novým číslom.|Priniesli ste aj minulé vyjadrenie?|Založím vám ďalší zväzok.
`)
boss('kpi','goal',`
Dnes budete tvoriť môj menovateľ.|Všetci ste súčasťou plánu. Blahoželám.|Výkon meriame od prvého nádychu.
Prvá strata sa ešte zaokrúhli.|Pokles v medziach tolerancie.|To je iba odchýlka od plánu.
Každý váš škrabanec sa počíta.|Práve ste mi zlepšili priemer.|Toto číslo ukážem vedeniu.
Žiadny prírastok? Ani desatina?|Tá obrana mi kazí výkaz.|Zo štítu sa výkon nepočíta.
Cieľ splnený, zásluhy pripíšte mne.|Plán je zelený. Konečne.|Za toto mi patrí prémia.
Plnenie ostalo pod čiarou.|Kto pokazil môj priemer?|Chýbal mi kúsok do prémie.
Takto sa zdvojuje produktivita?|Dve oddelenia vykázali spoločný výkon.|Potrebujem na vás nový ukazovateľ.
Taký skok mi rozhodí ročný plán.|Mimoriadny výkon hláste vopred!|Toľko jednotiek za jediný úkon?
Výsledky mi padajú pod základňu.|Tento mesiac do priemeru nezahrniem.|Kto mi zmenšil koláč?
Odteraz sledujem aj desatinné miesta.|Zvolávam krízové hodnotenie výkonu.|Teraz pôjde o každý zlomok.
Ešte stále sa môžem zaokrúhliť nahor.|Kde mám rezervu z minulého štvrťroka?|Aspoň jednu zelenú bunku!
Prémia zostala na papieri.|Plán prežil. Ja sotva.|Vypadol som z vlastnej štatistiky.
Nové obdobie, tie isté ambície.|Minule sme sa iba porovnávali.|Dnes vás započítam odznova.
`)
boss('archivist','seal',`
Prosím ticho. Spisy tu odpočívajú.|Vstup len v čistých rukaviciach.|Čo hľadáte, malo zostať uložené.
Na obale pribudla ryha.|Prvá stopa po nešetrnom zaobchádzaní.|Ten roh bol pred chvíľou rovný.
Výpožička má svoju cenu.|Túto stopu vám zaevidujem.|Aj papier dokáže porezať.
Takú väzbu by som potreboval.|Váš obal odolal aj tlaku.|Pod ochrannú fóliu sa nedostanem.
Pečať zostala nedotknutá.|Tento zväzok ešte neotvoríte.|Vosk drží presne podľa predpisu.
Pečať praskla až po okraj.|Kto smie otvoriť tento zväzok?|Úlomky vosku odložím zvlášť.
Dvaja čitatelia nad jedným spisom?|To poradie poznám z katalógu.|Našli ste súvisiace záznamy.
Takto sa otvára celý depozitár?|Od toho sa trasú aj police!|Zväzky sa mi zosúvajú z regála.
Celé ročníky ležia na podlahe.|Vypadol mi stred zbierky.|Na túto škodu nebude stačiť lepidlo.
Prejdeme do neverejnej časti.|Vzácne vydania si nechám pri sebe.|Teraz otváram uzavretý fond.
Posledný list drží na niti.|Opatrne, toto je jediný výtlačok.|Už sa mi rozchádza väzba.
Spis ostal na čítanie.|Katalóg ma uvádza ako nezvestného.|Prosím, vráťte aspoň obal.
Vašu čitateľskú kartu ešte mám.|Vraciate sa po ten istý zväzok?|Založil som vám tam záložku.
`)
boss('replica','copy',`
Začnite. Potrebujem len malú ukážku.|Kto z vás má najlepší rukopis?|Dnes budem originálny hneď po vás.
Au. Takto to robíte?|Zaujímavý švih. Ešte raz?|Prvú ryhu si obkreslím.
Sadlo mi to ako vlastné.|Všimli ste si ten štýl?|Aj ja viem urobiť dojem.
Ten štít chcem tiež.|Ako ste poskladali tú obranu?|Z tejto strany to vyzerá ľahšie.
Spoznávate svoj vlastný trik?|Moja kópia má lepší podpis.|Presne takto som to vymyslel.
Ukážka sa mi rozpadla pod rukami.|Kam zmizla predloha?|Túto kópiu nikomu neukazujte.
Pomalšie, mám len dve ruky.|Ktorý pohyb patril komu?|Musíte sa tak dobre dopĺňať?
Takú ukážku si zarámujem.|Ten záver som nestihol obkresliť!|Zopakujte to, ale oveľa pomalšie.
Chýba mi kus vlastného obrazu.|Kto vystrihol stred predlohy?|Takýto šrám by som nechcel kopírovať.
Teraz skúsim sledovať dva rukopisy.|Pridám druhý hlas. Čí bude?|Zvládnem aj duet. Celkom sám.
Rozmazávajú sa mi obrysy.|Čo ostane, keď miniem predlohy?|Požičajte mi aspoň záver.
Aj prehru mám opísať?|Toto už podpisovať nechcem.|Zostal zo mňa priesvitný papier.
Minule ste začínali vy, však?|Priniesol som si čistý papier.|Ešte raz tú prvú ukážku.
`)
boss('admin','lock',`
Prihláste sa v poradí dôležitosti.|Tu prideľujem práva osobne.|Vaša žiadosť čaká na môj súhlas.
Kto vám povolil prvý zásah?|Niekto obišiel schvaľovanie.|Na mojom účte pribudol cudzí zásah.
Práve ste pocítili rozsah mojich práv.|Rozhodnutie doručené priamo používateľovi.|Takto vyzerá výkon právomoci.
Ten štít som neschválil.|Kto vám pridelil takú ochranu?|Moja požiadavka skončila pred bránou.
Prístup k položke pozastavený.|Zámok zostáva pod mojou správou.|Na toto vám oprávnenie nestačí.
Zámok bol uvoľnený bez môjho podpisu.|Kto otvoril obmedzený priečinok?|Zámok zmizol zo zoznamu.
Zdieľanie práv medzi účtami preverím.|Jeden začne a druhý dokončí?|Spoločnú žiadosť som vám zamietol!
Toto presahuje úroveň správcu!|Také právo som nikomu nevydal.|Kde ste získali túto výnimku?
Strácam prístup k vlastným nastaveniam.|Celá skupina práv je preč.|Niekto zasiahol do mojej právomoci.
Preberám aj schvaľovanie výnimiek.|Odteraz vyžadujem osobné overenie.|Všetky žiadosti pôjdu cezo mňa.
Neodhlasujte ma počas práce!|Musím ešte potvrdiť svoj účet.|Prečo mi zmizla voľba potvrdiť?
Moje oprávnenie vypršalo.|Kto má teraz hlavný účet?|Odhlásenie prebehlo proti mojej vôli.
Vraciate sa s rovnakou žiadosťou?|Pôvodné zamietnutie stále evidujem.|Nový pokus vyžaduje nové povolenie.
`)
boss('hallucination','illusion',`
Ktorému odrazu podáte ruku?|Prvý dojem má tiež svojho dvojníka.|Pamätáte si túto miestnosť inak?
Prvá prasklina vytvorila ďalší obraz.|Dotkli ste sa správnej strany skla.|Škvrna zostala aj na odraze.
Bolela viac predstava alebo zásah?|Táto stopa ostane aj po žmurknutí.|Tieň niekedy dopadne skôr.
Aj štít má svoj odraz.|Za sklom sa úder stratil.|Vidím obranu z oboch strán.
Tej podobnosti sa ťažko odoláva.|Aj napodobenina si získala dôveru.|Oko si doplnilo chýbajúci detail.
Ktorá drobnosť ma prezradila?|Na chvíľu ste videli cez sklo.|Pekný postreh. Takmer nepríjemný.
Dva pohyby vrhajú spoločný tieň.|V odraze ste začali opačne.|Kde sa končí jeden a začína druhý?
Na okamih zmizli všetky tiene.|To svetlo prešlo aj cez rám.|Takú žiaru sklo dlho neudrží.
Každá črepina ma ukazuje menšieho.|Rozpadá sa mi celý výjav.|V obraze zostala priveľká medzera.
Druhý odraz sa pridáva k prvému.|Pozrite sa ešte raz. A ešte raz.|Teraz sa aj tieň rozdvojí.
Ktorá črepina ma ešte drží?|Zostáva mi šírka vlasu.|Nežmurkajte. Mohol by som zmiznúť.
V ráme už nič nevidím.|Sklo je zrazu priehľadné.|Obraz dohasol skôr ako tieň.
Tento okamih sa vám už prisnil?|Znova pred tým istým sklom.|Minule ste stáli na druhej strane.
`)
boss('architect','prediction',`
Váš prípad som uzavrel pred príchodom.|Všetky vaše možnosti mám na stole.|Môžete začať podľa môjho rozpisu.
Malú odchýlku pripúšťam vo vstupoch.|Prvý zásah sa zmestí do tolerancie.|Presne na tomto mieste som čakal odpor.
Výsledok zodpovedá môjmu podpisu.|Potvrdili ste môj predpoklad.|Takto končia nepresné zadania.
Vaše krytie skresľuje meranie.|Účinok sa stratil na vašej strane.|Štít vylúčim z hodnotenia.
Zvolili ste predpovedaný postup.|Prvá voľba zodpovedala môjmu výpočtu.|Aj vaša improvizácia má určené miesto.
Nedodržali ste predpokladané poradie.|Moja predpoveď platí pre správne vstupy.|Pohli ste sa mimo zadania.
Súčinnosť ste mali uviesť vopred.|Každého som posudzoval samostatne.|Takú dohodu ste mi nepredložili.
Výnimočný výkon nemení pravidlo.|Tento výkyv zapíšem na váš účet.|Na jediný okamih ste prekročili odhad.
Taký rozdiel vzniká nedbalosťou pri zadávaní.|Časť výstupu mi niekto zatajil.|Skontrolujte si vlastné podklady.
Druhé dvere otvorím osobne.|Za týmito dverami určujem poradie ja.|Prejdeme k prísnejšiemu posúdeniu.
Tento údaj odmietam podpísať.|Zobrazenie sa muselo pokaziť.|Okamžite mi vráťte pôvodný výstup.
To meranie je neprípustné.|Žiadam pôvodné podklady.|Tento výsledok neuznávam.
Pôvodný výpočet zostáva v platnosti.|Dostávate ďalšiu príležitosť dodržať postup.|Zopakujeme to podľa rovnakého zadania.
`)
