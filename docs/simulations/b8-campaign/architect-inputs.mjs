import {opening,teams} from './architect-opening.mjs'
const rows=[]
for(const [i,team] of teams.entries())for(const seed of [1,2,3]){
 const result=opening(team,seed)
 rows.push({i,seed,...result})
}
console.log(JSON.stringify(rows))
