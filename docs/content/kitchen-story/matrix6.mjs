import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=[],failed=[],exec=promisify(execFile)
const queue=[7,0,14,13,6,20,...Array.from({length:21},(_,i)=>i).filter(i=>![0,6].includes(i%7))]
async function worker(){
 while(queue.length){
  const n=queue.shift(),i=Math.floor(n/7),first=n%7
  try{
  const {stdout}=await exec(process.execPath,['route6.mjs',String(i),String(first)],{timeout:0})
  const r=JSON.parse(stdout)
  assert.equal(r.phase,'meetingDone')
  rows[n]=r
  console.error('OK',i,r.first,r.last,r.steps)
  }catch(e){failed.push(n);console.error(n,e.stderr?.slice(0,1700)??e.message)}
 }
}
await Promise.all(Array.from({length:6},worker))
assert.deepEqual(failed,[])
if(process.argv.includes('--report'))console.log(JSON.stringify(rows))
else{
 assert.deepEqual(rows,JSON.parse(readFileSync('routes6.json')))
 console.log('21/21 · KS60, B07, jedna odmena a návrat')
}
