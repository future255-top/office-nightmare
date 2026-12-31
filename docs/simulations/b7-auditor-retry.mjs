import {choiceAttempts} from './b7-choice-retry.mjs'
import {auditorOpening,startAuditor} from './b7-auditor-entry.mjs'
import {auditorBattle,stepAuditorFight} from './b7-auditor.mjs'

export const rules='B7.7e/auditor-attempts/model/1'

const {read,settle,rewards,preview}=choiceAttempts({rules,startEntry:startAuditor,
 battle:auditorBattle,openingFor:auditorOpening,advance:stepAuditorFight,error:'Neplatná siedma odmena'})
export {read as replayAuditorAttempts,settle as settleAuditor,
 rewards as auditorRewardsAfterLoss,preview as previewAuditorChange}
