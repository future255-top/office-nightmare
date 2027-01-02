import assert from 'node:assert/strict'
import {three} from './three5.mjs'
import {api,P,state,path,frame,memory,at,act,command,actions} from './exercise5.mjs'
import {empty} from './campaign.mjs'
import {pack,unpack} from './transfer.mjs'
const db=await three(6),initial=await db.read()
const phases=r=>[1,2,3].map(n=>path(r,n).phase)
assert.deepEqual(phases(initial),['inbox','free6','hydra'])
const t=await api.preview(db,2)
assert.deepEqual(t.plan.lost.victories,[4,5,6])
await api.confirm(db,command(initial,2),t,true)
const room=await db.read()
assert.equal(path(room,2).claims.length,2)
for(const action of actions(1,4))await act(db,action,2)
const restart=memory(unpack(empty(),pack(await db.read()),api.codecs))
const final=await restart.read()
assert.deepEqual(phases(final),['inbox','dashboardDone','hydra'])
for(const i of [0,2])assert.deepEqual(initial.slots[i],final.slots[i])
assert.deepEqual(final.profile,initial.profile)
assert.deepEqual(state(final,2).claims,state(initial,2).claims)
assert.equal(P.dashboardClaim(api.restore(state(final,2))).confirmed,'h')
console.log(JSON.stringify({phases:[initial,room,final].map(phases),unchanged:[1,3],
 claims:state(final,2).claims,active:path(final,2).claims.map(c=>c.key),profile:'unchanged'}))
