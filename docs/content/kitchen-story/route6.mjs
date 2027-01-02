import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {api,main,contracts,rescuable,path as P} from './reference4.mjs'
import {run,report} from './demo5.mjs'
import {memory} from './route5.mjs'
import {confirmed} from './source5.mjs'
import {project,dispatch} from './flow5.mjs'
import {archive,nextText,respond} from './journal5.mjs'
import {firewallReady,wholeTeam,packet,reopen,replay12,reread7} from './meeting6.mjs'
import {offers} from './reward6.mjs'
import {departure} from './room5.mjs'
const {cards}=await main('docs/simulations/b2-cards.mjs')
const game=f=>main('v2/campaign/'+f+'.mjs')
const {meetingLines}=await game('meeting-lines')
const {simulateMeeting}=await game('meeting-fixtures')
const {meetingAttempt}=await game('meeting-opening')
const read=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)))
function playLine(room,i,exclude){
 const standard=meetingLines[i]
 if(!exclude&&P.previewKitchen(room,standard.team)&&room.difficulty===contracts[i]&&room.rescued[0]==='Elixir')return {...standard,source:'meetingLines'}
 for(const team of P.kitchenTeams(room)){
  if(exclude&&team.includes(exclude))continue
  const trial=simulateMeeting({...meetingAttempt(room,P.previewKitchen(room,team)),difficulty:room.difficulty})
  if(trial.s.outcome==='win')return {team,line:trial.line,source:'simulateMeeting'}
 }
 throw Error('No candidate '+JSON.stringify([room.difficulty,room.rescued,exclude]))
}
function copy(c){return {...c,db:memory(c.p),book:structuredClone(c.book),reading:[],steps:0}}
function drain(c,quick=false){
 for(let i=0;nextText(c.book);i++){
  assert.ok(i<10)
  const t=nextText(c.book),{window,phase}=c.book
  assert.equal(dispatch(c.book).id,t.id)
  if(t.kind==='lesson')assert.ok(!c.reading.some(r=>r.kind==='lesson'&&r.window===window))
  c.book=respond(c.book,'offer')
  if(quick){c.book=respond(c.book,'skip');continue}
  for(let k=0;k<t.lines.length;k++){
   if(t.id==='ALL-07'&&k===2){
    const h={profile:'fixture',run:c.book.run,slot:1,revision:c.book.seq}
    c.book=reopen(packet(c.book,h),h,P,c.p)
    assert.equal(nextText(c.book).at,2)
   }
   c.book=respond(c.book,'next')
  }
  c.reading.push({window,phase,id:t.id,kind:t.kind,lines:t.lines.map(x=>x.text)})
 }
}
function step(c,fn,...args){
 const x=confirmed(api,c.db,c.p,()=>fn==='confirmKitchenReturn'?P[fn](c.db,...args):P[fn](c.db,c.p,...args))
 c.steps++
 assert.ok(x,JSON.stringify([c.p.difficulty,c.p.rescued[0],c.p.phase,c.steps,fn,...args]))
 c.p=x.p
 c.book=project(api,c.book,{...x,seq:c.book.seq+1})
 assert.equal(c.book.phase,c.p.phase)
 drain(c,c.quick)
 return x
}
function back(c){
 const ticket=P.previewKitchenReturn(c.db)
 assert.equal(ticket.visit,2)
 step(c,'confirmKitchenReturn',ticket,true)
 assert.equal(P.confirmKitchenReturn(c.db,ticket,true),null)
 assert.equal(c.p.phase,'room2')
 assert.equal(c.book.room.people.length,9)
 assert.ok(c.book.room.returned)
 assert.equal(c.p.claims.length,4)
 assert.equal(replay12(c.book),null)
 assert.ok(!archive(c.book).includes('ALL-07'))
 assert.ok(departure(c.book))
}
function win(c,plan,trace,fail=false){
 const {line,team}=plan
 if(P.kitchenState(c.p).team.join()!==team.join())step(c,'commitKitchen',['team',team,{}])
 assert.equal(departure(c.book).team.join(),team.join())
 step(c,'confirmMeeting')
 trace?.('start')
 for(const [j,m] of line.entries()){
  if(fail&&j===line.length-1){
   c.db.fail.add(P.checkpoint)
   assert.equal(confirmed(api,c.db,c.p,()=>P.commitMeeting(c.db,c.p,m)),null)
   assert.deepEqual(P.readSave(c.db),c.p)
   c.db.fail.clear()
   trace?.('write failure',false)
  }
  step(c,'commitMeeting',m)
  if(!j)trace?.('first action')
 }
 assert.ok(wholeTeam(c.book.rescued,c.book.present))
 assert.equal(c.p.pool.length,10)
 assert.equal(c.p.rescued[6],c.p.rescued[0]==='Nox'?'Nexus':'Nox')
 assert.equal(c.book.done['ALL-07'],c.quick?'skipped':'read')
 assert.equal(replay12(c.book).film,'12')
 assert.deepEqual(c.reading.filter(t=>t.kind==='story').slice(-3).map(t=>t.id),
  c.quick?[]:['11b','FREE-'+c.book.rescued[6],'ALL-07'])
 trace?.(c.p.phase==='free7'?'seven rescues':'auto restored')
}
function markFor(c,caseId,trace){
 let step=0
 return (result,committed=true)=>trace.push({caseId,seed:47,difficulty:c.p.difficulty,slot:1,
  phase:c.p.phase,attempt:P.currentMeeting(c.p)?.attempt??null,step:++step,committed,owner:'KS',result,
  campaignId:c.book.run,revision:c.book.seq})
}
function pay(c,pick){
 assert.equal(c.p.phase,'free7')
 const before=c.p
 step(c,'commitMeetingReward',pick)
 assert.equal(c.p.phase,'meetingDone')
 assert.equal(c.p.claims.length,5)
 assert.equal(firewallReady(P,c.p,c.book)?.id,'12.1a')
 assert.equal(P.commitMeetingReward(c.db,before,pick),null)
 assert.deepEqual(P.meetingRewards(c.p),[])
 assert.equal(P.meetingClaim(c.p).confirmed.key,pick.key)
 assert.equal(P.meetingClaim(c.p).confirmed.branch,pick.branch)
}
function forks(origin,c,rows,i,trace,plan){
 const picks=['II','A','B'].map(t=>rows.find(r=>(r.choice.branch??r.choice.tier)===t)?.choice)
 for(const pick of picks){
  const one=copy(c)
  pay(one,pick)
  assert.equal(one.p.claims.length,5)
 }
 const before=copy(c),visit=markFor(before,'b07-return',trace)
 back(before)
 visit('before choice')
 const retry=copy(origin),retryMark=markFor(retry,'b07-retry',trace)
 step(retry,'confirmMeeting')
 retryMark('opening')
 for(let n=0;n<40&&P.currentMeeting(retry.p).battle.outcome==='active';n++)step(retry,'commitMeeting',['end'])
 assert.equal(P.currentMeeting(retry.p).battle.outcome,'loss')
 retryMark('loss')
 assert.notDeepEqual(P.currentMeeting(retry.p).choice.team,plan.team)
 step(retry,'commitMeeting',['retry',plan.team,{},'energy'])
 assert.equal(P.currentMeeting(retry.p).attempt,1)
 assert.equal(retry.reading.filter(t=>t.id==='11a').length,1)
 retryMark('changed team')
 const again=copy(c)
 pay(again,picks[2])
 const rewin=markFor(again,'b07-rewin',trace)
 rewin('III-B')
 back(again)
 rewin('after choice')
 assert.ok(reread7(again.book,'vote7'))
 win(again,plan,rewin)
 assert.equal(again.p.phase,'meetingDone')
 assert.equal(again.p.claims.length,5)
 assert.equal(again.p.claims[4].branch,'B')
 assert.deepEqual(P.meetingRewards(again.p),[])
 assert.ok(!again.reading.some(t=>t.id==='11a'||t.id==='branch7'))
 const alt=copy(c)
 pay(alt,picks[1])
 back(alt)
 step(alt,'commitKitchen',['contract',contracts[(i+1)%3]])
 assert.equal(alt.book.room.lowest,contracts[Math.min(i,(i+1)%3)])
 const exclude=cards.find(card=>card.key===picks[1].key).heroId
 const alternative=playLine(alt.p,i,exclude)
 win(alt,alternative)
 assert.equal(alt.p.phase,'free7')
 const newRows=offers(P,cards,alt.p,alt.book)
 assert.ok(newRows.length&&!newRows.some(r=>r.choice.key===picks[1].key))
 pay(alt,newRows[0].choice)
 return {after:again.reading,other:alternative.team,contract:alt.p.difficulty}
}
export function row(i,index){
 const first=rescuable[index],trace=[]
 let c
 const details=i===1&&index===0
 const {sample,failure,...baseline}=run(i,first,details,(p,book,reading)=>{
  c={db:memory(p),p,book,reading:[],steps:0,prefix:reading}
 })
 assert.deepEqual(baseline,read('routes-'+i+'.json')[index])
 if(details)assert.deepEqual({sample,failure},read('examples5.json'))
 const origin=copy(c)
 assert.equal(P.kitchenTeams(c.p).length,84)
 assert.equal(c.p.pool.length,9)
 assert.equal(c.p.claims.length,4)
 const plan=playLine(c.p,i)
 const mark=markFor(c,'b07-win',trace)
 mark('room2')
 win(c,plan,mark,index===0)
 assert.equal(c.p.phase,'free7')
 const rows=offers(P,cards,c.p,c.book)
 assert.ok(rows.length)
 assert.deepEqual(rows.map(r=>r.choice),P.meetingRewards(c.p))
 const branches=index===0?forks(origin,c,rows,i,trace,plan):null
 const pick=rows.find(r=>r.choice.branch==='A')??rows[0]
 pay(c,pick.choice)
 mark('one reward')
 const whole=[...c.prefix,...c.reading],phase=c.p.phase,steps=c.steps
 const last=c.p.rescued[6]
 back(c)
 mark('room2 after reward')
 const result={i,first,source:plan.source,team:plan.team,last,phase,steps,options:rows.length,branches:rows.filter(r=>r.choice.branch).length,
  prefix:baseline.confirmed,verifiedReturn:true,reading:report(whole),trace:index===0?trace:[]}
 if(i===1&&(index===0||index===6)){
  result.sample=c.reading
  result.prior=baseline.direct
  result.storyWindows=new Set(whole.filter(x=>x.kind==='story').map(t=>t.window)).size
 }
 if(details){
  const quick=copy(origin)
  quick.quick=true
  quick.book.mode='repeat'
  quick.book.profile=structuredClone(c.book.profile)
  win(quick,plan)
  pay(quick,pick.choice)
  assert.deepEqual(quick.reading,[])
  result.repeat=quick.book.done['ALL-07']
  result.returned=branches.after
 }
 return result
}
if(process.argv[1]?.endsWith('/route6.mjs')){
 const i=+process.argv[2],index=+process.argv[3]
 try{console.log(JSON.stringify(row(i,index)))}catch(e){
  console.error(JSON.stringify({seed:47,contract:contracts[i],first:rescuable[index],replay:'node route6.mjs '+i+' '+index}))
  throw e
 }
}
