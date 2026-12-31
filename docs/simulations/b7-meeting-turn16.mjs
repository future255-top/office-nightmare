// Seed 47 after six earned wins. On turn 16 Aegis has 6 HP and the boss 8.
import {meetingEntry} from './b7-meeting-fixture.mjs'

export const endingEntry=()=>meetingEntry(['chronos','elixir','aegis'])
export const toTurn16=[
 ['d'], ['l',2], ['u'], ['end'],
 ['v',2], ['x'], ['end'],
 ['g'], ['l',0], ['r'], ['a'], ['d'], ['end'],
 ['g'], ['v',0], ['end'],
 ['a'], ['d'], ['l',1], ['r'], ['t',2], ['end'],
 ['v',0], ['t',0], ['end'],
 ['v',0], ['r'], ['l',2], ['d'], ['a'], ['end'],
 ['g'], ['l',0], ['end'],
 ['r'], ['t',0], ['d'], ['v',0], ['a'], ['end'],
 ['u'], ['l',1], ['end'],
 ['a'], ['t',2], ['v',0], ['end'],
 ['l',2], ['g'], ['v',2], ['end'],
 ['a'], ['u'], ['v',0], ['end'],
 ['a'], ['v',2], ['g'], ['end'],
 ['r'], ['end'],
]
export const endings={
 win:[['v',2],['d']],
 loss:[['end']],
 draw:[['d'],['!2'],['end']]
}
