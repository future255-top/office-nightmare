import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cards} from '../b2-cards.mjs'
const rows=readFileSync(new URL('KOMBA.md',import.meta.url),'utf8').split('\n').filter(l=>/^\| \d+ /.test(l)).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))
const base=cards.filter(c=>c.kind==='base')
const heroes=[...new Set(base.map(c=>c.heroId))].sort()
test('exactly one recipe per unordered pair, all 120 lineups have three',()=>{
 const pairs=rows.map(r=>r[1].toLowerCase().split(' → ').sort().join('/'))
 assert.equal(rows.length,45)
 assert.equal(new Set(rows.map(r=>r[2])).size,45)
 let n=0
 for(const a of heroes)for(const b of heroes)for(const c of heroes)if(a<b&&b<c){
  assert.equal(pairs.filter(k=>[a+'/'+b,b+'/'+c,a+'/'+c].includes(k)).length,3)
  n++
 }
 assert.equal(n,120)
 assert.equal(new Set(pairs).size,45)
})
test('base card owners, order, cost and equal recipe coverage',()=>{
 const counts=new Map(base.map(c=>[c.name,0]))
 for(const [i,[num,pair,title,line,cost,text]] of rows.entries()){
  assert.equal(+num,i+1)
  assert(title&&text)
  const cards=line.split(' → ').map(name=>base.find(c=>c.name===name))
  assert.equal(cards.length,2)
  assert.equal(cards.map(c=>c.heroId).join(' → '),pair.toLowerCase())
  assert.equal(cards[0].cost+cards[1].cost,+cost)
  assert(+cost<=4)
  for(const card of cards)counts.set(card.name,counts.get(card.name)+1)
 }
 for(const [name,n] of counts)assert.equal(n,3,name)
})
