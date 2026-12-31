import {choiceAttempts} from './b7-choice-retry.mjs'
import {sasOpening,startSas} from './b7-sas-entry.mjs'
import {sasBattle,stepSasFight} from './b7-sas.mjs'

export const rules='B7.5e/sas-attempts/model/1'

const {read,settle,rewards,preview}=choiceAttempts({rules,startEntry:startSas,
 battle:sasBattle,openingFor:sasOpening,advance:stepSasFight,error:'Neplatná piata odmena'})
export {read as replaySasAttempts,settle as settleSas,
 rewards as sasRewardsAfterLoss,preview as previewSasChange}
