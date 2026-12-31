import {decisions} from './b7-model-turn.mjs'
import {compareHallucination} from './b7-hallucination-options.mjs'
import {replayHallucinationAttempts} from './b7-hallucination-retry.mjs'

const {turn,confirm}=decisions(replayHallucinationAttempts,compareHallucination)
export const hallucinationTurn=record=>({puzzle:null,...turn(record)})
export {confirm as confirmHallucinationMove}
