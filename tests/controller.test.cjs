const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),E=require("../dist/engine.js"),{actions,buy,seeded}=require("./difficulty.test.cjs");
const html=fs.readFileSync("dist/index.html","utf8");
const store=new Map(),elements=new Map();let timers=new Map(),time=0,timerId=0;
class El{
 constructor(id=""){this.id=id;this.dataset={};this.style={setProperty(){}};this.innerHTML="";this.textContent="";this.src="";this.attrs={};this.children=[];this.handlers={};this.disabled=false;this.scrollLeft=0;this.offsetWidth=1;this._classes=new Set();this.classList={add:(...x)=>x.forEach(v=>this._classes.add(v)),remove:(...x)=>x.forEach(v=>this._classes.delete(v)),contains:x=>this._classes.has(x),toggle:(x,v)=>{if(v===undefined)v=!this._classes.has(x);v?this._classes.add(x):this._classes.delete(x);return v}};this.parentElement={querySelector:()=>null};}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}replaceChildren(){this.children=[]}append(n){this.children.push(n)}focus(){}
}
for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],new El(match[1]));
const difficultyButtons=Object.keys(E.DIFFICULTIES).map(id=>{const b=new El();b.dataset.difficulty=id;return b});
const document={getElementById:id=>{assert(elements.has(id),"Missing HTML id "+id);return elements.get(id)},querySelectorAll:s=>s==="[data-difficulty]"?difficultyButtons:[],createElement:()=>new El(),addEventListener(){}};
const mockAudio={scene(){},play(){},toggle(){},impact(){}},mockMotion={hide(){},show(){},reset(){},setState(){},act(){},enemy(){}};
const rng=seeded(993),math=Object.create(Math);math.random=rng;
const sandbox={document,window:{OfficeBattle:E,NightmareMotion:mockMotion,NightmareAudio:mockAudio},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},Math:math,
setTimeout:(fn,delay)=>{const id=++timerId;timers.set(id,{fn,at:time+delay});return id},clearTimeout:id=>timers.delete(id),console};
const context=vm.createContext(sandbox);vm.runInContext(fs.readFileSync("dist/game.js","utf8"),context);
const run=code=>vm.runInContext(code,context);
const el=id=>elements.get(id);
const flush=()=>{let max=200;while(timers.size&&max--){const [id,t]=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];timers.delete(id);time=t.at;t.fn()}assert(max>0)};
const click=(id,target=null)=>el(id).handlers.click({target:target||el(id)});
const assertImage=()=>{const src=el("storyArt").src;assert(src.startsWith("data:image/jpeg;base64,"));const b=Buffer.from(src.split(",")[1],"base64");assert(b.length>30000&&b[0]===255&&b[1]===216);return b.length};
assert(!elements.has("bossHeads"),"Hydra must not have a separate head HUD");
assert(elements.has("arenaStage")&&elements.has("battleHud"),"Dedicated arena and HUD regions required");
assert(html.indexOf('id="battleHud"')<html.indexOf('id="arenaStage"')&&html.indexOf('id="arenaStage"')<html.indexOf('id="actors"'),"HUD must not overlay the actors");
assert.equal(el("game").dataset.screen,"story");for(let i=0;i<4;i++){assertImage();click("storyNext")}
assert.equal(el("game").dataset.screen,"difficulty");click("difficultyChoices",{closest:()=>difficultyButtons[0]});assert.equal(run("profile.difficulty"),"easy");click("startGame");assert.equal(el("game").dataset.screen,"map");
assert.equal((el("mapRooms").innerHTML.match(/room-mystery/g)||[]).length,5);
for(let level=1;level<=6;level++){
 const profile=run("profile");buy(profile,profile.team,level);
 click("enterLevel");assert.equal(el("game").dataset.screen,"team");for(const h of E.HEROES.filter(h=>E.unlockedHeroes(profile).includes(h.id))){
   assert(el("teamGrid").innerHTML.includes(h.passive),"Full passive text: "+h.id);
   const card=el("teamGrid").innerHTML.split('data-team="'+h.id+'"')[1].split("</button>")[0];assert(card.includes("♥ "+E.heroStats(profile,h.id).max+" HP"),"Effective HP in roster: "+h.id);
 }
 if(level===2){for(const id of ["chronos","elixir"])click("teamGrid",{closest:()=>({dataset:{team:id},disabled:false})});}
 if(level===3){for(const id of ["elixir","chronos"])click("teamGrid",{closest:()=>({dataset:{team:id},disabled:false})});}
 click("teamFight");assert.equal(el("modalTitle").textContent,E.LESSONS[level-1].title);click("modalPrimary");assert.equal(el("game").dataset.screen,"battle");
 for(const h of run("state.heroes")){assert.equal(h.max,E.heroStats(profile,h.id).max);assert.equal(h.hp,h.max);assert(el("party").innerHTML.includes("♥ "+h.hp+"/"+h.max));}
 if(level===2)assert(run("state.heroes.some(h=>h.id==='elixir')"));
 let rounds=0;while(run("state.phase")==="player"&&rounds++<60){
  for(let n=0;n<16&&run("state.phase")==="player";n++){
   const current=run("state"),a=actions(current)[0];if(!a||a.score<=.4)break;
   run("target="+JSON.stringify(a.target)+";chooseCard("+JSON.stringify(a.id)+");playSelected()");assert(el("targetFx").children.length>0,"A spell must produce recipient FX");flush();if(!run("state.hand.length"))assert(el("hand").innerHTML.includes("hand-empty"),"Empty hand retains its layout placeholder");
  }
  if(run("state.phase")==="player"){click("end");flush()}
 }
 assert.equal(run("state.phase"),"victory","level "+level);assert.equal(el("game").dataset.screen,"story");assertImage();assert(el("storyReward").textContent.includes(E.LEVELS[level-1].rescue[0].toUpperCase()+E.LEVELS[level-1].rescue.slice(1)));click("storyNext");
 if(level<6){assert.equal(el("game").dataset.screen,"event");click("eventChoices",{closest:()=>({dataset:{choice:"0"}})});assert.equal(run("E.permanentHp(profile)"),4*level);assert(el("modalContent").innerHTML.includes("+"+4*level+" HP"));assert.equal(E.permanentHp(JSON.parse(store.get("office-nightmare-profile-v3"))),4*level);click("modalPrimary")}
 assert.equal(el("game").dataset.screen,"map");assert.equal(run("profile.completed.length"),level);assert.equal((el("mapRooms").innerHTML.match(/room-mystery/g)||[]).length,Math.max(0,5-level));
}
assert.equal(run("E.unlockedHeroes(profile).length"),9);assert.equal(run("profile.inventory.length"),6);assert.equal(run("profile.lessonsSeen.length"),6);click("mapGear");assert.equal(el("game").dataset.screen,"gear");assert(el("gearList").innerHTML.includes("Blesková myš"));el("gearList").handlers.change({target:{dataset:{gear:"mouse"},value:"ember"}});assert.equal(run("profile.equipment.ember"),"mouse");click("gearBack");
run("chosenLevel=2;drawMap()");click("rescueReplay");assertImage();assert.equal(el("storyTitle").textContent,"Proroctvo reportov");click("storyNext");assert.equal(run("chosenLevel"),2);
// Reload the actual controller from localStorage and check the same effective HP in roster/shop/replay.
const reload=vm.createContext({...sandbox});vm.runInContext(fs.readFileSync("dist/game.js","utf8"),reload);
const after=code=>vm.runInContext(code,reload);assert.equal(after("E.permanentHp(profile)"),20);assert.equal(after("profile.completed.length"),6);
click("menuShop");assert(el("shopHeroInfo").innerHTML.includes("+"+20+" trvalo"));assert(el("shopHeroInfo").innerHTML.includes("♥ "+after("E.heroStats(profile,shopHero).max")+" HP"));click("shopBack");
click("startGame");after("chosenLevel=1;drawMap()");click("enterLevel");assert(el("teamGrid").innerHTML.includes("+20 trvalo"));click("teamFight");assert.equal(el("game").dataset.screen,"battle");for(const h of after("state.heroes"))assert.equal(h.max,E.heroStats(after("profile"),h.id).max);
console.log("PASS: game controller completed all six battles, all six embedded rescue images, fog of war, visual event feedback, difficulty selection, persisted progression and rescue replay.");
