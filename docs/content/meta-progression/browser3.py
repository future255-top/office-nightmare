"""Isolated test origin via Playwright interception. No listener or external requests."""
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright
base = Path(__file__).resolve().parent
origin = 'http://127.0.0.1:38777'
def serve(route):
    url = urlsplit(route.request.url)
    path = (base/url.path.lstrip('/')).resolve()
    if url.netloc != '127.0.0.1:38777':
        route.abort()
    elif url.path=='/':
        route.fulfill(content_type='text/plain',body='ON1')
    elif path.parent==base and path.suffix=='.mjs' and path.is_file():
        route.fulfill(content_type='text/javascript',body=path.read_text())
    else:
        route.abort()

with sync_playwright() as pw:
    if not Path(pw.chromium.executable_path).is_file():
        print('SKIP missing Playwright Chromium')
        raise SystemExit(77)
    browser=pw.chromium.launch(executable_path=pw.chromium.executable_path)
    ctx=browser.new_context(service_workers='block')
    ctx.route('**/*',serve)
    def open_session():
        page=ctx.new_page()
        page.goto(origin)
        page.evaluate("async()=>{window.store=await (await import('/storage.mjs')).indexed(indexedDB,'on3-test')}")
        return page
    a,b=open_session(),open_session()
    a.evaluate("async()=>{await store.cas(0,{...await store.read(),revision:1})}")
    assert b.evaluate("""async()=>{try{await store.cas(0,{revision:1})}catch(e){return e.message}}""")=='STALE'
    a.reload()
    a.evaluate("async()=>{window.store=await (await import('/storage.mjs')).indexed(indexedDB,'on3-test')}")
    assert a.evaluate("async()=>(await store.read()).revision")==1
    assert a.evaluate("""async()=>{const {importInto}=await import('/transfer.mjs')
      try{await importInto(store,1,'{}')}catch(e){return (await store.read()).revision===1}}""")
    # Close with an active readwrite transaction. Both atomic outcomes are legal.
    b.evaluate("""async()=>{const next={...await store.read(),revision:2,marker:'x'.repeat(500000)}
      window.pending=store.cas(1,next)}""")
    b.close()
    r=a.evaluate("""async()=>{const x=await store.read()
      if(x.revision===1&&!x.marker||x.revision===2&&x.marker.length===500000)return x.revision}""")
    assert r in (1,2)
    assert a.evaluate("""async()=>{const x=await store.read()
      try{await store.cas(x.revision,{...x,revision:x.revision+1,invalid:()=>0})}
      catch(e){return (await store.read()).revision===x.revision}}""")
    cdp=ctx.new_cdp_session(a)
    cdp.send('Storage.overrideQuotaForOrigin',{'origin':origin,'quotaSize':1024})
    assert a.evaluate("""async()=>{const x=await store.read()
      const large=new Uint8Array(4194304)
      for(let i=0;i<large.length;i+=65536)crypto.getRandomValues(large.subarray(i,i+65536))
      try{await store.cas(x.revision,{...x,revision:x.revision+1,large})}
      catch(e){return e.name==='QuotaExceededError'&&(await store.read()).revision===x.revision}}""")
    cdp.send('Storage.overrideQuotaForOrigin',{'origin':origin})
    assert a.evaluate("""async()=>{const db=await new Promise((ok,no)=>{
      const q=indexedDB.open('on3-test',2);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})
      db.close()
      try{await (await import('/storage.mjs')).indexed(indexedDB,'on3-test')}
      catch(e){return e.name==='VersionError'}}""")
    ctx.close()
    browser.close()
    print('PASS Chromium, revision after close',r)
