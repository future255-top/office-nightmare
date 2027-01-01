import {dashboardRules} from './dashboard-rules.mjs'
import {replayEncounter} from './encounter-combat.mjs'

// A target is part of the confirmed action, including on an attacking
// ultimate. The player may always ignore a crystal and attack the boss.
export function replayDashboard(battle,difficulty,seed,moves,aid='none'){
 const model=dashboardRules(difficulty,seed)
 const options=(s,plan)=>({moves:plan?[...model.moves(s),['end']]:[]})
 return replayEncounter(4,model,options,battle,moves,aid)
}
