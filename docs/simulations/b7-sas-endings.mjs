// Paid campaign on seed 47. At the start of turn 23 only Aegis lives.
import {sasEntry} from './b7-sas-fixture.mjs'

export const endingEntry=()=>sasEntry(['oracle','elixir','aegis'])
export const toTurn23=[
 ['l',1],['v',1],['t',2],['end'],
 ['Oracle-0',1],['t',2],['d','boss'],['end'],
 ['t',0],['v',1],['end'],
 ['Oracle-2'],['Oracle-0',0],['d','boss'],['end'],
 ['l',2],['g'],['d','boss'],['end'],
 ['v',2],['Oracle-0',1],['t',0],['end'],
 ['d','boss'],['x','boss'],['l',1],['end'],
 ['l',0],['Oracle-1','boss'],['Oracle-0',1],['end'],
 ['g'],['t',0],['end'],
 ['Oracle-1','boss'],['v',0],['x','boss'],['end'],
 ['Oracle-2'],['g'],['end'],
 ['g'],['v',2],['d','boss'],['end'],
 ['d','boss'],['Oracle-1','boss'],['Oracle-0',0],['v',0],['end'],
 ['v',2],['d','boss'],['g'],['end'],
 ['Oracle-1','boss'],['Oracle-0',0],['v',2],['d','boss'],['end'],
 ['g'],['v',2],['d','boss'],['end'],
 ['d','boss'],['g'],['v',2],['end'],
 ['v',2],['g'],['d','boss'],['end'],
 ['v',2],['g'],['d','boss'],['end'],
 ['v',2],['g'],['d','boss'],['end'],
 ['d','boss'],['v',2],['g'],['end'],
 ['g'],['d','boss'],['v',2],['end']
]
export const endings={
 win:[['g'],['d','boss']],
 loss:[['end']],
 draw:[['g'],['!2'],['end']]
}
