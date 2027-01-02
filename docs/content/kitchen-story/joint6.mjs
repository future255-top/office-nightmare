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
const open=opening4(deps),store=ledger.ledger5(deps)
export async function joint(){
 const run='ks6-joint',slot=1,profile='test',voiceSeed=47
 const db=memory(install(empty(),slot,open.create(run,{difficulty:contracts[1],first:'Elixir',seed:47}),open.codecs))
 const path=r=>ledger.current(r.slots[0].current)
 const command=(r,id='a'+r.revision)=>({slot,run,id,time:r.revision,expected:r.revision,confirmed:true})
 const trace=[],counts={},blocked={},step={}
 let s=journal(run),receiver
 function mark(caseId,owner,result,cmd,revision,phase,attempt,committed=true){
  step[caseId]=(step[caseId]??0)+1
  trace.push({caseId,seed:47,difficulty:contracts[1],slot,phase,attempt,step:step[caseId],committed,owner,result,
   campaignId:run,revision,eventId:cmd.id})
 }
 async function act(a,early=false){
  const before=await db.read(),cmd=command(before)
  const result=await (early?open:store).step(db,cmd,a)
  const after=await db.read(),p=path(after)
  if(!early||p.phase==='inboxOpening'){
   const x=receipt6(api,ledger,before,after,cmd,result)
   assert.ok(x,p.phase)
   assert.equal(receipt6(api,ledger,before,after,{...cmd,expected:-1},result),null)
   const host={run,slot,profile,voiceSeed,revision:after.revision}
   x.seq=s.seq+1
   s=project(api,s,x)
   const {stage,attempt}=x.event
   const emit=(key,owner,msg)=>mark(key,owner,msg,cmd,host.revision,p.phase,attempt)
   if(/^((inbox|dashboard|query|sas)(Opening)?|free[3-6])$/.test(p.phase)){
    const move=early||a[0].startsWith('confirm')?undefined:a[1]
    receiver=bridge55(dialogue,P,s,x,move,receiver,host)
    assert.ok(receiver,p.phase+' '+cmd.id)
    counts[stage]=(counts[stage]??0)+1
    if(receiver.blocked){
     assert.equal(receiver.a.count,0)
     assert.equal(receiver.voice.offer(receiver.a.view),null)
     blocked[stage]=(blocked[stage]??0)+1
    }else receiver.voice.skip()
    if(p.phase==='inboxOpening'){
     assert.equal(nextText(s).id,'05a')
     emit('inbox-open','MP','inboxOpening')
     emit('inbox-open','BD','silence')
     emit('inbox-open','KS','05a queued')
    }
   }else receiver=null
   while(nextText(s)){
    const t=nextText(s)
    assert.ok(!s.profile.read.includes(t.id))
    s=respond(s,'offer')
    if(t.id==='05b.K2'){
     s=respond(s,'next')
     assert.equal(nextText(s).at,1)
     emit('pause-05b-K2','KS','cursor 1')
     const snap=JSON.parse(JSON.stringify(snapshot6(s,host,receiver)))
     assert.equal(restore6(snap,{...host,revision:host.revision+1},P,p,dialogue),null)
     const reload=restore6(snap,host,P,path(await db.read()),dialogue)
     assert.deepEqual(reload.s,s)
     s=reload.s
     assert.ok(!s.profile.read.includes(t.id))
     emit('pause-05b-K2','BD','resume muted')
    }
    while(nextText(s)?.id===t.id)s=respond(s,'next')
    if(t.id==='05b.K2')emit('pause-05b-K2','KS','read')
   }
  }
  await drain(db,slot,run)
  return p
 }
 let p=path(await db.read())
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
 const root=await db.read()
 for(const reverse of [false,true]){
  const branch=memory(root),ticket=await store.preview(branch,slot)
  const enter=command(root,'enter'),back=command(root,'back')
  const actions=[()=>store.step(branch,enter,['commitKitchen',['enter']]),()=>store.confirm(branch,back,ticket,true)]
  for(const i of reverse?[1,0]:[0,1]){
   const win=i===Number(reverse)
   if(win)await actions[i]()
   else await assert.rejects(actions[i](),/STALE/)
   const now=await branch.read()
   assert.equal(now.revision,root.revision+1)
   assert.equal(path(now).phase,reverse?'room':'room2')
   mark('fork-free6','MP',win?'accepted':'stale',i?back:enter,now.revision,path(now).phase,null,win)
  }
 }
 assert.equal(Object.keys(blocked).length,4)
 return {trace,counts,blocked}
}
if(process.argv[1]?.endsWith('/joint6.mjs'))console.log(JSON.stringify(await joint()))
