import test from 'node:test';
import assert from 'node:assert/strict';
import {visualFormation} from '../src/game/visual-formation.js';
const permutations=a=>a.length===1?[a]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
test('all 24 selections display a fixed inward-facing formation without touching gameplay team',()=>{
 const groups=[['aegis','chronos','ember'],['aegis','chronos','elixir'],['aegis','ember','elixir'],['chronos','ember','elixir']];
 for(const expected of groups)for(const order of permutations(expected)){
   const original=Object.freeze(order.map(id=>Object.freeze({id,hp:3}))),before=original.map(x=>x.id);
   assert.deepEqual(visualFormation(original).map(x=>x.id),expected);
   assert.deepEqual(original.map(x=>x.id),before);
   assert.equal(visualFormation(original)[0],original.find(x=>x.id===expected[0]));
 }
 assert.deepEqual(visualFormation(),[]);
});
