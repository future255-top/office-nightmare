// Seed 47, rest after the sixth win. Only Aegis lives at turn 15.
import {meetingEntry} from './b7-meeting-fixture.mjs'
export const endingEntry=()=>meetingEntry(['aegis','aurora','volt'])
export const toTurn15=[
 ['Aurora-0',1],['g'],['d'],['end'],
 ['Volt-2',1],['Aurora-2'],['d'],['end'],
 ['v',0],['Aurora-0',1],['Volt-1'],['end'],
 ['Volt-2',2],['Volt-0'],['Aurora-1'],['v',0],['end'],
 ['g'],['Aurora-0',0],['v',0],['end'],
 ['Volt-0'],['Volt-2',2],['Aurora-1'],['d'],['end'],
 ['g'],['Volt-1'],['end'],
 ['Volt-2',0],['Aurora-0',1],['d'],['Aurora-1'],['end'],
 ['g'],['v',0],['d'],['end'],
 ['Volt-2',1],['Aurora-2'],['Aurora-0',0],['end'],
 ['v',0],['Aurora-0',2],['Volt-0'],['end'],
 ['Volt-2',0],['Volt-0'],['d'],['end'],
 ['g'],['v',0],['d'],['end'],
 ['v',0],['d'],['g'],['end']
]
export const endings={win:[['d']],loss:[['end']],draw:[['!0'],['end']]}
