// B2.2 · kontrola duplicít a spoločný textový read model kariet.
// Je to jediný zdroj pre simuláciu, náhľad, odmenu a archív v ďalších krokoch.

import {cards,byId} from './b2-cards.mjs'

const freeze=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  Object.values(value).forEach(freeze)
  Object.freeze(value)
 }
 return value
}

const targetLabel={boss:'Boss',team:'Celý tím',ally:'Spojenec',none:'Tím'}
const tierName={I:'I',II:'II',III:'III'}

export function cardRecord(id,tier='I'){
 const card=byId.get(id)
 if(!card||!tierName[tier])throw Error('Neznáma karta alebo úroveň '+id+' '+tier)
 const t=card.tiers[tier]
 return freeze({
  id:card.id,heroId:card.heroId,name:card.name,tier,
  cost:card.cost,target:card.target,targetLabel:targetLabel[card.target],
  effect:card.effect,duration:card.duration,value:t.value,description:t.text,
  replacement:card.replacement,source:card.source,status:card.status
 })
}

export function cardText(id,tier='I'){
 const c=cardRecord(id,tier)
 return `${c.name} ${c.tier} · ${c.cost} energia · ${c.targetLabel} · ${c.description} · ${c.duration}`
}

// All consumer views are derived from cardRecord; no view may invent a second
// value, description, target or replacement rule.
export function viewModels(id,tier='I'){
 const c=cardRecord(id,tier)
 const text=cardText(id,tier)
 return freeze({
  simulation:{...c},
  preview:{id:c.id,title:c.name,tier:c.tier,cost:c.cost,target:c.targetLabel,effect:c.description,duration:c.duration,text},
  reward:{id:c.id,title:c.name,tier:c.tier,cost:c.cost,comparison:`${c.name} ${c.tier}`,replacement:c.replacement,text},
  archive:{id:c.id,heroId:c.heroId,title:c.name,tier:c.tier,description:c.description,target:c.targetLabel,duration:c.duration,text}
 })
}

const signature=(card,tier)=>[
 card.cost,card.target,card.effect,card.duration,
 card.tiers[tier].value,card.tiers[tier].text.trim().toLowerCase()
].join('|')

function duplicateGroups(tier){
 const groups=new Map()
 for(const card of cards){
  const key=signature(card,tier)
  const list=groups.get(key)||[]
  list.push(card.id);groups.set(key,list)
 }
 return [...groups.values()].filter(list=>list.length>1)
}

export function auditCards(){
 const incomplete=cards.filter(c=>!c.id||!c.name||!c.effect||!c.duration||!c.replacement||['I','II','III'].some(t=>!c.tiers[t]?.text))
 const duplicates=Object.fromEntries(['I','II','III'].map(t=>[t,duplicateGroups(t)]))
 const nonProgressing=cards.filter(c=>c.tiers.I.value===c.tiers.II.value&&c.tiers.I.text===c.tiers.II.text&&c.tiers.II.value===c.tiers.III.value&&c.tiers.II.text===c.tiers.III.text).map(c=>c.id)
 return freeze({total:cards.length,incomplete:incomplete.map(c=>c.id),duplicates,nonProgressing,ok:!incomplete.length&&!Object.values(duplicates).some(groups=>groups.length)&&!nonProgressing.length})
}

export const audit=freeze(auditCards())
if(!audit.ok)throw Error('B2.2 audit kariet neprešiel')
