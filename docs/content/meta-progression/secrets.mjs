import {code} from './catalog.mjs'
// A gesture is one confirmed inspection, independent of pointer type.
export const secrets=[
  {"name":"Výťah bez poschodia","area":"menu","steps":["lift","lift","lift"],"reaction":"Na displeji sa rozsvieti poschodie mínus pondelok."},
  {"name":"Nekonečný týždeň","area":"menu","steps":["calendar","next","next"],"reaction":"Všetkých sedem dní kalendára sa zmení na pondelok."},
  {"name":"Druhá zmena","area":"menu","steps":["moon","lamp","moon"],"reaction":"V protiľahlej budove rozsvietia okná písmeno F."},
  {"name":"Vrátený pozdrav","area":"menu","steps":["bell","bell"],"reaction":"Z reproduktora sa ozve nesmelé tretie cinknutie."},
  {"name":"Prievan","area":"menu","steps":["blinds","window","blinds"],"reaction":"Papierové lietadlo pristane na tlačidle pokračovania."},
  {"name":"Náhradný plán","area":"battle","steps":["exit","map"],"reaction":"Evakuačný plán ukáže cestu k najbližšiemu výťahu pre papier."},
  {"name":"Malá rezonancia","area":"battle","steps":["glass","glass","glass"],"reaction":"Voda v pohári sa zavlní do tvaru troch hláv."},
  {"name":"Služobná cesta","area":"battle","steps":["train","bridge"],"reaction":"Malý svetelný bod prejde cez most a na konci zatrúbi."},
  {"name":"Pracovné osvetlenie","area":"battle","steps":["lamp","switch","lamp"],"reaction":"Tieň lampy predvedie úklon."},
  {"name":"Nemý svedok","area":"battle","steps":["plant","soil"],"reaction":"Z hliny vykukne lístok s nápisom „Aj ja tu rastiem“."},
  {"name":"Na vlastný účet","area":"file","steps":["stamp","corner"],"reaction":"Odtlačok si vypýta podpis na vlastné schválenie."},
  {"name":"Pod čiarou","area":"file","steps":["margin","margin"],"reaction":"Na okraji pribudne karikatúra spinky v kravate."},
  {"name":"Dierkovač","area":"file","steps":["hole1","hole2","hole1"],"reaction":"Dierkami na okamih preletia dve rozličné súhvezdia."},
  {"name":"Dvojité občianstvo","area":"file","steps":["photo","clip","photo"],"reaction":"Za preukazom sa objaví členská karta stolného futbalu."},
  {"name":"Odložené","area":"file","steps":["tab","back","tab"],"reaction":"Zo záložky sa vysunie pokrčené potvrdenie o čakaní."},
  {"name":"Poznámka pod čiarou","area":"manual","steps":["footnote","footnote"],"reaction":"Drobný text odkáže sám na seba."},
  {"name":"Pravidlo nula","area":"manual","steps":["index","cover"],"reaction":"Z vnútornej strany obalu vykukne veta „Najprv sa nadýchni“."},
  {"name":"Vyškolená záložka","area":"manual","steps":["ribbon","ribbon","ribbon"],"reaction":"Záložka sa zvinie do tvaru otázniku."},
  {"name":"Zmenšené vydanie","area":"manual","steps":["spine","spine"],"reaction":"V chrbte knihy sa otvorí miniatúrna príručka pre spinky."},
  {"name":"Tichá oprava","area":"manual","steps":["pencil","typo"],"reaction":"Ceruzka opraví slovo preklepp a spokojne sa odkotúľa."},
  {"name":"Mimo pracovného času","area":"result","steps":["clock","clock"],"reaction":"Hodinová ručička si rozloží ležadlo."},
  {"name":"Doručenka","area":"result","steps":["envelope","seal"],"reaction":"Z obálky vykĺzne menšia obálka so slovom „Prijaté“."},
  {"name":"Zaokrúhlenie","area":"result","steps":["total","line","total"],"reaction":"Pod čiarou sa objaví nula s poznámkou „Za snahu“."},
  {"name":"Neodovzdaná medaila","area":"result","steps":["ribbon","medal","ribbon"],"reaction":"Stuha sa uviaže na mašľu a medaila sa otočí na hranu."},
  {"name":"Posledná bodka","area":"result","steps":["dot","dot","dot"],"reaction":"Bodky odídu z obrazovky v zástupe."},
  {"name":"Papierový odpor","area":"office","steps":["copier","tray","copier"],"reaction":"Tlačiareň na chodbe vytlačí sťažnosť na priveľa vytlačených sťažností."},
  {"name":"Patová situácia","area":"office","steps":["pc","deck","ace"],"reaction":"Na počítači recepcie sa dohrá Solitaire, posledná karta zaspí."},
  {"name":"Cena za dochádzku","area":"office","steps":["trophy","year"],"reaction":"Vo vitríne sa otočí hrnček s nápisom „Best Employee 1998“."},
  {"name":"Poštový šprint","area":"office","steps":["tube","send","tube"],"reaction":"Pneumatická pošta vráti papierik „Skús pešo“."},
  {"name":"Rezervované","area":"office","steps":["seat","sign"],"reaction":"Na operadle vznikne menovka „Človek, ktorý to opraví“."}
].map((e,i)=>({...e,id:code('EGG',i+1),repeat:'oncePerView',save:'profileSet'}))

export function discover(area,steps){
 if(!Array.isArray(steps))return null
 return secrets.find(e=>e.area===area&&e.steps.length===steps.length&&e.steps.every((s,i)=>s===steps[i]))??null
}
export function enterView(area){
 let tail=[]
 const shown=new Set()
 return target=>{
   tail=[...tail.slice(-2),target]
   for(const size of [2,3]){
     const e=discover(area,tail.slice(-size))
     if(e&&!shown.has(e.id)){
       shown.add(e.id)
       tail=[]
       return e
     }
   }
   return null
 }
}
