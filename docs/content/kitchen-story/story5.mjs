import {chapters} from './campaign.mjs'
import {release} from './rescues.mjs'
import {admit} from './journal5.mjs'
const row=(speaker,text)=>({speaker,text})
const record=text=>row('record',text)
const opening=[
 row('aegis','Stále ich cítiš?'),row('chronos','Áno. A už viem, kam ich odviedol.'),
 row('ember','Tak na čo čakáme?'),row('chronos','Pozri sa na tie spojenia.'),
 row('chronos','Všetky prechádzajú jedným miestom. Ak prelomíme jeho ochranu, dokážem otvoriť jedno z väzení.'),
 row('aegis','Len jedno?'),row('chronos','Áno. Ostatné zostanú uzamknuté. Budeme sa k nim musieť dostať postupne.'),
 row('ember','Dúfala som, že aspoň toto rozhodnutie za nás urobí niekto iný.'),
 record('KOHO ZACHRÁNIME AKO PRVÉHO?')]
const selected=[row('aegis','Zapamätaj si, kde sú ostatní.'),row('chronos','Nemusím.'),row('chronos','Počujem ich.')]
const clean=lines=>lines.map(({speaker,text})=>row(speaker,text))
export function storyAt(s,{p,event:e}){
 const send=(id,lines,film=id)=>admit(s,e,{id,film,kind:'story',lines:clean(lines)})
 const phase=e.phase,chapter=chapters[e.stage-1]
 if(phase==='01'&&!s.profile.archive.includes('01'))send('01',[record('Sedem tepov. Každý patrí niekomu z našej kancelárie.')])
 if(phase==='02'){
  if(!p.route.length)send('02',opening)
  else send('02-choice',selected,'02')
 }
 if(phase==='03a'||phase==='04a')send(phase,chapter.entry.lines)
 if(phase==='03b')send(phase,[record('V zelených úlomkoch zostal zlatý kľúč.')])
 if(phase==='03c')send(phase,chapter.win.lines)
 if(phase==='04b')send(phase,[record('Na paneli svieti zelené 3/3. Chronos spustí uzáver. Aegis podoprie dvere štítom. Ember si drží poranené zápästie.'),...chapter.win.lines.slice(2)])
 if(phase==='inboxOpening')send('05a',chapter.entry.lines)
 if(phase==='free3'){
  send('05b.K2',chapter.win.lines.slice(0,2))
  send('05b',chapter.win.lines.slice(2))
 }
 if(phase==='dashboardOpening')send('07a',chapter.entry.lines)
 if(phase==='free4')send('07b',[record('3 → 4. Každého, koho sme vyslobodili, systém zarátal medzi ohrozených.'),...chapter.win.lines])
 if(phase==='queryOpening')send('08a',[record('Query Architect · správca dopytov. Vykonáva Architektove pravidlá.'),...chapter.entry.lines])
 if(phase==='free5')send('08b',chapter.win.lines)
 if(phase==='sasOpening')send('09a',[record('Na stole je zasa ranná polovica croissantu. Ember si prejde prstom po jazve na zápästí.'),...chapter.entry.lines])
 if(phase==='free6'&&e.outcome==='win'&&!e.drawn)send('09b',chapter.win.lines)
 if(phase==='free6'&&(e.outcome!=='win'||e.drawn))return
 if(/^free[1-6]$/.test(phase)){
  if(e.rescued.length!==e.stage)throw Error('rescue count')
  const x=release(e.rescued[0],e.rescued)
  send(x.id,x.lines)
 }
}
// These are ceilings on story material, not proof of owning a page or a tip.
export function permitted(s,text){
 if(!s.known.includes('05b.K2')&&/navijak|reťaz na|reťaz (ťahá|povolila)|vrátila po Aegis|zachránila Aegis|prepaľ|prepáli/iu.test(text))return false
 if(!s.known.includes('07a')&&/počas ich izolácie/iu.test(text))return false
 if(!s.known.includes('07b')&&/trvanie izolácie|počet zranení|v izolácii|každý oslobodený|zarátal medzi ohrozených/iu.test(text))return false
 return true
}
