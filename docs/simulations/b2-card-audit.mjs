// B2.2 · kontrola duplicít a spoločný textový read model kariet.
// Simulátor a jeho textové výstupy sú oddelené od hráčskeho klienta.

import {cards,byId} from './b2-cards.mjs'

const freeze=value=>{
 if(value&&typeof value==='object'&&!Object.isFrozen(value)){
  Object.values(value).forEach(freeze)
  Object.freeze(value)
 }
 return value
}

const targetLabel={boss:'Boss',team:'Celý tím',ally:'Spojenec',none:'Tím'}
const specialTarget={r:'Energia tímu',A:'Aegis',t:'Spojenec aj tím',C:'Spojenec a boss'}
const durationLabel={
 instant:'ihneď',turn:'tento ťah',nextTurn:'aj ďalší ťah',nextAttack:'najbližší útok',
 fire:'do vyhorenia alebo odpálenia',throughNextTurn:'do konca ďalšieho ťahu',extendTurn:'predĺženie o 1 ťah'
}

export function cardRecord(id,tier='I'){
 const card=byId.get(id)
 if(!card||!Object.hasOwn(card.tiers,tier))throw Error('Neznáma karta alebo úroveň '+id+' '+tier)
 const t=card.tiers[tier]
 return freeze({
  id:card.id,key:card.key,heroId:card.heroId,name:card.name,tier,
  cost:card.cost,target:card.target,targetLabel:specialTarget[card.key]??targetLabel[card.target],
  effect:card.effect,duration:t.duration,value:t.value,description:t.text,params:t.params,
  replacement:card.replacement,source:t.source,status:t.status
 })
}

function format(c){
 const energy=c.cost===1?'energia':'energie'
 return `${c.name} ${c.tier} · ${c.cost} ${energy} · ${c.targetLabel} · ${c.description} · ${durationLabel[c.duration]}`
}
export const cardText=(id,tier='I')=>format(cardRecord(id,tier))

// All consumer views are derived from cardRecord; no view may invent a second
// value, description, target or replacement rule.
export function viewModels(id,tier='I'){
 const c=cardRecord(id,tier)
 const details={
  id:c.id,heroId:c.heroId,title:c.name,tier:c.tier,cost:c.cost,target:c.targetLabel,
  description:c.description,duration:c.duration,text:format(c),status:c.status
 }
 return freeze({
  simulation:c,profile:details,rescue:details,archive:details,
  preview:{...details,effect:c.description},
  reward:{...details,comparison:`${c.name} ${c.tier}`,replacement:c.replacement}
 })
}

const signature=(card,tier)=>[
 card.cost,card.target,card.effect,card.tiers[tier].duration,
 card.tiers[tier].value,card.tiers[tier].text.trim().toLowerCase()
].join('|')

function duplicateGroups(catalog,tier){
 const groups=new Map()
 for(const card of catalog){
  const key=signature(card,tier)
  const list=groups.get(key)||[]
  list.push(card.id);groups.set(key,list)
 }
 return [...groups.values()].filter(list=>list.length>1)
}

export function auditCards(catalog=cards){
 const tiers=['I','II','III']
 const incomplete=catalog.filter(c=>!c.id||!c.name||!c.effect||!c.replacement||tiers.some(t=>{
  const level=c.tiers?.[t]
  return typeof level?.text!=='string'||!level.text.trim()||!Object.hasOwn(durationLabel,level.duration)
 }))
 const complete=catalog.filter(c=>!incomplete.includes(c))
 const duplicates=Object.fromEntries(tiers.map(t=>[t,duplicateGroups(complete,t)]))
 const nonProgressing=complete.filter(c=>signature(c,'I')===signature(c,'II')||signature(c,'II')===signature(c,'III')).map(c=>c.id)
 return freeze({total:catalog.length,incomplete:incomplete.map(c=>c.id),duplicates,nonProgressing,ok:!incomplete.length&&!Object.values(duplicates).some(groups=>groups.length)&&!nonProgressing.length})
}

export const audit=freeze(auditCards())
if(!audit.ok)throw Error('B2.2 audit kariet neprešiel')
