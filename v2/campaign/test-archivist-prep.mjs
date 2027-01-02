import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {tenthWin} from './archivist-fixtures.mjs'
import {archivistDeal,archivistLoadout,archivistRoster} from './archivist-prep.mjs'
import {initial} from '../../docs/simulations/b8-campaign/length.mjs'
import {fightSeed} from '../live/opening-tactics.mjs'

for(const [i,name] of contracts.entries())test(name+' · independent party and preserved D5 deal after KPI',()=>{
 const done=tenthWin(i),win=p.kpiVictory(done),original=structuredClone(done)
 const {teams,hp}=p.archivistPlan(done)
 const n=10-win.down.length
 assert.equal(teams.length,n*(n-1)*(n-2)/6)
 assert.ok(teams.some(t=>!t.includes('aurora')&&!t.includes('hex')))
 assert.equal(p.archivistPlan({...done,phase:'prize10'}),null)
 assert.equal(p.previewArchivist(done,['ember','ember','volt']),null)
 assert.equal(p.previewArchivist(done,teams[0],{unknown:'g'}),null)
 assert.equal(p.archivistPlan({...done,claims:done.claims.slice(0,-1)}),null)
 const team=teams[0].slice().reverse(),preview=p.previewArchivist(done,team)
 assert.deepEqual(preview.team,team)
 assert.ok(!('hand' in preview)&&!('seed' in preview))
 assert.ok(!preview.active.some(c=>c.temporary))
 for(const t of teams){
  const gear=archivistLoadout(done,win,t)
  const {state,seed}=archivistDeal(done,gear)
  assert.equal(seed,fightSeed(47,11))
  assert.equal(state.heroes.maxBoss,[146,162,167][i])
  assert.equal(state.heroes.energy,5)
  assert.deepEqual(state.heroes.team.map(h=>h.hp),gear.life)
  const ref=initial({hp,seed},'Archivist',t,state.deck)
  assert.deepEqual(state.heroes.hand,ref.heroes.hand)
  assert.deepEqual(state.heroes.pile,ref.heroes.pile)
  assert.equal(state.rng,ref.rng)
  assert.ok(t.every(id=>!hp[id].down))
 }
 const down=[teams[0][0],teams[0][1]]
 const altered={...win,down:[...new Set([...win.down,...down])].slice(0,2)}
 const sample=structuredClone(done)
 for(const id of altered.down)Object.assign(sample.pool[Object.keys(hp).indexOf(id)],{hp:1,wound:true})
 const remaining=archivistRoster(sample,altered).teams
 assert.equal(remaining.length,56)
 assert.ok(remaining.every(t=>t.every(id=>!altered.down.includes(id))))
 assert.deepEqual(original,done)
 console.log(name,teams.length,'openings')
})
