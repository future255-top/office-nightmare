import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {drawSequence,sheets} from '../src/r8-motion.js';
for(const [id,url] of Object.entries(sheets))test(id+' R8 sheet, frame order and stable foot registration',()=>{
 const data=readFileSync(new URL(url));
 assert.equal(data.toString('ascii',8,12),'WEBP');
 const calls=[],ctx={drawImage(...args){calls.push(args)}};
 for(let i=0;i<16;i++){
   const a=drawSequence(ctx,url,id,200,300,120,i/16);
   assert.equal(a.f,i);
   assert.deepEqual(calls[i].slice(1,5),[i%4*312,Math.floor(i/4)*312,312,312]);
   assert.deepEqual(calls[i].slice(5),calls[0].slice(5));
 }
 assert.equal(drawSequence(ctx,url,id,200,300,120,1).f,15);
});
