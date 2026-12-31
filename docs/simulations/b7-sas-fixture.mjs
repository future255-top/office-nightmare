import {queryLog,finish} from './b7-query-log.mjs'
import {rules} from './b7-sas-entry.mjs'

export function sasEntry(team=['aegis','chronos','volt'],reward={kind:'II',key:'d'}){
 return {rules,query:finish(queryLog(),'win'),team,reward}
}
