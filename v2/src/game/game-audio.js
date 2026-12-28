import {TRACKS,audioCues,pickVariant,audioNames,VOICES} from './audio-cues.js';
const DEFAULT={master:.8,music:.38,sfx:.75,ui:.52,voice:.8};
const clamp=n=>Math.min(1,Math.max(0,Number(n)||0));
const settingKey='office-nightmares:v2:audio';
export function createGameAudio({storage,AudioClass=globalThis.Audio,Context=globalThis.AudioContext??globalThis.webkitAudioContext,fetcher=globalThis.fetch,base='./audio/',rng=Math.random}={}){
 let settings={...DEFAULT};try{const saved=JSON.parse(storage?.getItem(settingKey)||'{}');for(const k of Object.keys(DEFAULT))if(typeof saved[k]==='number')settings[k]=clamp(saved[k]);}catch{}
 let context,unlocked=false,disposed=false,hidden=false,scene='menu',current=null,menuIndex=0,duckUntil=0,duckTimer=0,fadeTimer=0,returnTimer=0,previousVariant='',token=0;
 const active=new Set(),buffers=new Map(),failed=new Set(),musicEntries=new Set();
 const gain=(kind,volume=1)=>settings.master*settings[kind]*volume*(hidden?0:1)*(kind==='music'&&Date.now()<duckUntil ? .5 : 1);
 function update(){for(const x of active){if(x.gain)x.gain.gain.value=gain(x.kind,x.volume);else x.el.volume=gain(x.kind,x.volume);}for(const x of musicEntries){if(x.gain)x.gain.gain.value=gain('music',x.fade);else x.el.volume=gain('music',x.fade);}}
 function set(k,v){if(!Object.hasOwn(DEFAULT,k))return;settings[k]=clamp(v);try{storage?.setItem(settingKey,JSON.stringify(settings));}catch{}update();}
 function load(name){if(!context||failed.has(name))return Promise.resolve(null);if(!buffers.has(name)){const p=Promise.resolve().then(()=>fetcher(base+name+'.ogg')).then(r=>{if(!r.ok)throw Error('missing');return r.arrayBuffer();}).then(b=>context.decodeAudioData(b)).catch(()=>{failed.add(name);return null;});buffers.set(name,p);}return buffers.get(name);}
 function stop(x){try{x.source?.stop();x.el?.pause();}catch{}active.delete(x);}
 function play(name,kind='sfx',volume=1,signal){
  if(!name||!unlocked||disposed||hidden||!settings.master||!settings[kind]||failed.has(name)||signal?.aborted)return;
  // Never wait on playback or decoding in the battle loop.
  if(context){const epoch=token;void load(name).then(buffer=>{
    if(!buffer||disposed||hidden||signal?.aborted||epoch!==token)return;
    try{const source=context.createBufferSource(),g=context.createGain();source.buffer=buffer;g.gain.value=gain(kind,volume);source.connect(g);g.connect(context.destination);
     const entry={source,gain:g,kind,volume};active.add(entry);source.onended=()=>{active.delete(entry);g.disconnect();};
     if(signal){signal.addEventListener('abort',()=>stop(entry),{once:true});}
     if(active.size>12)stop(active.values().next().value);source.start();
    }catch{}
  });return;}
  if(!AudioClass)return;
  try{const el=new AudioClass(base+name+'.ogg');const entry={el,kind,volume};active.add(entry);el.volume=gain(kind,volume);el.onended=()=>active.delete(entry);el.onerror=()=>{failed.add(name);active.delete(entry);};signal?.addEventListener('abort',()=>stop(entry),{once:true});if(active.size>12)stop(active.values().next().value);Promise.resolve(el.play()).catch(()=>active.delete(entry));}catch{}
 }
 function removeMusic(x){if(!x)return;try{x.el.pause();x.el.src='';x.gain?.disconnect();}catch{}musicEntries.delete(x);}
 function makeMusic(name,loop){if(!AudioClass||failed.has(name))return null;try{const el=new AudioClass(base+name+'.ogg');el.loop=loop;el.preload='auto';const x={el,fade:0,name};if(context){try{const src=context.createMediaElementSource(el),g=context.createGain();src.connect(g);g.connect(context.destination);x.gain=g;}catch{}}musicEntries.add(x);update();return x;}catch{return null;}}
 function switchTrack(name,loop=false,ms=2000){
  if(!unlocked||disposed||!name||current?.name===name)return;
  const next=makeMusic(name,loop);if(!next)return;
  const old=current;current=next;clearInterval(fadeTimer);
  for(const entry of musicEntries)if(entry!==next&&entry!==old)removeMusic(entry);
  next.el.onerror=()=>{failed.add(name);if(current===next){removeMusic(next);current=null; if(scene!=='menu')setScene('menu');else {const alternate=TRACKS.menu.find(n=>!failed.has(n));if(alternate)switchTrack(alternate,false,0);}}};
  next.el.onended=()=>{if(current!==next)return;if(scene==='menu'){menuIndex=1-menuIndex;switchTrack(TRACKS.menu[menuIndex],false,2500);}else if(scene==='prologue')setScene('menu');};
  next.el.ontimeupdate=()=>{if(scene==='menu'&&current===next&&next.el.duration-next.el.currentTime<=3&&next.el.duration>5){menuIndex=1-menuIndex;switchTrack(TRACKS.menu[menuIndex],false,3000);}};
  Promise.resolve(next.el.play()).catch(()=>{if(current===next){removeMusic(next);current=null;}});
  const started=Date.now(),oldFade=old?.fade??0;
  const tick=()=>{const p=ms?Math.min(1,(Date.now()-started)/ms):1;next.fade=p;if(old)old.fade=oldFade*(1-p);update();if(p===1){clearInterval(fadeTimer);removeMusic(old);}};
  tick();if(ms)fadeTimer=setInterval(tick,40);
 }
 function setScene(next){if(!TRACKS[next])next='menu';scene=next;clearTimeout(returnTimer);if(!unlocked)return;
  const name=next==='menu'?TRACKS.menu[menuIndex]:TRACKS[next][0];switchTrack(name,next==='battle',2000);
 }
 function unlock(){if(disposed)return; if(!unlocked){unlocked=true;if(Context)try{context=new Context();}catch{}if(context)void context.resume().catch(()=>{});setScene(scene);
   // preload effects in idle batches; music streams separately.
   if(context){const effects=audioNames.filter(n=>!Object.values(TRACKS).flat().includes(n));let i=0;const batch=()=>{if(disposed||i>=effects.length)return;void Promise.all(effects.slice(i,i+=6).map(load)).then(()=>setTimeout(batch,60));};batch();}
 }else if(context?.state==='suspended')void context.resume().catch(()=>{});if(!current)setScene(scene);}
 function duck(ms=2500,signal){duckUntil=Math.max(duckUntil,Date.now()+ms);clearTimeout(duckTimer);update();duckTimer=setTimeout(update,duckUntil-Date.now()+10);signal?.addEventListener('abort',()=>{duckUntil=0;clearTimeout(duckTimer);update();},{once:true});}
 function event(e,ctx){if(e.type==='cardPlayed'&&VOICES[e.cardId])duck(1800,ctx.signal);for(const [n,k,v] of audioCues(e,ctx,list=>previousVariant=pickVariant(list,previousVariant,rng)))play(n,k,v,ctx.signal);}
 function result(outcome){if(!unlocked)return;scene='menu';token++;for(const x of active)stop(x);clearInterval(fadeTimer);for(const x of musicEntries)removeMusic(x);current=null;play(outcome==='victory'?'reward_victory':'reward_defeat','sfx',.85);clearTimeout(returnTimer);returnTimer=setTimeout(()=>setScene('menu'),outcome==='victory'?3600:2200);}
 function visibility(value){hidden=value;update();if(hidden){for(const x of active)stop(x);for(const x of musicEntries)x.el.pause();}else if(unlocked){if(current)void Promise.resolve(current.el.play()).catch(()=>{});else setScene(scene);}}
 function dispose(){disposed=true;token++;clearInterval(fadeTimer);clearTimeout(duckTimer);clearTimeout(returnTimer);for(const x of active)stop(x);for(const x of musicEntries)removeMusic(x);try{void context?.close();}catch{}}
 return {unlock,setScene,play,event,result,duck,set,settings:()=>({...settings}),visibility,dispose};
}
