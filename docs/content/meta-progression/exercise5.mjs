import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {P,deps,contracts,starters,winLines,dashboardLines,queryLines,sasLines} from './sources5.mjs'
import {through} from './helpers4.mjs'
import {ledger5,current,frame} from './ledger5.mjs'
import {memory} from './storage.mjs'
import {drain} from './delivery.mjs'
export const api=ledger5(deps)
export const file=name=>resolve(process.env.ON_CACHE,name+'.json')
export const save=(name,value)=>writeFileSync(file(name),JSON.stringify(value))
export const load=name=>JSON.parse(readFileSync(file(name)))
export const state=(root,slot=1)=>root.slots[slot-1].current
export const path=(root,slot=1)=>current(state(root,slot))
export const command=(root,slot=1,id='m'+root.revision)=>({slot,run:state(root,slot).run,id,time:root.revision,expected:root.revision,confirmed:true})
export async function origin(i=1){
 const h=await through(i)
 await h.act({type:'inbox',team:starters,inactive:{}})
 const root=await h.db.read()
 assert.equal(path(root).phase,'inboxOpening')
 return root
}
export async function act(db,a,slot=1,flush=true){
 const cmd=command(await db.read(),slot)
 const result=await api.step(db,cmd,a)
 assert.equal(result.duplicate,false)
 if(flush)await drain(db,slot,cmd.run)
 return path(await db.read(),slot)
}
export async function fight(db,boss,line,slot=1){
 let p
 for(const m of line)p=await act(db,['commit'+boss,m],slot)
 return p
}
export async function lose(db,boss){
 let s=path(await db.read())
 for(let i=0;i<32&&frame(P,s).battle.outcome==='active';i++)s=await act(db,['commit'+boss,['end']])
 assert.equal(frame(P,s).battle.outcome,'loss')
 return s
}
export function line(i,stage){
 return [,,,[...winLines[i]],dashboardLines[i],queryLines[i].line,sasLines[i].line][stage]
}
export function actions(i,stage){
 const boss=['Inbox','Dashboard','Query','Sas'][stage-3]
 const start=[[],[['confirmDashboard']],[['confirmQuery',queryLines[i].team,{}]],[['confirmSas',sasLines[i].team,{}]]][stage-3]
 return [...start,...line(i,stage).map(move=>['commit'+boss,move])]
}
export function pay(p){
 if(p.phase==='free4')return ['commitDashboardReward',P.dashboardRewards(p).find(x=>x.key==='h')]
 if(p.phase==='free5')return ['commitQueryReward',P.queryRewards(p)[0]]
 return ['commitKitchen',['enter']]
}
export const at=(phase,i=1)=>memory(load(phase+i))
export {P,deps,contracts,frame,memory}
