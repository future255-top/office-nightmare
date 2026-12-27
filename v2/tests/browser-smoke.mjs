import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';

const server = await preview({
  root: new URL('..', import.meta.url).pathname,
  preview: {host:'127.0.0.1', port:0}
});
const port = server.httpServer.address().port;
const url = 'http://127.0.0.1:' + port;
const executablePath = process.env.CHROMIUM_EXECUTABLE || undefined;
const args = ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'];
let browser;
const legacyKey = 'office-nightmare-profile-v3';
try {
  browser = await chromium.launch({executablePath, args, headless: true});
  for (const [width, height] of [[1280,720],[844,390],[390,844]]) {
    const context = await browser.newContext({viewport:{width,height}});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', err => errors.push(err.message));
    await page.addInitScript(key => localStorage.setItem(key,'{"coins":77,"completed":[1]}'), legacyKey);
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('.viewport').dataset.renderer === 'three');
    assert.match(await page.locator('#status').textContent(), /Three\.js r180/);
    const dimensions = await page.locator('#scene').evaluate(canvas => ({w:canvas.width,h:canvas.height}));
    assert.ok(dimensions.w > 100 && dimensions.h > 100);
    const layout = await page.evaluate(() => ({
      sw:document.documentElement.scrollWidth,
      cw:document.documentElement.clientWidth,
      fallback:document.querySelector('#fallback').hidden
    }));
    assert.ok(layout.sw <= layout.cw + 1);
    assert.ok(layout.fallback);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),legacyKey),'{"coins":77,"completed":[1]}');
    assert.deepEqual(errors,[]);
    if (width === 1280 && process.env.SCREENSHOT_PATH) await page.screenshot({path:process.env.SCREENSHOT_PATH});
    console.log('PASS',width+'x'+height,dimensions);
    await context.close();
  }
  const context = await browser.newContext({viewport:{width:844,height:390}});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', err=>errors.push(err.message));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type,...args) {
      if (type === 'webgl2' || type === 'webgl' || type === 'experimental-webgl') return null;
      return original.call(this,type,...args);
    };
  });
  await page.goto(url);
  await page.waitForFunction(() => document.querySelector('.viewport').dataset.renderer === 'fallback');
  assert.equal(await page.locator('#fallback').isVisible(),true);
  assert.deepEqual(errors,[]);
  console.log('PASS explicit WebGL-unavailable fallback');
  await context.close();

  const lossContext = await browser.newContext({viewport:{width:844,height:390}});
  const loss = await lossContext.newPage();
  await loss.goto(url);
  await loss.waitForFunction(() => document.querySelector('.viewport').dataset.renderer === 'three');
  const triggered = await loss.locator('#scene').evaluate(canvas => {
    const extension = canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context');
    if (!extension) return false;
    extension.loseContext();
    return true;
  });
  assert.equal(triggered,true,'test browser must provide WEBGL_lose_context');
  await loss.waitForFunction(() => document.querySelector('.viewport').dataset.renderer === 'fallback');
  assert.equal(await loss.locator('#fallback').isVisible(),true);
  console.log('PASS WebGL context-loss fallback');
  await lossContext.close();
} finally {
  await browser?.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
