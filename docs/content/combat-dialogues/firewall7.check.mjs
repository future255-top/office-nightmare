import assert from 'node:assert/strict'
import test from 'node:test'
import {entry,load,firewallRules,firewallLines,frames} from './fixtures7.mjs'
import {firewall7,gateText} from './firewall7.mjs'
const base=load('base1')[8].base,team=['aegis','ember','elixir'],a=entry(8,base,team)
const m=firewallRules(a.difficulty,a.seed)
function position({start=78,direct=0,fire=0,phase=start<79?2:1,variant='8c',protocol='repair'}={}){
 const s=structuredClone(a.battle)
 delete s.redirect
 Object.assign(s.heroes,{boss:start-direct,ward:0,fire:fire?[fire]:[]})
 Object.assign(s.opening,{boss:start,before:start,ward:0,phase,protocol})
 s.tactics={variant,targets:[0,1],openingHP:start}
 const announcement=m.intent(s),move=['end']
 const step=m.step(s,move),next=m.advance(s,step).state
 const before={battle:s,announcement},after={battle:next,announcement:m.intent(next),last:{move,result:step.result}}
 return {before,after,event:firewall7({before,after,move})}
}
test('BD71 · repair 11/12/13 and exact threshold with a verified burn dose',()=>{
 for(const n of [11,12,13]){
  const {event:e}=position({direct:n})
  assert.equal(e.repair,n<12?'fixed':'interrupted')
  assert.equal(e.healed,n<12?8:0)
  assert.ok(gateText(e,2))
 }
 const {event,before}=position({direct:8,fire:3})
 assert.equal(before.announcement.remaining,4)
 assert.equal(event.tick,4) // Ember passive
 assert.equal(event.cue,'interrupted')
 const lethal=position({start:3,fire:4}).event
 assert.ok(lethal.cancelled&&!lethal.attack&&!lethal.repair)
})
test('BD71 · strict half, phase stays locked when repair heals back above half',()=>{
 assert.equal(position({start:79,protocol:'attack',variant:''}).event.phase,1)
 const {event:e}=position({start:79,direct:1,protocol:'attack',variant:''})
 assert.equal(e.phase,2)
 assert.ok(e.transition)
 const {event,after}=position()
 assert.equal(after.battle.heroes.boss,86)
 assert.equal(event.phase,2)
})
test('BD71 · actual 33-turn line, no repair call on preview or card',()=>{
 const line=firewallLines[1].line,states=frames(a,line)
 const events=states.map((after,j)=>firewall7({after,before:states[j-1],move:line[j-1]}))
 assert.equal(events.at(-1).turn,33)
 assert.equal(events.at(-1).outcome,'win')
 assert.ok(events.every(e=>!e.repair||e.attack))
 assert.ok(events.filter(e=>e.attack).length>=32)
})
