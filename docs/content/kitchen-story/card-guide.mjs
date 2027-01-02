import {cast} from './room.mjs'
import {cards as ids} from './kitchen.mjs'
import {specializationRows,branchesFor,ability} from './advanced-guide.mjs'

// Base I/II behaviour. Keyed by persistent ID, never by title or combat position.
const notes=`
chrono-rez|Chronos sleduje zostatok hneď po platbe.|Ak ti energia ostane, jeho pasívny úder sa nepridá.|Keď cena presne vyčerpá zásobu, platí bonus aj pred neskorším vrátením.
chrono-posun|Najprv zaplatíš cenu. Prírastok je hrubý, dlh príde na začiatku ďalšieho ťahu.|Ak nevieš zaplatiť, požičaná energia ti nepomôže kartu spustiť.|Pri poslednom bode Chronos najprv zaplatí, potom získa energiu späť. Ďalšie rozdanie začne s dlhom.
chrono-prepocet|Chronos sústredí zostávajúce horenie do jediného okamihu.|Bez ohňa zostane priamy zásah.|Pri horiacom cieli dávky zmiznú už teraz. Pri ďalšom vyhodnotení znovu nezhoria.
chrono-uzavierka|Ozvena sleduje priamy úder bezprostredne predošlej karty v tomto ťahu.|Oheň na konci ťahu ani starší útok za obrannou kartou nepoužije.|Ak bol predošlý úder veľmi silný, Chronos zopakuje len časť po strop ozveny.
aegis-validacia|Ručne určíš jedného príjemcu štítu.|Pri zmene cieľa sa štít nepresunie s útokom.|Ak súper zasiahne chráneného spojenca a nič neprenikne, Aegis môže získať ochranu na ďalší ťah.
aegis-duplicity|Rozhoduje vlastný štít Aegis pri údere.|Ochrana iba na inom hrdinovi útok neposilní.|Aj malý zvyšok vlastnej ochrany zosilní úder a ostane na obranu.
aegis-zaloha|Každý živý člen má samostatný štít.|Nezachráni už vyradeného hrdinu ani nepresunie nevyužitú ochranu.|Pri vlne môže byť časť tímu úplne chránená, aj keď silnejší zásah inde prenikne.
aegis-sklad|Aegis preberá útok pôvodne určený jednému cieľu.|Plošná vlna sa na Aegis nezúži.|Pri útoku na zraneného kolegu skontroluj po presmerovaní štít aj zdravie Aegis.
ember-formula|Oslabenie zmení silu nasledujúceho útoku.|Ak protivník iba posilňuje svoju obranu, v tej chvíli nemá čo zasiahnuť slabšie.|Pri vlne porovnaj avízo pre každého. Ember pomôže ochrániť viac kolegov naraz.
ember-pretazenie|Dávky ohňa sa ukladajú len po limit.|Ak je rad plný, ďalšia dávka sa nepridá.|Keď ostáva miesto na jedinú dávku, druhá sa nezmestí. Prvé horenie môže posilniť pasívna schopnosť Ember.
ember-odchylka|Prvý úder je okamžitý. Ďalší účinok sa počíta za každého, komu štít pokryje celý kladný zásah v tomto ťahu.|Ak zásah prenikne čo len o bod, tento cieľ sa neráta. Ani štít bez zásahu, posilnenie bossa či jeho skorá porážka blok nevytvoria.|Pri vlne na celý tím a úplnej ochrane všetkých dostane Ember plný bonus. Ak prejde zásah iba cez jeden štít, rátajú sa ostatné dva.
ember-makro|Ember pridá oheň a pri hrozbe pre viac cieľov aj ochranu zvolenému spojencovi.|Pri jednotlivom cieli nevznikne plošná podmienka pre štít.|Pri vlne sleduj vybraného spojenca. Oheň patrí bossovi, štít len tomuto hrdinovi.
elixir-obnova|Elixir premení nepoužitú časť liečenia na ochranu.|Ak sa všetko zmestí do chýbajúcich HP, nezostane nič na štít.|Pri úplne zdravom cieli sa celá dávka premení na štít.
elixir-hodnoty|Elixir rozdelí pomoc tímu a zvolenému pridá ďalšiu časť.|Plný príjemca si navyše nevytvorí zásobu zdravia.|Ak chýba zdravie dvom, oba ciele dostanú základ. Zvolený môže prijať viac.
elixir-korekcia|Pred účinkom sa zisťuje, či boss horí.|Pri horení základná verzia nelieči. Bez horenia nedostane úder ohnivý bonus.|Ak súper horí, Elixir získa silnejší zásah a oheň zostane horieť.
elixir-autoobnova|Rovnaký príjemca má dostať pomoc aj pri nasledujúcom ťahu.|Ak medzičasom padol, ďalšia dávka ho neoživí.|Po prvom ošetrení môže spojenec znova dostať zásah. Ak vydrží, liečenie pokračuje.
oracle-vestba|Oracle odhalí len povolený vrch zásoby. Vyberáš jednu z ponúknutých kariet.|Ostatné si neberieš a ich vzájomné poradie sa nemení.|Ak máš miesto len na jednu kartu, rozhoduj sa podľa toho, čo po výbere ešte môžeš zaplatiť.
oracle-zle-znamenie|Sila závisí od skoršieho dodatočného dobratia v tomto ťahu.|Úvodné rozdanie ani neskoršie dobratie už tento úder nezosilní.|Ak sa už prejavila Predtucha, Oracle má potvrdené dobratie navyše.
oracle-suhvezdie|Oracle spája tímovú ochranu s ďalším dobratím.|Pri zablokovanom dobratí nemusí pribudnúť karta ani pasívny bonus.|Pri prvom úspešnom dobratí navyše si všimni, prečo má Oracle viac ochrany.
oracle-dve-cesty|Na výmenu treba vrátiť inú kartu z ruky.|Samotné Dve cesty nemôžu byť vlastnou náhradou.|Ak sa vráti zlacnená karta, zľava sa neprenesie na novú.
hex-zapis-do-knihy|Hex zanechá na cieli kliatbu s obmedzeným trvaním.|Po uplynutí trvania už cieľ nie je prekliaty.|Prvá kliatba v ťahu môže poškodiť aj cieľ za štítom vďaka pasívnej schopnosti Hex.
hex-pecat|Sila obrany vychádza z oslabenia najbližšieho útoku.|Druhé slabšie oslabenie nemusí znížiť avízo ešte viac.|Pri už oslabenom bossovi porovnaj výsledné avízo. Pečať sama nevytvára kliatbu.
hex-puta|Úder skontroluje aktívnu kliatbu v okamihu zásahu.|Ak už vypršala, štít môže úder zachytiť.|Pri prekliatom cieli ostane štít stáť, hoci HP klesnú.
hex-dodatok|Predĺžiť možno len existujúcu kliatbu Hex.|Bez nej karta nemá čo predĺžiť a nedá sa použiť.|Ak kliatba práve končí, over po zásahu nový údaj o trvaní.
aurora-slnecny-kotuc|Aurora poskytne ochranu namiesto liečenia iba pri plnom zdraví.|Aj malá strata HP prepne základný účinok na liečenie.|Ak sa spojenec predtým úplne zotavil, rovnaká karta mu vytvorí štít.
aurora-usvit|Úsvit odmeňuje prvú kartu tímu v ťahu.|Nestačí, že ide o prvú kartu Aurory.|Ak už spoluhráč niečo zahral, zostáva bežná sila útoku.
aurora-svetelne-kridla|Každý živý spojenec dostane ochranu aj možnosť doliečenia.|Plné zdravie neporastie, štít tým nestratíš.|Ak má jeden člen škrabanec a iný je zdravý, Aurora ochráni oboch.
aurora-novy-den|Aurora pomôže živým hrdinom pod polovicou ich maxima.|Presná polovica ani vyradenie podmienku nespĺňajú.|Pri rôznych maximách porovnaj pomer HP každého člena, nie iba samotné číslo.
volt-vyboj|Priamy zásah patrí Volt a počíta sa ako jedna jej karta.|Samotný zásah ešte nezaručuje druhé zahranie Volt v ťahu.|Ak už v tomto ťahu hrala, skontroluj samostatný účinok Iskrenia.
volt-retazovy-blesk|Zásahy sa vyhodnotia postupne za jedinú platbu.|Nie je to niekoľko samostatných kariet pre Iskrenie.|Prvé údery môžu minúť ochranu a posledný prejde do zdravia.
volt-hromozvod|Odraz sleduje chránenú osobu pri skutočnom útoku.|Čiastočný blok ani zásah do iného cieľa nestačí.|Keď štít práve pokryje celý úder, Volt môže vrátiť zásah.
volt-kondenzator|Predchádzajúca karta musí patriť Volt.|Ak medzi nimi hrá iný hrdina, útok zostane, ale vlastná energia sa nevráti.|Sleduj posledného majiteľa karty. Vlastný návrat energie má iný zdroj než dvojica.
nexus-spojenie|Vyberáš príjemcu štítu. Liečenie sleduje najviac chýbajúcich HP.|Obe časti nemusia smerovať k rovnakej osobe.|Nexus môže chrániť ohrozeného kolegu a súčasne ošetriť iného.
nexus-siet|Bonus k ochrane vyžaduje plné zdravie celej trojice.|Ak niekomu HP chýbajú, základný štít stále platí.|Pri zdravej skupine sa rozdiel prejaví na všetkých príjemcoch.
nexus-pulz|Počítajú sa ďalší živí členovia tímu so štítom.|Vlastný štít Nexus sám úder nezosilní.|Ak je chránený iba jeden ďalší člen, pridá sa jeho podiel.
nexus-dvojity-uzol|Nexus ošetrí zvoleného a ďalšieho živého s najväčšou stratou zdravia.|Osamelý cieľ nedostane druhú dávku za chýbajúceho kolegu.|Ak určíš najviac zraneného ručne, druhá časť si nájde iného.
nox-obsidian|Nox vedie úder priamo do zdravia.|Obídený štít sa tým nerozbije a neznamená nechráneného bossa.|Keď HP klesnú a štít zostane, podmienka pasívnej schopnosti ešte nemusí platiť.
nox-dve-dyky|Druhý úder prejde štítom aj po slabšom prvom zásahu.|Prvý bežný zásah nemusí prejsť do zdravia.|Keď prvá dýka rozbije poslednú ochranu, druhá už zasiahne nechránený cieľ.
nox-ukryt|Posilnenie patrí hrdinovi, ktorý je jediným cieľom avíza.|Pri plošnej hrozbe alebo inom cieli ostáva základná ochrana.|Po zmene cieľa si všimni, či chránená osoba ešte spĺňa podmienku.
nox-zhasnutie|Rozhoduje nulová energia hneď po platbe.|Ak niečo zostane, základný zásah sa nezdvojnásobí.|Zľava môže zmeniť zostatok. Neskorší návrat energie už neprepíše okamih zásahu.
`.trim().split('\n').map(row=>row.split('|'))
const hints=new Map(notes.map(([id,condition,miss,example])=>[id,{condition,miss,example}]))
export function encyclopedia({heroes,cards,abilities,limits,mastery,powers}){
  const valid=s=>typeof s==='string'&&s.trim().length>0
  if(heroes.length!==10||cards.length!==40||hints.size!==40||new Set(cards.map(c=>c.id)).size!==40||
     new Set(cards.map(c=>c.key)).size!==40||![limits.charge,limits.cost].every(Number.isSafeInteger))throw Error('Incomplete rules')
  const rows=specializationRows(cards,mastery)
  const people=cast.map(id=>{
    const h=heroes.find(x=>x.id===id),a=abilities[id]
    if(a?.id!==id||![h?.name,h.role,a.title,a.effect,a.passive,a.trigger].every(valid)||!(h.maxHp>0))throw Error(id)
    return {id,name:h.name,role:h.role,maxHp:h.maxHp,weakness:h.weakness,
      passive:{id:id+'-passive',name:a.passive,text:a.trigger},
      ultimate:{id:id+'-ultimate',name:a.title,text:a.effect,cost:limits.cost,charge:limits.charge}}
  })
  const deck=cards.map(c=>{
    if(!ids[c.heroId]?.includes(c.id)||!hints.has(c.id)||!Number.isInteger(c.cost)||c.cost<0)throw Error(c.id)
    const levels={}
    for(const rank of ['I','II']){
      const row=c.tiers[rank]
      if(!valid(row.text)||!Number.isFinite(row.value))throw Error('Invalid rank '+c.id)
      // The B2 example assumes an initial budget. Later stages have other budgets.
      const text=c.id==='chrono-posun'?
        'Cena '+c.cost+', získaš '+row.value+' energie. Dlh na nasledujúci ťah je '+row.params.debt+'.':row.text
      levels[rank]={text,value:row.value}
    }
    return {id:c.id,hero:c.heroId,kind:c.kind,name:c.name,cost:c.cost,target:c.target,levels,...hints.get(c.id)}
  })
  return function project(state){
    const peopleHere=people.filter(x=>state.present.includes(x.id))
    const visible=deck.filter(x=>state.present.includes(x.hero)&&Object.hasOwn(state.owned,x.id)).map(c=>{
      const {tier,branch}=state.owned[c.id]
      if(!['I','II','III'].includes(tier))throw Error('Invalid tier')
      const branches=branchesFor(rows,c.id,state)
      const active=branches.find(b=>b.branch===branch)
      if(tier==='III'&&!active)throw Error('Missing active specialization')
      const base=tier==='III'?'II':tier
      return {...c,tier,base,effect:c.levels[base].text,branches,active,levels:undefined}
    })
    return structuredClone({people:peopleHere,cards:visible,story:ability(state.stage,state,powers)})
  }
}
