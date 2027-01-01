import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('timing-4.json',import.meta.url)))
test('BD33 · compare three policies on the same client receipts',()=>{
 for(const r of Object.values(data)){
  assert.equal(r.all.n,518)
  assert.equal(r.short.n+r.normal.n+r.long.n,r.all.n)
  assert.equal(r.normal.n,258)
 }
 const {normal,long}=data.salient
 assert.ok(normal.boss>=normal.n*3&&normal.boss<=normal.n*4)
 assert.ok(normal.hero>=normal.n&&normal.hero<=normal.n*2)
 assert.ok(normal.pair>0&&normal.pair/normal.n<.03)
 assert.equal(long.n,long.secondHalf)
})
