const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),E=require("../dist/engine.js");
const root=path.join(__dirname,"../dist"),asset=p=>path.join(root,"assets",p),source=p=>fs.readFileSync(path.join(root,p),"utf8");
function webpDimensions(file){
 const b=fs.readFileSync(file);assert.equal(b.toString("ascii",0,4),"RIFF",file);assert.equal(b.toString("ascii",8,12),"WEBP",file);assert.equal(b.readUInt32LE(4)+8,b.length,file);
 for(let o=12;o+8<=b.length;){const k=b.toString("ascii",o,o+4),n=b.readUInt32LE(o+4),p=o+8;assert(p+n<=b.length,file);
  if(k==="VP8X")return [1+b.readUIntLE(p+4,3),1+b.readUIntLE(p+7,3)];
  if(k==="VP8 "){assert.equal(b.toString("hex",p+3,p+6),"9d012a");return [b.readUInt16LE(p+6)&0x3fff,b.readUInt16LE(p+8)&0x3fff]}
  if(k==="VP8L"){assert.equal(b[p],47);const q=b.readUInt32LE(p+1);return [1+(q&16383),1+((q>>>14)&16383)]}
  o=p+n+(n%2);
 }throw Error("No image dimensions: "+file);
}
const images=fs.readdirSync(asset("")).filter(f=>f.endsWith(".webp")),audio=fs.readdirSync(asset("audio")).filter(f=>f.endsWith(".mp3"));
assert.equal(images.length,30);assert.equal(audio.length,14);
for(const f of images){const [w,h]=webpDimensions(asset(f));assert(w>=500&&h>=500,f)}
for(const f of audio){const b=fs.readFileSync(asset("audio/"+f));assert(b.length>1000&&((b.toString("ascii",0,3)==="ID3")||(b[0]===255&&(b[1]&224)===224)),f)}
const redesigns=["oracle","hex","aurora"].flatMap(id=>["portrait","idle","cast"].map(p=>(id==="aurora"?"heroes-v15/":"heroes-v14/")+id+"-"+p+".webp"));
for(const f of redesigns){
 assert.deepEqual(webpDimensions(asset(f)),[512,512],f);
 const b=fs.readFileSync(asset(f));assert.equal(b.toString("ascii",12,16),"VP8X");assert(b[20]&16,"Expected alpha channel: "+f);
}
const sheets=[["boss-sprites.webp",2,2],["boss-sprites2.webp",2,1],["hero-sprites.webp",3,1],["hero-sprites-rear.webp",3,2],["hero-sprites2.webp",3,2],["boss-action.webp",3,2],["hero-action.webp",3,1],["hero-action2.webp",3,2],["party-a.webp",3,1],["party-b.webp",3,1],["party-c.webp",3,1]];
for(const [f,c,r] of sheets){const [w,h]=webpDimensions(asset(f));assert(w%c===0&&h%r===0&&w/c>=200&&h/r>=200,f)}
const html=source("index.html"),game=source("game.js"),motion=source("motion.js"),sound=source("audio.js");
const all=new Set();
for(const f of fs.readdirSync(root).filter(x=>/\.(css|js|html)$/.test(x))){for(const m of source(f).matchAll(/assets\/([\w./-]+\.(?:webp|mp3))/g)){assert(fs.existsSync(asset(m[1])),f+": "+m[1]);all.add(m[1])}}
for(const level of E.LEVELS){const f="map-boss-"+level.sprite+".webp";assert(fs.existsSync(asset(f)));all.add(f)}assert.equal(new Set(E.LEVELS.map(l=>l.sprite)).size,6);
for(const [name,b64] of [...game.matchAll(/"(intro-[0-3]\.webp|rescue-[0-5]\.webp)":"data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/g)].map(m=>[m[1],m[2]])){const b=Buffer.from(b64,"base64");assert(b.length>30000&&b[0]===255&&b[1]===216&&b.at(-2)===255&&b.at(-1)===217,name);assert(fs.existsSync(asset(name)));all.add(name)}
for(let n=0;n<4;n++)assert(all.has("intro-"+n+".webp"));for(let n=0;n<6;n++)assert(all.has("rescue-"+n+".webp"));
const paths=JSON.parse("{"+sound.match(/paths=\{([^}]+)\}/)[1].replace(/(\w+):/g,'"$1":')+"}");
for(const name of new Set(Object.values(paths)))assert(fs.existsSync(asset("audio/"+name+".mp3")),name);
for(const m of html.matchAll(/(?:src|href)="([^"?]+\.(?:js|css))(?:\?[^"]*)?"/g))assert(fs.existsSync(path.join(root,m[1])),m[1]);
assert(html.includes('id="arenaFallback"')&&html.includes('id="storyArtFallback"'));
function mockMotion(fail=[]){
 const frames=new Map(),draws=[],warnings=[],loaded=[],elements=new Map();let frameId=0;
 const setClass=()=>{const set=new Set();return{add:(...v)=>v.forEach(x=>set.add(x)),remove:(...v)=>v.forEach(x=>set.delete(x)),contains:x=>set.has(x)}};
 class El{constructor(id=""){this.id=id;this.classList=setClass();this.dataset={};this.handlers={};this.children=[];this.width=100;this.height=100;this.textContent="";this.className="";this.src=""}
 addEventListener(k,f){this.handlers[k]=f}append(...els){this.children.push(...els)}replaceChildren(...els){this.children=els}
 getBoundingClientRect(){return{width:390,height:350}}getContext(kind){if(kind==="webgl")return null;const el=this;return{drawImage(img,...args){if(el.id==="actors")draws.push(img.crop||img.src);else el.crop=img.crop||{src:img.src,args}},getImageData(){return{data:new Uint8Array(el.width*el.height*4)}},createImageData(w,h){return{data:new Uint8Array(w*h*4)}},putImageData(){},clearRect(){},save(){},restore(){},translate(){},rotate(){},scale(){}}}}
 for(const id of ["actors","battle","fallbackBoss","fallbackBossArt","fallbackBossName","fallbackHeroes"])elements.set(id,new El(id));
 class Img{set src(s){this._src=s;const f=s.split("?")[0].replace(/^assets\//,"");loaded.push(f);queueMicrotask(()=>{if(fail.includes(f)){this.onerror();return}const [w,h]=webpDimensions(asset(f));this.width=w;this.height=h;this.onload()})}get src(){return this._src}}
 const document={documentElement:new El(),getElementById:id=>elements.get(id),createElement:()=>new El()};
 const sandbox={window:{},document,Image:Img,requestAnimationFrame:f=>{const id=++frameId;frames.set(id,f);return id},cancelAnimationFrame:id=>frames.delete(id),devicePixelRatio:1,matchMedia:()=>({matches:false}),performance:{now:()=>1000},console:{warn:(...x)=>warnings.push(x)}};
 vm.runInContext(motion,vm.createContext(sandbox));const api=sandbox.window.NightmareMotion,stage=elements.get("battle");
 return {api,stage,draws,warnings,loaded,elements,root:document.documentElement,async wait(){await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r))},tick(ms){const callbacks=[...frames.values()];frames.clear();for(const f of callbacks)f(ms)}};
}
(async()=>{
 const p=E.normalizeProfile({completed:[1,2,3,4,5,6],difficulty:"normal"});const qa=mockMotion();await qa.wait();
 const teams=[["aegis","chronos","ember"],["elixir","oracle","nox"],["volt","hex","nexus"]];
 for(const l of E.LEVELS){const team=teams[(l.id-1)%3],s=E.createGame(()=>.42,l.id,team,p);qa.draws.length=0;qa.api.reset(s);qa.api.show(s);qa.tick(l.id*1000);assert.equal(qa.stage.dataset.renderer,"2d");assert(qa.stage.classList.contains("motion-ready"));assert.equal(qa.draws.length,4,"boss and 3 heroes for level "+l.id);
  const boss=qa.draws[0],sheet=l.sprite<4?"boss-sprites.webp":"boss-sprites2.webp";assert(boss.src.includes(sheet));const [w,h]=webpDimensions(asset(sheet)),cols=2,rows=l.sprite<4?2:1,cell=l.sprite<4?l.sprite:l.sprite-4;assert.deepEqual(boss.args.slice(0,4),[cell%cols*w/cols,Math.floor(cell/cols)*h/rows,w/cols,h/rows]);
  assert.equal(qa.elements.get("fallbackBossName").textContent,l.boss);assert.deepEqual(qa.elements.get("fallbackHeroes").children.map(x=>x.children[1].textContent),s.heroes.map(h=>h.name));qa.api.hide()
 }
 assert.equal(qa.warnings.length,0);
 // Oracle and Hex use the new matching portrait, idle and actual attack art.
 const redesigned=E.createGame(()=>.42,6,["oracle","hex","aegis"],p);
 assert(qa.root.classList.contains("oracle-redesign"));assert(qa.root.classList.contains("hex-redesign"));
 for(const f of redesigns.filter(f=>!f.includes("aurora-portrait")))assert(qa.loaded.includes(f),f);
 qa.api.reset(redesigned);qa.api.show(redesigned);qa.draws.length=0;qa.tick(8000);
 assert(qa.draws.some(x=>typeof x==="string"&&x.includes("heroes-v14/oracle-idle.webp")));
 assert(qa.draws.some(x=>typeof x==="string"&&x.includes("heroes-v14/hex-idle.webp")));qa.api.hide();
 // Action times in the mock start at 1000ms; test on a fresh instance.
 const cast=mockMotion();await cast.wait();cast.api.reset(redesigned);cast.api.show(redesigned);
 cast.api.act({hero:"oracle"},[{type:"damage",target:"boss"}]);cast.api.act({hero:"hex"},[{type:"damage",target:"boss"}]);cast.tick(1500);
 assert(cast.draws.some(x=>typeof x==="string"&&x.includes("heroes-v14/oracle-cast.webp")));
 assert(cast.draws.some(x=>typeof x==="string"&&x.includes("heroes-v14/hex-cast.webp")));cast.api.hide();
 // Failure of one new image preserves all original poses/portrait for that hero;
 // the other redesigned hero remains available, independently.
 const artFail=mockMotion(["heroes-v14/oracle-cast.webp"]);await artFail.wait();
 assert(!artFail.root.classList.contains("oracle-redesign"));assert(artFail.root.classList.contains("hex-redesign"));
 artFail.api.reset(redesigned);artFail.api.show(redesigned);artFail.tick(1000);
 assert(artFail.draws.some(x=>x?.src?.includes("hero-sprites-rear.webp")));
 assert(artFail.draws.some(x=>typeof x==="string"&&x.includes("heroes-v14/hex-idle.webp")));
 assert.equal(artFail.stage.dataset.renderer,"2d");artFail.api.hide();

 const aurora=E.createGame(()=>.42,5,["aurora","hex","aegis"],p);
 const light=mockMotion();await light.wait();light.api.reset(aurora);light.api.show(aurora);light.tick(1000);light.api.act({hero:"aurora"},[{type:"damage",target:"boss"}]);light.tick(1500);
 assert(light.draws.some(x=>typeof x==="string"&&x.includes("heroes-v15/aurora-idle.webp")));
 assert(light.draws.some(x=>typeof x==="string"&&x.includes("heroes-v15/aurora-cast.webp")));light.api.hide();
 const missingPose=mockMotion(["heroes-v15/aurora-cast.webp"]);await missingPose.wait();missingPose.api.reset(aurora);missingPose.api.show(aurora);missingPose.tick(1000);
 assert.equal(missingPose.stage.dataset.renderer,"2d");assert(missingPose.draws.some(x=>typeof x==="string"&&x.includes("aurora-idle.webp")));
 const missingIdle=mockMotion(["heroes-v15/aurora-idle.webp"]);await missingIdle.wait();missingIdle.api.reset(aurora);missingIdle.api.show(aurora);missingIdle.tick(1000);assert.equal(missingIdle.stage.dataset.renderer,"fallback");
 missingIdle.api.reset(redesigned);missingIdle.api.show(redesigned);missingIdle.tick(2000);assert.equal(missingIdle.stage.dataset.renderer,"2d");
 // A failed base sheet keeps the correct boss and party visible in the static scene.
 const broken=mockMotion(["boss-sprites2.webp"]);await broken.wait();const s=E.createGame(()=>.42,6,teams[2],p);broken.api.reset(s);broken.api.show(s);broken.tick(1000);assert.equal(broken.stage.dataset.renderer,"fallback");assert(!broken.stage.classList.contains("motion-ready"));assert.equal(broken.elements.get("fallbackBossName").textContent,E.LEVELS[5].boss);assert(broken.elements.get("fallbackBossArt").src.includes("map-boss-5.webp"));assert.equal(broken.elements.get("fallbackHeroes").children.length,3);broken.elements.get("fallbackBossArt").onerror();assert(broken.elements.get("fallbackBoss").classList.contains("art-failed"));
 const optional=mockMotion(["hero-action2.webp","hero-sprites-rear.webp"]);await optional.wait();optional.api.reset(s);optional.api.show(s);optional.tick(1000);assert.equal(optional.stage.dataset.renderer,"2d");assert(optional.loaded.includes("hero-sprites2.webp"));
 optional.elements.get("actors").handlers.webglcontextlost();assert.equal(optional.stage.dataset.renderer,"fallback");assert(!optional.stage.classList.contains("motion-ready"));
 // Audio loading failures are not cached forever; next playback retries that asset.
 const requests=[],played=[],failOnce=new Set(["blade"]),gain=()=>({value:1,setTargetAtTime(){},setValueAtTime(){},cancelScheduledValues(){},linearRampToValueAtTime(){}});
 class AudioContext{constructor(){this.state="running";this.currentTime=0;this.destination={}}createGain(){return{gain:gain(),connect(){}}}createDynamicsCompressor(){return{threshold:gain(),ratio:gain(),connect(){}}}createBufferSource(){return{connect(){},playbackRate:{value:1},start(){played.push(this.buffer.name)},stop(){}}}decodeAudioData(b){return Promise.resolve(b)}}
 const audioSandbox={window:{AudioContext},document:{addEventListener(){}},fetch:async url=>{const name=url.split("/").at(-1).split(".mp3")[0];requests.push(name);if(failOnce.delete(name))return{ok:false};return{ok:true,arrayBuffer:async()=>({name})}},setTimeout:()=>1,clearTimeout(){}};
 vm.runInContext(sound,vm.createContext(audioSandbox));const mixer=audioSandbox.window.NightmareAudio;mixer.init();await new Promise(r=>setImmediate(r));assert.equal(requests.filter(x=>x==="blade").length,1);mixer.play("attack","aegis");await new Promise(r=>setImmediate(r));assert.equal(requests.filter(x=>x==="blade").length,2);assert(played.includes("blade"));mixer.play("attack","aegis");await new Promise(r=>setImmediate(r));assert.equal(requests.filter(x=>x==="blade").length,2);
 console.log("PASS: 30 original images + 9 new character images, 14 audio files, 10 embedded stories, all asset references, all 6 boss atlas cells and 10 heroes, Oracle and Hex portrait/idle/action and per-hero art fallback, optional pose failure, base sheet failure, context loss, static fallback and audio retry.");
})().catch(err=>{console.error(err);process.exitCode=1});
