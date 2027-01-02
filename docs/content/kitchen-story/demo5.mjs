import assert from 'node:assert/strict'
import {api,path as p,rescuable,contracts} from './reference4.mjs'
import {confirmed} from './source5.mjs'
import {project,dispatch} from './flow5.mjs'
import {journal,archive,nextText,respond,resume} from './journal5.mjs'
import {menu,absent,reunionReady} from './room5.mjs'
import {choose,options} from './echo5.mjs'
import {permitted} from './story5.mjs'
import {cast} from './room.mjs'
import {words} from './pace.mjs'
import {route,memory} from './route5.mjs'
const version='c6bd011be48d781e6c62a2b661a81a288692c8c8'
const restore=s=>resume(JSON.stringify(s),s.run,s.seq)
const speakerOK=(l,e)=>!cast.includes(l.speaker)||e.present.includes(l.speaker)
function drain(j,e,reading,optional=false){
 const ids=[]
 let t
 while((t=nextText(j,{optional}))){
  assert.equal(dispatch(j,{optional}).id,t.id)
  assert.ok(t.lines.every(l=>speakerOK(l,e)),t.id)
  if(!['05b.K2','07a','07b'].includes(t.id))assert.ok(permitted(j,JSON.stringify(t)),t.id)
  if(t.id==='05b.K2')assert.equal(e.phase,'free3')
  if(t.id==='05b')assert.ok(j.known.includes('05b.K2'))
  if(t.id==='07b')assert.equal(e.phase,'free4')
  assert.notEqual(t.id,'ALL-07')
  if(t.kind==='lesson')assert.ok(!reading.some(r=>r.kind==='lesson'&&r.window===j.window))
  j=respond(j,'offer')
  ids.push(t.id)
  const lines=[]
  for(const [at,l] of t.lines.entries()){
   assert.equal(nextText(j,{optional}).at,at)
   assert.equal(nextText(j,{optional}).status,'offered')
   lines.push(l.text)
   j=respond(j,'next')
   if(at===0||at===t.lines.length-1)j=restore(j)
  }
  assert.ok(archive(j).includes(t.id))
  reading.push({phase:e.phase,window:j.window,id:t.id,kind:t.kind,lines})
 }
 return {j,ids}
}
export function report(reading){
 const sum=kind=>words(reading.filter(t=>t.kind===kind).flatMap(t=>t.lines))
 const story=sum('story'),optional=sum('lesson')+sum('note')+sum('conversation')
 return {story,optional,blocks:reading.length,storyBlocks:reading.filter(t=>t.kind==='story').length,
  lessons:reading.filter(t=>t.kind==='lesson').length,seconds:[120,180,240].map(rate=>Math.round((story+optional)*60/rate))}
}
export function run(i,first,details=false,onRoom=null){
 const log=[],reading=[],id='r-'+i+'-'+first
 let j=journal(id),lost,alternative=false
 function observe(x){
  const e=x.event
  const prev=restore(j)
  j=project(api,prev,x)
  assert.equal(j.seq,x.seq)
  assert.equal(project(api,j,x),j)
  assert.ok(!reunionReady(e.rescued))
  if(e.stage===6&&e.turn&&!['elixir','aurora','volt'].every(h=>e.present.includes(h))&&i===2)alternative=true
  const d=drain(j,e,reading,true)
  j=d.j
  if(e.visit){
   const v=menu(j)
   assert.deepEqual(v.fighting,[])
   assert.equal(v.people.length,3+3*e.visit)
   assert.ok([...v.talks,...v.personal].every(t=>v.people.includes(t.speaker??t.hero)))
   assert.ok(options(j).every(t=>t.lines.every(l=>speakerOK(l,e))))
   if(e.phase==='room2')assert.deepEqual(absent(e.rescued),[first==='Nox'?'nexus':'nox'])
   if(!e.back){
    for(const choice of [v.talks.find(t=>t.speaker==='ember'&&t.topic==='humor').id,v.personal.find(t=>t.hero==='ember').id]){
     const out=drain(choose(j,choice),e,reading);j=out.j;d.ids.push(...out.ids)
    }
    const selected=options(j).find(t=>t.condition==='P-ember-1')
    assert.ok(selected)
    const out=drain(choose(j,selected.id,{idle:12}),e,reading);j=out.j;d.ids.push(...out.ids)
   }
  }
  log.push([e.phase,e.attempt,x.seq,true,d.ids.join('+')||'quiet'])
  if(details&&e.phase==='dashboardOpening')lost={j:restore(j),s:x.p,reading:structuredClone(reading)}
 }
 const {db,s,seq}=route(i,first,observe)
 assert.equal(seq,log.length)
 // KS60 covers the same 30 phases through free6 even on a longer engine.
 const prefix=p.steps.slice(0,p.steps.indexOf('room2')+1)
 assert.equal(prefix.at(-2),'free6')
 assert.equal(prefix.length,31)
 assert.deepEqual([...new Set(log.map(row=>row[0]))],prefix.slice(0,-1))
 assert.equal(s.claims.length,4)
 const prior=j
 const second=memory(s)
 const active=confirmed(api,second,s,()=>p.commitKitchen(second,s,['enter']))
 observe({...active,seq:seq+1})
 const direct=report(reading),sample=details?structuredClone(reading):null
 assert.equal(p.kitchenTeams(active.p).length,84)
 assert.equal(p.previewKitchenReturn(second),null)
 assert.equal(p.commitKitchen(second,active.p,['enter']),null)
 assert.equal(active.p.claims.length,4)
 onRoom?.(active.p,j,structuredClone(reading))
 j=prior
 const plan=p.previewKitchenReturn(db)
 assert.deepEqual(plan.lost.victories,[4,5,6])
 assert.equal(confirmed(api,db,s,()=>p.confirmKitchenReturn(db,plan,false)),null)
 assert.deepEqual(p.readSave(db),s)
 log.push(['free6',0,seq,false,'cancel'])
 const back=confirmed(api,db,s,()=>p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true))
 observe({...back,seq:seq+1})
 assert.equal(j.epoch,1)
 assert.equal(back.p.claims.length,2)
 assert.equal(back.p.rescued.length,3)
 assert.ok(!j.known.includes('09b'))
 assert.equal(project(api,j,{...active,db,seq:seq+2}),j)
 assert.equal(p.commitKitchen(db,s,['enter']),null)
 log.push(['free6',0,seq,false,'stale'])
 let failure
 if(lost){
  const store=memory(lost.s)
  function act(perform){
   const x=confirmed(api,store,lost.s,perform)
   lost.s=x.p
   const e=x.event
   lost.j=project(api,lost.j,{...x,seq:lost.j.seq+1})
   lost.j=drain(lost.j,e,lost.reading).j
  }
  for(let n=0;n<40&&p.currentDashboard(lost.s).battle.outcome==='active';n++)act(()=>p.commitDashboard(store,lost.s,['end']))
  assert.equal(p.currentDashboard(lost.s).battle.outcome,'loss')
  const preview=p.previewKitchenReturn(store)
  assert.ok(lost.reading.some(t=>t.id==='retry'))
  act(()=>p.confirmKitchenReturn(store,preview,true))
  assert.equal(lost.j.room.visit,1)
  assert.equal(nextText(lost.j),null)
  failure={...report(lost.reading),reading:lost.reading,warning:preview.warning,after:lost.s.phase}
 }
 const milestones=log.filter((row,n)=>n===0||row[0]!==log[n-1][0]||row[3]===false||row[4]!=='quiet')
 return {version,first,contract:contracts[i],seed:47,derived:alternative?'sas-fixtures.simulateSas':'none',
  confirmed:seq,phase:'room2',missing:absent(active.event.rescued)[0],direct,
  columns:['phase','attempt','seq','confirmed','result'],events:milestones,
  ...(details?{sample,failure}:{})}
}
if(process.argv[2]==='--row'){
 const i=Number(process.argv[3]),first=rescuable[Number(process.argv[4])]
 console.log(JSON.stringify(run(i,first,first==='Elixir'&&i===1)))
}else if(process.argv[1]?.endsWith('demo5.mjs')){
 const r=run(1,'Elixir',true)
 console.log(JSON.stringify({direct:r.direct,reading:r.sample,failure:r.failure},null,2))
}
