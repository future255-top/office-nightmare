import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cards} from '../b2-cards.mjs'
import {resolvePurchase} from '../b5/purchases.mjs'
const rows=file=>readFileSync(new URL(file,import.meta.url),'utf8').split('\n').filter(l=>/^\| \d+ /.test(l)).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))
const list=rows('ODMENOVE_KOMBA.md'),all=rows('KOMBA.md').concat(list)
const basic=cards.filter(c=>c.kind==='base')
const heroes=[...new Set(basic.map(c=>c.heroId))]
const slots=basic.map(c=>({id:c.id,tier:'I'}))
const parse=r=>r[3].split(' → ').map(name=>cards.find(c=>c.name===name))
test('75 distinct names, 30 distinct new hero pairs, one use per base card',()=>{
 assert.equal(all.length,75)
 assert.equal(new Set(all.map(r=>r[2])).size,75)
 assert.equal(new Set(list.map(r=>parse(r).map(c=>c.heroId).sort().join('/'))).size,30)
 for(const c of cards)assert.equal(list.filter(r=>parse(r).includes(c)).length,c.kind==='base'?1:3,c.name)
})
test('every recipe has one reward, two owners, correct cost and a legal three-card selection',()=>{
 for(const [i,row] of list.entries()){
  const seq=parse(row),extra=seq.find(c=>c.kind==='additional'),partner=seq.find(c=>c.kind==='base')
  assert.equal(+row[0],i+46)
  assert.equal(extra.heroId,row[1].toLowerCase())
  assert.notEqual(extra.heroId,partner.heroId)
  assert.equal(+row[4],extra.cost+partner.cost)
  assert(+row[4]<=4)
  const ids=seq.map(c=>c.heroId)
  for(const third of heroes.filter(h=>!ids.includes(h))){
   const team=[...ids,third]
   const book={mode:'choice',campaignNo:1,points:0,credits:[],wins:[{boss:8,offers:true,participants:team}],slots}
   assert(basic.some(c=>c.heroId===extra.heroId&&c.key!=='Hex-0'&&resolvePurchase(book,{campaignNo:1,team,cardId:extra.id,tier:'I',replace:c.id}).result),row[2])
  }
 }
})
