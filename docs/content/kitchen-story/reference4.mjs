// Read-only entry points for the three pinned checkouts.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
export const at=(key,path)=>pathToFileURL(resolve(process.env['KS_'+key.toUpperCase()]??'.ks4/'+key,path)).href
export const main=file=>import(at('main',file))
export const bd=file=>import(at('bd','docs/content/combat-dialogues/'+file+'.mjs'))
export const mp=file=>import(at('mp','docs/content/meta-progression/'+file+'.mjs'))
export const path=await main('v2/campaign/path.mjs'),combat=await main('v2/live/combat.mjs')
export const rewards=await main('v2/campaign/opening-rewards.mjs'),inbox=await main('v2/campaign/inbox-opening.mjs')
const {limits}=await main('docs/simulations/b3-abilities.mjs')
export const api={path,combat,rewards,inbox,limits}
export const {contracts}=await main('v2/live/contracts.mjs')
export const {rescuable}=await main('v2/campaign/catalog.mjs')
export const {hydraSteps,keeperSteps}=await main('v2/live/replay.mjs')
export const memory=()=>{
 const slots=new Map()
 return {getItem:k=>slots.get(k),setItem:(k,v)=>slots.set(k,v)}
}
