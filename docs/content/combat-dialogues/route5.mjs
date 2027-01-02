// Test-only consumer of public B11 commits. No dependency copied into the package.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
export const version='c6bd011be48d781e6c62a2b661a81a288692c8c8'
export const stages=['Inbox','Dashboard','Query','Sas']
export async function dependencies(root){
 const url=pathToFileURL(resolve(root,'v2')+'/').href
 const [p,fixtures,...lines]=await Promise.all(['path','inbox-fixtures','dashboard-lines','query-lines','sas-lines']
   .map(name=>import(url+'campaign/'+name+'.mjs')))
 const {contracts}=await import(url+'live/contracts.mjs')
 return {p,...fixtures,contracts,...Object.assign({},...lines)}
}
export function route(api,i,on=()=>{}){
 const {p,through,memory,starters,winLines,dashboardLines,queryLines,sasLines}=api
 let s=through(i,'Elixir'),prior=s
 const db=memory(s),battles=[]
 function transition(value,phase){
  assert.ok(value,phase)
  assert.equal(value.phase,phase)
  assert.deepEqual(p.readSave(db),value)
  s=value
 }
 function play(stage,initial,line){
  const name=stages[stage-3],id=name.toLowerCase(),log=id+'Log'
  transition(initial,id+'Opening')
  const current=p['current'+name],commit=p['commit'+name]
  const start=s,frames=[current(s)]
  assert.equal(frames[0].last,null)
  on({stage,db,prior:s,state:s,before:null,after:frames[0],offset:0})
  for(const [j,move] of line.entries()){
   prior=s
   const next=commit(db,s,move)
   transition(next,j===line.length-1?'free'+stage:id)
   const frame=current(s)
   assert.deepEqual(frame.last.move,move)
   assert.deepEqual(s[log].events.slice(-1),[move])
   assert.equal(s[log].events.length,j+1)
   on({stage,db,prior,state:s,before:frames.at(-1),after:frame,offset:j+1})
   frames.push(frame)
  }
  assert.equal(frames.at(-1).battle.outcome,'win')
  battles.push({stage,start,frames,end:s})
 }
 function room(next,visit,heroes,teams){
  assert.equal(p.kitchenState(next).visit,visit)
  assert.equal(next.pool.length,heroes)
  const combos=p.kitchenTeams(next)
  assert.equal(combos.length,teams)
  assert.equal(new Set(combos.flat()).size,heroes)
  assert.equal(new Set(combos.map(c=>[...c].sort().join())).size,teams)
 }
 play(3,p.confirmInbox(db,s,starters),winLines[i])
 transition(p.commitKitchen(db,s,['enter']),'room')
 room(s,1,6,20)
 play(4,p.confirmDashboard(db,s),dashboardLines[i])
 transition(p.commitDashboardReward(db,s,p.dashboardRewards(s).find(x=>x.key==='h')),'dashboardDone')
 play(5,p.confirmQuery(db,s,queryLines[i].team),queryLines[i].line)
 transition(p.commitQueryReward(db,s,p.queryRewards(s)[0]),'queryDone')
 play(6,p.confirmSas(db,s,sasLines[i].team),sasLines[i].line)
 assert.equal(s.claims.length,4)
 const other=memory(s),second=p.commitKitchen(other,s,['enter'])
 assert.equal(second.phase,'room2')
 assert.deepEqual(p.readSave(other),second)
 room(second,2,9,84)
 assert.deepEqual(second.claims,s.claims)
 assert.equal(p.previewKitchenReturn(other),null)
 const preview=p.previewKitchenReturn(db)
 assert.deepEqual(preview.lost.victories,[4,5,6])
 assert.equal(p.confirmKitchenReturn(db,preview,false),null)
 assert.deepEqual(p.readSave(db),s)
 const back=p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true)
 assert.equal(back.phase,'room')
 assert.equal(back.claims.length,2)
 assert.equal(back.rescued.length,3)
 assert.equal(p.commitSas(db,prior,['end']),null)
 assert.deepEqual(p.readSave(db),back)
 return {contract:s.difficulty,battles,second,back}
}
export function sample(x){
 return x.battles.map(({stage,frames,start,end})=>({version,contract:x.contract,stage,phase:start.phase,
  attempt:frames[1].attempt,order:1,confirmed:true,move:frames[1].last.move,
  result:frames[1].battle.outcome,actions:frames.length-1,terminal:end.phase}))
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const a=await dependencies(process.argv[2])
 const suite=a.contracts.map((_,i)=>route(a,i))
 if(process.argv[3])suite.forEach((r,i)=>writeFileSync(resolve(process.argv[3],i+'.json'),JSON.stringify(r)))
 console.log(JSON.stringify(suite.map(sample),null,1))
}
