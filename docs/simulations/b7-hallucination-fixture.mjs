import {auditorLog,finish} from './b7-auditor-log.mjs'
import {rules} from './b7-hallucination-entry.mjs'

export function hallucinationEntry(team=['aegis','nox','chronos'],reward={kind:'NEW',key:'A',replace:'g'}){
 return {rules,auditor:finish(auditorLog(),'win'),team,reward}
}
