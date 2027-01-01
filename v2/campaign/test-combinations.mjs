import test from 'node:test'
import assert from 'node:assert/strict'
import {allRecipes} from '../../docs/simulations/b8-campaign/synergy.mjs'
import {afterCard,newTurn,discoveredRecipes,validDiscoveries} from '../live/combinations.mjs'

function play(keys,turn=newTurn()){
 const earned=[]
 let refund=0
 for(const key of keys){
  const next=afterCard(turn,key)
  earned.push(...next.earned)
  refund+=next.refund
  turn=JSON.parse(JSON.stringify(next.turn))
 }
 return {earned,refund,turn}
}
test('all 85 recipes match offline IDs, ordered keys and hidden secrets',()=>{
 const ids=allRecipes.map(r=>r.id)
 assert.ok(validDiscoveries(ids))
 assert.deepEqual(discoveredRecipes(ids).map(({id,keys})=>({id,keys})),allRecipes)
 for(const {id,keys} of allRecipes){
  const direct=play(keys)
  assert.ok(direct.earned.includes(id),String(id))
  assert.equal(direct.refund,direct.turn.pairs.length)
  assert.ok(!play(keys.toReversed()).earned.includes(id))
  assert.ok(!play(keys.slice(0,-1)).earned.includes(id))
  assert.ok(!play(keys.slice(1)).earned.includes(id))
  assert.deepEqual(discoveredRecipes([id],keys.slice(1)),[])
  assert.equal(discoveredRecipes([id],keys)[0].id,id)
 }
 assert.deepEqual(discoveredRecipes([]),[])
 for(const ids of [[1,1],[0],[86],['46'],null])assert.equal(validDiscoveries(ids),false)
})
test('overlap, two refunds, secret once per fight, no carry, unrelated cards and repeat protection',()=>{
 const result=play(['g','r','d','p','a'])
 assert.deepEqual(result.earned,[1,10,46])
 assert.equal(result.refund,2)
 assert.deepEqual(play(['r','d','r','d']).earned,[1])
 assert.deepEqual(play(['h','x','u']).earned,[18,2])
 assert.deepEqual(play(['g','p','a'],newTurn(result.turn.secret)).earned,[10])
 assert.deepEqual(play(['p','a'],newTurn()).earned,[])
 assert.deepEqual(play(['v','a','h']).earned,[])
})
test('same last card · earlier opener wins the remaining energy slot',()=>{
 assert.deepEqual(play(['r','d','h','C','u']).earned,[1,2])
 assert.deepEqual(play(['r','d','C','h','u']).earned,[1,62])
 assert.deepEqual(play(['C','u','g','p','a']).earned,[62,10,46])
})
test('no change to input on inspection, book has stable order and no upcoming sequence',()=>{
 const turn=newTurn()
 afterCard(turn,'g')
 assert.deepEqual(turn,newTurn())
 assert.deepEqual(discoveredRecipes([62,1,18]).map(r=>r.id),[1,18,62])
 assert.deepEqual(discoveredRecipes([1,18],['r','d']).map(r=>r.id),[1])
 assert.ok(Object.isFrozen(discoveredRecipes([1])[0].keys))
})
