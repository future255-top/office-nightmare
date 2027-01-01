import {map,topics,sections,allowed} from './learning-map.mjs'

const links=[
 'goal hand intent end','hand detail target whyCard','book silence save','attack ward direct fire','intent area defend whyTarget',
 'block reflect defend','reset end budget','energy cost empty loan','refund pair whyBonus','ally heal whyHeal cap','draw discard deck',
 'rescue swap party bench','required power temp','passive trigger once delay passiveHelp','charge ultimate ultCost ultAim spent',
 'pair sequence condition chain rewardPair','reward upgrade fourth equip whyChoice','mulligan hand draw','fragment slots equip',
 'branch variant respec reserveUp','arena phase pressure','support protocol party','kitchen pan leave personal ambient',
 'hp down wound revive','aid retry contract','scale contract difficulty lowest','save slot resume rollback transfer',
 'profile badge milestone style record','object document pages secret bonus','archive free challenge rush daily again',
 'curse weak trigger','cap wound heal'
].map(s=>s.split(' '))
export const entries=map.map(t=>{
  const related=new Set([...t.needs,...links.filter(row=>row.includes(t.id)).flat()])
  related.delete(t.id)
  return {...t,chapter:sections[t.category-1],related:[...related]}
})
if(entries.some(e=>!e.related.length||e.related.some(id=>!topics.has(id))))throw Error('Missing guide link')
const norm=text=>text.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()

// Give only this projection to readers and search. Raw map includes author-only gates.
export function manual(state,query=''){
  const seen=new Set(state.unlocked)
  const open=entries.filter(t=>seen.has(t.id)&&allowed(t.id,state))
  const ids=new Set(open.map(t=>t.id)),needle=norm(query.trim())
  return open.filter(t=>norm([t.title,t.chapter,t.short,t.long].join(' ')).includes(needle))
    .map(({id,category,chapter,title,short,long,related})=>({
      id,category,chapter,title,short,long,related:related.filter(x=>ids.has(x))
    }))
}
export function lookup(state,id){
  return manual(state).find(t=>t.id===id)??null
}
