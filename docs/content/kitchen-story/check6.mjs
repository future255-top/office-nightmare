// From a clean checkout: node check6.mjs /path/B11 /path/BD55 /path/MP66
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url)),exec=promisify(execFile)
const args=process.argv.slice(2)
if(args.length!==3||Number(process.versions.node.split('.')[0])<24)throw Error('Node 24 · check6.mjs B11 BD55 MP66')
const [KS_MAIN,KS_BD,KS_MP]=args.map(a=>resolve(a))
const env={...process.env,KS_MAIN,KS_BD,KS_MP}
async function run(params,cwd=dir){
 try{
  return (await exec(process.execPath,params,{cwd,env,maxBuffer:32*1024*1024})).stdout.trim()
 }catch(err){
  console.error(params[0],err.stdout?.slice(-2500),err.stderr?.slice(-2000))
  throw Error('failed '+params[0])
 }
}
const local=readdirSync(dir).filter(f=>f.endsWith('.mjs')).sort()
const read=f=>readFileSync(resolve(dir,f),'utf8')
for(const file of local)await run(['--check',file])
for(const f of readdirSync(dir).filter(f=>/_6\.md$/.test(f))){
 for(const [,target] of read(f).matchAll(/\]\(([^)#]+)\)/g))
  if(!target.startsWith('https://'))assert.ok(existsSync(resolve(dir,target)),target)
}
console.log('Syntax',local.length)
const ks=local.filter(f=>f.endsWith('.test.mjs')||/^verify-.*[456]\.mjs$/.test(f))
const campaign=readdirSync(resolve(KS_MAIN,'v2/campaign')).sort().filter(f=>/^test.*\.mjs$/.test(f)).map(f=>'v2/campaign/'+f)
async function suite(title,files,root){
 const r=await run(['--test','--test-concurrency=3',...files],root)
 assert.match(r,/skipped 0/)
 console.log(title,r.split('\n').slice(-8).join(' '))
}
async function auxiliary(){
 await suite('KS',ks,dir)
 console.log(await run(['audit6.mjs']))
 console.log(await run(['pace4.mjs','--check']))
 const joint=JSON.parse(await run(['joint6.mjs']))
 const trace=read('trace6.jsonl').trim().split('\n').map(l=>JSON.parse(l))
 const rows=JSON.parse(read('routes6.json'))
 assert.deepEqual([...joint.trace,...rows.flatMap(r=>r.trace)],trace)
 console.log('BD55 + MP66',joint.counts,joint.blocked,'Trace',trace.length)
 console.log(await run(['v2/campaign/check-platform.mjs'],KS_MAIN))
 await suite('B11.12c',campaign,KS_MAIN)
 await run(['demo6.mjs'])
}
await Promise.all([auxiliary(),run(['matrix6.mjs']).then(console.log)])
console.log('OK · KS72')
