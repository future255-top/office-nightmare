// Test-only planners. Generate inputs with the reference models, then submit every move to path.
import assert from 'node:assert/strict'
import {api,path as P,main,contracts,rescuable} from './reference4.mjs'
import {route,memory} from './route5.mjs'
import {journal,nextText,respond} from './journal5.mjs'
import {confirmed} from './source5.mjs'
import {project} from './flow5.mjs'
import {settle7} from './join7.mjs'
import {take7,specialization} from './source7.mjs'
import {project7,result7,view7} from './flow7.mjs'
import {hexBrief} from './hex7.mjs'
import {retry7} from './result7.mjs'
import {seal7,reopen7} from './restore7.mjs'
const game=name=>main('v2/campaign/'+name+'.mjs')
const {cards}=await main('docs/simulations/b2-cards.mjs')
const {engine}=await main('docs/simulations/b8-campaign/synergy.mjs')
const {decision}=await main('docs/simulations/b8-campaign/play.mjs')
const {auditorRules,canWaive}=await main('v2/live/auditor-rules.mjs')
const {meetingLines}=await game('meeting-lines'),{firewallLines}=await game('firewall-lines'),{auditorLines}=await game('auditor-lines')
const {simulateMeeting}=await game('meeting-fixtures'),{simulateFirewall}=await game('firewall-fixtures')
const {meetingAttempt}=await game('meeting-opening'),{firewallAttempt}=await game('firewall-opening'),{auditorAttempt}=await game('auditor-opening')

