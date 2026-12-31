import {meetingLog,finish} from './b7-meeting-log.mjs'
import {rules} from './b7-auditor-entry.mjs'

export function auditorEntry(team=['aegis','nox','chronos'],reward={kind:'II',key:'v'}){
 return {rules,meeting:finish(meetingLog(),'win'),team,reward}
}
