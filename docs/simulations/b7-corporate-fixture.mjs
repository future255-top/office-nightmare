import {hallucinationLog,finish} from './b7-hallucination-log.mjs'
import {rules as kitchenRules} from './b7-third-kitchen.mjs'
import {rules} from './b7-corporate-entry.mjs'

export function corporateEntry(team=['aegis','oracle','volt'],choice={kind:'heal'}){
 return {rules,kitchen:{rules:kitchenRules,hallucination:finish(hallucinationLog(),'win'),team,choice}}
}
