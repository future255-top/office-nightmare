import test from 'node:test'
import assert from 'node:assert/strict'
import {firewallFirst,replayFirewall} from '../live/firewall-rules.mjs'
import {encounterDeal} from './encounter-deal.mjs'
import {inventory,initialBook} from './progression.mjs'
import {roster} from '../../docs/simulations/k29-injury.mjs'

test('Chronos B grants energy only for an eligible prior hero, Ember B lights the next dose',()=>{
 const difficulty='Pracovný deň',team=['aegis','chronos','ember']
 const p={route:[],rescued:[],difficulty,pool:roster(),run:{seed:47}}
 const book=initialBook()
 const active=team.flatMap(id=>inventory(book,id)).map(c=>['h','a'].includes(c.key)?{...c,tier:'III',branch:'B'}:c)
 const {state,seed}=encounterDeal(p,{team,active},{stage:8,maximum:158,drawIndex:11})
 const {battle}=firewallFirst(state,difficulty,seed)
 const h=battle.heroes
 h.hand=['d','a','h','u','w']
 h.pile=active.map(c=>c.key).filter(k=>!h.hand.includes(k))
 const play=(...moves)=>replayFirewall(battle,difficulty,seed,moves.map(k=>[k])).battle.heroes
 assert.ok(!play('a').round.resonance)
 assert.ok(play('d','a').round.resonance)
 const ember=play('a','h')
 assert.ok(ember.round.chainFire)
 assert.ok(ember.fire.includes(5))
 assert.deepEqual(h.fire,[])
 assert.equal(h.energy,5)
})
