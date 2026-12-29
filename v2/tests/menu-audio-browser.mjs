// Real private music pack verification. Public source does not include media.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {preview} from 'vite';
import {chromium} from 'playwright';
const root=new URL('..',import.meta.url).pathname;
if(!existsSync(root+'/dist/audio/office_menu_loop.ogg')){console.log('SKIP: private audio pack unavailable');process.exit(0);}
const server=await preview({root,preview:{host:'127.0.0.1',port:0}});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
try {
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
  window.__testMusic=[];
  window.Audio=new Proxy(window.Audio,{construct(target,args){const audio=Reflect.construct(target,args);window.__testMusic.push(audio);return audio;}});
 });
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/');
 await p.locator('.menu-home[data-art="ready"]').waitFor({state:'visible'});
 await p.locator('#menu-music').tap();
 const info=()=>p.evaluate(()=>window.__testMusic.filter(a=>a.src.includes('office_menu_')).map(a=>({src:a.src,duration:a.duration,currentTime:a.currentTime,paused:a.paused,volume:a.volume})));
 await p.waitForFunction(()=>window.__testMusic.some(a=>a.src.includes('office_menu_loop.ogg')&&a.currentTime>.25&&a.duration>65&&!a.paused));
 const first=(await info()).find(a=>a.src.includes('office_menu_loop.ogg'));
 assert.ok(first.duration>68&&first.duration<69,'first track shortened by 22 seconds');assert.ok(first.volume>0);
 await p.evaluate(()=>{const a=window.__testMusic.find(a=>a.src.includes('office_menu_loop.ogg'));a.currentTime=a.duration-2.5;});
 await p.waitForFunction(()=>window.__testMusic.some(a=>a.src.includes('office_menu_heroic.ogg')&&a.currentTime>.1&&!a.paused));
 const second=(await info()).find(a=>a.src.includes('office_menu_heroic.ogg'));
 assert.ok(second.duration>87&&second.duration<88,'original second track unchanged');
 await p.waitForFunction(()=>document.querySelector('#menu-music').dataset.musicState==='playing');
 assert.deepEqual(errors,[]);
 console.log('PASS real mobile-profile music playback: shortened loop',first.duration.toFixed(2),'s; original heroic',second.duration.toFixed(2),'s; crossfade and menu indicator');
 await context.close();
} finally {await browser.close();await new Promise(r=>server.httpServer.close(r));}
