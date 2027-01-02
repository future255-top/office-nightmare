import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {rooms,p} from './fixtures6.mjs'
import {data,validation} from './report5.mjs'
const read=(k,root=process.env.BD_DATA)=>JSON.parse(readFileSync(resolve(root,k+'.json')))
test('BD66 · control decks, complete roster, legal moves, repeat and timing bounds',()=>{
 const summary=read('validation6')
 assert.deepEqual(summary,JSON.parse(readFileSync(new URL('./validation6.json',import.meta.url))))
 const keys=new Set()
 for(const [i,room] of rooms().entries()){
  const {times,sample}=read('sample'+i)
  const base=sample.filter(t=>t.seed===47)
  assert.deepEqual(base.map(x=>x.roster),p.kitchenTeams(room))
  for(const seed of [40001,60001])assert.equal(sample.filter(x=>x.seed===seed).length,8)
  assert.equal(times.length,sample.reduce((n,x)=>n+x.steps,0))
  assert.ok(times.every(n=>Number.isFinite(n)&&n>=0))
  for(const x of sample){
   assert.ok(!keys.has(x.key))
   keys.add(x.key)
   assert.ok(x.seed!==70003&&x.minGap>=2&&x.team<=2&&x.boss<=4&&x.pairs<=1)
   assert.equal(x.repeatMeaning+x.repeatText+x.collisions,0)
  }
 }
 assert.equal(keys.size,300)
 assert.ok(summary.length.normal.bossGoal/summary.length.normal.fights>.9)
})
test('BD66 · BD55 checkouts, paired B01–02 and B03–06 frozen control',()=>{
 const old=read('old')
 assert.equal(old.length,216)
 assert.deepEqual(read('new'),old)
 assert.equal(old.flatMap(x=>x.duels).length,519)
 const d=data()
 assert.equal(d.length,240)
 assert.deepEqual(validation(d),read('validation5',resolve(process.env.BD_ROOT,'docs/content/combat-dialogues')))
})
