// Independent B9.1f reward ledger. Rebuild from confirmed victories and choices.
// Existing B2 III prototypes and live saves deliberately stay untouched.
import {cards,byId} from '../b2-cards.mjs'
import {readFileSync} from 'node:fs'
const ids=new Set(cards.map(c=>c.heroId))
const entries=readFileSync(new URL('SPECIALIZACIE.md',import.meta.url),'utf8')
 .split('\n').filter(l=>l.startsWith('| `')).map(l=>{
  const [key,name,A,B]=l.split('|').slice(1,-1).map(x=>x.trim())
  const card=cards.find(c=>c.key===key.slice(1,-1))
  if(!card||card.name!==name||!A||!B||A===B)throw Error('Invalid mastery entry '+key)
  return [card.id,Object.freeze({A,B})]
 })
const branches=new Map(entries)
if(entries.length!==40||branches.size!==40)throw Error('Expected 40 distinct cards')
export const pathsFor=id=>branches.get(id)
export function initialBook(){
 return {stage:0,wins:Object.fromEntries([...ids].map(x=>[x,0])),
  owned:Object.fromEntries(cards.filter(c=>c.kind==='base').map(c=>[c.id,{tier:'I'}])),pending:null}
}
export function options(book){
 if(!book.pending)return []
 const list=[]
 for(const [id,{tier}] of Object.entries(book.owned)){
  if(!book.pending.includes(byId.get(id).heroId))continue
  if(tier==='I')list.push({id,tier:'II'})
  else if(book.stage>=7&&tier==='II')for(const branch of ['A','B'])list.push({id,tier:'III',branch})
 }
 return list
}
// Call only for the first victory at a stage. A retry or repeated stage cannot mint another reward.
// Commit the final kitchen selection with its victory. There is no separate
// respec operation that can be invoked during preparation or after a defeat.
export function victory(book,stage,team,changes=[]){
 if(book.pending||stage!==book.stage+1||stage>15||!Array.isArray(team)||team.length!==3||
    new Set(team).size!==3||!team.every(x=>ids.has(x)))throw Error('Invalid victory')
 const next=structuredClone(book)
 if(!Array.isArray(changes)||(changes.length&&![3,6,9,12].includes(stage)))
  throw Error('Kitchen changes only')
 const seen=new Set()
 for(const {id,branch} of changes){
  if(!branches.has(id)||book.owned[id]?.tier!=='III'||seen.has(id)||!['A','B'].includes(branch))
   throw Error('Invalid kitchen selection')
  seen.add(id)
  next.owned[id].branch=branch
 }
 next.stage=stage
 for(const hero of team){
  if(++next.wins[hero]===2){
   const fourth=cards.find(c=>c.heroId===hero&&c.kind==='additional')
   next.owned[fourth.id]={tier:'I'}
  }
 }
 if(stage%3!==0){
  next.pending=[...team]
  if(!options(next).length)throw Error('No eligible card')
 }
 return next
}
export function upgrade(book,choice){
 const legal=options(book).find(o=>o.id===choice.id&&o.tier===choice.tier&&o.branch===choice.branch)
 if(!legal)throw Error('Invalid upgrade')
 const {id,...reward}=legal
 return {...book,owned:{...book.owned,[id]:reward},pending:null}
}
export function selected(book,id){
 const value=book.owned[id]
 if(!value)return null
 return value.tier==='III'?pathsFor(id)[value.branch]:byId.get(id).tiers[value.tier].text
}
