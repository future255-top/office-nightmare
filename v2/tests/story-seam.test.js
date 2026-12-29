import test from 'node:test';
import assert from 'node:assert/strict';
import {portal} from '../scripts/portal.mjs';
test('Portal core stays inside the latch seam throughout camera zoom',()=>{
 const boxes=[];
 const c={save(){},restore(){},translate(){},transform(){},fillRect(...coords){boxes.push(coords)}};
 const run=(...args)=>portal(c,()=>{},x=>Math.max(0,Math.min(1,x)),...args);
 run(6,false,'intro','hall');run(4.8,false,'outro','hall');run(8,false,'outro','ready');
 assert.equal(boxes.length,0);
 for(let i=1;i<=145;i++){
   boxes.length=0;
   run(4.9+i/60,false,'outro','hall');
   assert.equal(boxes.length,3);
   const [x,y,w,h]=boxes[0],z=1.012+.069*i/145;
   const scale=1440/1672;
   assert.ok(Math.abs((x+w/2-872*scale)*z)<.1);
   assert.ok(Math.abs((y-405+220.5*scale)*z)<.1);
   assert.ok(Math.abs((y+h-405-201.5*scale)*z)<.1);
 }
 boxes.length=0;run(0,true,'outro','hall');assert.equal(boxes.length,3);
});
