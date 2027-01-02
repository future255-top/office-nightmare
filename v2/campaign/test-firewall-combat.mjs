import test from 'node:test'
import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {seventhWin,simulateFirewall} from './firewall-fixtures.mjs'
import {firewallAttempt} from './firewall-opening.mjs'
import {firewallRules,replayFirewall} from '../live/firewall-rules.mjs'
import {duel} from '../../docs/simulations/b8-campaign/campaign15.mjs'
import {firewallHealth} from './firewall-opening.mjs'
import {contracts} from '../live/contracts.mjs'

test('336 D5 comparisons including delayed effects, follow-up, cooldown and replays',()=>{
 const {done}=seventhWin(1),win=p.meetingVictory(done),hp=firewallHealth(done,win)
 let wins=0,runs=0,variants=0,ports=0,shutdowns=0,redirected=0
 for(const team of p.firewallTeams(done))for(const seed0 of [47,40001,40002,60001]){
  const gear=p.previewFirewall(done,team),base={...done,run:{...done.run,seed:seed0}}
  const {battle,seed}=firewallAttempt(base,gear)
  const slots=battle.deck.map(({id,tier,branch})=>({id,tier,branch}))
  const ref=duel({hp,book:win.book,d2:true,d3:true,free:[]},8,team,slots,seed,'average','none',.75,null,false,'C2',{personal:true,light:true,fast:true,live:true,aid:'none'})
  const run=simulateFirewall({battle,seed,difficulty:done.difficulty})
  const {s,count}=run
  const msg=team.join()+' '+seed0
  assert.equal(ref.limit,false,msg)
  assert.notEqual(s.outcome,'active',msg)
  assert.deepEqual(run.history,ref.history,msg)
  assert.deepEqual(run.resolved,ref.resolved,msg)
  assert.equal(run.redirects,ref.redirect,msg)
  assert.deepEqual(s.heroes.team.map(t=>t.hp),ref.life,msg)
  assert.equal(count.turns,ref.turns,msg)
  assert.equal(s.outcome==='win',ref.win,msg)
  assert.equal(count.pairs,ref.pairs,msg)
  assert.equal(count.triples,ref.secret,msg)
  assert.equal(count.ult,ref.ult,msg)
  const replay=replayFirewall(battle,done.difficulty,seed,JSON.parse(JSON.stringify(run.line)))
  assert.equal(replay.turns,ref.turns,msg)
  assert.deepEqual(replay.battle,s,msg)
  runs++
  variants+=Number(ref.history.includes('8a'))
  ports+=Number(ref.history.includes('8b'))
  shutdowns+=Number(ref.history.includes('8c'))
  redirected+=ref.redirect
  wins+=Number(ref.win)
 }
 console.log({wins,runs,variants,ports,shutdowns,redirected})
 assert.equal(runs,336)
 assert.ok(variants>0&&ports>0&&shutdowns>0&&redirected>0)
})
test('Firewall shield, Karanténa, Otvorený port and Núdzové vypnutie use the quoted strike',()=>{
 const {done}=seventhWin(0)
 const team=['aegis','chronos','ember']
 const {battle,seed}=firewallAttempt(done,p.previewFirewall(done,team))
 const m=firewallRules(contracts[1],seed)
 function position(variant,protocol='shield',hp=79){
  const s=structuredClone(battle)
  delete s.redirect
  s.heroes.maxBoss=158
  s.heroes.boss=hp
  s.heroes.ward=protocol==='shield'?8:0
  Object.assign(s.opening,{boss:hp,before:hp,ward:s.heroes.ward,phase:hp<79?2:1,protocol})
  s.tactics={variant,targets:[0,1],openingHP:hp}
  return s
 }
 function strike(s){
  const quote=m.intent(s)
  const out=m.step(s,['end'])
  assert.deepEqual(out.result.strike,quote)
  return out
 }
 const a=position('8a')
 a.heroes.team[0].shield=4
 assert.equal(strike(a).result.strike.force,14)
 a.heroes.team[0].shield=5
 assert.equal(strike(a).result.strike.force,8)
 const b=position('8b')
 assert.deepEqual(strike(b).result.strike.forces,[8,8,0])
 b.heroes.ward=0
 assert.deepEqual(strike(b).result.strike.forces,[8,0,0])
 for(const [damage,heal,force] of [[11,8,10],[12,0,5]]){
  const s=position('8c','repair',78)
  s.heroes.boss-=damage
  const out=strike(s)
  assert.equal(out.result.healed,heal)
  assert.equal(out.result.strike.force,force)
  assert.equal(out.state.opening.phase,2)
  assert.notEqual(out.state.opening.protocol,'repair')
 }
 const s=position('','repair',78)
 s.heroes.boss-=8
 s.heroes.fire=[3]
 assert.equal(strike(s).result.healed,0)
 const weak=position('8a','attack',78)
 weak.opening.weak=true
 weak.weakPower=5
 assert.equal(strike(weak).result.strike.force,9)
 const lethal=position('','repair',3)
 lethal.heroes.fire=[4]
 assert.equal(m.step(lethal,['end']).result.strike,null)
})
