import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--no-sandbox']});
try {
  for(const [w,h,touch] of [[1280,720,false],[844,390,true],[667,375,true]]){
    const c=await browser.newContext({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);await p.locator('.menu-home[data-art="ready"]').waitFor({state:'visible'});
    const click=async locator=>touch?locator.tap():locator.click();
    const menu=id=>p.locator('[data-menu="'+id+'"]'),btn=name=>p.getByRole('button',{name,exact:true});
    assert.equal(await menu('continue').isEnabled(),false);
    assert.equal(await p.locator('.menu-progress').innerText(),'0 / 2 bossov');
    assert.equal(await p.locator('.menu-hit').count(),6);
    if(process.env.MENU_SCREENSHOT_DIR)await p.screenshot({path:process.env.MENU_SCREENSHOT_DIR+'/menu-'+w+'.png'});
    await click(menu('guide'));assert.equal(await p.locator('.menu-catalog-card').count(),4);
    await click(btn('Ember'));assert.match(await p.locator('.menu-catalog-card').nth(3).innerText(),/Zlyhanie makra/);
    await click(btn('Späť'));await click(menu('settings'));assert.ok(await p.locator('#audio-dialog').isVisible());await click(btn('Hotovo'));
    await click(menu('heroes'));await p.locator('.roster-r3[data-art=ready]').waitFor({state:'visible'});assert.equal(await p.locator('.team-count').innerText(),'VYBRANÍ 3 / 3');
    /* Reinsert Chronos last: rendering must ignore selection order. */
    await click(p.locator('[data-hero=chronos]'));await click(p.locator('[data-hero=chronos]'));
    await click(p.locator('[data-hero=ember]'));assert.equal(await p.locator('.team-count').innerText(),'VYBRANÍ 2 / 3');assert.equal(await btn('Potvrdiť zostavu').isEnabled(),false);
    assert.ok(await p.locator('[data-hero=elixir]').isDisabled());await click(p.locator('[data-hero=ember]'));assert.equal(await p.locator('.team-count').innerText(),'VYBRANÍ 3 / 3');
    if(process.env.MENU_SCREENSHOT_DIR)await p.screenshot({path:process.env.MENU_SCREENSHOT_DIR+'/menu-heroes-'+w+'.png'});
    await click(btn('Potvrdiť zostavu'));assert.equal(await btn('Zamknuté').isEnabled(),false);assert.equal(await p.getByText('Deadline Keeper',{exact:true}).isVisible(),false);
    if(process.env.MENU_SCREENSHOT_DIR)await p.screenshot({path:process.env.MENU_SCREENSHOT_DIR+'/menu-map-'+w+'.png'});
    await click(btn('Začať súboj'));const story=p.frameLocator('.story-frame');await click(story.locator('#skip'));await click(story.getByRole('button',{name:'Elixir'}));await click(story.locator('#confirm'));await click(story.locator('#skip'));await click(story.locator('#replay'));await p.locator('.arena[data-art-ready=true]').waitFor({state:'visible'});
    assert.equal(await p.locator('#energy').innerText(),'4/4');assert.ok(await p.locator('[data-entity=ember]').isVisible());assert.deepEqual(await p.locator('#heroes [data-entity]').evaluateAll(nodes=>nodes.map(el=>el.dataset.entity)),['aegis','chronos','ember']);
    await click(p.locator('#pause-button'));await click(p.locator('#pause-menu'));
    assert.equal(await p.locator('.battle-shell').getAttribute('data-screen'),'menu');
    await click(menu('continue'));assert.equal(await p.locator('#energy').innerText(),'4/4');
    await click(p.locator('#end-turn'));await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#turn').textContent==='ŤAH 2');
    await click(p.locator('#pause-button'));await click(p.locator('#pause-menu'));await click(menu('continue'));assert.equal(await p.locator('#turn').innerText(),'ŤAH 2');
    await p.reload();await p.locator('.menu-home[data-art="ready"]').waitFor({state:'visible'});assert.match(await p.locator('.menu-status').innerText(),/Prerušený/);
    await click(menu('continue'));assert.ok(await btn('Zopakovať').isVisible());await click(btn('Zopakovať'));assert.equal(await p.locator('#turn').innerText(),'ŤAH 1');
    await p.setViewportSize({width:390,height:844});assert.ok(await p.locator('.orientation-gate').isVisible());assert.equal(await p.locator('.battle-shell').isVisible(),false);
    await p.setViewportSize({width:w,height:h});assert.equal(await p.locator('#turn').innerText(),'ŤAH 1');
    await click(p.locator('#pause-button'));await click(p.locator('#pause-menu'));await click(menu('new'));await click(p.locator('.game-confirm [value=cancel]'));assert.ok(await menu('continue').isEnabled());
    assert.deepEqual(errors,[]);
    console.log('PASS menu, guide, settings, team, locked map, actual battle, pause/resume, reload, portrait, reset cancellation:',w,h);
    await c.close();
  }
}finally{await browser.close();await new Promise(r=>server.httpServer.close(r));}
