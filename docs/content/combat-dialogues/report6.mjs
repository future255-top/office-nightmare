import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {listen} from './rhythm6.mjs'
import {p,rooms,start,simulateMeeting,isolated,recipes} from './fixtures6.mjs'
const folder=process.env.BD_DATA
const file=name=>resolve(folder,name),get=n=>JSON.parse(readFileSync(file(n+'.json')))
const samples=[0,1,2].map(n=>get('sample'+n)),paths=[0,1,2].map(n=>get('path'+n))
const rows=samples.flatMap(x=>x.sample)
const tally=arr=>Object.fromEntries(Object.entries(Object.groupBy(arr,x=>x)).map(([k,a])=>[k,a.length]))
const count=(a,key)=>a.reduce((n,x)=>n+Number(x[key]),0)
function report(a){
 return {fights:a.length,steps:count(a,'steps'),outcomes:tally(a.map(x=>x.outcome)),
  boss:tally(a.map(x=>x.boss)),team:tally(a.map(x=>x.team)),
  bossGoal:a.filter(x=>x.boss>=3&&x.boss<=4).length,both:a.filter(x=>x.boss>=3&&x.team>0).length,
  quiet:a.filter(x=>!x.boss&&!x.team).length,gaps:tally(a.flatMap(x=>x.gaps)),
  ...Object.fromEntries(['pairs','repeatMeaning','repeatText','choices','collisions','a','b'].map(k=>[k,count(a,k)]))}
}
const summary={all:report(rows),length:{short:report(rows.filter(x=>x.turns<7)),normal:report(rows.filter(x=>x.turns>=7&&x.turns<=12)),
 long:report(rows.filter(x=>x.turns>12))},byContract:samples.map(x=>report(x.sample)),
 deal47:samples.map(x=>report(x.sample.filter(y=>y.seed===47))),other:report(rows.filter(x=>x.seed!==47)),
 paths:paths.map(x=>({steps:x.times.length,attempts:x.attempts.map(t=>[t.label,t.number,t.rows.length,t.rows.at(-1).after.battle.outcome,t.spoken.flat().length])})),
 control:rows.map(x=>[x.key,x.steps,x.turns,x.outcome,x.boss,x.team,x.pairs,x.minGap])}
function time(values){
 const a=values.sort((a,b)=>a-b)
 const at=q=>+a[Math.ceil(a.length*q)-1].toFixed(3)
 return {n:a.length,msMean:+(a.reduce((n,v)=>n+v,0)/a.length).toFixed(3),p50:at(.5),p95:at(.95)}
}
console.log('isolated',time(samples.flatMap(x=>x.times)),'path',time(paths.flatMap(x=>x.times)))
writeFileSync(file('validation6.json'),JSON.stringify(summary)+'\n')
const trace=[...get('ks'),...get('mp'),...paths.flatMap(x=>x.trace)]
writeFileSync(file('trace6.jsonl'),trace.map(x=>JSON.stringify(x)).join('\n')+'\n')
const name=id=>id==='meeting'?'Predsedajúci':id[0].toUpperCase()+id.slice(1)
const out=['# B07 · Prepisy zo skúšok','',
 'Čísla sú ťahy a pozície v bojovom žurnáli. Nula označuje otvorenie. Výber je skrátený na rozhodujúce okamihy. Výpustky nemenia poradie.','']
function clip(title,desc,log,indices){
 out.push('## '+title,'',desc,'','|Ťah|Pozícia|Príkaz alebo útok|Hlas|Dôvod|','|---:|---:|---|---|---|')
 for(const [index,why] of indices){
  const x=log.at(index)
  const said=x.lines.map(l=>name(l.speaker)+' – '+l.text).join(' / ')||'Ticho'
  out.push('|'+[x.turn,x.step,x.attack??x.move?.[0]??'vstup',said,why].join('|')+'|')
 }
 out.push('')
}
const losses=paths[1].attempts.filter(t=>t.label==='loss')
let heard
const actual=losses.map(t=>{
 const a=listen(t.rows.map(r=>({...r,recipes})),{run:'test1',heard})
 assert.deepEqual(t.spoken,a.log.map(x=>x.lines.map(l=>l.id)))
 heard=a.heard
 return a.log
})
const find=(i,k)=>samples[i].clips.find(c=>c.k===k)
clip('Prehra bez posledného komentára','Potvrdený B07, Pracovný deň, pôvodná trojica z kuchynky. Hráč zakaždým ukončil ťah.',actual[0],[
 [0,'Predsedajúci otvára poradu.'],[1,'V tom istom ťahu už zaznel úvod.'],[3,'Po vyradení spojenca odpovedá živý Aegis.'],[-1,'Porážka ukončila boj.']])
clip('Nový pokus po zmene tímu','Rovnaká kampaň, prvé opakovanie s energiou. Chronos, Ember a Nexus nastúpili po strate pôvodnej trojice.',actual[1],[
 [0,'Potvrdený nový pokus. Obe vety sú jedna výmena.'],[1,'Ďalší komentár by prekrýval výmenu.'],[3,'Ember zostala posledná.'],[-1,'Prehra zrušila ďalšiu odpoveď.']])
for(const [i,k,title,indices] of [
 [2,'second','Slovo preberá Nexus',[[-1,'Prvý hlas sám nestačí.'],[0,'Nexus pridala druhý hlas.'],[1,'Aurora už hlasovala.']]],
 [2,'answer','7a po úplnom bloku',[[-1,'Opakovaná karta nepridáva rečníka.'],[0,'Správne poradie je potvrdené. Štít zadržal celý útok.'],[1,'Od predchádzajúcej vety uplynul iba jeden ťah.']]],
 [1,'pair','7b po spoločnom príspevku',[[-2,'Zmena avíza ešte nie je výsledok.'],[0,'Predsedajúci uznal správne poradie kariet dvoch účastníkov.'],[1,'Po komentári má prednosť odstup.']]],
 [2,'spread','7b s plošným následkom',[[-1,'Táto osoba už v ťahu prehovorila.'],[0,'Stratu života utrpeli viacerí.'],[1,'Priveľmi skoro na ďalšiu vetu.']]],
 [1,'silence','Úmyselné ticho pri 7b',[[0,'Útok zasiahol tím, ale odstup ešte nestačí.'],[1,'Až po novom zásahu odpovedá Chronos.']]]
]){
 const c=find(i,k)
 assert.ok(c,k)
 const room=rooms()[i],a=start(room,c.team)
 const index=p.kitchenTeams(room).findIndex(t=>t.join()===c.team.join())
 assert.equal(c.key,[i,47,c.team.join('-')].join('/'))
 const replay=listen(isolated(room,a,simulateMeeting(a).line),{run:c.key,seed:47+index})
 assert.deepEqual(replay.log.map(x=>x.reason),c.log.map(x=>x.reason))
 clip(title,'Izolované prehratie pravidiel, '+['Home Office','Pracovný deň','Nadčasy'][i]+', rozdanie 47, '+c.team.map(name).join(' / ')+'.',replay.log,indices.map(([j,w])=>[c.at+j,w]))
}
writeFileSync(file('TRANSCRIPTS_6.md'),out.join('\n'))
