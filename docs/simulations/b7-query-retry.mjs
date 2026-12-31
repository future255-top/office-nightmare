import {choiceAttempts} from './b7-choice-retry.mjs'
import {queryOpening,startQuery} from './b7-query-entry.mjs'
import {queryBattle,stepQueryFight} from './b7-query.mjs'

export const rules='B7.4e/query-attempts/model/1'

const {read,settle,rewards,preview}=choiceAttempts({rules,startEntry:startQuery,
 battle:queryBattle,openingFor:queryOpening,advance:stepQueryFight,error:'Neplatná štvrtá odmena'})
export {read as replayQueryAttempts,settle as settleQuery,
 rewards as queryRewardsAfterLoss,preview as previewQueryChange}
