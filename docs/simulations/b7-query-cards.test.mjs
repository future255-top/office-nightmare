import test from 'node:test'
import assert from 'node:assert/strict'
import {queryBattle,queryIntent,stepQueryCard,replayQuery,rules} from './b7-query.mjs'
import {startQuery} from './b7-query-entry.mjs'
import {reserveEntry} from './b7-query-fixture.mjs'

const start=name=>queryBattle(startQuery(reserveEntry(name)))
const cast=(s,...move)=>stepQueryCard(s,move).state
const hp=s=>s.heroes.team.map(h=>h.hp)
const reload=x=>JSON.parse(JSON.stringify(x))

test('B7.4b · Oracle puts one other card last, draws twice and triggers once',()=>{
 const s=start('Oracle'),before=reload(s)
 const a=cast(s,'Oracle-3','h')
 assert.deepEqual(a.heroes.hand,['r','Oracle-1','u',...s.heroes.pile.slice(0,2)])
 assert.deepEqual(a.heroes.pile,s.heroes.pile.slice(2).concat('h'))
 assert.deepEqual([a.heroes.team[2].shield,a.heroes.energy,a.heroes.charge],[2,3,1])
 assert.deepEqual(cast(a,'Oracle-1').actionLoss,[0,7])
 for(const bad of [[],[0],['Oracle-3'],[s.heroes.pile[0]],['h','u']])assert.throws(()=>cast(s,'Oracle-3',...bad))
 assert.deepEqual(s,before)
})

test('B7.4b · Hex extends an active curse only, without reapplying the passive',()=>{
 const s=start('Hex')
 assert.throws(()=>cast(s,'Hex-3'),/kliatbu/)
 const marked=cast(s,'Hex-0'),more=cast(marked,'Hex-3')
 assert.deepEqual([marked.heroes.curseUntil,more.heroes.curseUntil,more.actionLoss],[2,3,[5,5]])
 assert.equal(more.heroes.boss,146)
})

test('B7.4b · Volt requires an adjacent play for refund, second cast triggers once either way',()=>{
 const s=cast(start('Volt'),'Volt-0')
 const fast=cast(s,'Volt-3'),other=cast(cast(s,'h'),'Volt-3')
 assert.deepEqual([fast.heroes.energy,fast.heroes.charge,fast.actionLoss],[3,2,[7,7]])
 assert.deepEqual([other.heroes.energy,other.actionLoss],[0,[7,0,7]])
})

test('B7.4b · Nox doubles base damage on zero after payment, never the passive',()=>{
 const s=start('Nox')
 assert.deepEqual(cast(s,'Nox-3').actionLoss,[7])
 const a=cast(cast(cast(s,'Nox-0'),'h'),'Nox-3')
 assert.deepEqual(a.actionLoss,[7,0,10])
 const discounted=structuredClone(s)
 discounted.heroes.energy=1
 discounted.heroes.round.discount='Nox-3'
 assert.deepEqual(cast(discounted,'Nox-3').actionLoss,[7])
})

test('B7.4b · Nexus chooses the most missing HP in another living slot, ties in party order',()=>{
 const s=start('Nexus')
 s.heroes.team.forEach((h,i)=>h.hp=h.max-[8,8,7][i])
 const a=cast(s,'Nexus-3',2)
 assert.deepEqual(hp(a),hp(s).map((n,i)=>n+(i===1?0:6)))
 s.heroes.team[0].hp=0
 assert.throws(()=>cast(s,'Nexus-3',0))
 assert.deepEqual(hp(cast(s,'Nexus-3',2)),hp(s).map((n,i)=>n+(i?6:0)))
})

test('B7.4b · Aurora heals strictly below half, never revives or changes announced targets',()=>{
 const s=start('Aurora')
 assert.deepEqual(cast(s,'Aurora-3').actionLoss,[0])
 s.heroes.team.forEach((h,i)=>h.hp=[0,14,16][i])
 const a=cast(s,'Aurora-3')
 assert.deepEqual(hp(a),[0,14,22])
 assert.deepEqual(queryIntent(a).target,queryIntent(s).target)
})

test('B7.4b · one loss per decision, including ultimate, detonation, burn and last-energy hit',()=>{
 const s=start('Hex')
 const a=cast(cast(s,'h'),'u')
 assert.deepEqual(a.actionLoss,[0,20])
 const ready=structuredClone(s)
 ready.heroes.charge=6
 assert.deepEqual(cast(cast(ready,'Hex-0'),'!2').actionLoss,[5,12])
})

test('B7.4b · logged paid swap replays at every offset, no forged loss list or response',()=>{
 const entry=reserveEntry('Hex'),moves=[['Hex-0'],['Hex-3'],['u']]
 const log={rules,entry,moves}
 const {initial,steps,final}=replayQuery(log)
 for(let n=0;n<=moves.length;n++){
  const saved=replayQuery(reload({...log,moves:moves.slice(0,n)})).final
  assert.deepEqual(saved,n?steps[n-1].state:initial)
  assert.deepEqual(moves.slice(n).reduce((s,m)=>cast(s,...m),saved),final)
 }
 for(const change of [{rules:'x'},{actionLoss:[]},{moves:[['end']]},{moves:[['Hex-0'],['Hex-0']]}])
  assert.throws(()=>replayQuery({...log,...change}))
})
