import test from 'node:test'
import assert from 'node:assert/strict'
import {stageOf,confirmed} from './source5.mjs'
import {api,path as p,contracts,main} from './reference4.mjs'
test('KS61 · boundary is Path, not the next movie',()=>{
 assert.deepEqual(p.steps.slice(p.steps.indexOf('room2'),p.steps.indexOf('meetingDone')+1).map(stageOf),[6,7,7,7,7])
 assert.equal(stageOf('12.1a'),0)
 for(const op of ['confirmMeeting','currentMeeting','meetingEntry','meetingClaim','meetingVictory','meetingRewards','commitMeetingReward','commitMeeting'])
  assert.equal(typeof p[op],'function')
})
import {departure,inspectRoom} from './room5.mjs'
import {journal,respond,nextText,resume,archive} from './journal5.mjs'
import {project,dispatch} from './flow5.mjs'
const {secondRoom}=await main('v2/campaign/meeting-fixtures.mjs')
const {meetingLines}=await main('v2/campaign/meeting-lines.mjs')
const {memory}=await main('v2/campaign/inbox-fixtures.mjs')
let cached
function initial(){
 const room=cached??=secondRoom(1).room
 const book=Object.assign(journal('ks6'),{phase:'room2',room:inspectRoom(p,room),done:{'IN-2':'read'}})
 return {db:memory(room),s:room,book}
}
function move(c,op,...args){
 const x=confirmed(api,c.db,c.s,()=>p[op](c.db,c.s,...args))
 if(!x)return null
 c.s=x.p
 c.book=project(api,c.book,{...x,seq:c.book.seq+1})
 return x
}
test('KS62 · updated team, inactive card, lowest and failed departure',()=>{
 const c=initial()
 assert.equal(p.kitchenTeams(c.s).length,84)
 assert.equal(c.s.claims.length,4)
 const team=['chronos','ember','nexus']
 assert.ok(move(c,'commitKitchen',['team',team,{ember:'w'}]))
 for(const i of [0,2])assert.ok(move(c,'commitKitchen',['contract',contracts[i]]))
 const a=departure(c.book)
 assert.deepEqual(a.team,team)
 assert.equal(a.inactive.ember,'w')
 assert.equal(a.lowest,contracts[0])
 assert.equal(a.difficulty,contracts[2])
 assert.doesNotMatch(a.text,/nox|nexus|špecializ/iu)
 c.db.fail.add(p.checkpoint)
 assert.equal(move(c,'confirmMeeting'),null)
 assert.equal(c.book.phase,'room2')
 c.db.fail.clear()
 const lock=move(c,'confirmMeeting')
 assert.deepEqual(lock.frame.choice.team,team)
 assert.equal(departure(c.book),null)
})
import {meetingStory} from './meeting6.mjs'
import {skipMissing} from './flow5.mjs'
test('KS63 · one introduction for 84 teams, no film, no tuition',()=>{
 const c=initial()
 c.book.mode='off'
 const x=move(c,'confirmMeeting')
 assert.equal(dispatch(c.book).film,null)
 assert.equal(dispatch(c.book,{films:['11a']}).film,'11a')
 const first=nextText(c.book)
 assert.match(first.lines[0].text,/Za 10, proti 0/)
 assert.doesNotMatch(JSON.stringify(first),/Chronosovu|chybu|väzenie|žiadosť/iu)
 for(const team of p.kitchenTeams(cached)){
  const s=journal('ks')
  meetingStory(s,{event:{...x.event,team}})
  assert.deepEqual(s.pending,[first])
 }
 c.book=skipMissing(c.book)
 assert.equal(dispatch(c.book).owner,'quiet')
 assert.deepEqual(archive(c.book),['11a'])
 assert.deepEqual(c.book.profile.read,[])
 assert.ok(move(c,'commitMeeting',['end']))
 assert.equal(nextText(c.book),null)
})
import {meetingAdvice,manual} from './meeting6.mjs'
const {meetingRules}=await main('v2/live/meeting-rules.mjs')
const {meetingAttempt}=await main('v2/campaign/meeting-opening.mjs')
test('KS64 · announcements and actual order, three contract scales',()=>{
 const {s}=initial(),gear=p.previewKitchen(s,['aegis','chronos','ember'])
 for(const difficulty of contracts){
  const {battle,seed}=meetingAttempt({...s,difficulty},gear)
  const m=meetingRules(difficulty,seed)
  const show=b=>meetingAdvice({battle:b,announcement:m.intent(b)})
  assert.equal(show(battle).status.needed,2)
  assert.deepEqual(manual({}),[])
  const voted=structuredClone(battle)
  voted.opening.spoke=[0,1]
  assert.equal(show(voted).status.needed,0)
  assert.notDeepEqual(show(battle).status.order,show(voted).status.order)
  for(const [turn,variant,seq] of [[2,'7a',['d','r']],[3,'7b',['r','d']]]){
   const b=structuredClone(battle)
   delete b.redirect
   b.heroes.turn=b.opening.turn=turn
   b.heroes.boss=b.opening.before=b.opening.boss=76
   b.opening.swapped=false
   b.tactics={variant,chair:0}
   b.sequence=seq
   const {status,tip}=show(b)
   assert.equal(status.name,variant)
   assert.equal(status.chair,'aegis')
   assert.deepEqual(status.forces,m.step(b,['end']).result.strike.forces)
   assert.deepEqual(status.ordinary,turn===2?['aegis','chronos']:['chronos','aegis'])
   assert.ok(status.forces[0]<show({...b,sequence:seq.toReversed()}).status.forces[0])
   assert.equal(manual({observed7:[tip.id]}).length,1)
  }
 }
})
import {retry7} from './meeting6.mjs'
function clear(c){
 for(let i=0;nextText(c.book);i++){
  assert.ok(i<60)
  c.book=respond(c.book,nextText(c.book).status==='available'?'offer':'next')
 }
}
test('KS65 · defeat, revised team and retry, draw boundary',()=>{
 const c=initial()
 let x=move(c,'confirmMeeting')
 for(let n=0;n<30&&x.event.outcome==='active';n++){
  clear(c)
  x=move(c,'commitMeeting',['end'])
 }
 assert.equal(c.book.retry7,'loss')
 assert.doesNotMatch(JSON.stringify(c.book.pending),/zdrav|lieč/iu)
 assert.equal(retry7(p,{...x,frame:{}}).tip,null)
 assert.equal(retry7(p,{...x,event:{...x.event,drawn:true}}).kind,'draw')
 const team=meetingLines[1].team
 assert.notDeepEqual(team,x.event.team)
 assert.equal(move(c,'commitMeeting',['retry',team,{},'hp']),null)
 clear(c)
 const y=move(c,'commitMeeting',['retry',team,{},'energy'])
 assert.equal(y.event.attempt,1)
 assert.equal(c.book.retry7,'retry')
 assert.deepEqual(y.event.team,team)
 assert.ok(!c.book.pending.some(t=>t.id==='11a'))
})
import {wholeTeam,firstSign} from './meeting6.mjs'
import {cast} from './room.mjs'
import {route as order} from './rescues.mjs'
function model(first){
 const rescued=order(first)
 const event={phase:'free7',from:'meeting',turn:0,outcome:'win',rescued,present:cast}
 const x={event,p:{pool:cast,rescued,route:rescued}}
 const book=Object.assign(journal('example'),{phase:'free7',present:cast,rescued})
 meetingStory(book,x,{meetingVictory:()=>({hero:rescued[6]})})
 return book
}
test('KS66 · each rescue has one first sign. Objection belongs to Chronos',()=>{
 const films=new Set()
 for(const hero of cast.slice(3)){
  const s=model(hero),[vote,last]=s.pending
  assert.equal(vote.id,'11b')
  assert.match(vote.lines[1].text,/Chronos/)
  assert.equal(last.film,hero==='nox'?'Z06':'Z07')
  assert.equal(last.lines[1].speaker,s.rescued[6])
  for(const [n,id] of s.rescued.entries()){
   assert.ok(!s.rescued.slice(0,n).includes(id))
   films.add(firstSign(id).film)
   assert.equal(firstSign(id).lines.at(-1).speaker,id)
  }
  assert.equal(s.present.length,10)
 }
 assert.equal(films.size,7)
 assert.equal(firstSign('chronos'),null)
})
import {replay12,packet,reopen,acknowledge} from './meeting6.mjs'
test('KS67 · complete set, cursor, stale acknowledgement, archive and profile',()=>{
 const ids=order('hex')
 for(const wrong of [ids.slice(0,6),ids.toReversed(),[...ids.slice(0,6),ids[0]]])assert.equal(wholeTeam(wrong,cast),false)
 assert.equal(wholeTeam(ids,cast.slice(1)),false)
 const host={run:'example',profile:'a',slot:1,revision:94}
 const path={ready:p=>p.valid,meetingVictory:p=>({hero:p.rescued[6]})}
 const p={phase:'free7',pool:cast,rescued:ids,valid:true}
 let s=skipMissing(skipMissing(model('hex')))
 assert.equal(nextText(s).id,'ALL-07')
 s=respond(respond(s,'offer'),'next')
 const box=packet(s,host)
 assert.deepEqual(reopen(box,host,path,p),s)
 for(const change of [{profile:'b'},{slot:2},{run:'other'},{revision:95}])assert.equal(reopen(box,{...host,...change},path,p),null)
 assert.equal(reopen(box,host,path,{...p,valid:false}),null)
 const cmd={...nextText(s),run:s.run,seq:s.seq,type:'next'}
 const a=acknowledge(s,cmd)
 assert.equal(acknowledge(a,cmd),a)
 s.pending[0].at=900
 assert.equal(reopen(packet(s,host),host,path,p),null)
 const end=skipMissing(a),snapshot=structuredClone(end)
 replay12(end).lines.pop()
 assert.deepEqual(end,snapshot)
 assert.equal(replay12(model('nox')),null)
})
import {explainChoices} from './reward6.mjs'
const {cards}=await main('docs/simulations/b2-cards.mjs')
const progress=await main('v2/campaign/progression.mjs')
test('KS68 · isolated catalogue, 40 II and 80 distinct specialization rows',()=>{
 assert.equal(cards.length,40)
 const branchIds=new Set()
 for(const c of cards){
  for(const tier of ['I','II']){
   const book={stage:7,pending:[c.heroId],owned:{[c.id]:{tier}}}
   const options=progress.rewardChoices(book),rows=explainChoices(cards,options)
   assert.equal(rows.length,tier==='I'?1:2)
   for(const r of rows){
    const upgraded=progress.confirmUpgrade(book,r.choice)
    assert.equal(r.text,progress.description(upgraded,c.key))
    if(r.choice.branch)branchIds.add(r.id+r.choice.branch)
   }
  }
 }
 assert.equal(branchIds.size,80)
 assert.throws(()=>explainChoices(cards,[{key:'absent',tier:'II'}]))
})
import {reread7} from './meeting6.mjs'
import {begin,admit} from './journal5.mjs'
import {lesson} from './inbox5.mjs'
test('KS69 · profile knowledge does not populate the kitchen or a new campaign',()=>{
 const c={book:model('elixir')}
 clear(c)
 const s=c.book
 s.profile.archive.push('11a')
 s.profile.read.push('vote7')
 s.observed7=['vote7']
 s.anchor={done:{'IN-2':'read'},known:['IN-2'],pending:[]}
 const back=begin(s,1,{back:true,phase:'room2',stage:6})
 back.present=cast.slice(0,9)
 back.rescued=back.present.slice(3)
 assert.equal(reread7(back,'ALL-07'),null)
 assert.equal(reread7(back,'11b'),null)
 assert.equal(reread7(back,'vote7').length,2)
 const event={phase:'meetingOpening',from:'room2',stage:7,turn:1,present:back.present,rescued:back.rescued}
 const again=begin(back,2,event)
 meetingStory(again,{event})
 admit(again,event,lesson('vote7','test'))
 assert.equal(nextText(again),null)
 assert.ok(reread7(again,'11a'))
 const fresh=journal('new',again.profile)
 assert.equal(reread7(fresh,'vote7'),null)
 assert.deepEqual(archive(fresh),[])
 meetingStory(fresh,{event})
 assert.equal(nextText(fresh).id,'11a')
})
