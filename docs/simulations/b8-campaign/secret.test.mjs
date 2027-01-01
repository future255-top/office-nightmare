import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cards} from '../b2-cards.mjs'
const rows=file=>readFileSync(new URL(file,import.meta.url),'utf8').split('\n').filter(l=>/^\| \d+ /.test(l)).map(l=>l.split('|').slice(1,-1).map(s=>s.trim()))
const base=cards.filter(c=>c.kind==='base')
const triples=rows('TAJNE.md'),pairs=rows('KOMBA.md').map(r=>r[3].split(' → '))
test('ten unique trios and titles, each base card once',()=>{
 assert.equal(triples.length,10)
 assert.equal(new Set(triples.map(r=>r[1])).size,10)
 assert.equal(new Set(triples.map(r=>r[2].split(' → ').sort().join('/'))).size,10)
 assert.deepEqual(triples.flatMap(r=>r[3].split(' → ')).sort(),base.map(c=>c.name).sort())
})
test('owners, prices and playability with four energy and ordered pair refunds',()=>{
 for(const [i,[num,title,heroes,line,cost,effect]] of triples.entries()){
  const seq=line.split(' → ').map(name=>base.find(c=>c.name===name))
  assert.equal(+num,i+1)
  assert(title&&effect)
  assert.equal(new Set(seq.map(c=>c.heroId)).size,3)
  assert.equal(seq.map(c=>c.heroId).join(' → '),heroes.toLowerCase())
  assert.equal(seq.reduce((sum,c)=>sum+c.cost,0),+cost)
  let e=4,paid=0
  const seen=new Set()
  for(const c of seq){
   assert(e>=c.cost,title)
   e-=c.cost
   if(c.key==='r')e+=c.tiers.I.value
   for(const [a,b] of pairs)if(seen.has(a)&&c.name===b&&paid<2){e++;paid++}
   seen.add(c.name)
  }
  assert(paid>0,title)
 }
})
