import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {api,path as p,at,main} from './reference4.mjs'
import {confirmed} from './source5.mjs'
import {route,memory} from './route5.mjs'
import {dashboardAdvice} from './dashboard5.mjs'
import {journal,begin,nextText,respond} from './journal5.mjs'
import {storyAt,permitted} from './story5.mjs'
const {dashboardLines}=await main('v2/campaign/dashboard-lines.mjs')
test('KS53 · kryštály, priamy zásah, skutočný odraz, prehra a odmena',()=>{
 const {s}=route(1,'Elixir',()=>{},'dashboardOpening')
 let j=journal('test')
 function play(line){
  let a=s,n=0
  const db=memory(s),counts=new Set(),aim=new Set()
  for(const move of line){
   const f=p.currentDashboard(a)
   if(f.battle.outcome!=='active')break
   const v=dashboardAdvice(f)
   counts.add(v.status.targets.length)
   if(v.status.targets.includes(move[1]))aim.add(move[1])
   const x=confirmed(api,db,a,()=>p.commitDashboard(db,a,move))
   a=x.p;n++
   if(a.phase==='free4'){
    j=begin(j,n,x.event);storyAt(j,x)
    assert.equal(nextText(j).id,'07b')
    const line=nextText(j).lines[0].text
    assert.ok(!permitted(j,line))
    j=respond(respond(j,'offer'),'skip')
    assert.ok(permitted(j,line))
    break
   }
   if(x.event.drawn)return x.event
  }
  return {a,db,counts,aim}
 }
 const {a,db,counts,aim}=play(dashboardLines[1])
 assert.equal(aim.size,3);assert.equal(counts.size,3)
 assert.equal(a.claims.length,2)
 const paid=p.commitDashboardReward(db,a,p.dashboardRewards(a)[0])
 assert.equal(paid.claims.length,3)
 assert.equal(paid.phase,'dashboardDone')
 const lost=play(Array(30).fill(['end'])).a
 assert.equal(p.currentDashboard(lost).battle.outcome,'loss')
 assert.equal(dashboardAdvice(p.currentDashboard(lost)),null)
 // Reuse the pinned reflection fixture, without copying a foreign source file.
 const src=readFileSync(new URL(at('main','v2/campaign/test-dashboard-path.mjs')),'utf8')
 const draw=play(JSON.parse(src.split('real draw by reflection')[1].match(/const line=(\[.*\])/)[1]))
 assert.ok(draw.drawn);assert.equal(draw.attempt,0);assert.equal(draw.rescued.length,3)
})
