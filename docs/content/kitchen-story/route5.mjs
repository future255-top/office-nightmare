// Test-only inputs. Use only campaign commits and never expose the fixture lines to the tutor.
import {api,path as p,combat as b,contracts,hydraSteps,main} from './reference4.mjs'
import {confirmed} from './source5.mjs'
import assert from 'node:assert/strict'
export const {winLines,starters,memory}=await main('v2/campaign/inbox-fixtures.mjs')
const {dashboardLines}=await main('v2/campaign/dashboard-lines.mjs')
const {queryLines}=await main('v2/campaign/query-lines.mjs')
const {sasLines}=await main('v2/campaign/sas-lines.mjs')
const {sasAttempt}=await main('v2/campaign/sas-opening.mjs')
const {simulateSas}=await main('v2/campaign/sas-fixtures.mjs')
// Equivalent Keeper inputs from the approved KS47 replay.
const keeper=[
 'v d r h w end !2 a end r h v w p end u a end r h p v w end a u',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v a end r g d h end a h end',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v2 a end r g d h end w u'
]
export function route(i,first='Elixir',observe=()=>{},until='free6'){
 let s=null,seq=0
 const initial=p.startCampaign(undefined,contracts[i]),db=memory(initial)
 function step(perform,receipt){
  const before=s,x=confirmed(api,db,before,perform)
  assert.ok(x,first+' '+i+' '+s?.phase)
  s=x.p
  observe({...x,db,before,receipt,seq:++seq})
 }
 const result=()=>({db,s,seq})
 const write=value=>p.writeSave(db,value)?value:null
 step(()=>initial)
 step(()=>write(p.next(s)))
 step(()=>write(p.choose(s,first,47)))
 for(const stage of [1,2]){
  while(p.films.includes(s.phase))step(()=>write(p.next(s)))
  if(stage===2)step(()=>p.confirmOpening(db,s,null))
  for(const op of stage===1?[...hydraSteps,'d']:keeper[i].split(' ')){
   if(p.films.includes(s.phase))break
   const r=b.action(b.context(s.run),s.run.s,op.startsWith('v')?'v':op,Number(op[1]??0))
   assert.ok(r)
   step(()=>write(p.saveTurn(s,{...s.run,s:r.after})),r)
  }
  while(p.films.includes(s.phase))step(()=>write(p.next(s)))
  step(()=>write(p.commitReward(s,0,{kind:'II',key:stage===1?(i?'v':'a'):'C'})))
 }
 step(()=>p.confirmInbox(db,s,starters))
 if(until===s.phase)return result()
 for(const m of winLines[i])step(()=>p.commitInbox(db,s,m))
 assert.equal(s.phase,'free3')
 step(()=>p.commitKitchen(db,s,['enter']))
 assert.equal(p.kitchenTeams(s).length,20)
 if(until===s.phase)return result()
 step(()=>p.confirmDashboard(db,s))
 if(until===s.phase)return result()
 for(const m of dashboardLines[i])step(()=>p.commitDashboard(db,s,m))
 assert.equal(s.phase,'free4')
 step(()=>p.commitDashboardReward(db,s,p.dashboardRewards(s).find(x=>x.key==='h')))
 const q=queryLines[i]
 step(()=>p.confirmQuery(db,s,q.team))
 for(const m of q.line)step(()=>p.commitQuery(db,s,m))
 assert.equal(s.phase,'free5')
 step(()=>p.commitQueryReward(db,s,p.queryRewards(s)[0]))
 if(until===s.phase)return result()
 let {team,line}=sasLines[i]
 if(!p.previewSas(s,team)){
  assert.notEqual(first,'Elixir')
  for(const t of p.sasTeams(s)){
   const trial=simulateSas({...sasAttempt(s,p.previewSas(s,t)),difficulty:s.difficulty})
   if(trial.s.outcome==='win'){team=t;line=trial.line;break}
  }
 }
 step(()=>p.confirmSas(db,s,team))
 for(const m of line)step(()=>p.commitSas(db,s,m))
 assert.equal(s.phase,'free6')
 return result()
}
