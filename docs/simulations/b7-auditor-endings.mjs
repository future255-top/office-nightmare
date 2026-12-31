// Seed 47, seventh reward on Aegis. At turn 21 she survives with 1 HP.
import {auditorEntry} from './b7-auditor-fixture.mjs'
export const endingEntry=()=>auditorEntry(['aegis','elixir','ember'])
export const toTurn21=[
 ['h'],['x'],['end'],
 ['p'],['g'],['l',1],['end'],
 ['x'],['l',0],['w'],['end'],
 ['l',0],['p'],['d'],['v',0],['end'],
 ['w'],['x'],['end'],
 ['v',0],['l',0],['p'],['d'],['end'],
 ['v',0],['t',0],['d'],['end'],
 ['g'],['l',1],['v',0],['end'],
 ['v',0],['d'],['l',1],['end'],
 ['g'],['v',0],['l',0],['end'],
 ['t',0],['v',0],['d'],['end'],
 ['d'],['l',0],['t',0],['end'],
 ['d'],['l',1],['v',0],['end'],
 ['v',0],['g'],['d'],['end'],
 ['d'],['l',1],['t',0],['end'],
 ['g'],['v',0],['d'],['end'],
 ['d'],['g'],['v',0],['end'],
 ['d'],['g'],['v',0],['end'],
 ['d'],['g'],['v',0],['end'],
 ['d'],['v',0],['g'],['end']
]
export const endings={win:[['g'],['v',0],['d']],loss:[['end']],draw:[['v',0],['!0'],['end']]}
