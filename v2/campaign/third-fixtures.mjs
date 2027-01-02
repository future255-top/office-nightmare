import * as p from './path.mjs'
import {eighthWin} from './auditor-fixtures.mjs'
import {auditorLines} from './auditor-lines.mjs'
import {memory} from './inbox-fixtures.mjs'

// Replay the prefix through the engine, commit the actual winning move.
export function ninthWin(i){
 const base=eighthWin(i),{team,line}=auditorLines[i]
 const first=p.confirmAuditor(memory(base),base,team)
 const prefix={...first,phase:'auditor',auditorLog:{v:1,events:line.slice(0,-1)}}
 const f=p.currentAuditor(prefix)
 prefix.discoveries=[...new Set([...prefix.discoveries,...f.found])]
 return p.commitAuditor(memory(prefix),prefix,line.at(-1))
}
