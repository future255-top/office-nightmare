import {map,topics} from './learning-map.mjs'
import {signals} from './hydra-guide.mjs'

const opening='contract hand energy intent target attack defend end charge ultimate'
const campaign=opening+' goal rescue reward upgrade swap pair refund phase party passive deck discard heal kitchen personal difficulty fragment branch arena required power support protocol'
const reading=lines=>{
 const words=lines.reduce((n,t)=>n+t.trim().split(/\s+/u).length,0)
 return {lines:lines.length,words,seconds:[120,180,240].map(speed=>Math.round(60*words/speed))}
}
const sample=ids=>reading(ids.split(' ').map(id=>topics.get(id).short))
const reminders=signals(['insufficient','exposed','missedTarget','idleEnd','unusedCharge','missedIntent'])
export const time={
 mandatory:reading([]),hydra:sample(opening),example:sample(campaign),
 shorts:reading(map.map(t=>t.short)),details:reading(map.map(t=>t.long)),
 reminders:reading(Object.values(reminders.mistakes))
}
