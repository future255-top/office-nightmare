import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {profiles,adjust} from './profiles.mjs'
test('BD22 · every preference belongs to the boss and cannot replace a forced slot',()=>{
 const map=JSON.parse(readFileSync(new URL('behaviour.json',import.meta.url)))
 assert.equal(profiles.length,15)
 for(const x of map){
  const p=profiles.find(p=>p.boss===x.boss)
  assert.ok(x.alternatives[p.prefer]&&p.rigidity>0&&p.rigidity<1)
  for(const mode of ['voice','react','strong']){
   const rate=(o,c,last)=>adjust(p,mode,o,c,last,'X','blocked')
   assert.equal(rate([],0.2,'Y'),.2)
   assert.equal(rate([p.prefer],1,'Y'),1)
   assert.equal(rate([p.prefer],.2,'X'),.2)
   assert.ok(rate([p.prefer],.2,'Y')>.2)
  }
 }
})
