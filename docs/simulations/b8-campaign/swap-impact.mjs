import {resolvePurchase} from '../b5/purchases.mjs'
import {cards} from '../b2-cards.mjs'
import {teams} from './trials.mjs'
import {recipes,base} from './synergy.mjs'
import assert from 'node:assert/strict'
// Start with tier-I slots. Assume the three heroes fought and continue.
const slots=base.map(({id})=>({id,tier:'I'}))
const rows=[]
for(const c of base){
 const extra=cards.find(x=>x.heroId===c.heroId&&x.kind==='additional')
 const linked=recipes.filter(r=>r.keys.includes(c.key))
 assert.equal(linked.length,4)
 const r={hero:c.heroId,out:c.name,in:extra.name,blocked:0,permitted:0,lost:[0,0,0],secret:0}
 for(const team of teams.filter(t=>t.includes(c.heroId))){
  const book={mode:'choice',campaignNo:1,points:0,credits:[],wins:[{boss:8,offers:true,participants:team}],slots}
  const out=resolvePurchase(book,{campaignNo:1,team,cardId:extra.id,tier:'I',replace:c.id})
  if(!out.result){assert.equal(out.reason,'last-attack');r.blocked++;continue}
  r.permitted++
  const available=linked.filter(x=>x.keys.every(k=>team.includes(base.find(y=>y.key===k).heroId)))
  r.lost[available.filter(x=>x.id<=45).length]++
  r.secret+=Number(available.some(x=>x.id>45))
 }
 rows.push(r)
}
console.log(JSON.stringify(rows,null,2))
