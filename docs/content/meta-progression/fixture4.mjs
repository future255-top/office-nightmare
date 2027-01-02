export * as P from './.inputs/mp4/v2/campaign/path.mjs'
export * as C from './.inputs/mp4/v2/live/contracts.mjs'
export * as Live from './.inputs/mp4/v2/live/combat.mjs'
export * as K from './.inputs/mp4/docs/content/kitchen-story/kitchen.mjs'
export * as S from './.inputs/mp4/docs/content/kitchen-story/story-flow.mjs'
export * as BD from './.inputs/mp4/docs/content/combat-dialogues/safe.mjs'
export * as Tutor from './.inputs/mp4/docs/content/kitchen-story/tutor.mjs'
export * as Opening from './.inputs/mp4/v2/campaign/opening-rewards.mjs'
export * as Progress from './.inputs/mp4/v2/campaign/progression.mjs'
export * as Inbox from './.inputs/mp4/v2/campaign/inbox-opening.mjs'
export {rescuable} from './.inputs/mp4/v2/campaign/catalog.mjs'
export const json=x=>JSON.parse(JSON.stringify(x))
export function local(){
 const records=new Map()
 return {getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v),records}
}
