import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const rows=[],exec=promisify(execFile)
let next=0
async function worker(){
 while(next<21){
  const n=next++,i=Math.floor(n/7),first=n%7
  const {stdout}=await exec(process.execPath,['demo5.mjs','--row',String(i),String(first)])
  const row=JSON.parse(stdout)
  assert.equal(row.phase,'room2')
  rows[n]=row
  console.error('OK',row.contract,row.first,row.confirmed,row.phase)
 }
}
await Promise.all(Array.from({length:5},worker))
const {sample,failure}=rows[7]
const data=rows.map(({sample,failure,...rest})=>rest)
if(process.argv.includes('--report'))console.log(JSON.stringify({data,sample,failure}))
else{
 for(let i=0;i<3;i++)assert.deepEqual(data.slice(i*7,i*7+7),JSON.parse(readFileSync('routes-'+i+'.json','utf8')))
 assert.deepEqual({sample,failure},JSON.parse(readFileSync('examples5.json','utf8')))
 console.log('21/21 · room2 + návrat, ukážky aj záznamy sa zhodujú')
}
