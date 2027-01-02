import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=fileURLToPath(new URL('.',import.meta.url))
const [B11_ROOT,KS_ROOT,MP_ROOT]=process.argv.slice(2).map(p=>resolve(p))
if(!MP_ROOT)throw Error('node verify5.mjs B11_ROOT KS_ROOT MP_ROOT')
const BD_DATA=mkdtempSync(join(tmpdir(),'bd5-'))
const env={...process.env,B11_ROOT,KS_ROOT,MP_ROOT,BD_DATA}
async function run(title,...args){
 try{
  const {stdout}=await promisify(execFile)(process.execPath,args,{env,cwd:here,maxBuffer:16000000})
  const lines=stdout.trim().split('\n')
  console.log(title,args[0]==='--test'?lines.slice(-8).join(' '):'OK')
 }catch(e){console.error(title,e.stdout?.slice(-2500),e.stderr?.slice(-1000));throw Error(title)}
}
const dir=join(B11_ROOT,'v2/campaign')
const suite=readdirSync(dir).filter(x=>/^test(-.*)?\.mjs$/.test(x)&&x!=='test-saves.mjs').sort().map(x=>join(dir,x))
console.log(process.version,BD_DATA)
async function complete(jobs){
 const done=await Promise.allSettled(jobs)
 for(const r of done)if(r.status==='rejected')throw r.reason
}
async function paired(){
 await run('B03–B06','route5.mjs',B11_ROOT,BD_DATA)
 const split=[0,1,2]
 await complete([...split.map(i=>run('sample '+(3+i),'collect5.mjs',i)),
  ...split.map(c=>run('sample 6 / '+c,'collect5.mjs',3,20,c))])
 writeFileSync(join(BD_DATA,'set3.json'),JSON.stringify(split.flatMap(c=>JSON.parse(readFileSync(join(BD_DATA,'set3-'+c+'.json'))))))
}
await complete([paired(),run('campaign','--test','--test-concurrency=3',...suite),run('platform',join(dir,'check-platform.mjs'))])
await run('BD','--test',...readdirSync(here).filter(x=>/(?:5\.spec|\.test)\.mjs$/.test(x)).sort())
await run('resume','example5.mjs',B11_ROOT)
rmSync(BD_DATA,{recursive:true,force:true})
console.log('PASS BD43–55')
