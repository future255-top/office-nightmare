// Seed 47. Three real endings from the same start of turn 11.
import {winInbox} from './b7-inbox-fixture.mjs'
import {rules as kitchenRules} from './b7-kitchen.mjs'
import {rules as entryRules} from './b7-dashboard-entry.mjs'

export function dashboardEntry(){
 const kitchen={rules:kitchenRules,inbox:winInbox(),team:['aegis','chronos','ember'],choice:{kind:'heal'}}
 return {rules:entryRules,kitchen}
}

export const toTurn11=[
 ['a','dax'],['w'],['h'],['end'],
 ['g'],['u','filter'],['end'],
 ['r'],['w'],['h'],['a','boss'],['end'],
 ['d','boss'],['v',0],['p','boss'],['end'],
 ['u','boss'],['r'],['h'],['a','boss'],['end'],
 ['d','boss'],['g'],['end'],
 ['r'],['a','boss'],['d','boss'],['h'],['end'],
 ['g'],['v',0],['end'],
 ['h'],['r'],['a','boss'],['u','boss'],['end'],
 ['v',2],['g'],['end']
]
export const endings={
 win:[['v',0],['d','boss'],['!2','boss'],['end']],
 loss:[['end']],
 draw:[['d','boss'],['v',0],['h'],['end'],['!0'],['d','boss'],['end']]
}
