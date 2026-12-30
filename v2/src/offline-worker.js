/* Build replaces the two tokens with an immutable release manifest.
 * No save data, external requests or unrelated apps are intercepted. */
const release=__RELEASE__;
const files=__FILES__;
const scope=self.registration.scope;
const namespace='office-nightmares-v2::'+scope+'::';
const cacheName=namespace+release;
const urls=new Set(files.map(path=>new URL(path,scope).href));
const root=new URL(scope);
const entries=new Map(['hra-20.html','boj-20.html','hra-19.html','boj-19.html','hra-18.html','boj-18.html','story02/pick-18.html','hra-17.html','boj-17.html','hra-16.html','boj-16.html','hra-15.html','boj-15.html','hra-145.html','boj-145.html','hra-144.html','boj-144.html','hra-143.html','boj-143.html','hra-142.html','boj-142.html','index.html','battle.html','playtest.html','hra-141.html','boj.html','story02/index.html'].filter(path=>files.includes(path)).map(path=>[new URL(path,scope).pathname,new URL(path,scope).href]));
entries.set(root.pathname,new URL('index.html',scope).href);

function acceptable(response,url){
  if(!response.ok||response.redirected)return false;
  const type=response.headers.get('content-type')?.toLowerCase()??'';
  const path=new URL(url).pathname;
  if(path.endsWith('.html'))return type.includes('text/html');
  if(path.endsWith('.js'))return /(?:javascript|ecmascript)/.test(type);
  if(path.endsWith('.css'))return type.includes('text/css');
  return true;
}
self.addEventListener('install',event=>{
  // A new release only activates after all required resources are fetched.
  // Never skipWaiting: an existing tab should keep its old matching bundle.
  event.waitUntil((async()=>{
    try{
      const cache=await caches.open(cacheName);
      // Consume each response before opening another request, avoiding
      // unbounded body buffers / connection pressure on small devices.
      for(const url of urls){
        const abort=new AbortController();
        const timer=setTimeout(()=>abort.abort(),10000);
        try{
          const response=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'error',signal:abort.signal});
          if(!acceptable(response,url))throw new Error('PRECACHE_FAILED '+new URL(url).pathname);
          await cache.put(url,response);
        }finally{clearTimeout(timer);}
      }
    }catch(error){await caches.delete(cacheName);throw error;}
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys())if(name.startsWith(namespace)&&name!==cacheName)await caches.delete(name);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return;
  const key=request.mode==='navigate'?entries.get(url.pathname):urls.has(url.href)?url.href:null;
  if(!key)return;
  // Use only this release's full cache; if evicted, try the network.
  event.respondWith((async()=>{
    try{const cache=await caches.open(cacheName);const response=await cache.match(key);if(response)return response;}catch{}
    return fetch(request);
  })());
});
