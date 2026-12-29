import {createBattle,playCard} from '../../src/game/battle.js'
import {motionFor} from '../../src/game/battle-presentation.js'
export function encounter(){
 const before=createBattle({team:['aegis','chronos','ember'],bossId:'excel-hydra',seed:99})
 const action=playCard(before,'chrono-prepocet','boss')
 if(!action.ok)throw Error(action.error)
 const {state:after,events}=action
 const [cast,hit]=events.map(e=>motionFor(e,{before,after}))
 return {before,after,events,cast,hit}
}