function auditTrial({battle,seed,difficulty}){
 const m={...auditorRules(difficulty,seed),special:()=>[]}
 const engine9=engine(9,'C',5,2,m,{play:[],fire:[]},true)
 let s=battle
 const line=[]
 while(s.outcome==='active'&&line.length<512){
  const move=decision(m,s,'average',m.moves(s))
  if(move[0]==='end'&&canWaive(s,m.intent(s))){
   line.push(['end','hex'])
   s=m.prepareEnd(s,line.at(-1),m.intent(s))
  }else line.push(move)
  s=m.advance(s,engine9.play(s,move)).state
 }
 return {s,line}
}
function select(p,n){
 const [teams,preview,attempt,play]=n===7?[P.kitchenTeams(p),P.previewKitchen,meetingAttempt,simulateMeeting]:
  n===8?[P.firewallTeams(p),P.previewFirewall,firewallAttempt,simulateFirewall]:
  [P.auditorPlan(p).teams,P.previewAuditor,auditorAttempt,auditTrial]
 for(const team of teams){
  const gear=preview(p,team)
  const {s,line}=play({...attempt(p,gear),difficulty:p.difficulty})
  if(s.outcome==='win')return {team,line}
 }
 throw Error('No winning sample '+n+' '+p.rescued[0]+' '+p.difficulty)
}
const i=Number(process.argv[2]),first=rescuable[Number(process.argv[3])],standard=first==='Elixir'
const id='47-'+i+'-'+first,difficulty=contracts[i],trace=[],read=[],seen=new Set()
const prefix=route(i,first)
let db=prefix.db,p=prefix.s,book={...journal(id),phase:p.phase,seq:prefix.seq,campaign:p.campaignNo}
let frame,leg='main',branch
const routeId=()=>id+'-'+leg
function mark(caseId,result,committed=true){
 const revision=book.seq
 trace.push({caseId,seed:p.run.seed,difficulty,slot:1,phase:p.phase,attempt:frame?.attempt??0,
  step:revision-prefix.seq,committed,owner:'KS',result,routeId:routeId(),revision,eventId:routeId()+'-'+revision+'-'+caseId,
  team:frame?.choice?.team??book.lastTeam,branch,version:'B11.14e'})
}
function drain(){
 for(let count=0;nextText(book);count++){
  assert.ok(count<12)
  const t=nextText(book)
  if(leg==='replay')assert.notEqual(t.kind,'story',t.id)
  if(t.kind==='lesson'){
   const k=leg+'/'+book.window
   assert.ok(!seen.has(k),k);seen.add(k)
  }
  if(book.stage>=8)read.push({leg,id:t.id,kind:t.kind,lines:t.lines.map(x=>x.text)})
  book=respond(book,'offer')
  for(const _ of t.lines)book=respond(book,'next')
 }
}
function step(fn,...args){
 const before=p,prior=book,perform=()=>fn==='confirmKitchenReturn'?P[fn](db,...args):P[fn](db,before,...args)
 const old=['commitKitchen','commitMeeting','confirmMeeting','commitMeetingReward'].includes(fn)
 const x=(old?confirmed:take7)(api,db,before,perform)
 assert.ok(x,JSON.stringify([id,leg,fn,before.phase,args]))
 x.seq=book.seq+1
 p=x.p;frame=x.frame
 book=(old?project:project7)(api,book,x)
 assert.equal(book?.seq,x.seq)
 assert.equal(book.phase,p.phase)
 if(old&&['free7','meetingDone'].includes(p.phase))book=settle7(P,p,book).book
 if(x.event.stage===8&&x.event.from!=='prize8'&&frame.last&&specialization(frame).some(c=>c.key===frame.last.move[0]))
  assert.ok(book.pages7.firstIII)
 if(x.event.stage===9&&frame.last?.move?.[1]==='hex'){
  assert.ok(frame.battle.hexUsed&&book.pages7.accepted9)
  mark('hex-objection','accepted')
 }
 if(!old)assert.equal(project7(api,book,x),book)
 drain()
 return {before,prior,perform}
}
function snapshot(){return {p,book,frame}}
function fork(s,name){p=s.p;db=memory(p);book=s.book;frame=s.frame;leg=name}
function back(){
 const ticket=P.previewKitchenReturn(db),previous=p
 assert.equal(ticket.visit,2)
 if(p.phase==='auditorDone')assert.deepEqual(ticket.lost.reserve,result7(book,P,p,cards).reserve&&P.auditorVictory(p).free)
 step('confirmKitchenReturn',ticket,true)
 assert.equal(P.confirmKitchenReturn(db,ticket,true),null)
 assert.equal(p.phase,'room2');assert.equal(p.claims.length,4)
 assert.deepEqual(p.discoveries,previous.discoveries)
 assert.equal(book.room.people.length,9)
 assert.ok(book.room.returned&&!book.known.includes('13b')&&!book.known.includes('ALL-07'))
 assert.equal(result7(book,P,p,cards),null)
 mark('return-room2',previous.phase)
}
function retry(n){
 const name=n===8?'Firewall':'Auditor'
 for(let k=0;k<120&&frame.battle.outcome==='active';k++)step('commit'+name,['end'])
 assert.equal(frame.battle.outcome,'loss')
 const team=retry7(P,p).teams.find(t=>t.some(h=>!frame.choice.team.includes(h)))
 assert.ok(retry7(P,p,team).help.includes('energy'))
 step('commit'+name,['retry',team,{},'energy'])
 assert.ok(frame.attempt===1&&frame.help==='energy'&&!frame.battle.hexUsed)
 assert.deepEqual(frame.choice.team,team)
 mark(name.toLowerCase()+'-retry','loss → energy')
}
step('commitKitchen',['enter'])
const a=standard?meetingLines[i]:select(p,7)
function meeting(){
 if(P.kitchenState(p).team.join()!==a.team.join())step('commitKitchen',['team',a.team,{}])
 step('confirmMeeting')
 for(const m of a.line)step('commitMeeting',m)
 if(leg==='main'){
  const offers=P.meetingRewards(p)
  const pick=standard?offers.find(t=>t.branch==='B'&&(i!==1||t.key==='h')):offers.find(t=>t.branch==='A')??offers[0]
  assert.ok(pick)
  step('commitMeetingReward',pick)
 }
 assert.equal(p.phase,'meetingDone')
 const c=P.meetingClaim(p).confirmed
 branch=c.key+'-'+(c.branch??c.tier)
 assert.ok(settle7(P,p,book).notice)
 mark('meeting-settled',branch)
}
meeting()
const b=standard?firewallLines[i]:select(p,8)
function firewall(){
 const probe=standard&&leg==='main'
 if(probe){
  db.fail.add(P.checkpoint)
  assert.equal(take7(api,db,p,()=>P.confirmFirewall(db,p,b.team)),null)
  db.fail.clear()
  assert.deepEqual(P.readSave(db),p)
  mark('write-failed','unchanged',false)
 }
 const {before,perform}=step('confirmFirewall',b.team)
 mark('firewall-open',frame.announcement.protocol)
 if(probe){
  assert.equal(perform(),null);assert.equal(take7(api,db,before,perform),null)
  mark('duplicate-confirm','rejected',false)
  const here=snapshot()
  fork(here,'retry8');retry(8);fork(here,'main')
 }
 for(const m of b.line)step('commitFirewall',m)
 if(leg==='main'){
  assert.equal(p.phase,'prize8')
  const pick=P.firewallRewards(p)[0]
  mark('firewall-prize','manual')
  step('commitFirewallReward',pick)
 }
 assert.equal(p.phase,'firewallDone')
 const c=P.firewallClaim(p).confirmed
 mark(leg==='main'?'firewall-settled':'replay-settled',c.key+'-'+(c.branch??c.tier))
}
firewall()
const eight=snapshot()
const c=standard?auditorLines[i]:select(p,9)
const prep=hexBrief(P,p,cards,c.team)
assert.ok(prep)
step('confirmAuditor',c.team)
assert.equal(frame.choice.temporaryKey,prep.temporaryKey)
mark('auditor-open',frame.announcement.name)
if(standard){
 const here=snapshot()
 fork(here,'retry9');retry(9);fork(here,'main')
}
for(const m of c.line)step('commitAuditor',m)
assert.equal(p.phase,'auditorDone')
const result=result7(book,P,p,cards)
assert.equal(result.papers.forScene,'15')
assert.ok(result.reserve&&!c.team.includes(result.reserve.hero))
if(standard){
 assert.ok(frame.battle.hexUsed)
 const h={profile:'fixture',run:id,slot:1,seq:book.seq,revision:book.seq}
 const {stamp,box}=await seal7(book,h,p)
 assert.deepEqual(await reopen7(box,{...h,stamp},P,p),book)
}
mark('auditor-settled',result.reserve.hero+'/'+result.reserve.key)
const row={difficulty,first,branch,teams:[a.team,b.team,c.team],phase:p.phase,reason:'hranica B11.14e',prefix:prefix.seq,
 moves:[a,b,c].map(t=>t.line.length),reserve:result.reserve,trace,prep:prep.text,pages:book.pages7,read}
const claims=p.claims
leg='return9';back()
if(standard){
 fork(eight,'return8');back()
 leg='replay';meeting();firewall()
 assert.deepEqual(p.claims,claims)
}
console.log(JSON.stringify(row))
