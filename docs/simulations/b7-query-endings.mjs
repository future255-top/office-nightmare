// Earned seed 47, with a choice of II for Ember after Dashboard.
// At the start of turn 19 only Aegis remains. All three endings are legal.
import {dashboardLog,finish} from './b7-dashboard-log.mjs'
import {rules} from './b7-query-entry.mjs'

export function queryEntry(){
 return {rules,dashboard:finish(dashboardLog(),'win'),team:['aegis','ember','aurora'],
  reward:{kind:'II',key:'h'}}
}
export const toTurn19=[
 ['g'],['d'],['Aurora-1'],['end'],
 ['g'],['v',2],['p'],['end'],
 ['v',2],['h'],['Aurora-0',2],['end'],
 ['d'],['g'],['w'],['end'],
 ['v',2],['Aurora-0',2],['h'],['end'],
 ['v',0],['g'],['p'],['end'],
 ['Aurora-0',0],['h'],['d'],['end'],
 ['Aurora-1'],['w'],['p'],['v',0],['end'],
 ['h'],['d'],['Aurora-0',1],['end'],
 ['Aurora-1'],['v',0],['d'],['w'],['end'],
 ['v',0],['Aurora-1'],['Aurora-2'],['end'],
 ['Aurora-2'],['v',2],['Aurora-0',2],['end'],
 ['d'],['Aurora-0',2],['g'],['end'],
 ['Aurora-2'],['g'],['end'],
 ['g'],['d'],['Aurora-1'],['end'],
 ['g'],['d'],['v',0],['end'],
 ['v',0],['d'],['g'],['end'],
 ['g'],['d'],['v',0],['end'],
]
export const endings={
 win:[['!0'],['d'],['v',0],['end'],['v',0],['d']],
 loss:[['end']],
 draw:[['g'],['v',0],['d'],['end'],['!0'],['v',0],['d'],['end']]
}
