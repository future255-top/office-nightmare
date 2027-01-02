// Test-only imports, always resolved against the external B11.14e checkout.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
export const at=(root,path)=>import(pathToFileURL(resolve(root,path)))
export const external=path=>at(process.env.B11_ROOT,path+'.mjs')
export const [p,{memory},{secondRoom},{meetingLines},{firewallLines},{auditorLines},
 {firewallAttempt},{auditorAttempt},{auditorLoadout},{firewallRules,replayFirewall},
 {auditorRules,replayAuditor,canWaive},{decision},{engine}]=await Promise.all([
 'v2/campaign/path','v2/campaign/inbox-fixtures','v2/campaign/meeting-fixtures',
 'v2/campaign/meeting-lines','v2/campaign/firewall-lines','v2/campaign/auditor-lines',
 'v2/campaign/firewall-opening','v2/campaign/auditor-opening','v2/campaign/auditor-prep',
 'v2/live/firewall-rules','v2/live/auditor-rules','docs/simulations/b8-campaign/play',
 'docs/simulations/b8-campaign/synergy'].map(external))
export const data=f=>resolve(process.env.BD_DATA,f+'.json')
export const load=f=>JSON.parse(readFileSync(data(f)))
export const save=(f,o)=>writeFileSync(data(f),JSON.stringify(o))
export function entry(stage,base,team,seed=47){
 const root={...base,run:{...base.run,seed}}
 const a=stage===8?firewallAttempt(root,p.previewFirewall(base,team)):
  auditorAttempt(root,auditorLoadout(base,p.firewallVictory(base),team,{}))
 return {...a,stage,difficulty:base.difficulty}
}
export function replay(a,moves){
 const fn=a.stage===8?replayFirewall:replayAuditor
 return {...fn(a.battle,a.difficulty,a.seed,moves,a.aid),attempt:0,aid:a.aid}
}
export function frames(a,moves){
 return Array.from({length:moves.length+1},(_,n)=>replay(a,moves.slice(0,n)))
}
