import {comboEffects} from './combo-effects.mjs'
import {readFileSync} from 'node:fs'
import {cards} from '../b2-cards.mjs'
import {begin} from '../b3-abilities.mjs'
import {deal} from '../b7-trio.mjs'
import * as audit from '../b4/auditor.mjs'
import * as final from '../b4/corporate.mjs'
import {models} from './models.mjs'

const byName=new Map(cards.map(c=>[c.name,c.key]))
export const base=cards.filter(c=>c.kind==='base')
function load(file,offset){
 return readFileSync(new URL(file,import.meta.url),'utf8').split('\n').filter(l=>/^\| \d+ /.test(l)).map(line=>{
  const [id,,,seq]=line.split('|').slice(1).map(s=>s.trim())
  return {id:offset+Number(id),keys:seq.split(' → ').map(k=>byName.get(k))}
 })
}
export const recipes=[...load('KOMBA.md',0),...load('TAJNE.md',45)]
// IDs 46–55 belong to secret trios. Reward IDs 46–75 use offset 10.
export const rewardPairs=load('ODMENOVE_KOMBA.md',10)
export const allRecipes=recipes.concat(rewardPairs)
const allEndings=new Map(cards.map(c=>[c.key,allRecipes.filter(r=>r.keys.at(-1)===c.key)]))
const endings=new Map(base.map(c=>[c.key,recipes.filter(r=>r.keys.at(-1)===c.key)]))
export function setup(b,team,seed,energy=5){
 const rule=b===8?audit:final
 const boss=(b===8?audit.auditor:final.corporate).maxHp
 const heroes=begin(team,{boss,maxBoss:boss,energy})
 const life=heroes.team.map(t=>t.hp)
 const deck=team.flatMap(id=>base.filter(c=>c.heroId===id).map(({key,id})=>({id,key,tier:'I'})))
 const first={...deal(heroes,Math.imul(seed,2654435761)>>>0,[],deck.map(c=>c.key),true),
  opening:{...rule.start(life),openingLife:life,sh:[0,0,0],e:energy,weak:false},outcome:'active'}
 return models[b].battle({first,deck})
}
// Keep the simulator API and its historical base-only profile.
export function engine(b,mode,energy=5,rescueTurns=2,model=null,trace=null,revised=false){
 return comboEffects(b,model??models[b],model?allEndings:endings,
  {mode,energy,rescueTurns,trace,revised,withRewards:!!model})
}
