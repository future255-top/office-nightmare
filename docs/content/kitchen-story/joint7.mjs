// Test only. Bind the exact MP79, KS72 and BD67 trees without modifying the host.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {settle7} from './join7.mjs'
import assert from 'node:assert/strict'
import {api,main,mp,bd,contracts,hydraSteps,path as P} from './reference4.mjs'
import {journal,nextText,respond} from './journal5.mjs'
import {project} from './flow5.mjs'
import {receipt6,bridge55,snapshot6,restore6} from './channels6.mjs'
const dialogue=Object.assign({},await bd('encounter5'),await bd('priority5'),await bd('session5'))
const ledger=await mp('ledger5'),{opening4}=await mp('opening4')
const {empty,install}=await mp('campaign'),{memory}=await mp('storage'),{drain}=await mp('delivery')
const game=f=>main('v2/campaign/'+f+'.mjs')
const deps={P,Live:api.combat,Opening:api.rewards,Inbox:api.inbox,Progress:await game('progression'),
 Dashboard:await game('dashboard-path'),Room:await game('first-kitchen'),Query:await game('query-opening'),Sas:await game('sas-opening')}
const {starters,winLines}=await game('inbox-fixtures'),{dashboardLines}=await game('dashboard-lines')
const q=(await game('query-lines')).queryLines[1],z=(await game('sas-lines')).sasLines[1]

const ks=f=>import(pathToFileURL(resolve(process.env.KS_72,'docs/content/kitchen-story',f+'.mjs')))
const [Source,Flow,Journal,Meeting]=await Promise.all(['source5','flow5','journal5','meeting6'].map(ks))
const {channels6}=await mp('content6'),{routeVoice}=await bd('priority6')
const channels=channels6({...deps,limits:api.limits,Source,Flow,Journal:{...Journal,answer:Meeting.acknowledge},BD:dialogue,Session:dialogue})
const open=opening4(deps,channels),store=ledger.ledger5(deps,channels)
const {meetingLines}=await game('meeting-lines')
const {simulateMeeting}=await game('meeting-fixtures'),{meetingAttempt}=await game('meeting-opening')
const {cards}=await main('docs/simulations/b2-cards.mjs')
const slot=1,run='shared-47',difficulty=contracts[1]
const state=r=>r.slots[0].current
const cmd=r=>({run,slot,expected:r.revision,time:r.revision,id:'cmd'+r.revision,confirmed:true})
const gameOf=r=>ledger.current(state(r))
let db=memory(install(empty(),slot,open.create(run,{difficulty,first:'Elixir',seed:47}),open.codecs))
async function clear(){
 for(let n=0;n<24;n++){
  const r=await db.read(),book=state(r).dialogue?.book,t=book&&Journal.nextText(book)
  if(!t)return
  const token={run,seq:book.seq,id:t.id,status:t.status,at:t.at}
  await channels.interact(db,cmd(r),store.codecs,t.status==='available'?'offer':'skip',token)
 }
 throw Error('pending text')
}
let voice,lock,steps=0,blocked=0
async function act(a,early=false){
 if(!early)await clear()
 const root=await db.read(),c=cmd(root),before=gameOf(root)
 if(early)await open.step(db,c,a,a.type==='inbox'?channels.bind(c):undefined)
 else await store.step(db,c,a)
 const after=await db.read(),p=gameOf(after),book=state(after).dialogue?.book
 if(!early||p.phase==='inboxOpening')assert.equal(book?.phase,p.phase,'missing journal '+p.phase)
 if(['confirmMeeting','commitMeeting'].includes(a[0])){
  const copy=ledger.scratch(P,p)
  const r=dialogue.readCommit(P,copy,{source:'commit',prior:before,state:p,stage:7,move:a[1]})
  assert.ok(r)
  if(!r.move){voice=dialogue.encounter5(dialogue.config5(r,{run,seed:47}));lock=null}
  const view=settle7(P,p,book)?.book??book
  const input={window:view.window,revision:after.revision,owner:Flow.dispatch(view).owner,confirmed:true,
   mandatory:view.used===view.window,rescue:['free7','meetingDone'].includes(p.phase)}
  const out=routeVoice(voice,r,input,lock)
  assert.ok(out)
  lock=out.lock
  if(input.owner!=='quiet'||input.rescue){assert.equal(out.a.count,0);blocked++}
  voice.skip()
  steps++
  if(input.rescue){
   const result=settle7(P,p,book)
   assert.equal(result.replay,!!p.secondKitchen.events.some(e=>e[0]==='return'))
   assert.equal(result.book.pending.some(t=>t.id==='ALL-07'),!result.replay)
  }
 }
 await drain(db,slot,run)
 return p
}
 let p=gameOf(await db.read())
 for(const [stage,line] of [[1,[...hydraSteps,'d']],[2,'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v a end r g d h end a h end'.split(' ')]]){
  for(const key of line){
   if(P.films.includes(p.phase))break
   p=await act({type:'play',op:key.startsWith('v')?'v':key,aim:key.startsWith('v')?Number(key[1]??0):0},true)
  }
  while(p.phase!=='prize'+stage)p=await act({type:'advance'},true)
  p=await act({type:'reward',stage,key:stage===1?'v':'C',team:0},true)
  if(stage===1)p=await act({type:'advance'},true)
 }
 await act({type:'inbox',team:starters,inactive:{}},true)
 async function play(name,line){
  for(const m of line)p=await act(['commit'+name,m])
 }
 await play('Inbox',winLines[1])
 await act(['commitKitchen',['enter']])
 await act(['confirmDashboard'])
 await play('Dashboard',dashboardLines[1])
 await act(['commitDashboardReward',P.dashboardRewards(p).find(c=>c.key==='h')])
 await act(['confirmQuery',q.team,{}])
 await play('Query',q.line)
 await act(['commitQueryReward',P.queryRewards(p)[0]])
 await act(['confirmSas',z.team,{}])
 await play('Sas',z.line)
 assert.equal(p.phase,'free6')

