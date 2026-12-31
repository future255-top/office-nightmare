import test from 'node:test'
import assert from 'node:assert/strict'
import {inboxLog,winInbox} from './b7-inbox-fixture.mjs'
import {prepareDashboard} from './b7-dashboard-entry.mjs'
import {dashboardBattle,stepDashboardCard} from './b7-dashboard.mjs'
import {previewDashboard,dashboardTargets} from './b7-dashboard-preview.mjs'

const opening=(who='Elixir',team=['aegis','chronos','ember'])=>
 dashboardBattle(prepareDashboard(winInbox(inboxLog(who))).start(team,{kind:'heal'}))
const cast=(s,...move)=>stepDashboardCard(s,move).state

test('B7.3b1 · previews never mutate the paid hand or expose the upcoming draw',()=>{
 const s=opening(),before=structuredClone(s)
 const options=dashboardTargets(s,'a')
 assert.deepEqual(options.map(x=>[x.move[1],x.boss,x.ward,x.intent.force,x.energy,x.charge]),
  [['boss',144,0,20,3,1],['filter',150,2,14,3,1],['dax',150,2,20,3,1]])
 for(const key of ['pile','deck','rng','state','hand','economy'])assert.ok(!(key in options[0]))
 options[0].intent.target.pop()
 options[0].crystals.filter=0
 options[0].team[0].hp=0
 options[0].hits[0].lost=90
 assert.deepEqual(s,before)
 assert.equal(dashboardTargets(s,'a')[0].hits[0].lost,6)
})

test('B7.3b1 · expired targets disappear and a preview can never pay for a later cast',()=>{
 const s=opening()
 const old=dashboardTargets(s,'d')[1]
 const next=cast(s,'a','filter')
 assert.deepEqual(dashboardTargets(next,'d').map(x=>x.move[1]),['boss','dax'])
 assert.throws(()=>stepDashboardCard(next,old.move))
 assert.deepEqual(dashboardTargets(next,'a'),[])
 const spent=cast(cast(next,'h'),'w')
 assert.equal(spent.heroes.energy,0)
 for(const key of ['d','!1','!2','unknown',null])assert.deepEqual(dashboardTargets(spent,key),[])
})

test('B7.3b1 · passive damage, pierce and stopped chains have distinct hit reports',()=>{
 const hex=opening('Hex',['aegis','elixir','hex'])
 const curse=previewDashboard(hex,['Hex-0','filter'])
 assert.deepEqual(curse.hits.map(x=>[x.target,x.lost]),[['filter',4],['boss',1]])
 const nox=opening('Nox',['aegis','chronos','nox'])
 assert.deepEqual(dashboardTargets(nox,'Nox-1')[0].hits.map(h=>[h.blocked,h.lost]),[[4,2],[0,8]])
 const volt=opening('Volt',['aegis','chronos','volt'])
 const chain=dashboardTargets(volt,'Volt-1')[1]
 assert.deepEqual(chain.hits.map(x=>x.lost),[4,4])
 assert.equal(chain.boss,150)
})

test('B7.3b1 · shields and weakening can be previewed without offering an enemy choice',()=>{
 const s=opening('Hex',['aegis','elixir','hex'])
 for(const key of ['l','Hex-1','!0','!1'])assert.deepEqual(dashboardTargets(s,key),[])
 assert.equal(previewDashboard(s,['l',1]).team[1].shield,7)
 assert.equal(previewDashboard(s,['Hex-1']).intent.force,17)
 assert.throws(()=>previewDashboard(s,['l','dax']))
 assert.throws(()=>previewDashboard(s,['Hex-1','boss']))
})
