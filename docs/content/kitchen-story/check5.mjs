// Usage: node check5.mjs <B11 root> <BD42 root> <MP52 root>
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {readdirSync,existsSync} from 'node:fs'
const root=fileURLToPath(new URL('.',import.meta.url))
const args=process.argv.slice(2)
if(args.length!==3||Number(process.versions.node.split('.')[0])<24)throw Error('Node 24 · check5.mjs KS_MAIN KS_BD KS_MP')
const [main,bd,mp]=args.map(a=>resolve(a))
const env={...process.env,KS_MAIN:main,KS_BD:bd,KS_MP:mp}
for(const [dir,probe] of [[main,'v2/campaign/check-platform.mjs'],[bd,'docs/content/combat-dialogues/client.mjs'],[mp,'docs/content/meta-progression/profile.mjs']]){
 if(!existsSync(resolve(dir,probe)))throw Error(probe)
}
function run(cwd,params,quiet=false){
 const r=spawnSync(process.execPath,params,{cwd,env,encoding:'utf8',maxBuffer:24*1024*1024})
 if(r.error)throw r.error
 if(r.status!==0){console.error(r.stdout,r.stderr);throw Error(params.join(' '))}
 if(!quiet)console.log(params[0]==='--test'?r.stdout.trim().split('\n').slice(-8).join('\n'):r.stdout.trim())
}
const local=readdirSync(root).sort().filter(f=>f.endsWith('.mjs'))
for(const f of local)run(root,['--check',f],true)
console.log('Syntax',local.length)
run(root,['--test','--test-concurrency=3',...local.filter(f=>f.endsWith('.test.mjs')||/^verify-.*[45]\.mjs$/.test(f))])
run(root,['pace4.mjs','--check'])
const dir=resolve(main,'v2/campaign')
run(main,['--test','--test-concurrency=3',...readdirSync(dir).sort().filter(f=>/^test.*\.mjs$/.test(f)).map(f=>resolve(dir,f))])
run(main,['v2/campaign/check-platform.mjs'])
run(root,['matrix5.mjs'])
run(root,['demo5.mjs'],true)
console.log('OK · KS60')
