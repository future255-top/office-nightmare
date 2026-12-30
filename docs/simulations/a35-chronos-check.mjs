// Audit only. Check both draft abilities that retained an older game slot.
import assert from 'node:assert/strict'
import {CARDS} from '../../v2/src/game/catalog.js'
import {action} from './a31-action.mjs'
import {charge} from './a31r-force.mjs'
import {scene,slot} from './a32-action.mjs'
import {ritual} from './a32-spell.mjs'
import {shot as sum,card} from './a33-action.mjs'
import {bind} from './a33-sum.mjs'
import {shot as echo,echoCard} from './a34-action.mjs'
import {castEcho} from './a34-spell.mjs'
import {examples} from './a35-action.mjs'
import {invoke} from './a35-spell.mjs'

const drafts=new Map([
 ['chrono-rez',charge],
 [slot.id,ritual],
 [card.id,bind],
 [echoCard.id,castEcho]
])
const client=CARDS.filter(c=>c.heroId==='chronos')
assert.equal(client.length,4)
assert.deepEqual(new Set(drafts.keys()),new Set(client.map(c=>c.id)))
assert.equal(new Set([...drafts.values(),invoke]).size,5)
for(const fn of [...drafts.values(),invoke])assert.equal(typeof fn,'function')
for(const rank of [1,2]){
 const a=action(rank),r=scene(rank),u=sum(rank),b=echo(rank,'vd')
 assert.equal(a.hits[0].source,'chrono-rez')
 assert.equal(a.hits[0].damage,6+2*rank)
 assert.equal(a.before.energy-a.after.energy,1)
 assert.deepEqual([r.net,r.refund,r.next],[rank,rank+1,3])
 assert.equal(u.raw,8+2*rank)
 assert.equal(u.before.energy-u.after.energy,2)
 assert.equal(b.before.energy-b.after.energy,2)
 assert.deepEqual([b.base,b.bonus,b.raw],[6+2*rank,5,11+2*rank])
}
for(const v of examples()){
 assert.equal(v.raw,14+4*v.links.length)
 assert.deepEqual(v.before.keys,v.after.keys)
 assert.equal(v.before.energy-v.after.energy,2)
 assert.equal(v.ready.points,6)
 assert.equal(v.next.plus,false)
}
console.log('PASS Chronos · 4 unique card slots, both ranks and 1 separate team ultimate')
