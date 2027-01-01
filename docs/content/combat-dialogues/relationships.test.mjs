import test from 'node:test'
import assert from 'node:assert/strict'
import {relationships,allowPair} from './relationships.mjs'
import {heroes} from './roster.mjs'
test('BD15 · 45 different bonds and warning styles, no jokes during danger',()=>{
 assert.equal(relationships.length,45)
 for(const key of ['bond','cooperation','warning','combo'])assert.equal(new Set(relationships.map(r=>r[key])).size,45)
 for(const [i,a] of heroes.entries())for(const b of heroes.slice(i+1)){
  const r=relationships.find(x=>[x.first,x.last].includes(a)&&[x.first,x.last].includes(b))
  assert.ok(r.teasing&&r.humour>0&&r.humour<=3)
  const ctx={turn:3,phase:1,alive:[a,b,heroes.find(x=>x!==a&&x!==b)]}
  assert.ok(allowPair(ctx,[],r))
  for(const type of ['down','saved','danger','criticalHero','triple'])assert.ok(!allowPair(ctx,[{type}],r))
  assert.ok(!allowPair({...ctx,alive:[a,b]},[],r))
 }
})
