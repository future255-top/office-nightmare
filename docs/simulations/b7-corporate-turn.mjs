import {decisions} from './b7-model-turn.mjs'
import {compareCorporate} from './b7-corporate-options.mjs'
import {replayCorporateAttempts} from './b7-corporate-retry.mjs'

const {turn,confirm}=decisions(replayCorporateAttempts,compareCorporate)
export const corporateTurn=record=>({covers:[],actions:[],...turn(record)})
export {confirm as confirmCorporateMove}
