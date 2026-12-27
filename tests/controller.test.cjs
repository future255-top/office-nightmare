const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),E=require("../dist/engine.js"),Heroes=require("../dist/hero-detail.js"),{actions,buy,seeded}=require("./difficulty.test.cjs");
const html=fs.readFileSync("dist/index.html","utf8");
const store=new Map(),elements=new Map();let timers=new Map(),time=0,timerId=0,storageFail=false;
class El{
 constructor(id=""){this.id=id;this.dataset={};this.style={setProperty(){}};this.innerHTML="";this.textContent="";this.src="";this.attrs={};this.children=[];this.handlers={};this.disabled=false;this.scrollLeft=0;this.offsetWidth=1;this._classes=new Set();this.classList={add:(...x)=>x.forEach(v=>this._classes.add(v)),remove:(...x)=>x.forEach(v=>this._classes.delete(v)),contains:x=>this._classes.has(x),toggle:(x,v)=>{if(v===undefined)v=!this._classes.has(x);v?this._classes.add(x):this._classes.delete(x);return v}};this.parentElement={querySelector:()=>null};}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.handlers[k]=f}replaceChildren(){this.children=[]}append(n){this.children.push(n)}focus(){}
}
for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],new El(match[1]));
const difficultyButtons=Object.keys(E.DIFFICULTIES).map(id=>{const b=new El();b.dataset.difficulty=id;return b});
const tabButtons=["overview","abilities","combos","equipment"].map(tab=>{const b=new El();b.dataset.heroTab=tab;return b});
const document={getElementById:id=>{assert(elements.has(id),"Missing HTML id "+id);return elements.get(id)},querySelectorAll:s=>s==="[data-difficulty]"?difficultyButtons:s==="[data-hero-tab]"?tabButtons:[],createElement:()=>new El(),addEventListener(){}};
const mockAudio={scene(){},play(){},toggle(){},impact(){}},mockMotion={hide(){},show(){},reset(){},setState(){},act(){},enemy(){}};
const rng=seeded(993),math=Object.create(Math);math.random=rng;
const sandbox={document,window:{OfficeBattle:E,NightmareHeroes:Heroes,NightmareMotion:mockMotion,NightmareAudio:mockAudio},localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>{if(storageFail&&k==="office-nightmare-profile-v3")throw Error("Storage blocked");store.set(k,v)}},Math:math,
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
assert.equal(el("game").dataset.screen,"story");assertImage();el("storyArt").onerror();assert.equal(el("storyArt").src,"assets/intro-0.webp?v=4");el("storyArt").onerror();assert.equal(el("storyArtFallback").textContent,"Piatok. 17:59.");assert(!el("storyArtFallback").classList.contains("hidden"));run("drawStory()");assert(el("storyArtFallback").classList.contains("hidden"));for(let i=0;i<4;i++){assertImage();click("storyNext")}
assert.equal(el("game").dataset.screen,"difficulty");click("difficultyChoices",{closest:()=>difficultyButtons[0]});assert.equal(run("profile.difficulty"),"easy");click("startGame");assert.equal(el("game").dataset.screen,"map");
assert.equal((el("mapRooms").innerHTML.match(/room-mystery/g)||[]).length,5);
const detailClick=(id,key,value,disabled=false)=>click(id,{closest:()=>({dataset:{[key]:value},disabled})});
const initialSave=store.get("office-nightmare-profile-v3"),initialProfile=JSON.stringify(run("profile"));
click("mapHeroes");assert.equal(el("game").dataset.screen,"heroes");assert.equal(el("heroCount").textContent,"3 / 10 odomknutých");assert.equal(el("heroName").textContent,"Aegis");assert.equal((el("heroRoster").innerHTML.match(/disabled/g)||[]).length,7);
assert(el("heroDetail").innerHTML.includes(E.HERO.aegis.passive));assert(el("heroDetail").innerHTML.includes("Bez nasadeného predmetu"));
detailClick("heroRoster","detailHero","nexus",true);assert.equal(el("heroName").textContent,"Aegis");
detailClick("heroRoster","detailHero","chronos");assert.equal(el("heroName").textContent,"Chronos");
detailClick("heroTabs","heroTab","abilities");assert(el("heroDetail").innerHTML.includes("2 / 7"));assert(el("heroDetail").innerHTML.includes("Time Bolt"));assert.equal(tabButtons[1].attrs["aria-pressed"],"true");
detailClick("heroTabs","heroTab","combos");assert(el("heroDetail").innerHTML.includes("Časová iskra"));assert(el("heroDetail").innerHTML.includes("Aktívne v zostave"));assert(el("heroDetail").innerHTML.includes("Partner ešte neodomknutý"));
detailClick("heroTabs","heroTab","overview");detailClick("heroDetail","heroAction","equipment");assert(el("heroDetail").innerHTML.includes("Inventár je zatiaľ prázdny"));assert.equal(tabButtons[3].attrs["aria-pressed"],"true");detailClick("heroDetail","equipmentItem","coffee");assert.equal(run("detailGearChoice"),null);detailClick("heroDetail","heroAction","gear");assert.equal(el("game").dataset.screen,"gear");click("gearBack");assert.equal(el("game").dataset.screen,"heroes");assert.equal(el("heroName").textContent,"Chronos");
detailClick("heroTabs","heroTab","abilities");detailClick("heroDetail","heroAction","shop");assert.equal(el("game").dataset.screen,"shop");assert.equal(run("shopHero"),"chronos");click("shopBack");assert.equal(el("game").dataset.screen,"heroes");assert.equal(run("detailTab"),"abilities");
click("heroBack");assert.equal(el("game").dataset.screen,"map");assert.equal(run("chosenLevel"),1);
click("enterLevel");const originalTeam=JSON.stringify(run("chosenTeam"));detailClick("teamGrid","team","chronos");const draft=JSON.stringify(run("chosenTeam"));assert.notEqual(draft,originalTeam);assert.equal(run("chosenTeam.length"),2);
detailClick("teamGrid","teamDetail","chronos");assert.equal(el("game").dataset.screen,"heroes");assert.equal(el("heroName").textContent,"Chronos");assert.equal(el("heroTeamStatus").textContent,"Rezerva");detailClick("heroTabs","heroTab","combos");assert(el("heroDetail").innerHTML.includes("Dostupné · mimo zostavy"));click("heroBack");assert.equal(el("game").dataset.screen,"team");assert.equal(JSON.stringify(run("chosenTeam")),draft);assert(el("teamFight").disabled);click("teamBack");
assert.equal(JSON.stringify(run("profile")),initialProfile);assert.equal(store.get("office-nightmare-profile-v3"),initialSave);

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
 assert.equal(run("state.phase"),"victory","level "+level);assert.equal(el("game").dataset.screen,"story");assertImage();assert(el("storyReward").textContent.includes(E.LEVELS[level-1].rescue[0].toUpperCase()+E.LEVELS[level-1].rescue.slice(1)));if(level===4)assert(el("storyReward").textContent.includes("Aurora odomknutá"));click("storyNext");
 if(level<6){assert.equal(el("game").dataset.screen,"event");click("eventChoices",{closest:()=>({dataset:{choice:"0"}})});assert.equal(run("E.permanentHp(profile)"),4*level);assert(el("modalContent").innerHTML.includes("+"+4*level+" HP"));assert.equal(E.permanentHp(JSON.parse(store.get("office-nightmare-profile-v3"))),4*level);click("modalPrimary")}
 assert.equal(el("game").dataset.screen,"map");assert.equal(run("profile.completed.length"),level);
 if(level===1){
  assert(el("storyReward").textContent.startsWith("NEW ·"));assert(Number(el("mapHeroes").dataset.newCount)>0);
  click("mapHeroes");detailClick("heroRoster","detailHero","elixir");assert(!el("heroSeen").classList.contains("hidden"));click("heroSeen");assert(el("heroSeen").classList.contains("hidden"));assert(!run("profile.unread.heroes.includes('elixir')"));
  detailClick("heroTabs","heroTab","abilities");assert(el("heroDetail").innerHTML.includes("NEW"));const other=run("profile.unread.cards.filter(c=>E.BY_ID[c].hero!=='elixir').length");detailClick("heroDetail","heroAction","ack-cards");assert(!el("heroDetail").innerHTML.includes("NEW"));assert.equal(run("profile.unread.cards.length"),other);
  detailClick("heroTabs","heroTab","equipment");assert(el("heroDetail").innerHTML.includes("NEW"));const saved=store.get("office-nightmare-profile-v3");storageFail=true;detailClick("heroDetail","heroAction","ack-items");storageFail=false;assert.equal(el("modalTitle").textContent,"Uloženie sa nepodarilo");assert.equal(store.get("office-nightmare-profile-v3"),saved);assert(run("profile.unread.items.includes('mouse')"));click("modalPrimary");detailClick("heroDetail","heroAction","ack-items");assert(!run("profile.unread.items.length"));assert.equal(el("mapGear").dataset.newCount,"");click("heroBack");
 }
