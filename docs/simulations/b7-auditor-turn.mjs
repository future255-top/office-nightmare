import {decisions} from './b7-model-turn.mjs'
import {compareAuditor} from './b7-auditor-options.mjs'
import {replayAuditorAttempts} from './b7-auditor-retry.mjs'

const {turn,confirm}=decisions(replayAuditorAttempts,compareAuditor)
export {turn as auditorTurn,confirm as confirmAuditorMove}
