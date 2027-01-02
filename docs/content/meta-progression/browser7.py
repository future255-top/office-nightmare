"""One disposable context, two same-origin tabs, no live server or existing saves."""
import asyncio, json, os, uuid
from pathlib import Path
from browser5 import serve, origin, async_playwright

base=Path(__file__).resolve().parent

async def main():
    key='on-mp90-'+uuid.uuid4().hex
    async with async_playwright() as pw:
        exe=os.environ.get('ON_CHROMIUM')
        try:
            browser=await pw.chromium.launch(**({'executable_path':exe} if exe else {}))
        except Exception as e:
            if 'Executable doesn' not in str(e):
                raise
            print('UNVERIFIED missing Chromium',exe or pw.chromium.executable_path)
            return 77
        async with browser:
            ctx=await browser.new_context(service_workers='block')
            await ctx.route('**/*',serve)
            async def tab():
                page=await ctx.new_page()
                await page.goto(origin)
                await page.evaluate("""async k=>{
                  window.key=k
                  window.vault=await (await import('/storage.mjs')).indexed(indexedDB,k)
                }""",key)
                return page
            a,b=await tab(),await tab()
            async def write(page,root):
                return await page.evaluate("""async root=>{
                  try{await vault.cas(root.revision-1,root);return 'won'}
                  catch(e){return e.message==='STALE'?'STALE':e.name}
                }""",root)
            async def read(page):
                return await page.evaluate('()=>vault.read()')
            async def change(page,action):
                # Prepare with the real Path in Node, feed only the CAS arguments to IndexedDB.
                proc=await asyncio.create_subprocess_exec('node',str(base/'idb7.mjs'),action,
                      stdin=asyncio.subprocess.PIPE,stdout=asyncio.subprocess.PIPE)
                raw,_=await proc.communicate(json.dumps(await read(page)).encode())
                assert proc.returncode==0
                return json.loads(raw)
            try:
                root=json.loads((Path(os.environ['ON_CACHE'])/'prize80.json').read_text())
                root['revision']=1
                assert await write(a,root)=='won'
                left,right=await asyncio.gather(change(a,'A'),change(b,'B'))
                assert await b.evaluate("""async s=>{
                  const orig=IDBObjectStore.prototype.put
                  IDBObjectStore.prototype.put=function(...args){
                    const req=orig.apply(this,args)
                    req.onsuccess=()=>this.transaction.abort()
                    return req
                  }
                  try{await vault.cas(1,s);return false}
                  catch(e){return ['AbortError','Error'].includes(e.name)}
                  finally{IDBObjectStore.prototype.put=orig}
                }""",right)
                assert await read(a)==root
                race=await asyncio.gather(write(a,left),write(b,right))
                assert sorted(race)==['STALE','won']
                winner=[left,right][race.index('won')]
                await b.close()
                b=await tab()
                assert await read(b)==winner
                back=await change(b,'return')
                assert await write(b,back)=='won'
                assert await write(a,left)=='STALE'
                await a.close()
                a=await tab()
                assert await read(a)==back
                # A deliberate third connection holds v1 until the blocked callback.
                assert await a.evaluate("""async()=>{
                  const hold=await new Promise((ok,no)=>{
                    const r=indexedDB.open(key,1)
                    r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)
                  })
                  return new Promise((ok,no)=>{
                    let blocked=false
                    const r=indexedDB.open(key,2)
                    r.onblocked=()=>{blocked=true;hold.close()}
                    r.onerror=()=>no(r.error)
                    r.onsuccess=()=>{
                      const db=r.result
                      const q=db.transaction('vault').objectStore('vault').get('root')
                      q.onsuccess=()=>{db.close();ok(blocked&&q.result.revision===3)}
                      q.onerror=()=>no(q.error)
                    }
                  })
                }""")
                assert await b.evaluate("""async()=>{
                  try{await vault.read();return false}catch(e){return e.name==='InvalidStateError'}
                }""")
                assert await a.evaluate("""async()=>{
                  try{await (await import('/storage.mjs')).indexed(indexedDB,key);return false}
                  catch(e){return e.name==='VersionError'}
                }""")
                print('PASS Chromium',browser.version,'two tabs, abort, race, reopen, return, blocked, upgrade, stale')
            finally:
                for page in list(ctx.pages):
                    await page.close()
                cleanup=await ctx.new_page()
                await cleanup.goto(origin)
                await cleanup.evaluate("""k=>new Promise((ok,no)=>{
                  const q=indexedDB.deleteDatabase(k)
                  q.onsuccess=()=>ok(true);q.onerror=q.onblocked=()=>no(Error('delete'))
                })""",key)
                await ctx.close()
    return 0
if __name__=='__main__':
    raise SystemExit(asyncio.run(asyncio.wait_for(main(),timeout=360)))
