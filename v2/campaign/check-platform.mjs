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
const {thirdWin,memory}=await import(new URL('v2/campaign/inbox-fixtures.mjs',root))
const {dashboardLines}=await import(new URL('v2/campaign/dashboard-lines.mjs',root))
const {queryLines}=await import(new URL('v2/campaign/query-lines.mjs',root))
const {sasLines}=await import(new URL('v2/campaign/sas-lines.mjs',root))
const {meetingLines}=await import(new URL('v2/campaign/meeting-lines.mjs',root))
const {firewallLines}=await import(new URL('v2/campaign/firewall-lines.mjs',root))
const {archivistLines}=await import(new URL('v2/campaign/archivist-lines.mjs',root))
const {kpiLines}=await import(new URL('v2/campaign/kpi-lines.mjs',root))
const {auditorLines}=await import(new URL('v2/campaign/auditor-lines.mjs',root))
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
 const sas=sasLines[i]
 let sixth=p.confirmSas(db,paid,sas.team)
 assert.equal(p.sasEntry(sixth).battle.heroes.boss,[144,160,165][i])
 for(const move of sas.line){
  sixth=p.commitSas(db,sixth,move)
  assert.ok(sixth,JSON.stringify(move))
 }
 assert.equal(sixth.phase,'free6')
 assert.equal(p.sasVictory(p.readSave(db)).book.stage,6)
 assert.equal(sixth.claims.length,4)
 const separate=memory(sixth)
 const second=p.commitKitchen(separate,sixth,['enter'])
 assert.equal(second.phase,'room2')
 assert.equal(p.kitchenTeams(second).length,84)
 assert.equal(p.kitchenState(p.readSave(separate)).visit,2)
 assert.equal(p.previewKitchenReturn(separate),null)
 const meeting=meetingLines[i]
 const chosen=p.commitKitchen(separate,second,['team',meeting.team,{}])
 let seventh=p.confirmMeeting(separate,chosen)
 assert.equal(seventh.phase,'meetingOpening')
 for(const move of meeting.line){
  seventh=p.commitMeeting(separate,seventh,move)
  assert.ok(seventh,JSON.stringify(move))
 }
 assert.equal(seventh.phase,'free7')
 const offer=p.meetingRewards(seventh).find(c=>c.branch==='B'&&(i!==1||c.key==='h'))
 const final=p.commitMeetingReward(separate,seventh,offer)
 assert.equal(final.phase,'meetingDone')
 assert.equal(final.pool.length,10)
 assert.equal(p.meetingVictory(p.readSave(separate)).choice.branch,'B')
 const eighth=memory(final),fw=firewallLines[i]
 let current=p.confirmFirewall(eighth,final,fw.team)
 assert.equal(current.phase,'firewallOpening')
 for(const move of fw.line){
  current=p.commitFirewall(eighth,current,move)
  assert.ok(current,JSON.stringify(move))
 }
 assert.equal(current.phase,'prize8')
 const end=p.commitFirewallReward(eighth,current,p.firewallRewards(current)[0])
 assert.equal(end.phase,'firewallDone')
 assert.equal(p.firewallVictory(p.readSave(eighth)).book.stage,8)
 const audit=memory(end),a=auditorLines[i]
 let ninth=p.confirmAuditor(audit,end,a.team)
 for(const move of a.line){
  ninth=p.commitAuditor(audit,ninth,move)
  assert.ok(ninth,JSON.stringify(move))
 }
 assert.equal(ninth.phase,'auditorDone')
 assert.equal(p.auditorVictory(p.readSave(audit)).book.stage,9)
 const last=memory(ninth),third=p.commitKitchen(last,ninth,['enter'])
 assert.equal(third.phase,'room3')
 assert.equal(p.kpiPlan(third).teams.length,36)
 const k=kpiLines[i],ready=p.commitKitchen(last,third,['team',k.team,{}])
 let tenth=p.confirmKpi(last,ready)
 assert.equal(tenth.phase,'kpiOpening')
 for(const move of k.line){
  tenth=p.commitKpi(last,tenth,move)
  assert.ok(tenth,JSON.stringify(move))
  assert.deepEqual(p.readSave(last),tenth)
 }
 assert.equal(tenth.phase,'prize10')
 assert.equal(p.currentKpi(tenth).battle.auroraUsed,true)
 const tenthDone=p.commitKpiReward(last,tenth,p.kpiRewards(tenth)[0])
 assert.equal(p.kpiVictory(p.readSave(last)).book.stage,10)
 assert.equal(tenthDone.claims.length,7)
 const archive=memory(tenthDone),ar=archivistLines[i]
 let eleven=p.confirmArchivist(archive,tenthDone,ar.team),rests=0
 assert.equal(eleven.phase,'archivistOpening')
 for(const action of ar.line){
  const before=p.currentArchivist(eleven)
  if(before.battle.rest&&!before.battle.played.length){
   assert.equal(before.battle.seal,null)
   assert.equal(before.battle.broken,3)
   assert.equal(before.battle.heroes.hand.length,i===2?7:6)
   if(i===2){
    assert.equal(before.last.result.strike.name,'10b')
    assert.ok(before.last.result.fullBlocks>0)
   }
   rests++
  }
  eleven=p.commitArchivist(archive,eleven,action)
  assert.ok(eleven,JSON.stringify(action))
  assert.deepEqual(p.readSave(archive),eleven)
 }
 assert.equal(rests,1)
 assert.equal(eleven.phase,'prize11')
 const archivePaid=p.commitArchivistReward(archive,eleven,p.archivistRewards(eleven)[0])
 assert.equal(archivePaid.claims.length,8)
 assert.equal(p.archivistVictory(p.readSave(archive)).book.stage,11)
 const rewind=p.previewKitchenReturn(archive)
 assert.deepEqual(rewind.lost.victories,[10,11])
 assert.equal(p.confirmKitchenReturn(archive,rewind,true).phase,'room3')
 assert.equal(p.confirmKitchenReturn(last,p.previewKitchenReturn(last),true).phase,'room3')
 assert.equal(p.confirmKitchenReturn(audit,p.previewKitchenReturn(audit),true).phase,'room2')
 const preview=p.previewKitchenReturn(eighth)
 assert.deepEqual(preview.lost.victories,[7,8])
 assert.equal(p.confirmKitchenReturn(eighth,preview,true).phase,'room2')
 assert.equal(p.confirmKitchenReturn(separate,p.previewKitchenReturn(separate),true).phase,'room2')
 assert.deepEqual(p.previewKitchenReturn(db).lost.victories,[4,5,6])
 assert.equal(p.confirmKitchenReturn(db,p.previewKitchenReturn(db),true).phase,'room')
}
hooks.deregister()
console.log('Campaign settled the Archivist, specialized and returned to all three kitchens independently on 3 contracts with platform substitutes',...intercepted)