assert.equal((el("mapRooms").innerHTML.match(/room-mystery/g)||[]).length,Math.max(0,5-level));
}
assert.equal(run("E.unlockedHeroes(profile).length"),10);assert.equal(run("profile.inventory.length"),6);assert.equal(run("profile.lessonsSeen.length"),6);click("mapGear");assert.equal(el("game").dataset.screen,"gear");assert(el("gearList").innerHTML.includes("Blesková myš"));el("gearList").handlers.change({target:{dataset:{gear:"mouse"},value:"ember"}});assert.equal(run("profile.equipment.ember"),"mouse");click("gearBack");
run("chosenLevel=2;drawMap()");click("mapHeroes");assert.equal(el("heroCount").textContent,"10 / 10 odomknutých");
const finalProfile=JSON.stringify(run("profile")),finalSave=store.get("office-nightmare-profile-v3");
for(const h of E.HEROES){
 detailClick("heroRoster","detailHero",h.id);assert.equal(el("heroName").textContent,h.name);detailClick("heroTabs","heroTab","overview");assert(el("heroDetail").innerHTML.includes(h.passive));assert(el("heroDetail").innerHTML.includes("<strong>"+E.heroStats(run("profile"),h.id).max+"</strong>"));assert(el("heroDetail").innerHTML.includes("+20 trvalých HP"));if(h.id==="ember")assert(el("heroDetail").innerHTML.includes("Blesková myš"));
 detailClick("heroTabs","heroTab","abilities");assert.equal((el("heroDetail").innerHTML.match(/data-ability=/g)||[]).length,7);
 detailClick("heroTabs","heroTab","combos");if(h.id==="nexus")assert(el("heroDetail").innerHTML.includes("zatiaľ nemá vlastné kombo"));
}
click("heroBack");assert.equal(run("chosenLevel"),2);assert.equal(JSON.stringify(run("profile")),finalProfile);assert.equal(store.get("office-nightmare-profile-v3"),finalSave);
// Direct gear management: preview/cancel, equip, transfer with lost bonuses, failed save,
// retry, remove and equip a reserve from an unsaved team. All other fields stay identical.
const itemClick=id=>detailClick("heroDetail","equipmentItem",id);
const gearAction=action=>detailClick("heroDetail","heroAction",action);
click("mapHeroes");detailClick("heroRoster","detailHero","aegis");gearAction("equipment");
assert(el("heroDetail").innerHTML.includes("Inventár · 6 predmetov"));assert(el("heroDetail").innerHTML.includes("Má ho: Ember"));
itemClick("coffee");assert(el("heroDetail").innerHTML.includes("Porovnanie výbavy"));assert(el("heroDetail").innerHTML.includes('data-compare-stat="max"'));assert(el("heroDetail").innerHTML.includes("+5"));assert.equal(JSON.stringify(run("profile")),finalProfile);assert.equal(store.get("office-nightmare-profile-v3"),finalSave);
gearAction("cancel-equipment");assert.equal(run("detailGearChoice"),null);assert.equal(store.get("office-nightmare-profile-v3"),finalSave);
itemClick("coffee");gearAction("confirm-equipment");assert.equal(run("profile.equipment.aegis"),"coffee");assert.equal(run("E.heroStats(profile,'aegis').max"),67);assert.equal(JSON.parse(store.get("office-nightmare-profile-v3")).equipment.aegis,"coffee");
assert(el("heroDetail").innerHTML.includes("Termoska odvahy · predmet nasadený."));
const equippedSave=store.get("office-nightmare-profile-v3");
itemClick("mouse");assert(el("heroDetail").innerHTML.includes("Presun od Ember"));assert(el("heroDetail").innerHTML.includes("Pôvodný predmet Termoska odvahy zostane voľný"));assert(el("heroDetail").innerHTML.includes("−5"));assert(el("heroDetail").innerHTML.includes("−1"));assert.equal(store.get("office-nightmare-profile-v3"),equippedSave);
storageFail=true;gearAction("confirm-equipment");storageFail=false;assert(el("heroDetail").innerHTML.includes("nepodarilo uložiť"));assert.equal(run("profile.equipment.aegis"),"coffee");assert.equal(run("profile.equipment.ember"),"mouse");assert.equal(store.get("office-nightmare-profile-v3"),equippedSave);
gearAction("confirm-equipment");assert.equal(run("profile.equipment.aegis"),"mouse");assert.equal(run("profile.equipment.ember"),undefined);assert.equal(run("E.heroStats(profile,'aegis').max"),62);assert.equal(run("E.heroStats(profile,'aegis').atk"),6);assert(el("heroDetail").innerHTML.includes("predmet presunutý"));
const movedSave=store.get("office-nightmare-profile-v3");itemClick("");assert(el("heroDetail").innerHTML.includes("Bez predmetu"));detailClick("heroRoster","detailHero","nox");assert.equal(run("detailGearChoice"),null);assert.equal(store.get("office-nightmare-profile-v3"),movedSave);detailClick("heroRoster","detailHero","aegis");itemClick("");gearAction("confirm-equipment");assert.equal(run("profile.equipment.aegis"),undefined);assert.equal(run("E.heroStats(profile,'aegis').atk"),5);
click("heroBack");click("enterLevel");const persistedTeam=JSON.stringify(run("profile.team"));const draftRemove=run("chosenTeam[1]");detailClick("teamGrid","team",draftRemove);const gearDraft=JSON.stringify(run("chosenTeam"));detailClick("teamGrid","teamDetail","nox");gearAction("equipment");itemClick("coffee");gearAction("confirm-equipment");assert.equal(run("profile.equipment.nox"),"coffee");assert.equal(run("E.heroStats(profile,'nox').max"),52);click("heroBack");assert.equal(JSON.stringify(run("chosenTeam")),gearDraft);assert.equal(JSON.stringify(run("profile.team")),persistedTeam);assert.equal(el("teamCount").textContent,"2/3");click("teamBack");
const gearFinal=JSON.parse(store.get("office-nightmare-profile-v3"));assert.deepEqual(gearFinal.equipment,{nox:"coffee"});assert.deepEqual({...gearFinal,equipment:JSON.parse(finalProfile).equipment},JSON.parse(finalProfile));assert.equal(JSON.stringify(run("profile")),JSON.stringify(gearFinal));

