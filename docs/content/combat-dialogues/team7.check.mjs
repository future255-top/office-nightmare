import test from 'node:test'
import assert from 'node:assert/strict'
import {colleagues,team7,persistence7} from './team7.mjs'
import {gate} from './gate7.mjs'
import {audit} from './audit7.mjs'
import {combatCatalog} from './dialogue.mjs'
test('BD74 · individual voices, mobile and no repeated lines',()=>{
 const seen=new Set([...Object.values(gate).flat(),...Object.values(audit).flat(),...combatCatalog.flatMap(g=>g.lines.map(l=>l.text))])
 assert.equal(Object.keys(colleagues).length,10)
 assert.deepEqual(Object.keys(persistence7),Object.keys(colleagues))
 for(const line of [...Object.values(colleagues).flat(),...Object.values(persistence7)]){
  assert.ok(!seen.has(line)&&line.split(' ').length<=14&&line.length<=74,line)
  seen.add(line)
 }
})
for(const stage of [8,9])test('BD74 · identity follows deck owner or actual ultimate, all seats, B0'+stage,()=>{
 const ids=Object.keys(colleagues)
 for(const id of ids)for(let k=0;k<3;k++){
  const roster=[...new Set([id,'hex',...ids])].slice(0,3)
  const other=roster[1],absent=ids.find(t=>!roster.includes(t))
  roster.splice(k,0,roster.shift())
  const before={battle:{deck:[{owner:id,key:'s'}],heroes:{boss:80,team:roster.map(id=>({id,max:30,hp:30}))}}}
  const after=structuredClone(before)
  after.battle.outcome='active'
  after.battle.heroes.boss--
  const r={stage,before,after,move:['s']}
  assert.deepEqual(team7(r,other).map(l=>l.speaker),[id,other])
  assert.equal(team7(r,absent).length,1)
  r.move=['!'+k]
  assert.equal(team7(r)[0].speaker,id)
  after.battle.heroes.team.find(t=>t.id===other).hp=0
  assert.equal(team7(r,other).length,1)
  after.battle.heroes.team[k].hp=0
  assert.equal(team7(r).length,0)
  r.move=['unknown']
  assert.deepEqual(team7(r),[])
 }
})
