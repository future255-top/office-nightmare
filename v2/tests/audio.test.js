import test from 'node:test';
import assert from 'node:assert/strict';
import {CARD_AUDIO,VOICES,HYDRA,PBI,TRACKS,pickVariant,audioCues,ULTIMATE_LENGTH} from '../src/game/audio-cues.js';
import {CARDS} from '../src/game/catalog.js';
import {createGameAudio} from '../src/game/game-audio.js';

const ctx={before:{boss:{id:'excel-hydra',shield:5},heroes:[{id:'aegis',shield:7}]},signal:new AbortController().signal};
test('all actual catalog cards map to distinct approved recordings and only supplied voices',()=>{
 assert.deepEqual(Object.keys(CARD_AUDIO).sort(),CARDS.map(c=>c.id).sort());
 assert.equal(new Set(Object.values(CARD_AUDIO)).size,16);
 assert.equal(Object.keys(VOICES).length,4);
 for(const id of Object.keys(ULTIMATE_LENGTH))assert.ok(CARDS.some(c=>c.id===id&&!c.starter));
});
test('events distinguish absorbed, broken, hit, defeat and four nonrepeating boss sounds',()=>{
 assert.equal(audioCues({type:'damage',target:'aegis',amount:0,absorbed:7},ctx)[0][0],'battle_shield_break');
 assert.equal(audioCues({type:'damage',target:'aegis',amount:0,absorbed:4},ctx)[0][0],'battle_shield_block');
 assert.equal(audioCues({type:'damage',target:'excel-hydra',amount:2,absorbed:0},ctx)[0][0],'battle_boss_hit');
 assert.equal(audioCues({type:'bossAction',bossId:'excel-hydra',kind:'all'},ctx,list=>list[0])[1][0],HYDRA[0]);
 assert.equal(audioCues({type:'bossAction',bossId:'deadline-keeper',kind:'all'},ctx,list=>list[0]).length,1);
 assert.equal(PBI.length,4);assert.notEqual(pickVariant(HYDRA,HYDRA[0],()=>0),HYDRA[0]);
});
test('audio unlock, scene routing, volume persistence, missing media and skip are nonblocking',async()=>{
 const played=[],paused=[],storage=new Map();const store={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
 class FakeAudio{constructor(url){this.src=url;}play(){played.push(this.src);return Promise.resolve();}pause(){paused.push(this.src);}}
 const a=createGameAudio({storage:store,AudioClass:FakeAudio,Context:null});
 a.play('cards_select');assert.equal(played.length,0);
 a.unlock();assert.match(played[0],/office_menu_heroic/);
 a.setScene('menu');assert.equal(played.length,1);
 a.setScene('battle');assert.match(played.at(-1),/office_battle_loop/);
 a.setScene('battle');assert.equal(played.length,2);
 a.set('music',.2);assert.equal(a.settings().music,.2);
 const controller=new AbortController();a.event({type:'cardPlayed',cardId:'chrono-rez'}, {...ctx,signal:controller.signal});
 assert.ok(played.some(x=>x.includes('chronos_absolutna_hodnota')));
 assert.ok(played.some(x=>x.includes('voice_chrono_rez')));
 controller.abort();assert.ok(paused.some(x=>x.includes('voice_chrono_rez')));
 a.dispose();const restored=createGameAudio({storage:store,AudioClass:FakeAudio,Context:null});assert.equal(restored.settings().music,.2);restored.dispose();
});
test('audio exception and missing files cannot reject game events',async()=>{
 class Broken{constructor(){throw Error('missing');}}
 const a=createGameAudio({AudioClass:Broken,Context:null});a.unlock();
 assert.doesNotThrow(()=>a.event({type:'cardPlayed',cardId:'chrono-rez'},ctx));a.dispose();
});

test('mobile playback rejection is visible and a subsequent user gesture restarts native music',async()=>{
 const attempted=[],states=[];let allow=false,instances=[];
 class NativeAudio{
   constructor(src){this.src=src;instances.push(this);}
   play(){attempted.push(this.src);return allow?Promise.resolve():Promise.reject(new Error('autoplay'));}
   pause(){}
 }
 class SuspendedContext{
   state='suspended';
   resume(){return Promise.reject(new Error('blocked'));}
   createMediaElementSource(){throw Error('Music must not depend on WebAudio');}
   close(){return Promise.resolve();}
 }
 const a=createGameAudio({AudioClass:NativeAudio,Context:SuspendedContext,fetcher:()=>Promise.reject(Error('offline')),onMusicState:s=>states.push(s)});
 assert.equal(a.musicState(),'locked');a.unlock();await new Promise(r=>setImmediate(r));assert.equal(a.musicState(),'blocked');
 allow=true;a.unlock();await new Promise(r=>setImmediate(r));assert.equal(a.musicState(),'playing');assert.equal(attempted.filter(x=>x.includes('office_menu_heroic')).length,2);
 a.set('music',0);assert.equal(a.musicState(),'muted');a.set('music',.38);assert.equal(a.musicState(),'playing');assert.ok(instances.at(-1).volume>.4);
 assert.ok(states.includes('blocked')&&states.includes('playing'));a.dispose();
});
