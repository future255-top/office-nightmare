/* Original cinematic audio samples and two separate scores, decoded locally. */
window.NightmareAudio=(()=>{
let ctx=null,master=null,musicGain=null,sfxGain=null,enabled=true,started=false,desired="menu",current=null,serial=0;
const buffers={},loading={},paths={menu:"menu",battle:"battle",attack:"blade",burn:"flame",guard:"guard",allGuard:"guard",guardAttack:"blade",time:"time4",shift:"time4",heal:"heal4",allHeal:"heal4",enemy:"enemy",hurt:"hit4",hit:"hit4",curse:"curse4",pierce:"pierce4",drain:"pierce4",drawAttack:"time4",weaken:"curse4",break:"blade",prism:"heal4",rising:"time4",victory:"time",defeat:"enemy",ui:"time"};let duckTimer=null;
function init(){if(!enabled)return;try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();musicGain=ctx.createGain();sfxGain=ctx.createGain();master.gain.value=.95;musicGain.gain.value=.41;sfxGain.gain.value=.80;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;musicGain.connect(master);sfxGain.connect(master);master.connect(comp);comp.connect(ctx.destination);for(const name of new Set(Object.values(paths)))load(name)}started=true;if(ctx.state==="suspended")ctx.resume().catch(()=>{});}catch{}}
function load(name){if(!ctx)return Promise.resolve(null);if(buffers[name])return Promise.resolve(buffers[name]);if(!loading[name])loading[name]=fetch("assets/audio/"+name+".mp3?v=4").then(r=>{if(!r.ok)throw Error("Missing audio");return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>(buffers[name]=b)).catch(()=>null).finally(()=>{delete loading[name]});return loading[name]}
function startMusic(track){if(!enabled||!started||!ctx)return;let token=++serial;if(current?.track===track)return;load(track).then(buf=>{if(!buf||!enabled||!started||desired!==track||token!==serial)return;const now=ctx.currentTime,source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buf;source.loop=true;source.connect(gain);gain.connect(musicGain);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(track==="battle"?.86:1,now+.42);source.start();if(current){const old=current;old.gain.gain.cancelScheduledValues(now);old.gain.gain.setValueAtTime(Math.max(.001,old.gain.gain.value),now);old.gain.gain.linearRampToValueAtTime(0,now+.45);old.source.stop(now+.47)}current={source,gain,track}})}
function scene(track){desired=track==="battle"?"battle":"menu";if(started&&enabled)startMusic(desired)}
function duck(){if(!ctx||!musicGain)return;clearTimeout(duckTimer);musicGain.gain.cancelScheduledValues(ctx.currentTime);musicGain.gain.setTargetAtTime(.24,ctx.currentTime,.065);duckTimer=setTimeout(()=>{if(ctx&&musicGain)musicGain.gain.setTargetAtTime(.41,ctx.currentTime,.255)},470)}
function oneShot(name,vol=1,rate=1,delay=0){
 if(!enabled||!ctx)return;
 load(name).then(buf=>{if(!buf||!enabled||!ctx)return;const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buf;source.connect(gain);gain.connect(sfxGain);gain.gain.value=vol;source.playbackRate.value=rate;source.start(ctx.currentTime+delay);});
}
function play(kind,hero){if(!enabled)return;init();if(!ctx)return;startMusic(desired);if(kind==="ui")return;duck();
 const flame=kind==="attack"&&hero==="ember",shadow=kind==="attack"&&hero==="nox",name=flame?"flame":shadow?"pierce4":paths[kind]||"blade";
 const gain=["enemy","curse","burn","flame"].includes(kind)?.72:["heal","allHeal","shift"].includes(kind)?.75:.88;
 oneShot(name,gain,kind==="attack"||kind==="pierce"?.96+Math.random()*.09:1);
 if(kind==="guardAttack")oneShot("guard",.55,1,.29);
 if(kind==="drain")oneShot("heal4",.45,1,.30);
}
function impact(kind){if(!enabled||!ctx)return;oneShot(paths[kind]||"hit4",kind==="hit"?.43:.67, .93+Math.random()*.12,.26)}
function toggle(value){enabled=!!value;if(!enabled){serial++;if(master&&ctx)master.gain.setTargetAtTime(0,ctx.currentTime,.035);if(current){try{current.source.stop(ctx.currentTime+.12)}catch{}current=null}}else{init();if(master&&ctx)master.gain.setTargetAtTime(.95,ctx.currentTime,.04);startMusic(desired)}}
document.addEventListener("pointerdown",()=>{if(enabled){init();startMusic(desired)}},{passive:true});
document.addEventListener("visibilitychange",()=>{if(ctx){if(document.hidden)ctx.suspend().catch(()=>{});else if(enabled&&started)ctx.resume().catch(()=>{})}});
return{init,play,impact,toggle,scene};
})();
