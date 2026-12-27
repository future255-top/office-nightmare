import test from 'node:test';
import assert from 'node:assert/strict';
import {createRenderBudget,RENDER_LIMITS,resizeDrawingBuffer} from '../src/render-budget.js';
function feed(b,start,ms,n){let t=start;for(let i=0;i<n;i++){t+=ms;b.observe(t);}return t;}
test('pixel limits respect native DPR and desktop/mobile cap at large sizes',()=>{
  const b=createRenderBudget();
  for(const [width,height,dpr,mobile] of [[1280,482,2,false],[844,244,3,true],[3840,2160,3,false],[568,153,1,true]]){
    assert.equal(b.configure({width,height,dpr,mobile}),true);
    const r=b.resolution();assert.ok(r.ratio<=Math.min(dpr,RENDER_LIMITS.maxDpr));
    assert.ok(Math.floor(width*r.ratio)*Math.floor(height*r.ratio)<=r.pixelCap);
  }
  assert.equal(b.configure({width:0,height:100}),false);
});
test('sustained slow frames downscale, brief fast period does not upscale, sustained fast restores',()=>{
  const b=createRenderBudget();b.configure({width:1280,height:720,dpr:2});
  let t=feed(b,0,35,25);assert.equal(b.resolution().level,1);
  t=feed(b,t,35,48);assert.equal(b.resolution().level,3);
  assert.ok(b.resolution().ratio<1);
  t=feed(b,t,16,24);assert.equal(b.resolution().level,3);
  t=feed(b,t,16,48);assert.equal(b.resolution().level,2);
  t=feed(b,t,16,144);assert.equal(b.resolution().level,0);
});
test('resume resets timing, not quality; a long hidden gap cannot reduce resolution',()=>{
  const b=createRenderBudget();
  let t=feed(b,0,35,25);assert.equal(b.resolution().level,1);
  b.resetTiming();assert.equal(b.resolution().level,1);
  t=feed(b,t+60000,16,25);assert.equal(b.resolution().level,1);
  assert.equal(b.resolution().frameMs,16);
});
test('drawing buffer avoids repeated allocation when ratio or size unchanged',()=>{
  const b=createRenderBudget();b.configure({width:844,height:244,dpr:3,mobile:true});
  let ratio=1,calls=0;const canvas={width:0,height:0};
  const renderer={getPixelRatio:()=>ratio,setDrawingBufferSize(w,h,r){calls++;ratio=r;canvas.width=Math.floor(w*r);canvas.height=Math.floor(h*r);}};
  resizeDrawingBuffer(renderer,b,canvas);resizeDrawingBuffer(renderer,b,canvas);
  assert.equal(calls,1);assert.ok(canvas.width*canvas.height<=600000);
  feed(b,0,35,25);resizeDrawingBuffer(renderer,b,canvas);assert.equal(calls,2);
});
