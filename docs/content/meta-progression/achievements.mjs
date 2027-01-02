import {bosses,modes,code,check} from './catalog.mjs'

// A metric is either a unique-set size, a monotonic counter or a one-event record.
const list=[]
function group(category,rarities,allowed,rows){
  check(rows.length===rarities.length)
  rows.forEach(([name,description,metric,target,icon],i)=>{
    const id=code('ACH',list.length+1), rarity=+rarities[i]
    list.push({id,name,description,category,rarity,
      color:['strieborná','modrá','fialová','zlatá'][rarity],
      hidden:category==='secret',modes:allowed,icon,
      condition:{metric,op:'>=',target},progress:'min(value,target)',onceKey:id})
  })
}
const story=['campaign'],global=[...modes,'menu']
const titles=['Prvý prepočet','Termín dodržaný','Nula neprečítaných','Graf bez filtra','Vrátený riadok','Koniec makra','Porada sa skončila','Priechod povolený','Nález uzavretý','Ľudia za číslami','Pečať minulosti','Jediný originál','Plný prístup','Vlastné oči','Povoliť chyby']
group('story','000000001111123',story,bosses.map((b,i)=>[titles[i],
  'Vyhraj v kampani súboj č. '+b.stage+' ('+b.name+').','boss.'+b.id,1,'spis s číslom '+b.stage]))
group('combat','0000111122',modes,[
 ['Čistá dochádzka','Vyhraj s tromi živými hrdinami.','intact',1,'tri preukazy'],
 ['Prvý podpis','Použi ulti.','ults',1,'pero'],
 ['Neplatené nadčasy','Vyhraj bez použitia ulti.','noUlt',1,'preškrtnuté hodiny'],
 ['Skúšobná doba','Vyhraj päť súbojov.','wins',5,'päť zárezov'],
 ['Plná agenda','Zahraj aspoň štyri karty v jednom ťahu.','peakCards',4,'vejár'],
 ['Striedanie služieb','Zahraj v jednom ťahu kartu každého člena tímu.','peakActors',3,'tri šípky'],
 ['Druhá zmena','Vyhraj dvadsať súbojov.','wins',20,'dva mesiace'],
 ['Nad rámec povinností','Vyhraj súboj na Nadčasoch bez zníženia obťažnosti v danom behu.','hardWin',1,'nočný ciferník'],
 ['Pasívny príjem','Zasaď víťazný zásah pasívnou schopnosťou.','passive',1,'minca'],
 ['Bezpečnostný incident','Obíď tri rôzne ochranné mechanizmy v jednom boji.','bypasses',3,'otvorený zámok']
])
group('combo','00011122',modes,[
 ['Podané ruky','Dokonči dvojicu.','pairs',1,'podanie rúk'],
 ['V kópii','Dokonči tri rôzne dvojice.','pairs',3,'kópia'],
 ['Spoločný projekt','Dokonči päť dvojíc aj s opakovaniami.','pairUses',5,'spinka'],
 ['Medzi oddeleniami','Objav desať dvojíc.','pairs',10,'most'],
 ['Príloha navyše','Aktivuj dvojicu s odmenovou kartou.','rewardPairs',1,'obálka'],
 ['Dvojitý podpis','Aktivuj dve rôzne dvojice v jednom súboji.','battlePairs',2,'dvojité pero'],
 ['Metodická príručka','Objav dvadsať dvojíc.','pairs',20,'zakladač'],
 ['Sieť kontaktov','Objav päť rôznych odmenových dvojíc.','rewardPairs',5,'päť uzlov']
])
group('experiment','0001112',modes,[
 ['Nová posila','Zahraj kartu štvrtého rôzneho hrdinu.','actors',4,'plus'],
 ['Zasadací poriadok','Vyskúšaj dve rôzne trojice bez ohľadu na poradie.','teams',2,'stoličky'],
 ['Zmena náplne','Zahraj odmenovú kartu.','extras',1,'otvorená zásuvka'],
 ['Výmena skúseností','Použi ulti piatich rôznych hrdinov.','casters',5,'päť hviezd'],
 ['Rotácia','Vyskúšaj šesť rôznych trojíc.','teams',6,'kolotoč'],
 ['Dve kariéry','Zahraj tú istú kartu III v oboch špecializáciách naprieč bojmi.','bothPaths',1,'vidlica'],
 ['Celé oddelenie','Zahraj kartu každého z desiatich hrdinov.','actors',10,'desať bodov']
])
group('challenge','00123',['special','rush','daily'],[
 ['Dobrovoľník','Dokonči jednu špeciálnu výzvu.','challenges',1,'fajka'],
 ['Denná norma','Vyhraj dennú výzvu.','days',1,'východ slnka'],
 ['Krátky proces','Vyhraj Krátku uzávierku.','rush3',1,'tri listy'],
 ['Bez výhovoriek','Dokonči päť rôznych špeciálnych výziev.','challenges',5,'päť pečiatok'],
 ['Stály inventár','Vyhraj denné výzvy v siedmich rôznych dňoch.','days',7,'týždeň']
])
group('humor','20000',global,[
 ['Mohol to byť e-mail','Poraz Meeting Puppeteer do piatich ťahov.','shortMeeting',1,'obálka s hodinami'],
 ['Kolektívna vina','V jednom súboji nechaj padnúť všetkých troch hrdinov.','wiped',1,'tri prázdne stoličky'],
 ['Interné školenie','Otvor Kancelársku príručku počas súboja.','guide',1,'učebnica'],
 ['Kávová závislosť','Navštív kuchynku desaťkrát naprieč kampaňami.','visits',10,'šálka'],
 ['Toner má názor','Vyžiadaj si sťažnosť tlačiarne.','egg.EGG-26',1,'kazeta']
])
group('secret','0111122333',global,[
 ['Opäť pondelok','Odhaľ týždeň plný pondelkov.','egg.EGG-02',1,'sedem jednotiek'],
 ['Zakázaná spolupráca','Objav prvú tajnú trojkombináciu.','triples',1,'trojuholník'],
 ['Založené bokom','Získaj tri tajné dokumenty.','docs',3,'sivá zložka'],
 ['Nikto nie je dokonalý','Po porážke Architekta vyvolaj dve opakovania tej istej chyby.','repeats',2,'slučka'],
 ['Za okrajom','Odhaľ päť tajomstiev prostredia.','eggs',5,'lupa'],
 ['Tichá dohoda','Objav tri rôzne tajné trojkombinácie.','triples',3,'vosk'],
 ['Druhé dno','Získaj desať tajných dokumentov.','docs',10,'zásuvka'],
 ['Chyba v systéme','Poraz Architekta s jediným bodom zdravia celého tímu.','lastHP',1,'prasknuté srdce'],
 ['Pôvod Architekta','Získaj všetkých pätnásť dokumentov.','docs',15,'odtlačok'],
 ['Nočný vrátnik','Objav všetkých tridsať tajomstiev mimo kuchynky.','eggs',30,'zväzok kľúčov']
])
export const achievements=list
export function evaluate(values,owned=[],mode){
  check([...global].includes(mode))
  const seen=new Set(owned),awards=[],progress={}
  for(const a of list){
    const {metric,target}=a.condition
    const n=values[metric]??0
    check(Number.isSafeInteger(n)&&n>=0)
    if(a.modes.includes(mode)&&n>=target&&!seen.has(a.id)){
      awards.push(a.id)
      seen.add(a.id)
    }
    if(!a.hidden||seen.has(a.id))progress[a.id]=seen.has(a.id)?target:Math.min(n,target)
  }
  return {awards,progress,owned:[...seen]}
}
