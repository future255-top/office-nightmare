import test from 'node:test'
import assert from 'node:assert/strict'
import {probe} from './directed.mjs'
import {models} from './models.mjs'
import {engine,setup,recipes} from './synergy.mjs'
import {battle,teams} from './trials.mjs'
import {simulate} from './play.mjs'
// One concrete observable delta vs same-energy pairs or C minus secrets.
// shN and hpN use the fixed seat order of the controlled opening.
const expected=[
 'sh1 3','boss -2','hp0 3','peek 1','curse 1','boss -3','boss -2','+sh1 3','boss -3',
 '+boss -2','+hp0 3','sh0 2','sh2 1','boss -3','+boss -3','sh2 2','boss -3',
 'hp0 2','peek 2','fire0 2','+hp0 3','+ward -3','sh0 3','boss -2',
 'hand 1','sh0 3','sh0 3','boss -3','sh2 1','hp0 3',
 'boss -2','hand 1','boss -4','sh1 3','boss -6',
 'hp0 3','boss -3','sh0 3','boss -2','boss -2','hp0 1','+boss -3',
 'sh1 2','boss -3','+sh0 3',
 '+boss -6','+boss -5','hand 1','+hp0 4','+weak 1','+hp0 2','ward -1','+sh2 3','sh0 6','hp0 8'
]
for(const {id} of recipes)test('effect '+id,()=>{
 const c=probe(id),ref=probe(id,id<=45?'A':'P')
 const [field,n]=expected[id-1].split(' ')
 const value=run=>{
  const [,later,k,index]=field.match(/^(\+?)([a-z]+)(\d?)$/)
  const v=run[later?'after':'now'][k]
  return Number(index?v[index]:k==='peek'?v.length:v)
 }
 assert(c.count.used.includes(id))
 assert.equal(value(c)-value(ref),+n)
 assert.equal(c.count.refunds,ref.count.refunds)
 if(id===51)assert.equal(c.count.rescues,1)
 if(id===47)assert.equal(c.count.refunds,2)
})
test('no refund in reverse, no secret twice and no spillover across turns',()=>{
 const s=setup(8,['aegis','ember','chronos'],1),e=engine(8,'C')
 s.heroes.hand=['g','p','a','r','w']
 s.heroes.pile=['d','v','h','u']
 const step=(s,k)=>e.play(s,[k]).state
 const rev=step(step(s,'p'),'g')
 assert.equal(e.count.refunds,0)
 step(rev,'end')
 step(s,'a')
 assert.equal(e.count.triples,0)
 step(s,'end')
 for(let j=0;j<2;j++)step(step(step(step(s,'g'),'p'),'a'),'end')
 assert.equal(e.count.triples,1)
})
test('120 trios, controls match B7 with V3 base energy applied separately',()=>{
 assert.equal(teams.length,120)
 assert.equal(new Set(teams.map(t=>t.join())).size,120)
 for(const b of [8,10]){
  const team=['chronos','aegis','ember']
  const s=setup(b,team,47,4),m=models[b],e=engine(b,'0',4)
  const ref=simulate(b,s,'average')
  let a=s
  for(const move of ref.moves)a=e.play(a,move).state
  assert.deepEqual(a.heroes,ref.final.heroes)
  assert.equal(a.outcome,ref.final.outcome)
  assert.equal(m.boss,b)
  for(const mode of ['0','A','B','P','C'])assert.deepEqual(battle(b,s,'average',mode),battle(b,s,'average',mode))
 }
})
test('Dodatok needs a curse and cannot replace its own enabler safely',async()=>{
 const {movesFor}=await import('../b7-model-moves.mjs')
 const {cards}=await import('../b2-cards.mjs')
 const {readFileSync}=await import('node:fs')
 const swaps=JSON.parse(readFileSync(new URL('swap-impact.json',import.meta.url)))
 assert.equal(swaps.find(r=>r.out==='Zápis do knihy').permitted,36)
 assert.deepEqual(cards.filter(c=>c.effect==='curse').map(c=>c.key),['Hex-0','Hex-3'])
 const s=setup(8,['hex','nox','ember'],1)
 s.heroes.hand=['Hex-3']
 assert.deepEqual(movesFor(s,'Hex-3'),[])
 s.heroes.curseUntil=1
 assert.deepEqual(movesFor(s,'Hex-3'),[['Hex-3']])
})
test('paired totals, secret activations and swap coverage',async()=>{
 const {readFileSync}=await import('node:fs')
 const read=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
 const {rows,frequency,lineups}=read('trials')
 for(const d of Object.values(rows)){
  assert.equal(d.total.n,1920)
  assert.equal(d.total.win,rows['0'].total.win+d.total.better-d.total.worse)
  assert.equal(d.total.win,d[8].win+d[10].win)
 }
 assert.equal(Object.keys(lineups).length,120)
 assert.equal(frequency.slice(0,45).reduce((x,y)=>x+y),rows.C.total.pairs)
 assert.equal(frequency.slice(45).reduce((x,y)=>x+y),rows.C.total.triples)
 assert.equal(read('discovery').length,10)
 for(const x of read('discovery'))assert(x.n===40&&x.activated>0&&x.activated<=x.started)
 for(const x of read('swap-impact')){
  assert.equal(x.blocked+x.permitted,36)
  assert.equal(x.permitted,x.lost.reduce((a,b)=>a+b))
 }
})
