import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,readdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {chromium} from 'playwright';
import {PROFILE_KEY} from '../src/game/profile-storage.js';
import {createProfile} from '../src/game/campaign.js';

const dist=resolve(import.meta.dirname,'../dist'),prefix='/v2/';
let blockFile=null;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/legacy.txt'){res.writeHead(200,{'content-type':'text/plain'});res.end('legacy');return;}
  if(!path.startsWith(prefix)){res.writeHead(404);res.end();return;}
  const file=path.slice(prefix.length)||'index.html';
  if(file===blockFile){res.writeHead(404);res.end('missing');return;}
  const full=resolve(dist,file);
  if(!full.startsWith(dist+'/')){res.writeHead(403);res.end();return;}
  try{
    const body=await readFile(full);
    const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css'}[extname(file)]??'application/octet-stream';
    res.writeHead(200,{'content-type':mime,'cache-control':'no-store'});res.end(body);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port,prefixURL=base+prefix,url=prefixURL+'battle.html';
const assetFiles=await readdir(resolve(dist,'assets'));
const battleModule=assetFiles.find(f=>/^battle-.*\.js$/.test(f)),battleCss=assetFiles.find(f=>/^battle-.*\.css$/.test(f)),calibrationModule=assetFiles.find(f=>/^calibration-.*\.js$/.test(f));
const raw=JSON.stringify(createProfile('offline-fixture'));
let browser;
const start=p=>p.waitForFunction(()=>document.documentElement.dataset.startup==='ready');
const offline=p=>p.waitForFunction(()=>document.documentElement.dataset.offline==='ready'&&navigator.serviceWorker.controller);
const saved=p=>p.evaluate(k=>localStorage.getItem(k),PROFILE_KEY);
async function newContext(options={}){
  return browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce',...options});
}
async function seed(p){
  await p.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);}, {key:PROFILE_KEY,raw});
}
async function fight(p){
  await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  await p.locator('[data-card-id="aegis-validacia"]').tap();
  await p.locator('[data-entity="ember"]').tap();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#energy').textContent==='3/4');
  assert.match(await p.locator('[data-entity="ember"]').innerText(),/štít 8/);
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for(const name of [battleModule,battleCss]){
    const context=await newContext(),p=await context.newPage();await seed(p);
    const target=prefixURL+'assets/'+name;
    await context.route(target,route=>route.abort('failed'));
    await p.goto(url);await p.waitForFunction(()=>document.documentElement.dataset.startup==='error');
    assert.equal(await p.locator('#startup').isVisible(),true);assert.equal(await p.locator('main').getAttribute('inert'),'');
    assert.match(await p.locator('#startup-message').innerText(),/nepodarilo/);assert.equal(await saved(p),raw);
    await context.unroute(target);
    await p.getByRole('button',{name:'Skúsiť znova'}).click();await start(p);
    assert.equal(await p.locator('#startup').isVisible(),false);assert.equal(await p.locator('main').getAttribute('inert'),null);
    assert.equal(await saved(p),raw);assert.equal(await p.getByRole('button',{name:'Excel Hydra',exact:true}).isEnabled(),true);
    console.log('PASS missing '+(name===battleModule?'module':'CSS')+' → controlled retry, unchanged profile');await context.close();
  }
  {
    const context=await newContext(),p=await context.newPage();await seed(p);
    await p.addInitScript(()=>{const original=window.setTimeout;window.setTimeout=(fn,ms,...a)=>original(fn,ms===12000?150:ms,...a);});
    let release;const gate=new Promise(r=>release=r);
    const target=prefixURL+'assets/'+battleModule;
    await context.route(target,async route=>{await gate;await route.continue();});
    await p.goto(url,{waitUntil:'commit'});await p.waitForFunction(()=>document.documentElement.dataset.startup==='timeout');
    assert.match(await p.locator('#startup-message').innerText(),/príliš dlho/);
    assert.equal(await p.getByRole('button',{name:'Skúsiť znova'}).isVisible(),true);
    release();await start(p);assert.equal(await saved(p),raw);
    console.log('PASS startup watchdog and late module completion');await context.close();
  }
  {
    blockFile='assets/'+calibrationModule;
    const context=await newContext(),p=await context.newPage();await seed(p);
    await p.goto(url);await start(p);
    await p.waitForFunction(()=>document.documentElement.dataset.offline==='unavailable',undefined,{timeout:20000});
    assert.equal(await p.evaluate(()=>navigator.serviceWorker.controller),null);
    assert.equal((await p.evaluate(()=>caches.keys())).filter(n=>n.includes('office-nightmares-v2::')).length,0);
    assert.equal(await saved(p),raw);
    blockFile=null;await p.reload();await start(p);await offline(p);
    console.log('PASS atomic failed precache, online game remains available, cache prepared after reload');await context.close();
  }
  {
    const context=await newContext(),p=await context.newPage();await seed(p);
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);await start(p);await offline(p);
    const cacheDetails=await p.evaluate(async()=>{
      const reg=await navigator.serviceWorker.ready;
      const name=(await caches.keys()).find(n=>n.startsWith('office-nightmares-v2::'));
      const c=await caches.open(name);return {scope:reg.scope,name,urls:(await c.keys()).map(req=>req.url)};
    });
    assert.equal(cacheDetails.scope,prefixURL);assert.ok(cacheDetails.name.includes(prefixURL));
    assert.equal(cacheDetails.urls.length,assetFiles.length+2);assert.ok(cacheDetails.urls.every(u=>u.startsWith(prefixURL)));
    assert.ok(cacheDetails.urls.includes(prefixURL+'index.html')&&cacheDetails.urls.includes(url));
    await p.evaluate(async()=>{const cache=await caches.open('legacy-test-cache');await cache.put('/legacy.txt',new Response('legacy sentinel'));});
    await context.setOffline(true);
    const battle=await context.newPage();battle.on('pageerror',e=>errors.push(e.message));await battle.goto(url);await start(battle);await offline(battle);
    assert.equal(await saved(battle),raw);await fight(battle);
    const attempt=JSON.parse(await saved(battle));assert.equal(attempt.activeBattle.bossId,'excel-hydra');
    await battle.reload();await start(battle);assert.equal(await battle.getByRole('button',{name:'Zopakovať',exact:true}).isVisible(),true);
    assert.equal(await saved(battle),JSON.stringify(attempt));
    const calibration=await context.newPage();await calibration.goto(prefixURL);await start(calibration);
    assert.ok(['three','fallback'].includes(await calibration.locator('.viewport').getAttribute('data-renderer')));
    assert.equal(await calibration.evaluate(async()=>{try{await fetch('/legacy.txt');return 'unexpected';}catch{return 'network failure';}}),'network failure');
    assert.ok(await calibration.evaluate(async()=>((await caches.keys()).includes('legacy-test-cache'))));
    assert.deepEqual(errors,[]);
    console.log('PASS warm-cache offline battle, reload/interruption, second entry, scope and legacy cache isolation, '+cacheDetails.urls.length+' resources');
    await context.close();
  }
  {
    const context=await newContext({serviceWorkers:'block'}),p=await context.newPage();await seed(p);
    await p.goto(url);await start(p);
    await p.waitForFunction(()=>document.documentElement.dataset.offline==='unavailable',undefined,{timeout:20000});
    await fight(p);
    console.log('PASS service worker blocked: online game playable');await context.close();
  }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
