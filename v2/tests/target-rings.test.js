import test from 'node:test';
import assert from 'node:assert/strict';
import {drawEligibleRing,drawBossCorners} from '../src/target-rings.js';
import {hydraGuard,hydraImpact,HYDRA_WARD_PANELS} from '../src/hydra-effects.js';
import {readFileSync} from 'node:fs';
function recorder(){
  const calls=[],grad={addColorStop(...a){calls.push(['stop',...a]);}};
  let depth=0;
  const ctx=new Proxy({},{
    get(o,k){
      if(k==='createLinearGradient'||k==='createRadialGradient')return (...a)=>{calls.push([k,...a]);return grad;};
      if(k==='save')return ()=>{depth++;calls.push([k])};
      if(k==='restore')return ()=>{depth--;calls.push([k])};
      if(k in o)return o[k];
      return (...a)=>calls.push([k,...a]);
    },
    set(o,k,v){o[k]=v;calls.push(['set',k,v]);return true;}
  });
  return {ctx,calls,depth:()=>depth};
}
test('eligible ally has two bright floor ellipses, no corner markers or sprite path',()=>{
  const {ctx,calls,depth}=recorder();
  drawEligibleRing(ctx,{x:300,y:440,r:100,H:500});
  const ellipses=calls.filter(c=>c[0]==='ellipse');
  assert.equal(ellipses.length,4);assert.ok(ellipses.every(c=>c[1]===300&&c[2]===440&&c[4]<=20));
  assert.ok(calls.some(c=>c[0]==='set'&&c[2]==='#00d7ff'));
  assert.ok(!calls.some(c=>c[0]==='lineTo'||c[0]==='drawImage'));assert.equal(depth(),0);
});
test('boss ring is segmented orange and boss-only corners are separate',()=>{
  const {ctx,calls,depth}=recorder();
  drawEligibleRing(ctx,{x:600,y:310,r:220,H:500,boss:true});
  assert.equal(calls.filter(c=>c[0]==='ellipse').length,18);
  assert.ok(calls.some(c=>c[0]==='set'&&c[2]==='#ffab40'));
  drawBossCorners(ctx,{x:350,y:60,w:500,h:250},500);
  assert.equal(calls.filter(c=>c[0]==='lineTo').length,8);assert.equal(depth(),0);
});
test('Hydra has exactly three glass panels and three spreadsheet emblems; blocked impact redraws it',()=>{
  assert.equal(HYDRA_WARD_PANELS.length,3);
  assert.ok(HYDRA_WARD_PANELS.every(p=>p.pts.every(([x,y])=>x>=0&&x<=1&&y>=0&&y<=1)));
  const {ctx,calls,depth}=recorder(),frame={x:300,y:45,w:540,h:270};
  hydraGuard(ctx,frame,500,.76);assert.equal(calls.filter(c=>c[0]==='strokeRect').length,3); assert.equal(depth(),0);
  hydraImpact(ctx,{frame,H:500,p:.5,blocked:true});assert.equal(calls.filter(c=>c[0]==='strokeRect').length,6);assert.equal(depth(),0);
});
test('renderer does not add ally silhouette glow on eligible targets',()=>{
  const source=readFileSync(new URL('../src/illustrated-renderer.js',import.meta.url),'utf8');
  assert.match(source,/if\(eligible\)drawEligibleRing\(ctx,/);
  assert.doesNotMatch(source,/if\(eligible\)\s*\{\s*glow/);
});
