import {kitchenAttempts} from './b7-kitchen-retry.mjs'
import {corporateOpening,startCorporate} from './b7-corporate-entry.mjs'
import {corporateBattle,stepCorporateFight} from './b7-corporate.mjs'

export const rules='B7.9e/corporate-attempts/model/1'

const {read,settle,choices,preview}=kitchenAttempts({rules,startEntry:startCorporate,
 battle:corporateBattle,openingFor:corporateOpening,advance:stepCorporateFight})
export {read as replayCorporateAttempts,settle as settleCorporate,
 choices as corporateChoicesAfterLoss,preview as previewCorporateChange}
