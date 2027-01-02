// Text replay with read-only dependencies, without playing the campaign again.
import {readFileSync} from 'node:fs'
import {report} from './demo5.mjs'
import assert from 'node:assert/strict'
const rows=JSON.parse(readFileSync(new URL('routes6.json',import.meta.url)))
const [direct,other]=rows.filter(r=>r.sample)
function show(label,reading){
 console.log('\n'+label)
 for(const t of reading)console.log(t.id+' · '+t.lines.join(' '))
 console.log(report(reading))
}
for(const row of [direct,other]){
 assert.ok(row.sample.find(t=>t.id==='FREE-'+row.last.toLowerCase()))
 show('Prvá záchrana '+row.first+' · posledná '+row.last,row.sample)
}
assert.equal(direct.repeat,'skipped')
console.log('Opakovaná hra · výučba už prečítaná, príbeh preskočený, odmena potvrdená.')
show('Po návrate a ďalšej výhre · pôvodná III-B',direct.returned)
assert.ok(!direct.returned.some(t=>t.id==='branch7'||t.id==='11a'))
