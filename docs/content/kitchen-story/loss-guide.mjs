import {order} from './campaign.mjs'

// Each key describes an observed outcome, never the player's intention.
const cases=[
{
 formulaUnblocked:'Chyba vzorca ubrala zdravie označenému hrdinovi. Pri ďalšom avíze porovnaj jeho štít so silou zásahu.',
 tripleLeak:'Trojité hodnotenie preniklo cez časť obrany. Pri plošnom útoku má každý člen vlastný výpočet.',
 dataAbsorbed:'Ochrana dát zachytila celý útok. Pri porovnávaní zásahov oddeľ úbytok štítu od úbytku HP.',
 guardedOther:'Štít zostal na spoluhráčovi mimo cieľa. Pred potvrdením obrany sa dá meno príjemcu porovnať s avízom.',
 unusedEnergy:'Ťah skončil s energiou aj dostupnou kartou. Zvyšok energie sa pri novom ťahu nepripočíta.'
},{
 overtimeSpread:'Pri Nadčase sa po minutí energie rozšíril zásah na tím. Všímaj si okruh cieľov aj po zaplatení.',
 stampMoved:'Pečať sa presunula. Väčší zásah smeruje k držiteľovi podpisu platnému na konci ťahu.',
 pressureLeak:'Tlak termínu prekonal obranu. Rozhodujúca je zobrazená sila na konkrétnom cieli.',
 strongerHit:'Po zmene fázy rovnaký útok zasiahol silnejšie. Prepočet zo začiatku boja už neplatí.',
 readyUnused:'Na nabitú ulti ti zostávalo dosť energie. Pri Keeperovi si pred použitím over aj energiu, ktorá zostane.'
},{
 duplicateRetained:'Po odhodení ostala v ruke kópia. Pri triedení skontroluj aj počet zostávajúcich duplikátov.',
 replyBoosted:'Odpovedať všetkým zosilnelo pre správy v ruke. Rozhoduje ich stav pri vyhodnotení.',
 incidentLeak:'Hlásenie o incidente ubralo HP. Jeho avízo čítaj samostatne aj po uprataní správ.',
 discardedPlayable:'Medzi odhodenými kartami bola aj hrateľná schopnosť. Pred odhodením porovnaj cenu s voľnou energiou.',
 stalled:'Viac ťahov sa HP správcu nezmenili. Skontroluj, koľko priestoru v ruke ti zaberá pošta.'
},{
 crystalOnly:'Zásah dostal iba kryštál. Ak sleduješ zdravie Kolosa, over si názov potvrdeného cieľa.',
 filterMoved:'Filter zmenil ohrozeného člena. Nové avízo už môže ukazovať na iného hrdinu.',
 riskLeak:'Miera rizika prerazila štít. Hodnota na ohrozenom cieli je presnejšia než spomienka na minulý zásah.',
 restoredCrystal:'Po obnove je kryštál opäť aktívny. Zoznam možných cieľov sa tým mohol zmeniť.',
 stalled:'Kolosa sa niekoľko ťahov nepodarilo zraniť. Porovnaj úbytok ochrany kryštálov a zdravia bossa.'
},{
 joinLeak:'Zásah sa preniesol cez spojenie. V avíze INNER JOIN sú dôležité oba konce väzby.',
 deleteRemoved:'DELETE odobral kartu z ruky. Po zmene ruky skús najprv znova spočítať dostupné možnosti.',
 rollbackHealed:'ROLLBACK obnovil zdravie. V zázname nájdeš aj podmienku, pri ktorej sa obnova preruší.',
 guardedOther:'Obrana ostala mimo zasiahnutej dvojice. Spojené mená sa oplatí čítať spolu.',
 stalled:'Po sérii ťahov má Query stále rovnaké HP. Odlišuj pohltený zásah od zdravia vráteného obnovou.'
},{
 repeatedLeak:'Opakovaný výpočet prenikol cez obranu. Každé vyhodnotenie porovnaj so zostávajúcim štítom.',
 missingApplied:'Prejavila sa Chýbajúca hodnota. Po jej zásahu over, ktoré možnosti ti zostali dostupné.',
 joinDamage:'Spojenie tabuliek ubralo tímu HP. Pri čítaní výsledku skontroluj každý zasiahnutý riadok.',
 restoredRecord:'Odstránený záznam sa vrátil. Pri plánovaní ďalšieho ťahu ho už treba znovu započítať.',
 sumBoosted:'Celkový súčet narástol. Porovnaj počet záznamov pred obnovou a pri samotnom vyhodnotení.'
},{
 attendancePenalty:'Povinná účasť zasiahla silnejšie nezapojeného člena. Prezri si, kto tento ťah naozaj konal.',
 silentOrder:'Tichý súhlas zmenil poradie. Pri ďalšom rozhodnutí vychádzaj z aktuálneho zoznamu.',
 objectionLeak:'Zamietnutá námietka prešla cez obranu. Pri návrate k porade si over cieľ práve tejto položky.',
 oneSpeaker:'V celom ťahu konal jediný hrdina. Počet zahraných kariet môže byť vyšší než počet účastníkov.',
 readyUnused:'Tím mal dostupnú ulti. Pri porade si v jej detaile over, kto pri použití koná.'
},{
 protectionHit:'Zabral protokol ochrany. Oddeľ jeho účinok od základnej obrany strážcu.',
 attackHit:'Spustil sa protokol útoku. V zázname porovnaj oznámenú podmienku s vykonanou akciou.',
 recoveryHit:'Protokol obnovy vrátil časť strateného zdravia. Samotný súčet zásahov preto nestačí.',
 waveLeak:'Vlna zasiahla aj nechránených členov. Avízo vlny a aktívny protokol sú dva rôzne údaje.',
 stalled:'Strážca viac ťahov nestratil HP. Pri každom útoku skontroluj, či sa zmenil aspoň jeho štít.'
},{
 surchargePaid:'Opakovanie zvýšilo cenu. Auditor pri kontrole vidí aj koniec minulého ťahu.',
 findingKept:'V správe ostal nález. Skontroluj, na ktorú zapísanú schopnosť sa viaže.',
 evidenceLeak:'Nedostatok dôkazov zasiahol tím. Pozri si obsah kontroly ešte pred ďalším zápisom.',
 reportLeak:'Záverečná správa ubrala HP. Porovnaj ju so stavom nálezov tesne pred uzavretím.',
 hexUnused:'Hex mohla zasiahnuť pri kontrole. V popise jej príbehovej schopnosti nájdeš, čo dokáže zrušiť.'
},{
 goalShield:'KPI splnil cieľ a získal štít. Skontroluj výsledok oboch ťahov merania.',
 goalFirstTurn:'Už v prvom ťahu merania pribudol pokrok. Pri ďalšom ťahu sa započítava aj ten prvý.',
 absorbed:'Úder pohltil štít z cieľa. Sila útoku a skutočná strata HP sa preto líšia.',
 waveLeak:'Plošný zásah prešiel obranou. Ohlásený cieľ merania a cieľ úderu si prečítaj zvlášť.',
 auroraUnused:'Aurora mala možnosť odstrániť získaný štít. V jej detaile je uvedený pôvod štítu, na ktorý účinkuje.'
},{
 sealIntact:'Na konci ťahu ostala celá pečať. Jej ochranu uvidíš až v nasledujúcom ťahu.',
 absorbed:'Zásah pohltil štít pečate. Pozri sa, čo zostalo celé pri minulom uzavretí spisu.',
 sealRenewed:'Ochrana sa objavila znovu. Sleduj aktuálnu hodnotu štítu, jednotlivé pečate sa nesčítajú.',
 peaceUnused:'Ťah bez pečatenia skončil bez zásahu do Archivára. Skontroluj, ako dlho oddych trvá.',
 waveLeak:'Vlna zasiahla viacerých hrdinov. Aj pri práci s pečaťou si over zdravie celej skupiny.'
},{
 copyResolved:'Kopírovanie sa dokončilo. Porovnaj skutočne prevzatý účinok s pôvodnou predlohou.',
 analysisComplete:'Analýza prebehla bez prerušenia. V zázname si všimni, kedy sa začala a kedy sa uzavrela.',
 replacementLeak:'Namiesto imitácie prišla samostatná akcia. Pre tento ťah čítaj jej vlastné avízo.',
 noxUnused:'Nox mala príležitosť zastaviť cyklus. Zastavenie kópie samo osebe neuberá HP.',
 stalled:'Niekoľko ťahov bez zranenia Replikátora môže zahŕňať aj úspešné prerušenia. Skontroluj ich oddelene.'
},{
 lockedCard:'Zámok zadržal kartu. Rozdiel medzi balíkom a dostupnou rukou ukáže zoznam obmedzení.',
 keyOverflow:'Ďalší kľúč sa už nezmestil. Pri plnom zväzku si pozri, ktoré zámky vieš otvoriť.',
 keyUnused:'Počas aktívneho zámku zostala dostupná možnosť použiť kľúče. Ich stav uvidíš pri obmedzeniach.',
 nexusUnused:'Nexus mohla obnoviť prístup. Vrátenie karty a získanie kľúča sú samostatné udalosti.',
 waveLeak:'Vlna ubrala HP viacerým členom. Pred plánovaním ochrany si over, ktoré karty zámok naozaj pustil.'
},{
 mirrorWrong:'Pri odraze sa výber nezhodoval s predlohou. Porovnaj každý detail dvojice v rámci samotnej úlohy.',
 learnedLeak:'Naučený vzorec sa prejavil v zásahu. Pozri si posledný uzavretý výsledok úlohy.',
 pricePaid:'Cena ilúzie sa už započítala. Pri ďalšom avíze oddeľ uzavretú chybu od novej úlohy.',
 guardedOther:'Štít ostal mimo cieľa. Aj počas ilúzie sú mená v skutočnom avíze spoľahlivé.',
 stalled:'Riešenie odrazov viac ťahov neviedlo k strate HP bossa. Po úlohe sa vráť k skutočnej ruke.'
},{
 predicted:'Architektova predpoveď vyšla. Porovnaj ohlásený vzorec s poradím svojich rozhodnutí.',
 doorMiss:'Pri dverách ostal nepokrytý vstup. Pred potvrdením skontroluj, ktoré miesta už majú ochranu.',
 supportUnused:'Pomoc spoza bojiska bola dostupná. Prečítaj si, odkiaľ prichádza a kedy vyprší jej ponuka.',
 protocolIncomplete:'Posledný protokol zostal nedokončený. Jeho ukazovateľ postupu sa číta oddelene od zdravia.',
 waveLeak:'Plošný útok prekonal časť obrany. V avíze skontroluj zostatok HP každého z troch bojovníkov.'
}]
export const diagnoses=Object.fromEntries(order.map(({id,stage})=>[id,cases[stage-1]]))
export function afterLoss({boss,battle,outcome,source,evidence=[]},previous=[]){
 if(source!=='commit'||outcome!=='loss'||!battle||!Object.hasOwn(diagnoses,boss))return null
 const eligible=evidence.filter(e=>e.battle===battle&&e.boss===boss&&e.confirmed===true&&
  Object.hasOwn(diagnoses[boss],e.code)&&(e.code!=='stalled'||e.turnsWithoutDamage>=3))
 const byImpact=eligible.map(e=>({id:boss+'.'+e.code,text:diagnoses[boss][e.code],fatal:e.fatal===true}))
  .sort((a,b)=>Number(b.fatal)-Number(a.fatal)||Number(previous.includes(a.id))-Number(previous.includes(b.id)))
 return byImpact[0]??null
}
