import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {cards} from './b2-cards.mjs'
import {corporateBattle,stepCorporateCard} from './b7-corporate.mjs'
import {signatureChoices} from './b7-corporate-signature.mjs'
import {checkCorporate} from './b7-corporate-entry-check.mjs'

const owners=new Map(cards.map(c=>[c.key,c.heroId]))
export function checkSignatures(){
 const stats={starts:0,choices:0,targetChanged:0,afterGuard:0,redirected:0}
 function verify(s){
  const before=structuredClone(s),{current,choices}=signatureChoices(s)
  for(const choice of choices){
   const {move,actor,record,target}=choice
   const after=stepCorporateCard(s,move).state
   assert.equal(actor,owners.get(move[0]))
   assert.equal(record,actor)
   assert.equal(target,after.redirect===undefined?actor:s.heroes.team[after.redirect].id)
   assert.equal(choice.shield,after.heroes.team.find(t=>t.id===target).shield)
   assert.equal(choice.energy,after.heroes.energy)
   stats.choices++
   if(current.target!==target)stats.targetChanged++
   if(choice.redirected)stats.redirected++
   if(s.redirect!==undefined)stats.afterGuard++
  }
  assert.deepEqual(s,before)
  return choices
 }
 checkCorporate(entry=>{
  const s=corporateBattle(entry)
  const guard=verify(s).find(t=>t.move[0]==='A')
  if(guard)verify(stepCorporateCard(s,guard.move).state)
  stats.starts++
 })
 assert.ok(stats.targetChanged&&stats.redirected&&stats.afterGuard)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSignatures()))
