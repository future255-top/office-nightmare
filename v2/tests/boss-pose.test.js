import test from 'node:test';
import assert from 'node:assert/strict';
import {bossPose} from '../src/game/boss-pose.js';
const boss={id:'excel-hydra',hp:80};
test('boss pose derives from authoritative targeting and attack phases',()=>{
 assert.equal(bossPose(boss,null),'idle');
 const attack={kind:'boss',source:boss.id,targets:['aegis']};
 for(const [p,pose] of [[0,'idle'],[.11,'idle'],[.12,'attack'],[.53,'attack'],[.94,'attack'],[.95,'idle'],[1,'idle']])assert.equal(bossPose(boss,attack,p),pose);
 assert.equal(bossPose(boss,{kind:'boss',source:'deadline-keeper'},.6),'idle');
 assert.equal(bossPose(boss,{kind:'hit',targets:['aegis']}),'idle');
 assert.equal(bossPose(boss,{kind:'hit',targets:[boss.id]}),'hit');
 assert.equal(bossPose(boss,{kind:'hit',targets:[boss.id],blocked:true}),'guard');
 assert.equal(bossPose(boss,{kind:'guard',source:boss.id}),'guard');
 assert.equal(bossPose(boss,{kind:'shield',targets:[boss.id]}),'guard');
 assert.equal(bossPose(boss,{kind:'shield',targets:['aegis']}),'idle');
 assert.equal(bossPose({...boss,hp:0},attack,.5),'defeat');
});
