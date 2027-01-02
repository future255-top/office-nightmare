import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {bosses} from './roster.mjs'
import {styles,modes} from './variants.mjs'
const read=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const {commonRouteBoss,data}=read('contracts')
test('BD28 · three contracts, 15 bosses, no hidden substitution of missing attempts',()=>{
 assert.deepEqual(Object.values(data).map(d=>[d.hp,d.force]),[[90,85],[100,100],[103,105]])
 assert.equal(commonRouteBoss,1026)
 let runs=0
 for(const d of Object.values(data)){
  assert.equal(d.campaigns,168)
  assert.deepEqual(Object.keys(d.byBoss),bosses)
  assert.deepEqual(Object.keys(d.naturalByBoss),bosses)
  assert.equal(d.cleared,d.naturalByBoss.architect.wins)
  for(const key of Object.keys(d.natural))
   assert.equal(d.natural[key],Object.values(d.naturalByBoss).reduce((a,r)=>a+r[key],0))
  for(const mode of modes){
   const z=d.all[mode]
   runs+=z.n
   assert.equal(z.n,d.all.D5.n)
   for(const key of Object.keys(z))
    assert.equal(z[key],Object.values(d.byBoss).reduce((a,r)=>a+r[mode][key],0))
   for(const row of Object.values(d.byBoss)){
    assert.ok(row[mode].n>0&&row[mode].n===row.D5.n)
    assert.equal(row[mode].wins,row.D5.wins+row[mode].gained-row[mode].lost)
   }
  }
 }
 assert.equal(runs,12504)
})
test('BD25/28 · all eight style reports reconcile against the same cohort',()=>{
 const result=read('styles')
 assert.deepEqual(Object.keys(result),styles)
 for(const {all,winsByBoss} of Object.values(result)){
  assert.deepEqual(Object.keys(winsByBoss),bosses)
  for(const [i,name] of modes.entries()){
   assert.equal(all[name].n,210)
   assert.equal(all[name].wins,Object.values(winsByBoss).reduce((a,x)=>a+x[i],0))
  }
 }
})
