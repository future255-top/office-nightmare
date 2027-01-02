import * as p from './path.mjs'
import {fifthWin} from './sas-fixtures.mjs'
import {sasLines} from './sas-lines.mjs'

export function secondRoom(i){
 const {db,done}=fifthWin(i),{team,line}=sasLines[i]
 let s=p.confirmSas(db,done,team)
 for(const move of line)s=p.commitSas(db,s,move)
 return {db,room:p.commitKitchen(db,s,['enter'])}
}
