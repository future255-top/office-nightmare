// End-to-end recovery smoke test using the D5 limit case. Run in a separate process.
import assert from 'node:assert/strict'
import {instrument,recorder} from './observe.mjs'
import {dialogueBridge} from './safe.mjs'
import {liveDialogue} from './memory.mjs'
let bridge,live,prior,restored=0,frames=0,spoken=0,attempts=0
const json=x=>JSON.parse(JSON.stringify(x))
const observer=recorder((config,frame,packet)=>{
 if(frame.seq===1){
  attempts++
  bridge=dialogueBridge(config,prior)
  live=liveDialogue(config,prior)
 }
 const expected=live.advance(frame)
 assert.equal(bridge.accept(packet),expected.length)
 assert.equal(bridge.accept(packet),0)
 const view={...frame,party:config.party}
 function resume(){
  bridge=dialogueBridge(config,prior,json(bridge.save()))
  assert.equal(bridge.status().fault,null)
  restored++
 }
 frames++
 if(frame.turn%7===0)resume()
 for(const line of expected){
  assert.deepEqual(bridge.next(view),line)
  spoken++
  resume()
 }
 assert.equal(bridge.next(view),null)
 assert.deepEqual(bridge.memory(),live.memory())
 if(frame.outcome!=='active')prior=bridge.memory()
})
const {campaign}=await instrument(process.argv[2],observer,true)()
observer.reset()
const x=campaign(50003,'elixir',false,'keeper',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
 rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy:'steady',powers:true,shield:12,sweep:false}})
observer.digest(x)
assert.equal(attempts,x.rows.length)
assert.ok(x.rows.some(r=>r.turns===193))
console.log(JSON.stringify({attempts,frames,spoken,restored,...observer.summary()}))
