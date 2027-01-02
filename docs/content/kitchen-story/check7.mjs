// Run from any working directory. Roots are independent read-only checkouts.
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import assert from 'node:assert/strict'
const dir=fileURLToPath(new URL('.',import.meta.url)),exec=promisify(execFile)
const args=process.argv.slice(2)
const quick=args.at(-1)==='--quick'
if(quick)args.pop()
if(![4,7].includes(args.length)||Number(process.versions.node.split('.')[0])<24)
 throw Error('Node 24 · check7.mjs B11 BD67 MP79 KS72 [B11old BD55 MP66] [--quick]')
const [KS_MAIN,KS_BD,KS_MP,KS_72,...prior]=args.map(a=>resolve(a))
const env={...process.env,KS_MAIN,KS_BD,KS_MP,KS_72}
const read=file=>readFileSync(resolve(dir,file),'utf8').trim()
async function run(params,cwd=dir){
 try{
  return (await exec(process.execPath,params,{cwd,env,maxBuffer:32*1024*1024})).stdout.trim()
 }catch(err){
  console.error(params[0],err.stdout?.slice(-2500),err.stderr?.slice(-2000))
  throw Error('failed '+params[0])
 }
}
for(const f of readdirSync(dir).filter(f=>f.endsWith('7.mjs')))await run(['--check',f])
for(const f of readdirSync(dir).filter(f=>/_7\.md$/.test(f))){
 for(const [,target] of read(f).matchAll(/\]\(([^)#]+)\)/g))
  if(!target.startsWith('https://'))assert.ok(existsSync(resolve(dir,target)),target)
}
async function suite(title,files,root){
 const r=await run(['--test','--test-concurrency=3',...files],root)
 assert.match(r,/skipped 0/)
 assert.match(r,/fail 0/)
 console.log(title,r.split('\n').slice(-8).join(' '))
}
await suite('KS7',['verify7.mjs','editor7.mjs'],dir)
console.log(await run(['demo7.mjs','--check']))
if(!quick){
 if(prior.length)console.log(await run(['check6.mjs',...prior],resolve(KS_72,'docs/content/kitchen-story')))
 else console.log('Pôvodné závislosti neboli zadané. KS72 treba overiť osobitne.')
 for(const i of [0,1,2]){
  const j=JSON.parse(await run(['joint7.mjs',String(i)]))
  assert.ok(j.steps>0&&j.blocked>0)
  if(i===1)assert.ok(j.auto==='III-B'&&j.manual==='h'&&j.alternative.length===3)
  console.log('B07',i,j)
 }
 const wrapped=JSON.parse(await run(['joint7.mjs','1','--wrapped']))
 assert.equal(wrapped.auto,'III-B')
 console.log('B07 · legacy7',wrapped)
 console.log(await run(['matrix7.mjs']))
 const campaign=readdirSync(resolve(KS_MAIN,'v2/campaign')).sort().filter(f=>/^test.*\.mjs$/.test(f)).map(f=>'v2/campaign/'+f)
 await suite('B11.14e',campaign,KS_MAIN)
 for(const name of ['platform','slot-story'])console.log(await run(['v2/campaign/check-'+name+'.mjs'],KS_MAIN))
}
console.log(quick?'OK · rýchla kontrola':'OK · KS84')
