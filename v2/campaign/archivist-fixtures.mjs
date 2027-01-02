import * as p from './path.mjs'
import {thirdRoom} from './kpi-fixtures.mjs'
import {kpiLines} from './kpi-lines.mjs'
import {memory} from './inbox-fixtures.mjs'

// Same three campaign histories as check-platform. Reconstruct the
// prefix once and submit the winning action and reward through Path.
export function tenthWin(i){
 const room=thirdRoom(i),{team,line}=kpiLines[i],db=memory(room)
 const prepared=p.commitKitchen(db,room,['team',team,{}])
 const start=p.confirmKpi(db,prepared)
 const prefix={...start,phase:'kpi',kpiLog:{v:1,events:line.slice(0,-1)}}
 const f=p.currentKpi(prefix)
 prefix.discoveries=[...new Set([...prefix.discoveries,...f.found])]
 const last=memory(prefix)
 const won=p.commitKpi(last,prefix,line.at(-1))
 return p.commitKpiReward(last,won,p.kpiRewards(won)[0])
}
