import {choiceAttempts} from './b7-choice-retry.mjs'
import {hallucinationOpening,startHallucination} from './b7-hallucination-entry.mjs'
import {hallucinationBattle,stepHallucinationFight} from './b7-hallucination.mjs'

export const rules='B7.8e/hallucination-attempts/model/1'

const {read,settle,rewards,preview}=choiceAttempts({rules,startEntry:startHallucination,
 battle:hallucinationBattle,openingFor:hallucinationOpening,advance:stepHallucinationFight,error:'Neplatná ôsma odmena'})
export {read as replayHallucinationAttempts,settle as settleHallucination,
 rewards as hallucinationRewardsAfterLoss,preview as previewHallucinationChange}