await act(['commitKitchen',['enter']])
async function play7({team,line}){
 if(P.kitchenState(gameOf(await db.read())).team.join()!==team.join())await act(['commitKitchen',['team',team,{}]])
 await act(['confirmMeeting'])
 await play('Meeting',line)
 await clear()
 return gameOf(await db.read())
}
const first=await play7(meetingLines[1])
const choice=P.meetingRewards(first).find(t=>t.key==='h'&&t.branch==='B')
const done=await act(['commitMeetingReward',choice])
assert.ok(settle7(P,done,state(await db.read()).dialogue.book).notice)
const saved=await db.read()
async function reset(){
 db=memory(saved)
 const ticket=await store.preview(db,slot)
 await store.confirm(db,cmd(saved),ticket,true)
 return gameOf(await db.read())
}
await reset()
const auto=await play7(meetingLines[1])
assert.equal(auto.phase,'meetingDone')
assert.equal(P.meetingClaim(auto).confirmed.branch,'B')
const room=await reset()
const owner=cards.find(c=>c.key===choice.key).heroId
let alternative
for(const team of P.kitchenTeams(room)){
 if(team.includes(owner))continue
 const t=simulateMeeting({...meetingAttempt(room,P.previewKitchen(room,team)),difficulty})
 if(t.s.outcome==='win'){alternative={team,line:t.line};break}
}
const different=await play7(alternative)
assert.equal(different.phase,'free7')
assert.ok(!P.meetingRewards(different).some(t=>t.key===choice.key))
await act(['commitMeetingReward',P.meetingRewards(different)[0]])
assert.equal(state(await db.read()).claims.filter(k=>k==='stage7').length,1)
console.log(JSON.stringify({steps,blocked,team:meetingLines[1].team,alternative:alternative.team,manual:choice.key,auto:'III-B'}))
