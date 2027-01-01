import test from 'node:test'
import assert from 'node:assert/strict'
import {prototype} from './prototypes.mjs'
import {initial} from './length.mjs'
import {cards} from '../b2-cards.mjs'
import {initialHealth} from '../b5/recovery.mjs'
const slots=cards.filter(c=>c.kind==='base').map(c=>({id:c.id,tier:'I'}))
function setup(protocol,hp=110){
 for(let seed=1;seed<128;seed++){
  const m=prototype('Firewall',seed)
  const s=initial({hp:initialHealth(),seed:47},'Firewall',['aegis','ember','chronos'],slots)
  s.opening.before=s.heroes.boss=s.opening.boss=hp
  const n=m.startProtocols(s)
  if(m.intent(n).protocol===protocol)return [m,n]
 }
 throw Error(protocol)
}
test('shield and attack use phase values with strict half threshold',()=>{
 for(const [hp,ward,extra] of [[79,8,3],[78,11,5]]){
  const [m,s]=setup('shield',hp),[a,t]=setup('attack',hp)
  assert.equal(s.heroes.ward,ward)
  assert.equal(t.heroes.ward,0)
  assert.equal(a.intent(t).force,15+extra)
  assert.equal(m.intent(s).force,15)
 }
})
test('repair counts HP lost and fire, no overheal or revival',()=>{
 for(const [hp,loss,tick,gain] of [[110,11,0,8],[110,12,0,0],[110,8,4,0],[156,0,0,2],[4,0,4,0]]){
  const [m,s]=setup('repair',hp)
  s.heroes.boss-=loss
  if(tick)s.heroes.fire=[tick-1]
  assert.equal(m.intent(s).remaining,Math.max(0,12-loss))
  const {state,result}=m.step(s,['end'])
  assert.equal(result.healed??0,gain)
  assert.equal(state.heroes.boss,hp-loss-tick+gain)
 }
})
test('phase two stays locked after healing and never repeats',()=>{
 for(const id of ['shield','attack','repair']){
  const [m,s]=setup(id,78)
  const n=m.step(s,['end']).state
  assert.equal(m.intent(n).phase,2)
  assert.notEqual(m.intent(n).protocol,id)
 }
})
test('announcement holds until the strike even if damage crosses the threshold',()=>{
 const [m,s]=setup('attack',80)
 s.heroes.boss=70
 assert.equal(m.intent(s).phase,1)
 const {state,result}=m.step(s,['end'])
 assert.equal(result.strike.protocol,'attack')
 assert.equal(m.intent(state).phase,2)
 assert.notEqual(m.intent(state).protocol,'attack')
})
