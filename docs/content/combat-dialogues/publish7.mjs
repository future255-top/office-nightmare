import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {load} from './fixtures7.mjs'
const put=(f,s)=>writeFileSync(resolve(process.env.BD_DATA,f),s+'\n')
const ids=[0,1,2],pairs=ids.map(i=>load('pair'+i))
const data=ids.flatMap(i=>load('samples'+i)),report=load('validation7')
const trace=ids.flatMap(i=>{
 const joint=load('joint'+i).receipt,all=pairs[i].traces
 const first=all.find(t=>t.caseId==='meeting-settled')
 assert.ok(joint.revision>0&&joint.eventId&&joint.slot===i+1)
 for(const k of ['difficulty','team','step','claims','phase','seed'])assert.deepEqual(first[k],joint[k])
 return [joint,...all]
})
put('trace7.jsonl',trace.map(t=>JSON.stringify(t)).join('\n'))
const out=['# Bojové prepisy B08 a B09','',
 'V každom úseku sú všetky vybrané repliky v poradí. Krok je miestny index potvrdenia v žurnáli alebo počet príkazov v prehratí. Ticho v tabuľke označuje dôležitý krok bez repliky. Dve osoby v tom istom kroku hovoria postupne.','']
const names=['Home Office','Pracovný deň','Nadčasy']
const upper=s=>s[0].toUpperCase()+s.slice(1)
const speaker=s=>({firewall:'Firewall Guardian',auditor:'Grand Auditor'})[s]??upper(s)
function transcript(title,f,origin){
 out.push('## '+title,'',origin+' · '+f.team.map(upper).join(', ')+' · '+({win:'výhra',loss:'prehra',active:'otvorený pokus'})[f.outcome]+'.','',
 '| Ťah | Krok | Rečník | Replika alebo potvrdená udalosť |','|---:|---:|---|---|')
 for(const l of f.log){
  const row=(who,what)=>out.push('| '+[l.turn,l.step,who,what].join(' | ')+' |')
  if(l.event?.objection==='accepted')row('Jadro','Hex zrušila prirážku ('+l.event.waived+'). Základný útok ostal.')
  if(l.event?.repair&&l.lines.length)row('Jadro',l.event.repair==='fixed'?'Oprava sa dokončila.':'Oprava bola prerušená.')
  for(const a of l.lines)row(speaker(a.speaker),a.text)
  if(l.event&&l.event.outcome!=='active')row('Ticho',l.event.outcome==='win'?'Prednosť má odmena alebo príbeh.':'Tím prehral.')
 }
 out.push('')
}
function committed(title,i,stage,route='straight',attempt=0){
 const f=pairs[i].fights.find(x=>x.route===route&&x.stage===stage&&x.attempt===attempt)
 assert.ok(f.log.some(l=>l.lines.length))
 transcript(title,f,'Path · '+names[i]+' · Elixir47-'+i+'-'+route+' · pokus '+attempt)
}
committed('1. Brána na prvý raz',0,8)
committed('2. Strážca v dlhom boji na 33 ťahov',1,8)
committed('3. Prehra pri bráne',2,8,'retry8')
committed('4. Zmena tímu a nový pokus pri bráne',2,8,'retry8',1)
committed('5. Hex so skutočne prijatou námietkou',0,9)
committed('6. Neúspešné vypočutie',0,9,'retry9')
committed('7. Ďalšie vypočutie s novým tímom',0,9,'retry9',1)
committed('8. Opätovná deviata výhra po návrate',2,9,'restore')
out.push('## Izolované prehratia pravidiel','',
 'Nasledujúce úseky pochádzajú z pravidiel B11.14e. Nezapisujú kampaň. Zdrojom je pripravená zostava po príslušnej odmene. Stratégia average, bez pomoci.','')
function isolated(title,f){
 assert.ok(f)
 transcript(title,f,'B0'+f.stage+' · '+names[f.i]+' · seed '+f.seed+' · '+f.turns+' ťahov')
}
isolated('9. Výhra bez použitia námietky',data.find(r=>r.stage===9&&r.events.declined&&r.outcome==='win'&&!r.events.accepted))
isolated('10. Reakcia na odpočítanie prirážky',data.find(r=>r.stage===9&&r.events.accepted&&r.meanings.includes('accepted')))
isolated('11. Najdlhšia prestávka pri bráne',data.find(r=>r.stage===8&&r.seed===report[8].worst.seed))
isolated('12. Dvaja kolegovia v jednom okne',data.find(r=>r.pairs))
if(report[8].worst.seed!==5230)isolated('13. Zápas na 67 ťahov',data.find(r=>r.stage===8&&r.seed===5230))
put('TRANSCRIPTS_7.md',out.join('\n'))
console.log(trace.length,'checkpoints')
