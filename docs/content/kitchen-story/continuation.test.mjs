import test from 'node:test'
import assert from 'node:assert/strict'
import {assess,acknowledge} from './evidence4.mjs'
import {createTutor,tick} from './tutor.mjs'
const c={source:'commit',run:'a',battle:'a1',seq:1,window:1,turn:1,stage:2,wins:1,facts:[],events:[],revealed:[]}
test('Mlčanie pri šetrení, dôkaze zvládnutia a samotnom zostatku',()=>{
 for(const [x,r,reason] of [[{}, {savedOnPurpose:true},'saving'],[{facts:['cardPaid']} ,{},'understood'],[{energy:3},{},'ordinary']]){
  const a=assess(null,{...c,...x},r)
  assert.equal(a.reason,reason)
  assert.ok(!a.context.focus)
 }
})
test('Dve odlišné odkryté odpovede, jedna pripomienka, prehra raz za pokus',()=>{
 const state=tick(createTutor('a'),{...c,facts:['readIntent']})
 const e={...c,seq:2,turn:2,window:2,exposure:{turn:1,unprotected:true}}
 const m=assess(null,e).memory
 assert.equal(assess(m,e).context,null)
 assert.equal(assess(m,{...e,seq:3}).memory.exposed,1)
 const a=assess(m,{...e,seq:4,turn:3,window:3,exposure:{turn:2,unprotected:true}})
 const h=tick(state,a.context).active
 assert.equal(h.id,'defend')
 const said=acknowledge(a.memory,a.context,h)
 assert.equal(assess(said,{...c,seq:5}).reason,'alreadyExplained')
 const lost={...c,result:'loss',seq:6}
 const l=assess(said,lost)
 assert.equal(assess(l.memory,{...lost,seq:7}).memory.losses,1)
 assert.equal(assess(l.memory,{...lost,seq:8,battle:'a2'}).reason,'repeatLoss')
})
test('Pri ohni, dvojici a cene ulti treba potvrdenie a aktuálny kontext',()=>{
 const d={...c,events:[{type:'pairRules'}],revealed:['fire'],ultShort:true}
 for(const [k,id] of [[{question:'fire'},'fire'],[{question:'pair'},'pair'],[{rejected:'ultimateCost'},'ultCost']]){
  const r={...k,confirmed:true,battle:c.battle,seq:c.seq}
  assert.equal(assess(null,d,r).context.focus,id)
  assert.ok(!assess(null,c,r).context.focus)
  assert.ok(!assess(null,d,{...r,seq:0}).context.focus)
 }
})
import {presence,canSpeak,localReactions} from './presence4.mjs'
import {cast} from './room.mjs'
import {roster} from './rescues.mjs'
import {required} from './campaign.mjs'
const healthy=()=>Object.fromEntries(cast.map(id=>[id,{down:false,wound:false}]))
test('Sedem trás, 15 kapitol, zajatie, zranenie a vyradenie každého člena',()=>{
 for(const first of cast.slice(3))for(let stage=1;stage<=15;stage++){
  const team=['chronos','aegis',required[stage]??'ember']
  const health=healthy(),input={first,stage,team,health}
  const before=presence(input),after=presence({...input,point:'stop'})
  assert.deepEqual(before.filter(a=>a.free).map(a=>a.id).sort(),roster(first,stage-1).sort())
  assert.equal(after.filter(a=>a.joined).length,Number(stage<8))
  assert.equal(before.filter(a=>a.captive).length,Math.max(0,8-stage))
  for(const id of cast){
   assert.equal(canSpeak(before,id,'fight'),team.includes(id))
   const wounded=presence({...input,health:{...health,[id]:{down:false,wound:true}}})
   assert.equal(wounded.find(a=>a.id===id).wounded,roster(first,stage-1).includes(id))
   assert.ok(!canSpeak(presence({...input,health:{...health,[id]:{down:true,wound:true}}}),id,'fight'))
  }
  if([3,6,9,12].includes(stage))assert.equal(presence({...input,point:'room'}).filter(x=>x.inKitchen).length,Math.min(3+stage,10))
 }
})
test('Rezerva nepozná použitie moci ani súkromný dokument bez dôkazu',()=>{
 const story={phase:'stop',first:'oracle',stage:10,team:['aegis','ember','aurora'],
  rescued:roster('oracle',10).slice(3),powersUsed:[9],documents:['DOC-01']}
 const names=data=>localReactions(story,healthy(),data).map(x=>x.id)
 assert.ok(!names().includes('R-chronos-power')&&!names().includes('R-chronos-doc'))
 assert.ok(names({witnesses:{9:['chronos']}}).includes('R-chronos-power'))
 assert.ok(names({shownPages:[{hero:'chronos',id:'DOC-01'}]}).includes('R-chronos-doc'))
})
import {relationships,exchanges} from './relations4.mjs'
import {create,step,save,restore} from './kitchen.mjs'
test('45 jedinečných vzťahov, 10 doplnení, nikdy navyše nad limit C2',()=>{
 assert.equal(new Set(relationships.map(r=>r.pair.join())).size,45)
 assert.equal(exchanges.length,10)
 for(const r of relationships){
  assert.ok(r.habit&&r.conflict&&r.humor)
  assert.equal(!r.existing.length,!!r.extra)
 }
 const hits=new Set()
 for(let n=0;n<150&&hits.size<10;n++){
  let s=create('pair'+n)
  for(const win of [3,6,9,12]){
   s=step(s,{type:'enter',win,team:['chronos','aegis',required[win]??'ember'],rescued:roster('elixir',win).slice(3),salt:n,wins:Object.fromEntries(cast.map(h=>[h,0]))})
   s=step(s,{type:'skip'})
   for(let j=0;j<2;j++){
    s=step(s,{type:'ambient',idle:40,relationships:true})
    if(s.active.startsWith('S-R')){
     assert.ok(exchanges.find(x=>x.id===s.active).lines.every(x=>s.present.includes(x.speaker)))
     if(!hits.has(s.active))assert.equal(restore(save(s)).active,s.active)
     hits.add(s.active)
    }
    s=step(s,{type:'pause'})
   }
   assert.throws(()=>step(s,{type:'ambient',idle:40}))
   const h=[9,12].includes(win)?(win===9?'aurora':'nexus'):null
   if(h)s=step(s,{type:'team',team:['chronos','aegis',h]})
   s=step(s,{type:'leave'})
  }
 }
 assert.equal(hits.size,10)
})
import {arcs} from './arcs4.mjs'
test('Desať odlišných rozhodnutí, opráv a záverov',()=>{
 for(const field of ['hero','start','flaw','repair','relation','decision','change','lossOfChoice']){
  assert.ok(arcs.every(x=>x[field]?.trim()))
  assert.equal(new Set(arcs.map(x=>x[field])).size,10)
 }
 for(const a of arcs)assert.equal(a.chapters[3],a.ending)
})
import {notebook} from './clues4.mjs'
import {chapters} from './campaign.mjs'
import {testimony} from './architect.mjs'
import {lastError,monday} from './ending.mjs'
test('Architektova minulosť až pri vlastnom stole, archív až po titulkoch',()=>{
 const s={stage:15,seen:[]}
 for(const chapter of chapters.slice(0,14)){
  assert.equal(notebook(s).length,chapter.stage-1)
  s.seen.push(chapter.win.id)
  assert.doesNotMatch(JSON.stringify(notebook(s)),/vlastný stôl|ráno prizná|nočnej služby/)
 }
 const profile={credits:true,scenes:['ORIGIN'],documents:Array.from({length:15},(_,i)=>'DOC-'+String(i+1).padStart(2,'0'))}
 s.seen.push(testimony.id)
 assert.equal(notebook(s).length,15)
 s.seen.push(lastError.id,monday.id)
 assert.equal(notebook(s,profile).at(-1).id,'Morning')
 assert.equal(notebook({...s,credits:true},profile).at(-1).id,'Origin')
 s.seen.shift()
 assert.deepEqual(notebook(s,profile),[])
})
import {documentNotice} from './clues4.mjs'
test('Nález dokumentu MP37 neprečíta Architektovu minulosť',()=>{
 const s={documents:['DOC-01'],seen:[]}
 const p={documents:['DOC-01','DOC-15']}
 const entry=documentNotice(s,p,'DOC-01')
 assert.equal(entry.autoOpen,false);assert.equal(entry.spoilerWarning,true)
 assert.equal(documentNotice(s,p,'DOC-15'),null)
 assert.equal(documentNotice(s,{documents:[]},'DOC-01'),null)
 assert.equal(documentNotice({...s,seen:[testimony.id]},p,'DOC-01').spoilerWarning,false)
})
