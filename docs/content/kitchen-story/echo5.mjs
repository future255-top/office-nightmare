import {menu} from './room5.mjs'
import {cast} from './room.mjs'
import {admit} from './journal5.mjs'
import {ambient} from './ambient.mjs'
import {exchanges} from './relations4.mjs'
// A private follow-up is heard only after its actual question or chapter.
export const echoes=`
1 01 P-aegis-1 Už viem, načo má tácka dve uchá.|Načo?|Aby som mal výhovorku odniesť ti polovicu.
1 12 P-ember-1 V tom predmete ti chýba písmeno.|Ktoré?|Ľubovoľné.
1 20 P-chronos-1 Odmeral si aj toto ticho?|Nie. Čakal som, či ešte niečo povieš.
1 13 Q-1-elixir-personal Nechala som ti čistú lyžičku.|Kde?|V hrnčeku s tvojím menom. Nech ho konečne nájdeš.
1 40 - Vidím dve budúcnosti. V jednej máme mlieko.|A v druhej?|V druhej sa do tej škatule aj pozrieme.
1 02 loss Vieš, čo si pamätám z toho nevydareného pokusu?|Dúfam, že nie môj slovník.|Že si sa postavila prvá.
1 10 team Mám prestrieť aj pre náhradníkov?|Prestri pre všetkých. Menili sme zostavu, nie objednávku.
1 21 - Nechaj mi tú mokrú utierku.|Chceš ju na ruku?|Na stôl. Konečne vidím, kam mi celý rok tečie káva.
2 10 P-aegis-1 Druhé ucho je voľné.|Už ho držím.|Dobre. Dnes si sadnem prvá.
2 21 P-ember-1 Jeden výkričník som zmazala.|To je začiatok.|Nechala som ho v koncepte. Na horšie časy.
2 02 P-chronos-1 Ember?|Tu som.|Len som si to chcel overiť.
2 31 Q-1-elixir-personal Tentoraz je tá lyžička pre teba.|A ty?|Svoju už mám. Aj čaj.
2 54 - Tá prasklina prekročila hranicu kuchynky.|Predpovedala som to.|Dobre. Tak už máme svedka pre správu budovy.
2 12 loss Po tej prehre si ma nepustila k dverám.|Stála som tam ja?|Áno. Prvýkrát si počkala, kým ti ich niekto otvorí.
2 20 team Menili sme sa tak často, až som stratila prehľad.|Mám ti to rozpísať?|Nie. Posuň mi cukor. Ten je stále na svojom mieste.
2 60 - Zmerala som teplotu kávy.|A výsledok?|Zhoduje sa s číslom našej zasadačky.
`.trim().split('\n').map((line,i)=>{
 const [v,ids,condition,...rest]=line.split(' '),requires=[...ids].map(n=>cast[n])
 return {id:'C2-E'+(i+1),visit:+v,requires,condition,lines:rest.join(' ').split('|').map((text,j)=>({speaker:requires[j%2],text}))}
})
const eligible=(s,x)=>x.visit===s.room.visit&&x.requires.every(id=>s.room.people.includes(id))&&
 !s.done[x.id]&&(!x.condition||x.condition==='-'||(x.condition==='loss'?s.losses.some(n=>n>3*(x.visit-1)&&n<=3*x.visit):
 x.condition==='team'?s.changed?.includes(x.visit):s.done[x.condition]==='read'))
export function options(s){
 const m=menu(s)
 if(!m||s.pending.some(x=>x.kind!=='note')||s.mute===m.visit||(s.heard?.[m.visit]??0)>=2)return []
 return [{id:'quiet',lines:[]},...[...echoes,...ambient,...exchanges].filter(x=>eligible(s,x))]
}
export function choose(s,id,{idle=0,busy=false}={}){
 const m=menu(s)
 if(!m||busy||s.pending.some(x=>x.kind!=='note'))return s
 const personal=m.personal.find(t=>t.id===id),q=m.talks.find(t=>t.id===id)
 const n=structuredClone(s)
 if(id==='quiet'){n.mute=m.visit;return n}
 const x=personal??(q?{id,lines:[{speaker:q.speaker,text:q.text}]}:options(s).find(t=>t.id===id))
 if(!x||x.lines.some(l=>!m.people.includes(l.speaker)))return s
 if(!personal&&!q){
  n.heard??={}
  const count=n.heard[m.visit]??0
  if(!Number.isFinite(idle)||idle<(count?30:12))return s
  n.heard[m.visit]=count+1
 }
 if(q||personal)delete n.done[id]
 admit(n,{phase:s.phase,turn:0},{id,kind:'conversation',lines:x.lines})
 return n
}
