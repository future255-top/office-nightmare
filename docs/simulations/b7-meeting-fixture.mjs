import {sasLog,finish} from './b7-sas-log.mjs'
import {rules as kitchenRules} from './b7-second-kitchen.mjs'
import {rules} from './b7-meeting-entry.mjs'

export function meetingEntry(team=['aegis','nexus','volt'],choice={kind:'heal'}){
 return {rules,kitchen:{rules:kitchenRules,sas:finish(sasLog(),'win'),team,choice}}
}