run("chosenLevel=2;drawMap()");click("rescueReplay");assertImage();assert.equal(el("storyTitle").textContent,"Proroctvo reportov");click("storyNext");assert.equal(run("chosenLevel"),2);
// Reload the actual controller from localStorage and check the same effective HP in roster/shop/replay.
const reload=vm.createContext({...sandbox});vm.runInContext(fs.readFileSync("dist/game.js","utf8"),reload);
const after=code=>vm.runInContext(code,reload);assert.equal(after("E.permanentHp(profile)"),20);assert.equal(after("profile.completed.length"),6);assert.equal(after("profile.equipment.nox"),"coffee");assert.deepEqual(JSON.parse(JSON.stringify(after("profile.unread"))),gearFinal.unread);assert.equal(after("E.heroStats(profile,'nox').max"),52);
click("menuShop");assert(el("shopHeroInfo").innerHTML.includes("+"+20+" trvalo"));assert(el("shopHeroInfo").innerHTML.includes("♥ "+after("E.heroStats(profile,shopHero).max")+" HP"));click("shopBack");
click("startGame");after("chosenLevel=1;drawMap()");click("enterLevel");assert(el("teamGrid").innerHTML.includes("+20 trvalo"));click("teamFight");assert.equal(el("game").dataset.screen,"battle");for(const h of after("state.heroes"))assert.equal(h.max,E.heroStats(after("profile"),h.id).max);
// Lose an actual battle by skipping all turns (without changing the real profile).
const saveKey="office-nightmare-profile-v3",legacyKey="office-nightmare-completed-v2";
function lose(){
 const before=JSON.stringify(after("profile"));let turns=0;
 while(after("state.phase")==="player"&&turns++<100){click("end");flush()}
 assert.equal(after("state.phase"),"defeat");assert.equal(el("modalTitle").textContent,"Tím porazený");assert(el("modalContent").innerHTML.includes("zostali uložené"));assert(!el("resultActions").classList.contains("hidden"));assert.equal(JSON.stringify(after("profile")),before);assert.equal(store.get(saveKey),before);
}
lose();const lostTeam=JSON.stringify(after("profile.team"));click("modalPrimary");assert.equal(after("state.level"),1);assert.equal(after("state.phase"),"player");assert.equal(JSON.stringify(after("profile.team")),lostTeam);for(const h of after("state.heroes"))assert.equal(h.hp,h.max);
lose();click("resultTeam");assert.equal(el("game").dataset.screen,"team");assert.equal(after("chosenLevel"),1);
for(const id of ["chronos","nox"])click("teamGrid",{closest:()=>({dataset:{team:id},disabled:false})});click("teamFight");assert(after("state.heroes.some(h=>h.id==='nox'&&h.max===52&&h.hp===52)"));
lose();click("resultShop");assert.equal(el("game").dataset.screen,"shop");assert.equal(after("chosenLevel"),1);click("shopGear");assert.equal(el("game").dataset.screen,"gear");click("gearBack");assert.equal(el("game").dataset.screen,"shop");click("shopBack");assert.equal(el("game").dataset.screen,"map");assert.equal(after("chosenLevel"),1);
// Another defeat returns to the selected level, not the last unlocked room.
click("enterLevel");click("teamFight");lose();click("modalSecondary");assert.equal(el("game").dataset.screen,"map");assert.equal(after("chosenLevel"),1);
const pBefore=JSON.parse(store.get(saveKey)),reward=E.victoryCoins(pBefore,1);assert(el("mapSelection").innerHTML.includes(reward+" coinov"));assert(el("enterLevel").innerHTML.includes("ZOPAKOVAŤ"));
click("enterLevel");click("teamFight");let rounds=0;while(after("state.phase")==="player"&&rounds++<60){
 for(let n=0;n<16&&after("state.phase")==="player";n++){const a=actions(after("state"))[0];if(!a||a.score<=.4)break;after("target="+JSON.stringify(a.target)+";chooseCard("+JSON.stringify(a.id)+");playSelected()");flush()}
 if(after("state.phase")==="player"){click("end");flush()}
}
assert.equal(after("state.phase"),"victory");assert.equal(el("modalTitle").textContent,"Opakované víťazstvo");assert(el("modalContent").innerHTML.includes("+"+reward+" coinov"));const pAfter=JSON.parse(store.get(saveKey));assert.equal(pAfter.coins,pBefore.coins+reward);assert.deepEqual({...pAfter,coins:pBefore.coins},pBefore);assert(!pAfter.pendingEvent);
click("modalSecondary");assert.equal(el("game").dataset.screen,"map");assert.equal(after("chosenLevel"),1);click("mapBack");
assert.equal(el("game").dataset.screen,"menu");click("menuNewGame");assert.equal(el("modalTitle").textContent,"Začať novú hru?");assert(el("modalContent").innerHTML.includes("Vymaže sa"));assert.equal(el("modalPrimary").textContent,"ZRUŠIŤ");click("modalPrimary");assert.equal(store.get(saveKey),JSON.stringify(pAfter));assert.equal(after("profile.completed.length"),6);
// If saving is blocked, do not erase or change the current profile.
click("menuNewGame");storageFail=true;click("modalSecondary");storageFail=false;assert.equal(el("modalTitle").textContent,"Nová hra sa nepodarila uložiť");assert.equal(store.get(saveKey),JSON.stringify(pAfter));assert.equal(after("profile.completed.length"),6);click("modalPrimary");
// Confirm reset explicitly: fresh campaign AND legacy fallback, while sound preference is kept.
click("menuSound");const savedSound=store.get("office-nightmare-sound");click("menuNewGame");click("modalSecondary");assert.equal(el("game").dataset.screen,"story");assert.equal(el("storyTitle").textContent,"Piatok. 17:59.");assert.equal(store.get("office-nightmare-sound"),savedSound);
assert.deepEqual(JSON.parse(store.get(saveKey)),E.normalizeProfile(null));assert.deepEqual(JSON.parse(store.get(legacyKey)),[]);assert.equal(after("completed.length"),0);
const resetReload=vm.createContext({...sandbox});vm.runInContext(fs.readFileSync("dist/game.js","utf8"),resetReload);
const fresh=code=>vm.runInContext(code,resetReload);assert.equal(el("game").dataset.screen,"story");assert.equal(fresh("profile.completed.length"),0);assert.equal(fresh("E.permanentHp(profile)"),0);assert.equal(fresh("profile.coins"),0);assert.equal(fresh("profile.difficulty"),null);
click("storySkip");assert.equal(el("game").dataset.screen,"difficulty");click("difficultyChoices",{closest:()=>difficultyButtons[1]});click("startGame");assert.equal(el("game").dataset.screen,"map");assert.equal(fresh("chosenLevel"),1);assert.equal((el("mapRooms").innerHTML.match(/room-mystery/g)||[]).length,5);
click("enterLevel");assert.equal(fresh("E.unlockedHeroes(profile).length"),3);click("teamFight");assert.equal(el("modalTitle").textContent,E.LESSONS[0].title);click("modalPrimary");assert.equal(fresh("state.level"),1);assert.equal(fresh("state.phase"),"player");for(const h of fresh("state.heroes"))assert.equal(h.max,E.HERO[h.id].max);
console.log("PASS: direct equipment preview, cancel, equip, transfer, storage failure, remove, reserve, draft, reload and battle HP.");
console.log("PASS: hero dossier: all 10 heroes, all tabs, locked/owned cards, gear, combos, unsaved squad, routes and read-only profile.");
console.log("PASS: defeat, retry, team/shop/map routes, replay rewards, reset cancel/failure/confirm, reload, and fresh Level 1.");
console.log("PASS: game controller completed all six battles, all six embedded rescue images, fog of war, visual event feedback, difficulty selection, persisted progression and rescue replay.");
