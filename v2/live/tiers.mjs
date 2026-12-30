import assert from 'node:assert/strict'
import {companions,contributions} from '../../docs/simulations/a35-links.mjs'
import {pose,hit} from '../../docs/simulations/a35-action.mjs'
import {sample} from '../lab/a2/tracks.js'
import {action,rules,dealt} from './combat.mjs'
const ctx=rules(), base=dealt().s
let cases=0
for(const left of companions)for(const right of companions){
 if(left===right)continue
 for(const marks of [0,1,4,5]){
  const s={...base,charge:6,marks}
  const a=action(ctx,s,'!1')
  const count=contributions([left,'chronos',right],marks).length
  assert.equal(a.raw,14+4*count)
  assert.equal(a.power,count)
  assert.equal(a.at,hit)
  assert(!('contributors' in a||'links' in a||'allies' in a))
  for(const time of [.32,.8,1.3,1.8,2.1,2.48,2.61,3.16]){
   const p=pose(a,time),idle=sample(time+1.6)
   assert.deepEqual(p.aegis,idle.aegis)
   assert.deepEqual(p.ember,idle.ember)
   cases++
  }
 }
}
console.log(cases,'timing checks with interchangeable identity labels. Only the starting formation has live artwork.')
