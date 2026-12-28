import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({root:new URL('..',import.meta.url).pathname,server:{host:'127.0.0.1',port:0}});await server.listen();
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/battle.html');
 const results=await p.evaluate(async()=>{
  const {mountIllustratedRenderer}=await import('/src/illustrated-renderer.js');
  const {heroArt}=await import('/src/illustrated-art.js');
  const {HERO_BY_ID}=await import('/src/game/catalog.js');
  const viewport=document.createElement('div'),canvas=document.createElement('canvas'),fallback=document.createElement('div');
  viewport.style.cssText='position:fixed;inset:0;width:800px;height:420px;z-index:90';canvas.style.cssText='width:100%;height:100%';
  viewport.append(canvas,fallback);document.body.append(viewport);
  const renderer=mountIllustratedRenderer({canvas,viewport,fallback,onTarget:()=>{}});
  const read=()=>JSON.parse(viewport.dataset.heroPoses);
  const units=ids=>ids.map(id=>({id,name:HERO_BY_ID[id].name,hp:20,shield:0}));
  const view=ids=>({boss:{id:'excel-hydra',name:'Excel Hydra',hp:80},heroes:units(ids)});
  const test=[];
  try{
   for(let i=0;i<200&&viewport.dataset.artReady==='loading';i++)await new Promise(r=>setTimeout(r,20));
   if(viewport.dataset.artReady!=='true')throw Error('art not loaded');
   for(const ids of [['aegis','chronos','ember'],['elixir','aegis','ember']]){
    const v=view(ids);renderer.sync(v,null);
    for(const id of ids){
     if(test.some(t=>t.id===id))continue;
     const declared=Object.keys(heroArt[id]);
     const poseIdle=read()[id];const unit=v.heroes.find(h=>h.id===id);
     unit.shield=8;renderer.sync(v,null);const poseShield=read()[id];unit.shield=0;
     const ctl=new AbortController(),hit=renderer.animate({kind:'hit',source:'excel-hydra',targets:[id],duration:320,color:'#f66',blocked:false},ctl.signal);
     const poseHit=read()[id];ctl.abort();await hit;
     const ctl2=new AbortController(),blocked=renderer.animate({kind:'hit',source:'excel-hydra',targets:[id],duration:320,color:'#6df',blocked:true},ctl2.signal);
     const poseBlocked=read()[id];ctl2.abort();await blocked;
     const poseReset=read()[id];
     unit.hp=0;renderer.sync(v,null);const poseFallen=read()[id];
     v.phase='victory';renderer.sync(v,null);const poseFallenVictory=read()[id];
     unit.hp=1;unit.shield=8;renderer.sync(v,null);const poseVictory=read()[id];
     v.phase='player';unit.shield=0;unit.hp=20;renderer.sync(v,null);const poseRestart=read()[id];
     const ctl3=new AbortController(),signature=renderer.animate({kind:'cast',pose:'ultimate',source:id,targets:[id==='elixir'||id==='aegis'?id:'excel-hydra'],color:'#4ce',duration:1200},ctl3.signal);
     const phases=[read()[id]];
     for(let i=0;i<240&&viewport.dataset.ultimatePhase;i++){await new Promise(r=>requestAnimationFrame(r));const phase=viewport.dataset.ultimatePhase;if(phase&&phase!==phases.at(-1))phases.push(phase);}
     if(viewport.dataset.ultimatePhase){ctl3.abort();throw Error('ultimate did not finish');}
     await signature;const poseAfterSignature=read()[id];
     test.push({id,declared,poseIdle,poseShield,poseHit,poseBlocked,poseReset,poseFallen,poseFallenVictory,poseVictory,poseRestart,phases,poseAfterSignature});
    }
   }
   return test;
  }finally{renderer.dispose();viewport.remove();}
 });
 assert.equal(results.length,4);
 for(const r of results){assert.deepEqual(r.declared,['idle','cast','guard','hit','fallen','victory','signature','charge','release']);assert.deepEqual([r.poseIdle,r.poseShield,r.poseHit,r.poseBlocked,r.poseReset,r.poseFallen,r.poseFallenVictory,r.poseVictory,r.poseRestart,r.phases,r.poseAfterSignature],['idle','guard','hit','guard','idle','fallen','fallen','victory','idle',['charge','signature','release'],'idle']);}
 console.log('PASS four hero renderer fixtures: decoded assets, idle, shield guard, hit, blocked hit, fallen, dead during victory, victory, three-phase ultimate and reset',results.map(r=>r.id).join(', '));
}finally{await browser.close();await server.close();}
