// Node 24 dependency smoke test only. Use the same replacements as build.cjs.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const root=new URL('../../',import.meta.url)
const platform=new URL('../live/platform.mjs',import.meta.url).href
const intercepted=new Set()
const hooks=registerHooks({resolve(id,ctx,next){
 if(id.startsWith('node:')&&ctx.parentURL?.startsWith(root.href)&&!ctx.parentURL.endsWith('/inbox-fixtures.mjs')){
  intercepted.add(id)
  return {shortCircuit:true,url:platform}
 }
 return next(id,ctx)
}})
const p=await import(new URL('v2/campaign/path.mjs',root))
const {thirdWin}=await import(new URL('v2/campaign/inbox-fixtures.mjs',root))
const {dashboardLines}=await import(new URL('v2/campaign/dashboard-lines.mjs',root))
const {queryLines}=await import(new URL('v2/campaign/query-lines.mjs',root))
for(let i=0;i<3;i++){
 const {db,won}=thirdWin(i)
 const room=p.commitKitchen(db,won,['enter'])
 assert.equal(room.phase,'room')
 const locked=p.confirmDashboard(db,room)
 assert.equal(locked.phase,'dashboardOpening')
 assert.equal(p.dashboardEntry(p.readSave(db)).battle.heroes.boss,[135,150,155][i])
 let s=locked
 for(const move of dashboardLines[i])s=p.commitDashboard(db,s,move)
 assert.equal(s.phase,'free4')
 const choice=p.dashboardRewards(s).find(x=>x.key==='h')
 const done=p.commitDashboardReward(db,s,choice)
 assert.equal(done.phase,'dashboardDone')
 assert.deepEqual(p.dashboardVictory(p.readSave(db)).choice,choice)
 assert.deepEqual(p.dashboardRewards(done),[])
 const {team,line}=queryLines[i]
 const query=p.confirmQuery(db,done,team)
 assert.equal(query.phase,'queryOpening')
 assert.equal(p.queryEntry(p.readSave(db)).battle.heroes.boss,[140,156,161][i])
 assert.equal(p.previewKitchenReturn(db).from,'queryOpening')
 let active=query
 for(const move of line){
  active=p.commitQuery(db,active,move)
  assert.ok(active,JSON.stringify(move))
 }
 assert.equal(active.phase,'free5')
 const paid=p.commitQueryReward(db,active,p.queryRewards(active)[0])
 assert.equal(paid.phase,'queryDone')
 assert.deepEqual(p.readSave(db),paid)
 assert.equal(p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true).phase,'room')
}
hooks.deregister()
console.log('Campaign settled Query Architect and returned to kitchen on 3 contracts with platform substitutes',...intercepted)
