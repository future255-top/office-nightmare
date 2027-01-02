import {admit} from './journal5.mjs'
const line=(speaker,text)=>({speaker,text})
const note=text=>line('record',text)
const intro=[
 note('Desať prázdnych stoličiek sa prisunie k stolu. Na stene svieti výsledok hlasovania. Za 10, proti 0.'),
 line('aegis','Na nič také si nespomínam.'),
 line('puppeteer','Nikto nevzniesol námietku.'),
 line('ember','Nikto sa nás na nič nepýtal.'),
 line('puppeteer','Koľkokrát ste počas svojho života sedeli v tejto miestnosti, nesúhlasili a napriek tomu zostali ticho?')]
export function meetingStory(s,x,path){
 if(path)finale(s,x,path)
 const {event:e}=x
 if(e.phase==='meetingOpening'&&e.from==='room2'&&e.rescued.length===6&&e.present.length===9)
  admit(s,e,{id:'11a',film:'11a',kind:'story',lines:intro})
}
import {lesson} from './inbox5.mjs'
const pages={
 'Tichý súhlas':['vote7','Potrebné sú dva rôzne hlasy. Aj ulti dáva hlas. Počet chýbajúcich hlasov vidíš v avíze.',
 'Každý hrdina hlasuje najviac raz za ťah. Ak zostal iba jeden, stačí jeho hlas. Bez potrebných hlasov príde námietka pred účasťou, inak je poradie opačné.'],
 'Povinná účasť':['attendance7','Prednosť má ten, kto ešte nehovoril a môže konať. Rečníka zasiahne slabší útok.',
 'Keď nik ďalší nemôže konať, môžu sa znova ozvať aj predošlí rečníci. Skontroluj silu zásahu pri každom hrdinovi.'],
 'Zamietnutá námietka':['debate7','Úplný blok vynuluje zosilnenie námietky. Čiastočný štít len zmierni zásah.',
 'Pri neúplnom bloku ďalšia námietka zosilnie až po svoj limit. Sleduj cieľ a chýbajúci štít v avíze.'],
 '7a':['reply7','Po bežnej karte predsedajúceho musí zahrať bežnú kartu niekto iný, aby útok zoslabol.',
 'Rozhoduje poradie v tomto ťahu. Odpoveď môže prísť aj neskôr. Ulti sa sem nepočíta. Pri presmerovaní môže byť cieľ iný než predsedajúci.'],
 '7b':['pair7','Správne zoradená dvojica bežných kariet rôznych hrdinov zmierni zásah jej účastníkom.',
 'Rozhodujú obe karty v tomto ťahu a ich poradie. Nemusia ísť tesne za sebou. Ulti nenahrádza kartu dvojice. Silu zásahu skontroluj pri každom cieli.']
}
export function meetingAdvice(f){
 const a=f?.announcement,b=f?.battle,page=pages[a?.name]
 if(!page||b?.outcome!=='active')return null
 const [id,short]=page,hero=i=>b.heroes.team[i].id
 const status={name:a.name,targets:a.target.map(hero),forces:[...a.forces],needed:a.needed,
  speakers:b.opening.spoke.map(hero),chair:a.chair==null?null:hero(a.chair),missingShield:a.missingShield,
  order:[...a.upcoming],ordinary:b.sequence.map(key=>b.deck.find(c=>c.key===key).owner)}
 return {status,tip:lesson(id,a.needed===1&&b.heroes.team.filter(t=>t.hp).length===1?
  'Zostal jediný rečník. Stačí jeho hlas, aj z ulti.':short)}
}
export function manual(s){
 return Object.values(pages).filter(([id])=>s.observed7?.includes(id)).map(([id,short,more])=>({id,short,more}))
}
// Observe only the confirmed last exchange. A missing vote need not be the cause of defeat.
export function retry7(path,x){
 const {event:e,p,frame:f}=x
 if(e.back)return {kind:'return'}
 if(e.drawn)return {kind:'draw'}
 if(p.meetingLog?.events.at(-1)?.[0]==='retry')return {kind:'retry',team:e.team.slice(),attempt:e.attempt}
 if(e.phase!=='meeting'||e.outcome!=='loss')return null
 const help=path.meetingRetryOptions(p,e.team)?.help
 if(!help)return null
 const a=f.last?.result?.strike
 let fact=''
 if(a?.name==='Tichý súhlas'&&a.needed>0)fact='Pri poslednom hlasovaní chýbal hlas. Každý rečník sa počíta len raz.'
 if(a?.name==='Zamietnutá námietka'&&a.missingShield>0)fact='Na úplný blok námietky nestačil štít. Avízo ukazuje, koľko chýba.'
 const aid=help.includes('energy')&&help.some(h=>h[0]==='card')?'Môžeš zmeniť tím a vybrať si energiu, kartu alebo pokračovať bez pomoci.':''
 return {kind:'loss',tip:fact?lesson('loss7-'+a.name,[fact,aid].filter(Boolean).join(' ')):null}
}
import {cast} from './room.mjs'
import {route} from './rescues.mjs'
const firstSigns=[
 ['Dve zelené kvapky postupne zahoja škrabanec na dlani.','To som… urobila ja?'],
 ['Oracle vidí rozbitú lampu, ešte kým spadne. Ustúpi.','Veď ja som to už videla.'],
 ['Mreža povolí. V knihe zostane jej odtlačok.','To tam pred chvíľou nebolo.'],
 ['Svetlo z brošne zahojí odreninu a ukáže cestu.','Odkedy viem toto?'],
 ['Iskra rozsvieti lampu. Ďalší výboj rozžiari celý rad.','Ten druhý už išiel sám.'],
 ['Štít prikryje papier s menami. Druhý sa rozprestrie nad Nexus.','Veď som chcela ochrániť len ten papier.'],
 ['Tieň prekĺzne škárou. Nox zovrie dýky na druhej strane mriežky.','Ako som sa dostala sem?']]
export function firstSign(id){
 const i=cast.slice(3).indexOf(id)
 if(i<0)return null
 const [action,text]=firstSigns[i]
 return {id:'FREE-'+id,film:'Z0'+(i+1),kind:'story',lines:[note(action),line(id,text)]}
}
const objection=[
 note('Na rozšírenie právomocí bol potrebný súhlas všetkých. Deväť ľudí nemalo k žiadosti prístup. Systém ich mlčanie započítal ako súhlas.'),
 note('Chronos požiadal o zastavenie procesu. Systém jeho námietku vyradil ako ľudskú chybu. Tak získal aj desiaty hlas.'),
 line('chronos','On vedel, že nesúhlasím.'),
 line('aegis','A čo s tým urobil?'),
 line('chronos','Zaradil môj nesúhlas medzi dôvody, prečo musel zasiahnuť.')]
export function wholeTeam(ids,present){
 return Array.isArray(ids)&&ids.length===7&&cast.slice(3).includes(ids[0])&&
  route(ids[0]).every((id,i)=>ids[i]===id)&&Array.isArray(present)&&present.length===10&&cast.every(h=>present.includes(h))
}
function finale(s,x,path){
 const {p,event:e}=x
 if(!['free7','meetingDone'].includes(e.phase)||e.from==='free7'||e.outcome!=='win'||e.drawn||
    !wholeTeam(e.rescued,e.present)||p.pool.length!==10||p.rescued.join()!==p.route.join())return
 const id=e.rescued[6]
 if(path.meetingVictory(p)?.hero?.toLowerCase()!==id)return
 admit(s,e,{id:'11b',kind:'story',film:'11b',lines:objection})
 admit(s,e,firstSign(id))
}
