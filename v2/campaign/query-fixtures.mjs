import * as p from './path.mjs'
import {thirdWin} from './inbox-fixtures.mjs'
import {dashboardLines} from './dashboard-lines.mjs'
export function fourthWin(i,first){
 const {db,won}=thirdWin(i,first)
 const room=p.commitKitchen(db,won,['enter'])
 let pending=p.confirmDashboard(db,room)
 for(const move of dashboardLines[i])pending=p.commitDashboard(db,pending,move)
 const done=p.commitDashboardReward(db,pending,{key:'h',tier:'II'})
 return {db,pending,done}
}
