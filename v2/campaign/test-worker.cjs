// Offline release verification. All network and cache calls stay in memory.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const scope='https://office.invalid/',events={},out=process.argv[2]||'dist'
const source=fs.readFileSync(out+'/sw21.js','utf8')
const disk=new Map(),assets=new Map()
const env={URL,Headers,Response,AbortController,setTimeout,clearTimeout,console,
 self:{registration:{scope},addEventListener:(type,fn)=>events[type]=fn},
 clients:{matchAll:async()=>[],claim:async()=>{}},
 caches:{open:async id=>{
  if(!disk.has(id))disk.set(id,new Map())
  const cache=disk.get(id)
  return {match:async u=>{let v=cache.get(u);return v&&new Response(v.body,{headers:v.headers})},put:async(u,r)=>cache.set(u,{body:await r.arrayBuffer(),headers:r.headers})}
 },keys:async()=>[...disk.keys()],delete:async key=>disk.delete(key)},
 fetch:async u=>{
  const file=out+'/'+new URL(u).pathname.slice(1)
  const data=fs.readFileSync(file)
  assets.set(u,data.length)
  return new Response(data,{headers:{'Content-Type':file.endsWith('mp4')?'video/mp4':'application/octet-stream'}})
 }}
vm.runInNewContext(source,env)
const run=(type,obj={})=>new Promise((resolve,reject)=>events[type]({waitUntil:resolve,respondWith:resolve,...obj}))
async function test(){
 await run('install');await run('activate')
 let result
 await run('message',{data:{type:'state21'},ports:[{postMessage:o=>result=o}]})
 assert(result.base&&!result.ok)
 assert(![...assets.keys()].some(s=>s.includes('/film/')))
 const regular=env.fetch
 env.fetch=async()=>{let e=Error('quota');e.name='QuotaExceededError';throw e}
 await run('message',{data:{type:'films21'},ports:[{postMessage:o=>result=o}]})
 assert(result.base&&!result.ok&&result.quota)
 env.fetch=regular
 await run('message',{data:{type:'films21'},ports:[{postMessage:o=>result=o}]})
 assert(result.ok);assert(assets.size>=150)
 env.fetch=()=>{throw Error('Network access during offline replay')}
 const grab=(name,range)=>run('fetch',{request:{url:scope+name,method:'GET',headers:new Headers(range?{range}:{})}})
 for(let name of ['', 'hra-21.html','game21.js','art/Aegis.webp','film/02.html','combat14/keeper16.webp','audio/office_battle_loop.ogg']){
  const r=await grab(name);assert.equal(r.status,200);assert(Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(out+'/'+(name||'index.html'))))
 }
 for(const u of assets.keys())if(u.endsWith('.mp4')){
  let file=u.slice(scope.length),size=assets.get(u)
  const r=await grab(file,'bytes=4096-4135')
  assert.equal(r.status,206);assert.equal(r.headers.get('Content-Range'),'bytes 4096-4135/'+size)
  assert(Buffer.from(await r.arrayBuffer()).equals(fs.readFileSync(out+'/'+file).subarray(4096,4136)))
 }
 assert.equal((await grab('film/Elixir.mp4','bytes=999999999-')).status,416)
 assert.equal((await grab('film/04b.mp4','bytes=-50')).headers.get('Content-Length'),'50')
 console.log('PASS',assets.size,'cached files, offline entry, saved release, full responses, all clips with range, suffix and 416')
}
test().catch(error=>{console.error(error);process.exit(1)})
