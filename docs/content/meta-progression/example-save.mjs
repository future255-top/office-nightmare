// Standalone demonstration, no client, browser, network or disk writes.
import assert from 'node:assert/strict'
import {fresh,install} from './campaign.mjs'
import {memory,change} from './storage.mjs'
import {submit} from './autosave.mjs'
import {delivery,drain} from './delivery.mjs'
import {pack,importInto} from './transfer.mjs'

const db=memory()
const route=['elixir','oracle','hex','aurora','volt','nexus','nox']
const s=fresh('demo','Pracovný deň',route)
await change(db,0,root=>install(root,1,s))
const cmd={slot:1,run:'demo',id:'scene1',expected:1,kind:'scene',time:100,confirmed:true}
const step=state=>{
 state.story.seen.push('intro')
 state.story.phase='briefing'
 state.playedMs+=5000
 return {state,events:[{type:'secret',mode:'campaign',key:'demo/calendar',area:'menu',steps:['calendar','next','next']}]}
}
await submit(db,cmd,step,delivery)
const backup=pack(await db.read(),'full')
const other=memory()
await importInto(other,0,backup,delivery)
assert.ok((await submit(other,cmd,step,delivery)).duplicate)
const effects=await drain(other,1,'demo')
assert.deepEqual(effects[0].awards,['ACH-51'])
assert.deepEqual(await drain(other,1,'demo'),[])
console.log('OK · scene1, ACH-51, once')
