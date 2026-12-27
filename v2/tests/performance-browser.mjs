import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
const baseline=process.env.BASELINE_ONLY==='1';
let browser;
const settle=p=>p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
async function sample(p,ms=1800,calibration=false){
  await p.evaluate(()=>{window.__clearTimes=[];});
  await p.waitForTimeout(ms);
  return p.evaluate(calibration=>{
    const canvas=document.querySelector(calibration?'#scene':'#battle-scene'),r=canvas.getBoundingClientRect();
    const times=window.__clearTimes,intervals=times.slice(1).map((v,i)=>v-times[i]).sort((a,b)=>a-b);
    const q=n=>intervals.length?+intervals[Math.floor((intervals.length-1)*n)].toFixed(1):null;
    return {css:[Math.round(r.width),Math.round(r.height)],buffer:[canvas.width,canvas.height],pixels:canvas.width*canvas.height,clears:times.length,p50:q(.5),p95:q(.95),perf:JSON.parse(document.querySelector(calibration?'.viewport':'.arena').dataset.perf||'null')};
  },calibration);
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for(const [name,width,height,dpr,touch,reduced] of [
    ['desktop',1280,720,2,false,false],['mobile',844,390,3,true,false],['reduced',844,390,3,true,true]
  ]){
    const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,hasTouch:touch,isMobile:touch,reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:'block'});
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>{
      window.__clearTimes=[];
      const raf=window.requestAnimationFrame;
      window.requestAnimationFrame=fn=>raf(t=>{if(window.__slowRAF){const until=performance.now()+35;while(performance.now()<until){}}fn(t);});
      const original=WebGL2RenderingContext.prototype.clear;
      WebGL2RenderingContext.prototype.clear=function(...args){window.__clearTimes.push(performance.now());return original.apply(this,args);};
    });
    await p.goto(url);await p.waitForFunction(()=>document.documentElement.dataset.startup==='ready'&&document.querySelector('.arena').dataset.renderer==='three');
    const idle=await sample(p,750);
    await p.getByRole('button',{name:'Nový profil',exact:true}).click();
    await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();await settle(p);
    await p.waitForTimeout(1200);
    const battle=await sample(p);
    console.log(JSON.stringify({name,idle,battle}));
    if(!baseline){
      assert.ok(idle.clears<=2,'empty scene should render only on demand');
      assert.ok(battle.pixels<=(touch?600000:1200000),'pixel cap');
      assert.ok(battle.perf?.calls>0&&battle.perf.triangles>0,'renderer counters available');
      if(reduced)assert.ok(battle.clears<=2,'reduced-motion static scene should render only on demand');
      else assert.ok(battle.clears>3,'animated battle must still render');
      await p.locator('[data-card-id="aegis-validacia"]').click();
      await p.waitForFunction(()=>!!document.querySelector('[data-entity="ember"]').dataset.hitX);
      const xy=await p.locator('[data-entity="ember"]').evaluate(e=>({x:+e.dataset.hitX,y:+e.dataset.hitY}));
      assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,xy),'battle-scene');
      if(touch)await p.touchscreen.tap(xy.x,xy.y);else await p.mouse.click(xy.x,xy.y);
      await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#energy').textContent==='3/4');
      assert.match(await p.locator('[data-entity="ember"]').innerText(),/štít 8/);
      if(!reduced){
        await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(150);
        assert.ok((await sample(p,500)).clears<=2,'dynamic preference stops idle renders');
        await p.emulateMedia({reducedMotion:'no-preference'});await p.waitForTimeout(150);
        assert.ok((await sample(p,500)).clears>2,'animation resumes after preference change');
        if(name==='desktop'){
          const before=await p.locator('#energy').innerText();
          await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));});
          const hidden=await sample(p,600);assert.equal(hidden.clears,0);assert.equal(hidden.perf.mode,'hidden');
          await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
          assert.ok((await sample(p,500)).clears>2);assert.equal(await p.locator('#energy').innerText(),before);
          const level=await p.evaluate(()=>JSON.parse(document.querySelector('.arena').dataset.perf).level);
          // Sustained artificial delay exercises actual buffer downscale, not claimed device FPS.
          await p.evaluate(()=>window.__slowRAF=true);
          await p.waitForFunction(()=>JSON.parse(document.querySelector('.arena').dataset.perf).level>0,undefined,{timeout:10000});
          const slow=await sample(p,700);
          assert.ok(slow.perf.level>0&&slow.pixels<battle.pixels);
          await p.evaluate(()=>window.__slowRAF=false);
          console.log('PASS hidden/resume and slow-frame buffer scaling',JSON.stringify({initialLevel:level,slowLevel:slow.perf.level,pixels:slow.pixels}));
        }
      }else{
        await p.goto(url.replace('battle.html',''));await p.waitForFunction(()=>document.querySelector('.viewport').dataset.renderer==='three');
        const staticCalibration=await sample(p,600,true);assert.ok(staticCalibration.clears<=2&&staticCalibration.perf.mode==='static');
        assert.ok(staticCalibration.pixels<=600000);console.log('PASS calibration reduced-motion render-on-demand',JSON.stringify(staticCalibration));
      }
    }
    assert.deepEqual(errors,[]);await c.close();
  }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r));}
