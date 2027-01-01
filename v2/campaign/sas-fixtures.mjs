import * as p from './path.mjs'
import {fourthWin} from './query-fixtures.mjs'
import {queryLines} from './query-lines.mjs'
export function fifthWin(i,first){
 const {db,done}=fourthWin(i,first),{team,line}=queryLines[i]
 let pending=p.confirmQuery(db,done,team)
 for(const move of line)pending=p.commitQuery(db,pending,move)
 return {db,pending,done:p.commitQueryReward(db,pending,p.queryRewards(pending)[0])}
}
