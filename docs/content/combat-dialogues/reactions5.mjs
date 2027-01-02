import {line} from './lines.mjs'
// One trigger denotes one meaning, irrespective of how many variants exist.
const voices={
 inbox:{
  incidentReduced:['O jeden incident menej do hlásenia.','Zase mi škrtáte v hlásení?','Opravím závažnosť. Podpis zostáva.'],
  spamReduced:['Veď to bol vyžiadaný spam!','Moje správy rovno do koša?','Takto mi klesá čítanosť.'],
  shieldTarget:['Prednostne doručím za ten štít.','Nový štít? Mením adresáta.','Na štít sa zmestí aj doručenka.'],
  replyAll:['Všetkým. Aj tým v skrytej kópii.','Celé oddelenie musí byť v obraze.','Odpoveď pre všetkých šetrí môj čas.']
 },
 dashboard:{
  filterGone:['Bez Filtra mi vidno aj náklady.','To bol môj lichotivejší Filter.','Kto mi vypol Filter pred vedením?'],
  daxGone:['DAX je preč. Ostáva umelecký dojem.','Výpočty kazili kompozíciu aj tak.','Bez DAX-u to nazvem odhadom.'],
  bare:['Oba kryštály preč. Viac miesta pre logo.','Bez kryštálov pôsobím minimalisticky.','Ani jeden kryštál? Nechajte aspoň rám.'],
  beamOff:['Lúč som vynechal kvôli kontrastu.','Tma zvýrazní ďalšiu snímku.','Prázdna projekcia je tiež výsledok.']
 },
 query:{
  join:['Spojil som vás podľa spoločného kľúča.','Dve zhody v jednom dopyte.','V tomto spojení figurujete obaja.'],
  distinctOwner:['Ďalší vlastník prešiel podmienkou.','Nový podpis, nový riadok.','Rozlišujem podpisy, nie počet úderov.'],
  deleteBlocked:['Výmaz neprešiel. Aspoň sedí počet riadkov.','Kto zamkol záznam pred výmazom?','DELETE bez účinku. Presne podľa oprávnení.'],
  setAside:['Kartu zatiaľ vynechám z výberu.','Odkladám ju mimo aktuálneho výsledku.','Kartu som odložil. Záznam ostáva.']
 },
 sas:{
  macro:['Staré makro si našlo hostiteľa.','Aj toto makro sa ešte uchytilo.','Zdedili ste makro aj s komentármi.'],
  surcharge:['Príplatok za starú verziu zúčtovaný.','Energia navyše pokryla réžiu dávky.','Prirážku ešte účtujem po starom.'],
  recordDown:['Jeden záznam ste mi predsa vyškrtli.','Ten riadok bol aj tak historický.','O záznam menej na archiváciu.'],
  rebound:['Tá chyba sa mala vrátiť vám.','Vlastná dávka ma dobehla.','Tento spätný zápis v návode nebol.']
 }
}
export const reactionLines=Object.entries(voices).flatMap(([boss,groups])=>
 Object.entries(groups).flatMap(([cue,texts])=>texts.map((text,i)=>
  line(['bd5',boss,cue,i+1].join('.'),'boss',boss,'reaction',0,[boss],[text],{cue}))))
export const validCue=(boss,cue)=>Object.hasOwn(voices,boss)&&Object.hasOwn(voices[boss],cue)
export function resolve5(boss,facts,step){
 const has=t=>facts.find(x=>x.type===t)
 const broken=has('shattered')
 const cue=broken?(broken.last?'bare':broken.id+'Gone'):
  Object.keys(voices[boss]).find(k=>has(k)&&(k!=='join'||has(k).targets===2)&&
   (k!=='distinctOwner'||has(k).count>=2)&&(k!=='recordDown'||has(k).alive>0))
 if(cue){step.cue=cue;return}
 const [key,yes,no]={
  inbox:['spam','spam'],dashboard:['refresh','repair','refreshFailed'],
  query:['rollback','restoredHP','rollbackDenied'],sas:['records','records','recordDown']
 }[boss]
 if(has(yes)||no&&has(no))Object.assign(step,{mechanic:key,effect:has(yes)?'mechanic':'denied'})
}
