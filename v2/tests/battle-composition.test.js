import {test} from 'node:test';
import assert from 'node:assert/strict';
import {arenaCrop,bossFormation,hydraFrame,bakedHydraFrame,bossHitBox} from '../src/game/battle-composition.js';
const iw=1672,ih=941,idleWidth=816,idleHeight=434;
const sizes=[[1260,425],[1280,480],[693,205],[667,201],[800,250],[1150,405],[640,225]];
const poses=[['idle',816,434],['attack',828,427],['hit',712,443],['defeat',814,272]];
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);
test('painted arena crop preserves equal horizontal and vertical scale at every landscape field size',()=>{
 for(const [W,H] of sizes){
  const c=arenaCrop(W,H,iw,ih);
  near(W/c.sw,H/c.sh);near(W/c.sw,c.scale);
  assert.ok(c.sx>=0&&c.sy>=0&&c.sx+c.sw<=iw+1e-8&&c.sy+c.sh<=ih+1e-8);
 }
});
test('Hydra stands deeper than heroes and every pose preserves its exact native aspect ratio and fits the field',()=>{
 for(const [W,H] of sizes){
  const c=arenaCrop(W,H,iw,ih),{cx,floor,heroFloor}=bossFormation(W,H,iw,ih,c);
  assert.ok(floor>=H*.59-1e-8&&floor<=H*.63+1e-8);assert.ok(heroFloor-floor>=H*.25);
  for(const [pose,width,height] of poses)for(const p of [0,.5,1]){
   const f=hydraFrame({W,H,cx,floor,idleWidth,idleHeight,width,height,p,pose});
   near(f.w/f.h,width/height);
   assert.ok(f.x>=0&&f.y>=0&&f.x+f.w<=W&&f.y+f.h<=heroFloor);
   const hit=bossHitBox(f,'excel-hydra',pose!=='defeat');
   assert.ok(hit.cx>f.x&&hit.cx<f.x+f.w&&hit.cy>f.y&&hit.cy<f.y+f.h);
   assert.equal(hit.alive,pose!=='defeat');
  }
  const baked=bakedHydraFrame(W,H,iw,ih,c);
  near(baked.w/baked.h,(iw*.502)/(ih*.419));
 }
});
