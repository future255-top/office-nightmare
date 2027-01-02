import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pages} from './pace.mjs'
import {firewallReady,manual,firstSign} from './meeting6.mjs'
import {cast} from './room.mjs'
import {rewardPage} from './reward6.mjs'
import {route} from './rescues.mjs'
const data=JSON.parse(readFileSync(new URL('routes6.json',import.meta.url)))
const trace=readFileSync(new URL('trace6.jsonl',import.meta.url),'utf8').trim().split('\n').map(l=>JSON.parse(l))
test('KS72 · 12.1a eligibility only, no B08 commands',()=>{
 const path={ready:p=>p.valid,meetingClaim:p=>({confirmed:p.paid})}
 const rescued=route('nox')
 const p={valid:true,paid:true,rescued,pool:cast,campaignNo:4,phase:'meetingDone'}
 const s={phase:p.phase,present:cast,rescued,campaign:4,pending:[],done:{'11b':'read','FREE-nexus':'read','ALL-07':'skipped'}}
 assert.deepEqual(firewallReady(path,p,s),{id:'12.1a',eligible:true})
 for(const delta of [{valid:false},{paid:null},{phase:'free7'},{campaignNo:3}])assert.equal(firewallReady(path,{...p,...delta},s),null)
 for(const delta of [{done:{}},{present:[]},{pending:[{}]}])assert.equal(firewallReady(path,p,{...s,...delta}),null)
})
test('KS72 · samples, text boundaries and no duplicate teaching',()=>{
 assert.equal(data.length,21)
 const samples=data.filter(r=>r.sample)
 assert.deepEqual(samples.map(r=>r.last),['Nox','Nexus'])
 for(const row of samples){
  const ids=row.sample.map(t=>t.id)
  assert.equal(new Set(ids).size,ids.length)
  assert.ok(ids.indexOf('11b')<ids.indexOf('ALL-07'))
  assert.ok(ids.indexOf('ALL-07')<ids.indexOf('branch7'))
  const start=row.sample.find(t=>t.id==='11a')
  assert.doesNotMatch(start.lines.join(' '),/Nox|Nexus|ušl|ľudskú chybu|špecializ/iu)
  const tips=row.sample.filter(t=>t.kind==='lesson')
  assert.equal(new Set(tips.map(t=>t.window)).size,tips.length)
  for(const sentence of row.sample.flatMap(t=>t.lines)){
   assert.doesNotMatch(sentence,/pasívk|@|\+421|zahraj kartu/iu)
   assert.ok(pages(sentence).every(t=>t.length<=96))
  }
 }
 const learned={observed7:['vote7','attendance7','debate7','reply7','pair7']}
 assert.equal(manual(learned).length,5)
 assert.equal(rewardPage({rescued:route('nox').slice(0,6)}),null)
 assert.equal(new Set(cast.slice(3).map(h=>firstSign(h).film)).size,7)
})
test('KS72 · trace coverage and independent sequences',()=>{
 const last=new Map()
 for(const r of trace){
  for(const k of ['caseId','seed','difficulty','slot','phase','attempt','step','committed','owner','result'])assert.ok(Object.hasOwn(r,k))
  assert.equal(r.seed,47)
  assert.ok(['BD','KS','MP'].includes(r.owner))
  const id=r.caseId+'/'+r.difficulty
  assert.equal(r.step,(last.get(id)??0)+1)
  last.set(id,r.step)
 }
 assert.equal(last.size,15)
 assert.equal(trace.filter(t=>t.result==='auto restored').length,3)
 assert.equal(trace.filter(t=>t.result==='write failure'&&!t.committed).length,3)
 assert.equal(trace.filter(t=>t.result==='stale'&&!t.committed).length,2)
})
test('KS72 · rejected late or foreign cursor does not advance reading',async()=>{
 const {journal,admit,respond}=await import('./journal5.mjs')
 const {reopen,packet}=await import('./meeting6.mjs')
 const {priority6}=await import('./channels6.mjs')
 const s=journal('ks6'),h={run:'ks6',profile:'a',slot:1,revision:1}
 const ids=route('nox')
 Object.assign(s,{phase:'free7',campaign:1,rescued:ids,present:cast})
 const path={ready:()=>true,meetingVictory:()=>({hero:'nexus'})}
 const p={campaignNo:1,rescued:ids,phase:'free7',pool:cast}
 admit(s,{phase:'free7'},{kind:'story',id:'ALL-07',film:'12',lines:[{text:'spoof'}]})
 assert.equal(reopen(packet(s,h),h,path,p),null)
 const open=respond(s,'offer')
 assert.equal(priority6(open,{reward:true}).owner,'story')
 assert.equal(priority6(open,{paused:true}).owner,'quiet')
 assert.deepEqual(open.profile.read,[])
})
