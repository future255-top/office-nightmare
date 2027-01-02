import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {compare} from './metrics5.mjs'
import {version,stages} from './route5.mjs'
import {groupForLine} from './voice-history.mjs'
export function data(){
 return stages.flatMap((_,i)=>JSON.parse(readFileSync(resolve(process.env.BD_DATA,'set'+i+'.json'))))
}
export function validation(trials){
 const cases=[],counts={},shown={}
 for(const {seed,stage,contract,trace,results} of trials){
  const cell=stage+'/'+contract
  counts[cell]=(counts[cell]??0)+1
  const [off,s,r]=results
  const id=x=>[x.stage,x.contract,x.turns,x.outcome]
  assert.deepEqual(id(off),id(s))
  assert.deepEqual(id(s),id(r))
  assert.equal(off.events.length,0)
  assert.equal(trace.at(-1)[6],s.outcome)
  for(const entry of trace)for(const id of entry.at(-1))shown[id]=(shown[id]??0)+1
  cases.push([seed,stage,contract,trace.length-1,off.turns,off.outcome,s.boss,s.team,s.pairs,r.boss,r.team,r.pairs])
 }
 const summary=compare(trials.flatMap(t=>t.results))
 return {version,deal:47,attempt:0,counts,actions:cases.reduce((a,t)=>a+t[3],0),
  lengths:[Math.min(...cases.map(t=>t[4])),Math.max(...cases.map(t=>t[4]))],summary,shown,
  columns:['derivedDecisionSeed','stage','contract','confirmedMoves','turns','outcome','salientBoss','salientTeam',
   'salientPairs','reserveBoss','reserveTeam','reservePairs'],cases}
}
const speak=id=>{
 const l=groupForLine(id).lines.find(l=>l.id===id)
 return '**'+l.speaker+'** „'+l.text+'“'
}
export function transcripts(trials){
 const md=['# Štyri priebehy s režimom salient','',
  'Každý riadok zoskupuje potvrdené príkazy podľa hráčovho ťahu. Pri hláške je v zátvorke poradie akcie a číslo okna. Keď odpoveď bossa otvorí novú fázu, hláška patrí už do nového ťahu. Hviezdička označuje vstup, pri end je uvedená skutočná odpoveď. HP patrí bossovi po poslednom kroku riadka. Dvojhlas v jednom okne má rovnaké číslo. Fáza je posledná viditeľná fáza.','']
 for(const [j,name] of stages.entries()){
  const options=trials.filter(t=>t.stage===3+j)
  const score=t=>t.results[1].events.filter(e=>e[2].some(id=>id.startsWith('bd5.'))).length*10+
   Number(t.results[1].outcome==='win')*2+Number(t.results[1].team>0)
  const {seed,contract,trace,results}=options.sort((a,b)=>score(b)-score(a))[0]
  md.push( '## '+(name==='Sas'?'SAS':name)+' · '+contract+' · '+seed+' · '+results[0].outcome,'',
   '|Ťah|Fáza|Príkazy a odpoveď|HP|Počuté repliky alebo ticho|','|---:|---:|---|---:|---|')
  const windows=new Map(results[1].events.map(([i,t])=>[i,t]))
  let last=-2
  for(const turn of new Set(trace.map(row=>row[1]))){
   const rows=trace.filter(x=>x[1]===turn),end=rows.at(-1)
   const steps=rows.map(([i,,,m,attack])=>'('+i+') '+(m?m.join(' '):'∗')+(attack?' → '+attack:'')).join(' · ')
   const lines=rows.flatMap(([i,,,,,,,ids])=>ids.map(id=>'('+i+', okno '+windows.get(i)+') '+speak(id)))
   const silent=end[6]==='loss'?'Ticho pri prehre':turn-last<2?'Ticho medzi výmenami':'Ticho po výbere udalostí a kontrole limitov'
   if(lines.length)last=windows.get(rows.findLast(x=>x[7].length)[0])
   md.push('|'+[turn,end[2],steps,end[5],lines.join(' / ')||silent].join('|')+'|')
  }
  md.push('')
 }
 return md.join('\n')
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const t=data()
 console.log(process.argv[2]==='text'?transcripts(t):JSON.stringify(validation(t)))
}
