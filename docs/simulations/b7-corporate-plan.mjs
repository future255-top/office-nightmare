import {decisions} from './b7-model-turn.mjs'
import {replayCorporateAttempts} from './b7-corporate-retry.mjs'
import {compareCorporate} from './b7-corporate-options.mjs'
import {signatureChoices} from './b7-corporate-signature.mjs'
import {compareRisk,protocolOptions} from './b7-corporate-tactics.mjs'
import {doorPlans} from './b7-corporate-door.mjs'

// Optional detailed view. All comparisons share one replay of the current
// attempt. A route is only a preview. confirmCorporateMove still takes one
// decision, then the player can request a fresh view with the new history.
const {turn}=decisions(replayCorporateAttempts,s=>({
 ...compareCorporate(s),signature:signatureChoices(s),risk:compareRisk(s),
 protocol:protocolOptions(s),door:doorPlans(s)
}))
export function corporatePlan(record){
 return {actions:[],covers:[],signature:null,risk:null,protocol:null,door:null,...turn(record)}
}
