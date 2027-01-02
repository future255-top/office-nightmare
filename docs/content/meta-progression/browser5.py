"""Disposable origin and storage only. No listener, accounts or production URL."""
import asyncio, json, os, uuid
from pathlib import Path
from urllib.parse import urlsplit
try:
    from playwright.async_api import async_playwright
except ImportError:
    print('UNVERIFIED missing Playwright')
    raise SystemExit(77)
base=Path(__file__).resolve().parent
origin='http://127.0.0.1:39185'
async def serve(route):
    u=urlsplit(route.request.url)
    path=(base/u.path.lstrip('/')).resolve()
    if u.netloc!='127.0.0.1:39185':
        await route.abort()
    elif u.path=='/':
        await route.fulfill(content_type='text/plain',body='ON/1')
    elif path.parent==base and path.suffix=='.mjs' and path.is_file():
        await route.fulfill(content_type='text/javascript',body=path.read_text())
    else:
        await route.abort()

async def main():
    key='on-test-'+uuid.uuid4().hex
    async with async_playwright() as pw:
        exe=os.environ.get('ON_CHROMIUM')
        try:
            browser=await pw.chromium.launch(**({'executable_path':exe} if exe else {}))
        except Exception as e:
            if 'Executable doesn' not in str(e):
                raise
            print('UNVERIFIED missing Chromium executable',exe or pw.chromium.executable_path)
            return 77
        async with browser:
            context=await browser.new_context(service_workers='block')
            await context.route('**/*',serve)
            async def tab():
                page=await context.new_page()
                await page.goto(origin)
                await page.evaluate("""async key=>{
                  window.testKey=key
                  window.vault=await (await import('/storage.mjs')).indexed(indexedDB,key)
                }""",key)
                return page
            a,b=await tab(),await tab()
            # Both sessions race on the same captured revision, in one origin.
            sample=json.loads((Path(os.environ['ON_CACHE'])/'free60.json').read_text())
            sample['revision']=1
            async def race(page):
                return await page.evaluate("""async s=>{
                  try{await vault.cas(0,s);return 'won'}catch(e){return e.message}
                }""",sample)
            assert sorted(await asyncio.gather(race(a),race(b)))==['STALE','won']
            await b.close()
            b=await tab()
            assert await b.evaluate('()=>vault.read()')==sample
            # Abort after an actual IDBObjectStore.put request has succeeded.
            assert await b.evaluate("""async()=>{
              const native=IDBObjectStore.prototype.put
              IDBObjectStore.prototype.put=function(...args){
                const req=native.apply(this,args)
                req.onsuccess=()=>this.transaction.abort()
                return req
              }
              try{await vault.cas(1,{revision:2})}
              catch(e){return ['AbortError','Error'].includes(e.name)}
              finally{IDBObjectStore.prototype.put=native}
            }""")
            assert await a.evaluate('()=>vault.read()')==sample
            # Hold the readwrite transaction open, then close the page.
            assert await b.evaluate("""async()=>{
              const native=IDBObjectStore.prototype.put
              const armed=new Promise(ok=>{
                IDBObjectStore.prototype.put=function(...args){
                  const req=native.apply(this,args)
                  const hold=()=>{this.get('hold').onsuccess=hold}
                  hold()
                  req.onsuccess=()=>ok(true)
                  return req
                }
              })
              window.writing=vault.cas(1,{...await vault.read(),revision:2})
              return Promise.race([armed,new Promise(ok=>setTimeout(()=>ok(false),5000))])
            }""")
            await b.close()
            b=await tab()
            restored=await b.evaluate('()=>vault.read()')
            assert restored in [sample,dict(sample,revision=2)]
            assert await a.evaluate("""async()=>{
              const d=await new Promise((ok,no)=>{
                const q=indexedDB.open(testKey,2)
                q.onsuccess=()=>ok(q.result)
                q.onerror=()=>no(q.error)
                q.onblocked=()=>no(Error('blocked upgrade'))
              })
              d.close()
              try{await vault.read()}catch(e){return e.name==='InvalidStateError'}
            }""")
            assert await b.evaluate("""async()=>{
              try{await (await import('/storage.mjs')).indexed(indexedDB,testKey)}
              catch(e){return e.name==='VersionError'}
            }""")
            await a.evaluate("""()=>new Promise((ok,no)=>{
              const q=indexedDB.deleteDatabase(testKey)
              q.onsuccess=()=>ok(true);q.onerror=q.onblocked=()=>no(Error('delete'))
            })""")
            print('PASS Chromium',browser.version,'durable revision',restored['revision'])
            await context.close()
    return 0
if __name__=='__main__':
    raise SystemExit(asyncio.run(asyncio.wait_for(main(),timeout=100)))
