// Node tests only. Source trees are external and remain read only.
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
export function external(name,path){
 if(!process.env[name])throw Error('Missing '+name)
 return import(pathToFileURL(resolve(process.env[name],path)))
}
export const engine=file=>external('ON_ENGINE','v2/'+file+'.mjs')
const game=file=>engine('campaign/'+file)
export const P=await game('path'),Live=await engine('live/combat'),Opening=await game('opening-rewards')
export const Progress=await game('progression'),Inbox=await game('inbox-opening')
export const deps={P,Live,Opening,Progress,Inbox,
 Dashboard:await game('dashboard-path'),Room:await game('first-kitchen'),
 Query:await game('query-opening'),Sas:await game('sas-opening')}
export const {contracts}=await engine('live/contracts')
export const {memory:buffer,through,starters,winLines}=await game('inbox-fixtures')
export const {dashboardLines}=await game('dashboard-lines')
export const {queryLines}=await game('query-lines')
export const {sasLines}=await game('sas-lines')
