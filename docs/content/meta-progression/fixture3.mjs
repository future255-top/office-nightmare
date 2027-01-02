import {readFileSync} from 'node:fs'
import {catalog,pick} from './.inputs/mp3/docs/loading/tips.mjs'
export * as P from './.inputs/mp3/v2/campaign/path.mjs'
export * as C from './.inputs/mp3/v2/live/contracts.mjs'
export * as D5 from './.inputs/mp3/docs/simulations/b8-campaign/d5.mjs'
export * as K from './.inputs/mp3/docs/content/kitchen-story/kitchen.mjs'
export * as S from './.inputs/mp3/docs/content/kitchen-story/story-flow.mjs'
export * as BD from './.inputs/mp3/docs/content/combat-dialogues/safe.mjs'
const sandbox=process.env.ON_MP4==='1'?'mp4':'mp3'
const bank=catalog(...['herne','pracovne'].map(f=>readFileSync(new URL('./.inputs/'+sandbox+'/docs/loading/'+f+'.md',import.meta.url),'utf8')))
export const tips=(progress,history,random)=>pick(bank,progress,history,random)
export const sizes=bank.map(x=>x.length)
