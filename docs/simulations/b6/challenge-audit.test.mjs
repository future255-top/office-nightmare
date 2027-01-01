import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {auditBoss,table} from './challenge-audit.mjs'
import {bossIds} from './fragments.mjs'
import {challengeCatalog} from './challenges.mjs'
for(const boss of bossIds)test('B6.QA1 · '+boss,()=>assert.equal(auditBoss(boss).length,3))
test('B6.QA1 · unique IDs, all entries documented',()=>{
 assert.equal(new Set(Object.values(challengeCatalog).flat().map(x=>x.id)).size,30)
 assert.equal(readFileSync(new URL('./VYZVY.md',import.meta.url),'utf8'),table())
})
