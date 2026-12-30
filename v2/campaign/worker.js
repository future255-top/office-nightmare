const release=__RELEASE__,files=__FILES__,bytes=__SIZES__
const root=self.registration.scope,namespace='office-nightmares-v2::'+root+'::',cacheName=namespace+release
const list=files.map(f=>new URL(f,root).href),all=new Set(list)
const entry=new URL('index.html',root).href
const complete=new URL('ready-'+release,root).href,baseOK=new URL('base-'+release,root).href
const limited=new URL('limited-'+release,root).href
const weight=new Map(list.map((u,i)=>[u,bytes[i]])),total=bytes.reduce((a,b)=>a+b,0)
const essential=list.filter((_,i)=>!files[i].startsWith('film/'))
const films=list.filter((_,i)=>files[i].startsWith('film/'))
const baseBytes=essential.reduce((s,u)=>s+weight.get(u),0)
async function report(bytes){
 for(const page of await clients.matchAll({includeUncontrolled:true,type:'window'}))page.postMessage({campaign:'21',fraction:bytes/total})
}
async function keep(cache,url){
 if(await cache.match(url))return
 for(let i=0;i<2;i++){
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),url.endsWith('mp4')?110000:45000)
  try{
   const r=await fetch(url,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ac.signal})
   if(!r.ok||r.status===206||(!url.endsWith('.html')&&/text\/html/.test(r.headers.get('content-type'))))throw Error('Neúplná kópia')
   // Consume one large film at a time. Never cache a partial HTTP response.
   if(weight.get(url)>5000000){
    const body=await r.blob()
    if(body.size!==weight.get(url))throw Error('Nedokončený prenos')
    const h=new Headers(r.headers)
    for(const k of ['content-encoding','transfer-encoding'])h.delete(k)
    h.set('content-length',String(body.size))
    await cache.put(url,new Response(body,{status:200,headers:h}))
   }else await cache.put(url,r)
   return
  }catch(e){if(i||e.name==='QuotaExceededError')throw e}finally{clearTimeout(timer)}
 }
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 // Recover space held by abandoned v21 installs without touching an
 // active previous game, its offline content or the player's saves.
 for(const old of await caches.keys())if(old.startsWith(namespace+'v21.0-')&&old!==cacheName){
  const c=await caches.open(old),rev=old.slice(namespace.length)
  if(!await c.match(new URL('ready-'+rev,root).href)&&!await c.match(new URL('base-'+rev,root).href))await caches.delete(old)
 }
 const cache=await caches.open(cacheName)
 if(await cache.match(baseOK))return
 let done=0,next=0,broken=false
 async function loader(){
  while(next<essential.length&&!broken){
    const url=essential[next++]
    try{await keep(cache,url)}catch(e){broken=true;throw e}
    done+=weight.get(url)
    if(next%5===0||done===baseBytes)await report(done)
  }
 }
 const result=await Promise.allSettled([loader(),loader(),loader()])
 const problem=result.find(r=>r.status==='rejected')
 if(problem)throw problem.reason
 await cache.put(baseOK,new Response('OK'))
})()))
async function state(){
 const cache=await caches.open(cacheName)
 return {base:!!await cache.match(baseOK),ok:!!await cache.match(complete),quota:!!await cache.match(limited)}
}
let filling
function fillFilms(){
 if(!filling)filling=(async()=>{
  try{
   const cache=await caches.open(cacheName)
   let done=baseBytes
   for(const u of films){
    await keep(cache,u)
    done+=weight.get(u);await report(done)
   }
   await cache.put(complete,new Response('OK'))
   return await state()
  }catch(e){
   if(e.name==='QuotaExceededError')try{await (await caches.open(cacheName)).put(limited,new Response('limited'))}catch{}
   return {base:true,ok:false,quota:e.name==='QuotaExceededError'}
  }
 })().finally(()=>filling=null)
 return filling
}
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(namespace)&&old!==cacheName)await caches.delete(old)
 await clients.claim()
})()))
self.addEventListener('message',e=>{
 // Only switch immediately when the requesting v21 tab is the sole
 // client. Another game in progress keeps its matching bundle.
 if(e.data?.type==='ready21')e.waitUntil((async()=>{
  const windows=await clients.matchAll({includeUncontrolled:true,type:'window'})
  const safe=windows.every(w=>!w.url.startsWith(root)||w.id===e.source.id)
  if(safe)await self.skipWaiting()
  e.ports[0]?.postMessage({safe})
 })())
 if(e.data?.type==='state21')e.waitUntil(state().then(r=>e.ports[0].postMessage(r)))
 if(e.data?.type==='films21')e.waitUntil(fillFilms().then(r=>e.ports[0].postMessage(r)))
})
async function part(res,range){
 if(!range)return res
 const m=/^bytes=(\d*)-(\d*)$/.exec(range.trim())
 if(!m||(!m[1]&&!m[2]))return res
 const blob=await res.blob(),len=blob.size,start=m[1]?+m[1]:Math.max(0,len-Number(m[2])),end=m[1]&&m[2]?Math.min(+m[2],len-1):len-1
 if(start>end||start>=len)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+len}})
 const headers=new Headers({'Accept-Ranges':'bytes','Content-Type':blob.type||res.headers.get('Content-Type'),'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+len})
 return new Response(blob.slice(start,end+1),{status:206,headers})
}
self.addEventListener('fetch',ev=>{
 const req=ev.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 let url=new URL(req.url);url.search='';url.hash=''
 const key=url.href===root?entry:url.href
 if(!all.has(key))return
 ev.respondWith((async()=>{
  try{
   const match=await (await caches.open(cacheName)).match(key)
   if(match)return await part(match,req.headers.get('Range'))
  }catch{}
  return fetch(req)
 })())
})
