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
 if(e.phase==='meetingOpening'&&e.from==='room2'&&e.rescued.length===6&&e.present.length===9){
  if(s.epoch>0&&s.profile.archive.includes('11a')){
   s.done['11a']='skipped'
   if(!s.known.includes('11a'))s.known.push('11a')
  }else admit(s,e,{id:'11a',film:'11a',kind:'story',lines:intro})
 }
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
 if(!Array.isArray(page)||b?.outcome!=='active')return null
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
 admit(s,e,reunion)
}
import {answer,resume,terminal,archive} from './journal5.mjs'
const reunion={id:'ALL-07',film:'12',kind:'story',lines:[
 note('V poškodenej kancelárii sa opäť stretnú všetci desiati. Aegis pozrie na svoju dlaň.'),
 line('aegis','Vtedy… keď si ku mne vystrela ruku…'),
 line('aegis','Stále som mala pocit, že mi chýbal jediný centimeter.'),
 line('elixir','Dotkla si sa ma.'),
 line('elixir','Nevedela som, kde som. Nič som nevidela.'),
 line('elixir','Ale celý čas som si pamätala, že si sa ma pokúsila chytiť.'),
 note('Objímu sa. Sedem svetiel postupne zhasne.'),
 line('ember','Tak sme všetci.'),
 line('architect','Desať ľudských premenných.'),
 line('architect','Desať nevyriešených chýb.'),
 note('Kľučka cvakne. Dvere sú stále zamknuté.')]}
export function replay12(s){
 return archive(s).includes(reunion.id)&&wholeTeam(s.rescued,s.present)?structuredClone(reunion):null
}
// Compare against a trusted host revision, never one taken from an imported book.
const identity=({profile,run,slot,revision})=>JSON.stringify([profile,run,slot,revision])
function valid(s,h){
 return !!h.profile&&s.run===h.run&&Number.isInteger(h.slot)&&h.slot>=1&&h.slot<=3&&Number.isSafeInteger(h.revision)&&h.revision>=0
}
export function packet(s,h){
 return valid(s,h)?{binding:identity(h),seq:s.seq,raw:JSON.stringify(s)}:null
}
export function reopen(box,h,path,p){
 try{
  if(box.binding!==identity(h)||!path.ready(p))return null
  const s=resume(box.raw,h.run,box.seq)
  if(!valid(s,h)||p.campaignNo!==s.campaign||s.phase!==p.phase||p.rescued.map(x=>x.toLowerCase()).join()!==s.rescued.join())return null
  if(['free7','meetingDone'].includes(p.phase)){
   if(!wholeTeam(s.rescued,s.present)||p.pool.length!==10||path.meetingVictory(p)?.hero!==p.rescued[6])return null
   const expected=['11b','FREE-'+s.rescued[6],'ALL-07']
   const pending=s.pending.filter(t=>t.kind==='story')
   if(expected.some((id,i)=>terminal(s,id)&&expected.slice(0,i).some(prev=>!terminal(s,prev))))return null
   if(pending.map(t=>t.id).join()!==expected.filter(id=>!terminal(s,id)).join())return null
   if(pending.some((t,i)=>t.film!==(t.id==='11b'?'11b':t.id==='ALL-07'?'12':firstSign(s.rescued[6]).film)||t.scope!==s.phase||i>0&&(t.at!==0||t.status!=='available')||
      t.status==='available'&&t.at!==0||t.at<0||JSON.stringify(t.lines)!==JSON.stringify(
       t.id==='11b'?objection:t.id==='ALL-07'?reunion.lines:firstSign(s.rescued[6]).lines)))return null
  }else if(s.pending.some(t=>['ALL-07','11b'].includes(t.id)))return null
  return s
 }catch{return null}
}
export function acknowledge(s,command){
 if(command.id==='ALL-07'&&(!wholeTeam(s.rescued,s.present)||!terminal(s,'11b')||!terminal(s,'FREE-'+s.rescued[6])))return s
 return answer(s,command)
}
export function reread7(s,id){
 if(id==='11a'&&archive(s).includes(id))return structuredClone(intro)
 if(id==='ALL-07')return replay12(s)?.lines??null
 if(id==='11b'&&archive(s).includes(id)&&wholeTeam(s.rescued,s.present))return structuredClone(objection)
 const page=manual(s).find(t=>t.id===id)
 return page?[note(page.short),note(page.more)]:null
}
// This is an eligibility check for the host, never an instruction to start B08.
export function firewallReady(path,p,s){
 if(p?.phase!=='meetingDone'||s?.phase!==p.phase||s.campaign!==p.campaignNo||
    s.pending.length||!wholeTeam(s.rescued,s.present)||p.pool.length!==10||
    p.rescued.map(x=>x.toLowerCase()).join()!==s.rescued.join()||
    !['11b','FREE-'+s.rescued[6],'ALL-07'].every(id=>terminal(s,id))||
    !path.ready(p)||!path.meetingClaim(p)?.confirmed)return null
 return {id:'12.1a',eligible:true}
}
