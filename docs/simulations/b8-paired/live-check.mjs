import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
import * as campaign from '../../../v2/campaign/path.mjs'
import * as hydraModel from '../b4/v21/hydra.mjs'
import * as keeperModel from '../b4/v21/keeper.mjs'
import {recordTurns} from '../b4-turns.mjs'
import {checkHydra} from '../b7-hydra-check.mjs'
import {checkKeeper} from '../b7-keeper-fight-check.mjs'
import {rules} from '../b7-keeper.mjs'

// Start v21 independently. Reuse decisions only, never the simulator's
// post-Hydra HP, lineup index, draw pile, active spell keys or boss target.
export function verifyLive(record){
 assert.equal(record?.rules,rules)
 const {hydra,team,reward}=record.entry
 assert.equal(hydra.rescue,'elixir')
 assert.equal(checkHydra(hydra,hydraModel).outcome,'win')
 const choice=campaign.choose(campaign.next(campaign.fresh()),'Elixir',hydra.seed)
 const start=campaign.next(campaign.next(choice))
 assert.equal(start.phase,'hydra')
 const {final}=recordTurns(start.run,hydra.moves)
 let prize=campaign.saveTurn(start,{...start.run,s:final})
 for(const step of ['03b','free1','map','03c']){
  assert.equal(prize.phase,step)
  prize=campaign.next(prize)
 }
 assert.equal(prize.phase,'prize1')
 const slot=campaign.teams(prize).find(i=>same(campaign.partyFor(prize,i).map(name=>name.toLowerCase()),team))
 assert.notEqual(slot,undefined,'Unavailable v21 team')
 const game=campaign.next(campaign.commitReward(prize,slot,reward))
 assert.equal(game.phase,'keeper')
 assert.ok(campaign.ready(game))
 // v21 writes replace as undefined on II. Compare the persisted shape.
 assert.deepEqual(JSON.parse(JSON.stringify(game.claims)),[reward])
 // checkKeeper maps active spells back to physical slots for v21 and
 // compares each B7 action, including the response and terminal result.
 const {outcome,heroes}=checkKeeper(game.run,record,keeperModel)
 return {outcome,turns:heroes.turn,life:heroes.team.map(h=>h.hp),actions:record.moves.length}
}
