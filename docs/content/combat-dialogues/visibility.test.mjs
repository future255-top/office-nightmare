import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
test('BD21 · recorded decision inputs across all four ranks',()=>{
 const rows=Object.values(JSON.parse(readFileSync(new URL('visibility.json',import.meta.url))))
 assert.equal(rows.length,15)
 for(const x of rows){
  assert.ok(x.starts>0&&x.aimed>0&&x.priced>=x.starts)
  assert.ok(x.fields.every(f=>!/(hand|pile|deck|rng|strategy|future|nextDraw|seed|discard)$/i.test(f)))
 }
})
