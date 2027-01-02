// Compare the projected dialogue receipts separately from game data.
// The paired driver already checks byte equality within each engine revision.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [original,later]=process.argv.slice(2)
const result={pinned:'d8b87ad0c7073d55166387aa1cd4c12b87b10a69',later:'c990a006135c2834d07074fb90b8c7c4016a7d9a',
 routes:0,battles:0,entries:0,rawDifferences:0,gameDifferences:[],entryDifferences:0,addedTactics:0,entryCoreDifferences:[]}
for(const i of [0,18,36,54,72,90,108,126]){
 const [a,b]=[original,later].map(folder=>JSON.parse(readFileSync(folder+'/x'+i)))
 assert.equal(a.length,54)
 assert.equal(b.length,a.length)
 for(const [j,{hash,sorted,...d}] of a.entries()){
  const {hash:y,sorted:other,...r}=b[j]
  assert.deepEqual(r,d)
  const key=d.difficulty+'/'+d.n
  result.routes++
  result.battles+=d.duels.length
  if(hash!==y)result.rawDifferences++
  if(sorted.game!==other.game)result.gameDifferences.push(key)
  if(i>=72&&d.last==='done'){
   result.entries++
   if(sorted.inbox!==other.inbox)result.entryDifferences++
   if(!sorted.entryData.tactics&&other.entryData.tactics)result.addedTactics++
   if(sorted.entryData.core!==other.entryData.core)result.entryCoreDifferences.push(key)
  }
 }
}
console.log(JSON.stringify(result,null,1))
