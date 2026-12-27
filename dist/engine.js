(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.OfficeBattle=api})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const HEROES=[
{id:"aegis",name:"Aegis",max:42,atk:5,def:10,role:"Strážkyňa",color:"#55caff",portrait:"aegis",bio:"Chráni tím štítom a odráža údery."},
{id:"chronos",name:"Chronos",max:36,atk:6,def:6,role:"Mág času",color:"#53f0d7",portrait:"chronos",bio:"Manipuluje energiou, časom a životmi."},
{id:"ember",name:"Ember",max:30,atk:9,def:3,role:"Ohnivá mágka",color:"#ffad4e",portrait:"ember",bio:"Silné ohnivé údery a spaľovanie bossov."},
{id:"elixir",name:"Elixir",max:32,atk:4,def:5,role:"Liečiteľka",color:"#83f696",portrait:"elixir",bio:"Obnovuje životy a chráni oslabených spojencov."},
{id:"oracle",name:"Oracle",max:32,atk:5,def:6,role:"Veštkyňa",color:"#c8a4ff",portrait:"oracle",bio:"Predvída útoky a získava ďalšie karty."},
{id:"nox",name:"Nox",max:27,atk:9,def:3,role:"Tieňová čepel",color:"#db83ff",portrait:"nox",bio:"Preráža obranu a kradne životy."},
{id:"volt",name:"Volt",max:28,atk:8,def:4,role:"Blesková mágka",color:"#ffdc75",portrait:"volt",bio:"Rýchle údery, energia a blesková reťaz."},
{id:"hex",name:"Hex",max:30,atk:6,def:5,role:"Sabotérka",color:"#f886e7",portrait:"hex",bio:"Oslabuje bossa a ničí jeho štíty."},
{id:"nexus",name:"Nexus",max:34,atk:4,def:6,role:"Spojovateľka",color:"#6cf5ed",portrait:"nexus",bio:"Posilňuje a uzdravuje celý tím."},
{id:"aurora",name:"Aurora",max:33,atk:6,def:6,role:"Svetelná mágka",color:"#f8df98",portrait:"aurora",bio:"Spája žiarivé útoky s ochranou a liečením tímu."}
];
const START_TEAM=["aegis","chronos","ember"], HERO=Object.fromEntries(HEROES.map(h=>[h.id,h]));
const LEVELS=[
{id:1,name:"Open Space",boss:"Excel Hydra",sprite:0,max:58,block:4,bite:8,sweep:5,fortify:8,growth:2,special:"Duplicate",biteName:"Uhryznutie",sweepName:"Hromadný útok",color:"#5bf8b1",description:"Oživnutý Excel rozvetvil nekonečné tabuľky.",rescue:"elixir",reward:90},
{id:2,name:"Reporting",boss:"Report Wraith",sprite:2,max:76,block:3,bite:10,sweep:6,fortify:0,growth:1,special:"Corrupt",biteName:"Dátový rez",sweepName:"Dážď reportov",color:"#c38aff",description:"Prízrak reportov dokáže narušiť energiu tímu.",rescue:"oracle",reward:120},
{id:3,name:"Meeting Room",boss:"Deadline Titan",sprite:1,max:96,block:6,bite:12,sweep:7,fortify:10,growth:3,special:"Countdown",biteName:"Úder termínu",sweepName:"Tlak deadline-u",color:"#ffc46c",description:"Každé odpočítavanie zvyšuje silu jeho úderov.",rescue:"nox",reward:150},
{id:4,name:"Uzávierka",boss:"Closing Colossus",sprite:3,max:118,block:8,bite:14,sweep:9,fortify:12,growth:3,special:"Final Audit",biteName:"Úder uzávierky",sweepName:"Lavína podkladov",color:"#ff709c",description:"Uzávierka sa nekončí, kým nezlomíš živý účtovný stroj.",rescue:"volt",reward:180},
{id:5,name:"Projektová zóna",boss:"Project Chimera",sprite:4,max:145,block:10,bite:16,sweep:10,fortify:12,growth:4,special:"Scope Creep",biteName:"Naliehavá zmena",sweepName:"Projektový chaos",color:"#ffb075",description:"Každá nová požiadavka posilňuje túto chiméru.",rescue:"hex",reward:220},
{id:6,name:"Archív",boss:"Audit Archon",sprite:5,max:175,block:12,bite:18,sweep:12,fortify:15,growth:4,special:"Final Control",biteName:"Verdikt",sweepName:"Audit všetkých",color:"#bcaeff",description:"Zdroj prekliatia. Znič jeho pečate a zachráň poslednú kolegyňu.",rescue:"nexus",reward:280}
];
const DIFFICULTIES={
 easy:{id:"easy",label:"Ľahká",hp:1.04,damage:0.90,armor:1,rage:0.8,reward:1,phase:0},
 normal:{id:"normal",label:"Stredná",hp:1.57,damage:1.10,armor:1.2,rage:1,reward:1,phase:2},
 hard:{id:"hard",label:"Ťažká",hp:1.81,damage:1.20,armor:1.36,rage:1.08,reward:1,phase:3}
};
function difficulty(id){return DIFFICULTIES[id]||DIFFICULTIES.normal}
function levelConfig(l,id){const d=difficulty(id),r=(v,f)=>Math.round(v*f);return {...l,max:r(l.max,d.hp),block:r(l.block,d.armor),bite:r(l.bite,d.damage*(l.id>=2&&l.id<=4&&d.id!=="easy"?1.13:1)),sweep:r(l.sweep,d.damage*(l.id>=2&&l.id<=4&&d.id!=="easy"?1.13:1)),fortify:r(l.fortify,d.armor),growth:Math.max(1,r(l.growth,d.rage)),difficulty:d.id}}
const CARDS=[];
function spell(hero,id,name,cost,kind,value,price=0,extra={}){const icons={attack:"⚔",guard:"⬡",allGuard:"⬢",guardAttack:"✦",shift:"⌛",heal:"♥",allHeal:"✚",burn:"♨",pierce:"⟡",drain:"☾",drawAttack:"✧",weaken:"⌁",break:"⚡",prism:"✧",rising:"☀"};CARDS.push({hero,id,name,cost,kind,value,price,icon:icons[kind]||"◈",...extra})}
spell("aegis","strike-a","Shield Bash",1,"attack",5);spell("aegis","guard-a","Shield Wall",1,"guard",10);spell("aegis","firewall","Firewall",2,"allGuard",8);spell("aegis","bulwark","Bulwark",2,"guardAttack",6,0,{block:6});spell("aegis","aegis-rampart","Rampart",2,"allGuard",12,35);spell("aegis","aegis-avenger","Avenger",2,"guardAttack",11,48,{block:10});spell("aegis","aegis-sanctum","Sanctum",3,"allGuard",19,68);
spell("chronos","strike-c","Time Bolt",1,"attack",6);spell("chronos","guard-c","Time Shield",1,"guard",6);spell("chronos","shift","Time Shift",2,"shift",4);spell("chronos","rewind","Rewind",2,"heal",8);spell("chronos","chrono-fracture","Temporal Fracture",2,"weaken",7,35,{damage:8});spell("chronos","chrono-loop","Time Loop",1,"drawAttack",7,48,{draw:2});spell("chronos","chrono-reversal","Reversal",3,"allHeal",10,68);
spell("ember","strike-e","Ember Strike",1,"attack",9);spell("ember","guard-e","Flame Veil",1,"guard",3);spell("ember","fireburst","Fireburst",2,"attack",12);spell("ember","overload","Overload",3,"burn",16);spell("ember","ember-scorch","Scorch",1,"burn",7,35);spell("ember","ember-meteor","Meteor",3,"attack",27,48);spell("ember","ember-inferno","Inferno",3,"burn",23,68,{burnPower:5});
spell("elixir","elixir-sap","Green Bolt",1,"attack",6);spell("elixir","elixir-recharge","Recharge",1,"heal",8);spell("elixir","elixir-mist","Healing Mist",2,"allHeal",5);spell("elixir","elixir-bloom","Vital Bloom",2,"guardAttack",7,0,{block:7});spell("elixir","elixir-remedy","Grand Remedy",2,"heal",17,35);spell("elixir","elixir-renew","Renew",2,"allHeal",9,48);spell("elixir","elixir-verdant","Verdant Surge",2,"drain",14,68,{heal:10});
spell("oracle","oracle-spark","Insight",1,"drawAttack",5,0,{draw:1});spell("oracle","oracle-forecast","Forecast",1,"weaken",4,0,{damage:4});spell("oracle","oracle-ward","Crystal Ward",1,"guard",7);spell("oracle","oracle-prophecy","Prophecy",2,"drawAttack",11,0,{draw:2});spell("oracle","oracle-vision","True Vision",2,"pierce",14,35);spell("oracle","oracle-reveal","Reveal Weakness",2,"weaken",9,48,{damage:10});spell("oracle","oracle-omni","Omniscience",3,"drawAttack",20,68,{draw:3});
spell("nox","nox-strike","Shadow Strike",1,"attack",10);spell("nox","nox-vanish","Vanish",1,"guard",6);spell("nox","nox-blade","Night Blade",2,"pierce",13);spell("nox","nox-drain","Life Siphon",2,"drain",12,0,{heal:6});spell("nox","nox-void","Void Cut",1,"pierce",11,35);spell("nox","nox-nightfall","Nightfall",3,"pierce",24,48);spell("nox","nox-phantom","Phantom Feast",3,"drain",24,68,{heal:12});
spell("volt","volt-zap","Static Strike",1,"attack",8);spell("volt","volt-field","Static Field",1,"guard",5);spell("volt","volt-chain","Chain Reaction",2,"drawAttack",13,0,{draw:1});spell("volt","volt-charge","Overcharge",2,"shift",4);spell("volt","volt-surge","Power Surge",1,"attack",13,35);spell("volt","volt-thunder","Thunderclap",2,"break",15,48);spell("volt","volt-storm","Storm Circuit",3,"drawAttack",26,68,{draw:2});
spell("hex","hex-code","Malicious Code",1,"attack",7);spell("hex","hex-lock","Deadlock",1,"weaken",6,0,{damage:2});spell("hex","hex-scan","Script Shield",1,"guard",6);spell("hex","hex-hack","System Breach",2,"break",13);spell("hex","hex-patch","Sabotage",1,"weaken",9,35,{damage:4});spell("hex","hex-crash","Kernel Crash",2,"break",20,48);spell("hex","hex-zero","Zero Day",3,"pierce",29,68);
spell("nexus","nexus-pulse","Link Pulse",1,"attack",7);spell("nexus","nexus-link","Link Protocol",1,"guard",9);spell("nexus","nexus-net","Team Network",2,"allGuard",7);spell("nexus","nexus-sync","Harmonic Sync",2,"allHeal",6);spell("nexus","nexus-shield","Mesh Shield",2,"allGuard",13,35);spell("nexus","nexus-repair","Full Restore",2,"allHeal",10,48);spell("nexus","nexus-hive","Hive Pulse",3,"drawAttack",23,68,{draw:2});
spell("aurora","aurora-flare","Solar Flare",1,"attack",7);spell("aurora","aurora-shield","Radiant Shield",1,"guard",8);spell("aurora","aurora-prism","Prism Burst",2,"prism",8,0,{heal:3});spell("aurora","aurora-dawn","Dawn Ward",2,"allGuard",7);spell("aurora","aurora-lance","Sun Lance",2,"pierce",14,35);spell("aurora","aurora-halo","Halo",2,"allHeal",8,48);spell("aurora","aurora-rising","Rising Sun",3,"rising",19,68);
const BY_ID=Object.fromEntries(CARDS.map(c=>[c.id,c]));
const START=["guard-a","strike-c","strike-e","strike-a","guard-c"];
const METADATA={
 aegis:[5,5,5,"Ochranca: raz za súboj ochráni spojenca pri páde pod 20 % HP (+6 štítu)."],
 chronos:[9,7,7,"Časová rezerva: každý tretí ťah +1 energia."],
 ember:[7,7,12,"Posledná iskra: pod 40 % HP +2 poškodenia."],
 elixir:[10,5,5,"Obnova: prvé liečenie v ťahu +2 HP."],
 oracle:[9,8,7,"Predvídavosť: prvá útočná karta každého tretieho ťahu potiahne kartu."],
 nox:[4,9,12,"Tieň: prvý zásah do neoznačeného bossa v ťahu +1 poškodenie."],
 volt:[6,10,10,"Nabitie: prvý útok v každom treťom ťahu vráti 1 energiu."],
 hex:[8,7,7,"Sabotáž: prvý útok do štítu v ťahu zničí 2 štítu navyše."],
 nexus:[9,6,5,"Sieť: na začiatku tretieho ťahu všetci živí spojenci získajú 2 HP."],
 aurora:[9,7,7,"Dawnlight: každá tretia zahraná karta Aurory dá +5 štítu živému spojencovi s najnižším percentom HP."]
};
for(const h of HEROES){const [int,speed,crit,passive]=METADATA[h.id];Object.assign(h,{int,speed,crit,passive})}
const GEAR=[
{id:"mouse",name:"Blesková myš",icon:"⚡",desc:"+1 sila, +1 rýchlosť",atk:1,speed:1},
{id:"notebook",name:"Zakliaty zápisník",icon:"▤",desc:"+2 inteligencia, +3 HP",int:2,max:3},
{id:"coffee",name:"Termoska odvahy",icon:"☕",desc:"+5 maximálnych HP",max:5},
{id:"ring",name:"Prsteň porád",icon:"◈",desc:"+4 obrana",def:4},
{id:"badge",name:"Priepustka tieňov",icon:"✦",desc:"+5 % kritický zásah, +1 sila",crit:5,atk:1},
{id:"key",name:"Kľúč od archívu",icon:"⚿",desc:"+4 HP, +2 inteligencia",max:4,int:2},
{id:"relic",name:"Prekliata kávová lyžička",icon:"☾",desc:"+2 sila, +2 HP",atk:2,max:2},{id:"stamp",name:"Pečiatka mrazu",icon:"❄",desc:"+3 inteligencia, +2 obrana",int:3,def:2},{id:"medal",name:"Medaila nočnej zmeny",icon:"✦",desc:"+3 HP, +4 % kritický zásah",max:3,crit:4}
];
const GEAR_BY=Object.fromEntries(GEAR.map(g=>[g.id,g]));
const COMBOS=[
 {ids:["chronos","ember"],name:"Časová iskra",desc:"Time Bolt → Ember Strike: +3 poškodenia.",stage:1},
 {ids:["aegis","elixir"],name:"Obnovujúci štít",desc:"Aegisov štít → Elixir lieči rovnaký cieľ: +4 štítu.",stage:2},
 {ids:["chronos","nox"],name:"Dvojitý zásah",desc:"Chronos zasiahne → Nox zasiahne: +4 ignoruje štít.",stage:4},
 {ids:["ember","volt"],name:"Ohnivá búrka",desc:"Ember zapáli → Volt zaútočí: +5 poškodenia, obnoví horenie.",stage:5},
 {ids:["oracle","hex"],name:"Odhalená slabina",desc:"Oracle označí → Hex zasiahne: kritický zásah.",stage:6}
];
const LESSONS=[
 {title:"Prvé kroky",body:"Máš 5 energie na ťah. Klikni na kartu a použi ju. Sledovaním ďalšieho útoku vyber spojenca na ochranu.",tip:"Hydra má jeden spoločný ukazovateľ HP. Sleduj ohlásený útok a priprav obranu. Zahraj Time Bolt a potom Ember Strike v jednom ťahu: Časová iskra pridá 3 poškodenia."},
 {title:"Liečenie a oheň",body:"Elixir má liečenie a Green Bolt otrávi bossa. Ember získava Overload, Aegis Firewall. Horenie a jed ubližujú aj po ukončení ťahu.",tip:"Vyber Aegis a Elixir. Najprv Shield Wall, potom Recharge na rovnakého spojenca. Získa ďalšie 4 štítu."},
 {title:"Oslabenie a predvídanie",body:"Oracle pomocou Forecast označí bossa. Označený cieľ dostane pri ďalšom zásahu o 20 % viac poškodenia. Chronos si môže kúpiť Temporal Fracture s mrazom.",tip:"Najprv slabší podporný spell, potom silný útok. Mraz zastaví najbližšiu špeciálnu schopnosť alebo zníži útok."},
 {title:"Úder cez obranu",body:"Nox dokáže prerážať štíty a Night Blade spôsobí krvácanie. V obchode sú nové schopnosti a vyššie úrovne.",tip:"Chronos zasiahne a Nox pokračuje v tom istom ťahu. Dvojitý zásah udelí +4 poškodenia cez štít."},
 {title:"Oheň a blesk",body:"Volt dokáže prerušiť nepriateľský útok pomocou Thunderclap, ak je kúzlo odomknuté a kúpené. Boss je potom dve kolá imúnny.",tip:"Použi Emberin Overload a následne Voltov útok. Ohnivá búrka pridá 5 poškodenia a obnoví horenie."},
 {title:"Majstrovská taktika",body:"Hex ruší štíty a Oracle označuje ciele. Teraz môžeš využiť silnejšie kúzla, maximálne vylepšenia aj výbavu.",tip:"Najprv Oracle Forecast, potom Hex Malicious Code. Hex získa zaručený kritický zásah."}
];
const STATUS_CARDS={"elixir-sap":"poison","nox-blade":"bleed","chrono-fracture":"freeze","oracle-forecast":"mark","oracle-reveal":"mark","volt-thunder":"stun","hex-lock":"freeze"};
function stageOf(p){return Math.min(7,(p?.completed?.length||0)+1)}
function heroUnlockLevel(id){return id==="aurora"?4:LEVELS.find(x=>x.rescue===id)?.id||0}
function heroStage(id){return heroUnlockLevel(id)+1}
function gate(c){const i=CARDS.filter(x=>x.hero===c.hero).indexOf(c),start=heroStage(c.hero);if(i<2)return start;if(i===2)return Math.min(7,start+1);if(i===3)return Math.min(7,start+2);return Math.min(7,Math.max(start+1,[3,4,6][i-4]||3))}
function unlockStage(c){return ({"aegis-rampart":2,"ember-scorch":2,"overload":2,"fireburst":1,"firewall":2,"shift":2,"elixir-mist":2,"oracle-ward":3,"nox-blade":4,"volt-chain":5,"volt-thunder":5,"hex-scan":6,"aurora-prism":5,"aurora-dawn":6,"aurora-rising":6})[c.id]||gate(c)}
function rankCap(p){return stageOf(p)>=5?3:stageOf(p)>=3?2:1}
function availability(p,c){const rank=rankOf(p,c),stage=unlockStage(c);return{rank,stage,locked:!rank&&stageOf(p)<stage,cap:rankCap(p),upgradeLocked:rank>=rankCap(p)&&rank<3}}
function equip(p,id,item){if(!unlockedHeroes(p).includes(id)||item&&!p.inventory.includes(item))return false;if(item){for(const h in p.equipment)if(p.equipment[h]===item)delete p.equipment[h];p.equipment[id]=item}else delete p.equipment[id];return true}
function activeCombos(team,stage){return COMBOS.filter(c=>c.stage<=stage&&c.ids.every(x=>team.includes(x)))}
const EVENTS=[
 {title:"Prekliaty kávovar",text:"Kávovar žiari. Za jeho svetlom sa ukrýva zvláštna energia.",choices:["Napiť sa: trvalo +4 max. HP všetkým hrdinom","Preskúmať návod: nauč sa dostupné kúzlo","Riskovať: vzácna výbava, ale −1 energia v prvom ťahu"]},
 {title:"Zabudnutý šanón",text:"V archíve medzi papiermi leží tajný návod a magický predmet.",choices:["Vziať ochranný elixír: trvalo +4 max. HP všetkým hrdinom","Prečítať návod: nauč sa dostupné kúzlo","Otvoriť pečať: vzácna výbava, ale −1 energia v prvom ťahu"]},
 {title:"Kuchynka po zotmení",text:"Zvláštna vôňa kávy ťa láka do prázdnej kuchynky.",choices:["Oddýchnuť si: trvalo +4 max. HP všetkým hrdinom","Rozlúštiť recept: nauč sa dostupné kúzlo","Vziať relikviu: vzácna výbava, ale −1 energia v prvom ťahu"]}
];
function resolveEvent(p,choice){if(!p.pendingEvent||![0,1,2].includes(choice))return null;const event=p.pendingEvent;if(!Number.isInteger(event.after)||event.after<1||event.after>=LEVELS.length||!p.completed.includes(event.after))return null;let message;if(choice===0){p.hpRewards=healthRewards(p.hpRewards,p.completed);if(!p.hpRewards.includes(event.after)){p.hpRewards.push(event.after);p.hpRewards.sort((a,b)=>a-b);message="Každý hrdina získal trvalo +4 maximálne HP. Celkový bonus: +"+permanentHp(p)+" HP (aj rezervy a budúci hrdinovia)."}else message="Táto odmena už bola získaná. Celkový bonus: +"+permanentHp(p)+" HP."}else if(choice===1){const c=CARDS.find(c=>c.price&&unlockedHeroes(p).includes(c.hero)&&!rankOf(p,c)&&unlockStage(c)<=stageOf(p));if(c){p.ranks[c.id]=1;markUnread(p,"cards",[c.id]);message="Naučil si sa "+c.name+"."}else{p.coins+=25;message="Získal si 25 coinov; nové kúzla ešte nie sú dostupné."}}else{const g=GEAR.find(x=>["relic","stamp","medal"].includes(x.id)&&!p.inventory.includes(x.id));if(g){p.inventory.push(g.id);markUnread(p,"items",[g.id]);message="Získal si "+g.name+"."}else{p.coins+=40;message="Získal si 40 coinov."}p.boon={level:event.after+1,energy:-1};message+=" V prvom ťahu −1 energia."}p.pendingEvent=null;return message}

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const alive=s=>s.heroes.filter(h=>h.hp>0);
function shuffle(a,rng=Math.random){for(let i=a.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function note(s,msg){s.log.push(msg);if(s.log.length>60)s.log.shift()}
function completedList(a){return Array.isArray(a)?[...new Set(a.filter(x=>Number.isInteger(x)&&x>=1&&x<=LEVELS.length))].sort((a,b)=>a-b):[]}
// Only one permanent +4 HP reward may be earned from each chapter's event.
function healthRewards(ids,completed){return completedList(ids).filter(l=>l<LEVELS.length&&completed.includes(l))}
function permanentHp(p){return 4*healthRewards(p?.hpRewards,p?.completed||[]).length}
function heroStats(p,id){const h={...HERO[id]},g=GEAR_BY[p?.equipment?.[id]];if(g)for(const key of ["max","atk","def","int","speed","crit"])h[key]+=g[key]||0;h.max+=permanentHp(p);return{...h,item:g?.id}}
function unlockedHeroes(p){return HEROES.filter(h=>START_TEAM.includes(h.id)||p.completed.includes(heroUnlockLevel(h.id))).map(h=>h.id)}
function nextLevel(p){return LEVELS.find(l=>!p.completed.includes(l.id))?.id||LEVELS.length}
function normalizeProfile(raw,legacy=[]){const old=raw&&typeof raw==="object"&&!Array.isArray(raw),completed=completedList(old?raw.completed:legacy),unlocked=unlockedHeroes({completed});const coins=old&&Number.isFinite(raw.coins)?clamp(Math.floor(raw.coins),0,999999):LEVELS.filter(l=>completed.includes(l.id)).reduce((n,l)=>n+l.reward,0);const ranks={};for(const c of CARDS){if(!unlocked.includes(c.hero))continue;const r=old&&raw.ranks&&Number.isInteger(raw.ranks[c.id])?clamp(raw.ranks[c.id],0,3):0;if(r>0)ranks[c.id]=r}let team=old&&Array.isArray(raw.team)?[...new Set(raw.team.filter(x=>unlocked.includes(x)))].slice(0,3):START_TEAM.slice();for(const id of START_TEAM)if(team.length<3&&!team.includes(id))team.push(id);const inventory=[...new Set([...(old&&Array.isArray(raw.inventory)?raw.inventory.filter(x=>GEAR_BY[x]):[]),...completed.map(l=>GEAR[l-1].id)])];const equipment={};if(old&&raw.equipment)for(const h of unlocked){const item=raw.equipment[h];if(inventory.includes(item)&&!Object.values(equipment).includes(item))equipment[h]=item}// Migrate the still-active old HP boon exactly once; past consumed choices were not stored.
const hpRewards=healthRewards(old?raw.hpRewards:[],completed),legacyHp=old&&raw.version!==6&&raw.boon?.hp===4?raw.boon.level-1:0;
if(Number.isInteger(legacyHp)&&legacyHp>=1&&legacyHp<LEVELS.length&&completed.includes(legacyHp)&&!completed.includes(legacyHp+1)&&!hpRewards.includes(legacyHp))hpRewards.push(legacyHp);
hpRewards.sort((a,b)=>a-b);
const boon=old&&raw.boon?.energy===-1&&Number.isInteger(raw.boon.level)&&raw.boon.level>=2&&raw.boon.level<=LEVELS.length&&!completed.includes(raw.boon.level)?{level:raw.boon.level,energy:-1}:null;
const p={version:6,auroraIntroduced:true,completed,coins,ranks,team,hpRewards,introSeen:old?!!raw.introSeen:false,difficulty:old&&DIFFICULTIES[raw.difficulty]?raw.difficulty:null,inventory,equipment,lessonsSeen:old&&Array.isArray(raw.lessonsSeen)?raw.lessonsSeen.filter(x=>Number.isInteger(x)&&x>=1&&x<=6):[],pendingEvent:old&&raw.pendingEvent&&Number.isInteger(raw.pendingEvent.after)&&raw.pendingEvent.after>=1&&raw.pendingEvent.after<LEVELS.length&&completed.includes(raw.pendingEvent.after)?raw.pendingEvent:null,boon};p.unread=normalizeUnread(p,old?raw.unread:null);if(completed.includes(4)&&(!old||raw.auroraIntroduced!==true)){markUnread(p,"heroes",["aurora"]);markUnread(p,"cards",noticeCandidates(p,"cards").filter(id=>BY_ID[id].hero==="aurora"))}return p}
// Additive save field: pre-1.3 campaigns begin with no retroactive notices.
function noticeCandidates(p,kind){
 const heroes=unlockedHeroes(p);
 if(kind==="heroes")return heroes;
 if(kind==="items")return p.inventory.filter(id=>Object.hasOwn(GEAR_BY,id));
 if(kind==="cards")return CARDS.filter(c=>heroes.includes(c.hero)&&!availability(p,c).locked).map(c=>c.id);
 return [];
}
function normalizeUnread(p,raw=p.unread){
 const result={};
 for(const kind of ["heroes","items","cards"]){
  const valid=noticeCandidates(p,kind);
  result[kind]=Array.isArray(raw?.[kind])?[...new Set(raw[kind].filter(id=>valid.includes(id)))]:[];
 }
 return result;
}
function markUnread(p,kind,ids){
 const next=normalizeUnread(p);next[kind]=[...new Set([...next[kind],...ids.filter(id=>noticeCandidates(p,kind).includes(id))])];p.unread=next;
}
function acknowledged(p,kind,ids){
 const next=normalizeUnread(p);if(Object.hasOwn(next,kind))next[kind]=next[kind].filter(id=>!ids.includes(id));return next;
}
function rankOf(p,c){return c?(p?.ranks?.[c.id]||(!c.price&&stageOf(p)>=unlockStage(c)?1:0)):0}
function upgradeCost(c,rank){return rank===0?c.price:rank===1?36+(c.price?8:0):rank===2?65+(c.price?10:0):0}
function purchase(p,id){const c=BY_ID[id];if(!c||!unlockedHeroes(p).includes(c.hero))return{ok:false,error:"Hrdina je zamknutý."};const r=rankOf(p,c);if(!r&&stageOf(p)<unlockStage(c))return{ok:false,error:"Odomkne sa v kapitole "+unlockStage(c)+"."};if(r>=3)return{ok:false,error:"Schopnosť je na maxime."};if(r>=rankCap(p))return{ok:false,error:"Vyššia úroveň sa odomkne postupom."};const cost=upgradeCost(c,r);if(p.coins<cost)return{ok:false,error:"Nedostatok coinov."};p.coins-=cost;p.ranks[id]=r+1;if(!r)markUnread(p,"cards",[id]);return{ok:true,cost,rank:r+1}}
function victoryCoins(p,l){const cfg=LEVELS.find(x=>x.id===l);return cfg?(p.completed.includes(l)?Math.max(15,Math.round(cfg.reward*.18)):cfg.reward):0}
function awardVictory(p,l,rng=Math.random){const cfg=LEVELS.find(x=>x.id===l);if(!cfg||l>nextLevel(p))return{ok:false,coins:0,rescue:null};const first=!p.completed.includes(l);const coins=victoryCoins(p,l);p.coins+=coins;if(first){const prior=noticeCandidates(p,"cards"),priorHeroes=unlockedHeroes(p);p.completed.push(l);p.completed.sort((a,b)=>a-b);const item=GEAR[l-1].id;if(!p.inventory.includes(item)){p.inventory.push(item);markUnread(p,"items",[item])}markUnread(p,"heroes",unlockedHeroes(p).filter(id=>!priorHeroes.includes(id)));markUnread(p,"cards",noticeCandidates(p,"cards").filter(id=>!prior.includes(id)));if(p.boon?.level===l)p.boon=null;if(l<6)p.pendingEvent={after:l,type:Math.floor(rng()*EVENTS.length)}}return{ok:true,coins,rescue:first?cfg.rescue:null,first,item:first?GEAR[l-1].id:null}}
function effectiveCard(c,rank=1){const extra=rank-1,inc=v=>Math.max(1,Math.round(v*.18));const val=c.kind==="shift"?c.value:c.value+extra*inc(c.value);const r={...c,rank,value:val};for(const key of ["block","damage","heal","burnPower"])if(c[key])r[key]=c[key]+extra*inc(c[key]);if(c.kind==="shift"&&extra>0)r.value=val+extra;if(c.kind==="burn"&&!r.burnPower)r.burnPower=3+extra;return r}
function describe(c){let base=describeBase(c);const desc={poison:" Jed: 2 HP počas 2 ťahov.",bleed:" Krvácanie: 3 HP počas 2 ťahov.",freeze:" Mraz: ruší špeciál alebo oslabí ďalší útok.",mark:" Označí cieľ (+20 % ďalší zásah).",stun:" Omráči bossa na jeden ťah (imunita 2 ťahy)."};return base+(desc[STATUS_CARDS[c.id]]||"")}
function describeBase(c){switch(c.kind){
case "attack":return "Udelí "+c.value+" poškodenia bossovi.";
case "guard":return "Pridá vybranému spojencovi "+c.value+" štítu.";
case "allGuard":return "Každý živý hrdina získa "+c.value+" štítu.";
case "guardAttack":return "Udelí "+c.value+" poškodenia a pridá "+HERO[c.hero].name+" "+c.block+" štítu.";
case "shift":return "Obnoví "+c.value+" energie a potiahne 1 kartu. Raz za ťah.";
case "heal":return "Obnoví vybranému spojencovi "+c.value+" životov.";
case "allHeal":return "Každému živému spojencovi obnoví "+c.value+" životov.";
case "burn":return "Udelí "+c.value+" poškodenia a "+(c.burnPower||3)+" ohňom počas 2 nepriateľských ťahov.";
case "pierce":return "Udelí "+c.value+" poškodenia cez štít bossa.";
case "drain":return "Udelí "+c.value+" poškodenia a obnoví hrdinovi "+c.heal+" životov.";
case "drawAttack":return "Udelí "+c.value+" poškodenia a potiahne "+c.draw+" kariet.";
case "weaken":return "Zníži najbližší nepriateľský útok o "+c.value+" a udelí "+c.damage+" poškodenia.";
case "break":return "Zruší štít nepriateľa a udelí "+c.value+" poškodenia.";
case "prism":return "Udelí "+c.value+" poškodenia a obnoví každému živému spojencovi "+c.heal+" HP.";
case "rising":return "Udelí "+c.value+" poškodenia. Ďalšie útoky Aurory do konca nasledujúceho ťahu získajú +2 poškodenia.";
default:return "";
}}
function deckFor(team,p){return CARDS.filter(c=>team.includes(c.hero)&&rankOf(p,c)>0).map(c=>c.id)}
function getCard(s,id){const c=BY_ID[id];if(!c)return null;const r=effectiveCard(c,s.ranks[id]||1),h=s.heroes.find(h=>h.id===c.hero)||HERO[c.hero];const atk=Math.floor(h.atk/5),magic=Math.floor(h.int/5);if(["attack","pierce","burn","drain","drawAttack","break","guardAttack","prism","rising"].includes(c.kind))r.value+=atk;if(h.id==="aurora"&&h.radianceUntil>=s.turn&&["attack","prism","rising","pierce"].includes(c.kind))r.value+=2;if(c.kind==="weaken")r.damage+=atk;if(["heal","allHeal"].includes(c.kind))r.value+=magic;if(r.heal)r.heal+=magic;return r}
function createGame(rng=Math.random,level=1,team=START_TEAM,profile=null){
 const p=profile||normalizeProfile(null,[]),cfg=levelConfig(LEVELS.find(x=>x.id===level)||LEVELS[0],p.difficulty), permitted=profile?unlockedHeroes(p):HEROES.map(h=>h.id);
 team=[...new Set((Array.isArray(team)?team:START_TEAM).filter(x=>HERO[x]&&permitted.includes(x)))].slice(0,3);for(const h of START_TEAM)if(team.length<3&&!team.includes(h))team.push(h);
 const deck=deckFor(team,p);const defaultTeam=START_TEAM.every(x=>team.includes(x));let hand;
 const pairPriorities=[["oracle","hex","oracle-forecast","hex-code"],["ember","volt","overload","volt-zap"],["chronos","nox","strike-c","nox-strike"],["aegis","elixir","guard-a","elixir-recharge"],["chronos","ember","strike-c","strike-e"]];
 const pair=pairPriorities.find(([a,b,x,y])=>team.includes(a)&&team.includes(b)&&deck.includes(x)&&deck.includes(y));
 
 if(defaultTeam)hand=START.filter(x=>deck.includes(x));else{hand=team.map(h=>deck.find(id=>BY_ID[id].hero===h&&["attack","pierce","drawAttack","drain"].includes(BY_ID[id].kind))||deck.find(id=>BY_ID[id].hero===h));const support=shuffle(deck.filter(x=>!hand.includes(x)&&["guard","allGuard","heal","shift","allHeal","weaken","guardAttack","prism"].includes(BY_ID[x].kind)),rng);hand.push(...support.slice(0,2))}
 if(pair){const opening=[pair[2],pair[3]];for(const h of team){const card=deck.find(id=>BY_ID[id].hero===h&&!opening.includes(id)&&["guard","heal","allGuard"].includes(BY_ID[id].kind));if(card&&opening.length<4)opening.push(card)}hand=[...new Set([...opening,...hand])].slice(0,5)}
 if(hand.length<5)hand.push(...deck.filter(x=>!hand.includes(x)).slice(0,5-hand.length));
 const boon=p.boon?.level===level?p.boon:null;const s={level:cfg.id,config:cfg,turn:1,energy:5+(boon?.energy||0),maxEnergy:5,heroes:team.map(id=>{const h=heroStats(p,id);return{...h,hp:h.max,block:0,...(id==="aurora"?{dawnlight:0,radianceUntil:0}:{})}}),boss:{hp:cfg.max,max:cfg.max,block:cfg.block,burn:0,burnPower:3,rage:0,weak:0,stage:1,status:{},immunity:0},hand,draw:shuffle(deck.filter(c=>!hand.includes(c)),rng),discard:[],deck:deck.slice(),ranks:{...p.ranks},log:[cfg.boss+" napadol kanceláriu. Priprav svoj tím."],phase:"player",actions:0,shiftUsed:false,healPenalty:0,intent:null,rng,chapter:stageOf(p),combo:{},used:{},passiveUsed:false};s.intent=nextIntent(s);return s}
function nextIntent(s){
 const list=alive(s);if(!list.length)return null;
 const turn=s.turn,cfg=s.config,slot=(turn-1)%6,d=difficulty(cfg.difficulty);
 const weakest=list.reduce((a,b)=>a.hp/a.max<=b.hp/b.max?a:b),focus=list[Math.floor((turn-1)/6)%list.length],secondary=list.filter(h=>h.id!==weakest.id).sort((a,b)=>a.hp-b.hp)[0];
 const boost=s.boss.rage+(s.boss.stage===2?d.phase:0),weak=s.boss.weak||0;
 const damage=(n)=>Math.max(0,Math.round(n+boost-weak));
 const single=(name,n,target=weakest,desc="")=>({kind:"bite",name,amount:damage(n),target:target.id,targets:[target.id],description:desc||"Zasiahne "+target.name+"."});
 const all=(name,n,desc="")=>({kind:"sweep",name,amount:damage(n),targets:list.map(h=>h.id),description:desc||"Zasiahne všetkých hrdinov."});
 const pair=(name,n)=>({kind:"multi",name,amount:damage(n),targets:[weakest.id,...(secondary?[secondary.id]:[])],description:"Zaútočí na dvoch najslabších hrdinov."});
 const fortify=(name)=>({kind:"duplicate",name,amount:cfg.fortify,description:"Získa "+cfg.fortify+" štítu a "+cfg.growth+" sily."});
 const curse=(name,n)=>({kind:"corrupt",name,amount:n,description:"Ďalší ťah odoberie "+n+" energie a zvýši svoju silu."});
 const heal=(name,n)=>({kind:"regrow",name,amount:n,description:"Obnoví "+n+" HP a získa "+Math.ceil(cfg.fortify/2)+" štítu."});
 const drain=(name,n)=>({kind:"drainEnemy",name,amount:damage(n),target:weakest.id,targets:[weakest.id],description:"Zasiahne "+weakest.name+" a vylieči sa za skutočné poškodenie."});
 const shatter=(name,n)=>({kind:"shatter",name,amount:damage(n),targets:list.map(h=>h.id),description:"Zničí polovicu štítu každého hrdinu a potom zasiahne celý tím."});
 const seal=(name,n)=>({kind:"seal",name,amount:damage(n),targets:[weakest.id],target:weakest.id,description:"Zasiahne "+weakest.name+" a zníži liečenie celého tímu v ďalšom ťahu o 50 %."});
 if(slot===0)return single(cfg.biteName,cfg.bite,focus);
 if(slot===1)return all(cfg.sweepName,cfg.sweep);
 if(slot===2)return cfg.id===2?curse("Corrupt",d.id==="hard"?2:1):cfg.id===5?curse("Scope Creep",1):fortify(cfg.special);
 if(slot===3){
  if(cfg.id===1)return pair("Dvojitá formula",cfg.bite-2);
  if(cfg.id===2)return drain("Krádež dát",cfg.bite+1);
  if(cfg.id===3)return all("Posledná minúta",cfg.sweep+4);
  if(cfg.id===4)return shatter("Nezrovnalosť",cfg.sweep);
  if(cfg.id===5)return pair("Zmena zadania",cfg.bite);
  return seal("Auditná pečať",cfg.bite+2);
 }
 if(slot===4)return single(cfg.id===3?"Čas vypršal":"Zúrivý úder",cfg.bite+3);
 if(cfg.id===1)return all(cfg.sweepName,cfg.sweep);
 if(cfg.id===2)return curse("Data Lock",1);
 if(cfg.id===3)return fortify("Nový deadline");
 if(cfg.id===4)return heal("Prepočet účtov",Math.round(cfg.max*.065));
 if(cfg.id===5)return shatter("Rozpad projektu",cfg.sweep+2);
 return shatter("Konečný verdikt",cfg.sweep+3);
}
function bossHurt(s,amount,ignore=false){amount=Math.max(0,Math.round(amount));const blocked=ignore?0:Math.min(s.boss.block,amount);s.boss.block-=blocked;const damage=Math.min(s.boss.hp,amount-blocked);s.boss.hp-=damage;return{damage,blocked}}
function bossHeal(s,n){const v=Math.min(s.boss.max-s.boss.hp,n);s.boss.hp+=v;return v}
function heroHurt(h,amount){const reduced=Math.max(0,amount-Math.floor(h.def/4));let shield=Math.min(h.block,reduced);h.block-=shield;const hit=Math.min(h.hp,reduced-shield);h.hp-=hit;return{hit,shield}}
function giveCards(s,n){for(let i=0;i<n&&s.hand.length<7;i++){if(!s.draw.length){if(!s.discard.length)break;s.draw=shuffle(s.discard.splice(0),s.rng)}const id=s.draw.shift();s.hand.push(id)}}
function settle(s){if(s.boss.hp<=0){s.phase="victory";note(s,s.config.boss+" — porazený!")}else if(!alive(s).length){s.phase="defeat";note(s,"Tím bol porazený.")}}
function canPlay(s,id){const c=getCard(s,id);if(s.phase!=="player")return"Nie je tvoj ťah.";if(!c||!s.hand.includes(id))return"Karta nie je v ruke.";if(!s.heroes.find(h=>h.id===c.hero&&h.hp>0))return"Hrdina je vyradený.";if(c.kind==="shift"&&s.shiftUsed)return"Obnova energie už bola použitá v tomto ťahu.";if(s.energy<c.cost)return"Nedostatok energie.";return""}
function play(s,id,targetId){const c=getCard(s,id),error=canPlay(s,id);if(error)return{ok:false,error};let owner=s.heroes.find(h=>h.id===c.hero&&h.hp>0),target=s.heroes.find(h=>h.id===targetId&&h.hp>0)||owner;
s.hand.splice(s.hand.indexOf(id),1);s.energy-=c.cost;s.actions++;let events=[];const hero=HERO[c.hero];
function bonus(name,v){events.push({type:"combo",value:v,target:"boss",name});note(s,"KOMBO · "+name)}
function damage(n,ignore=false){if(owner.id==="volt"&&s.turn%3===0&&!s.used.volt){s.used.volt=true;s.energy=Math.min(9,s.energy+1);events.push({type:"energy",value:1,target:owner.id});note(s,"Volt · Nabitie: +1 energia.")}if(owner.id==="ember"&&owner.hp/owner.max<.4)n+=2;
 if(owner.id==="nox"&&!s.used.nox){n++;s.used.nox=true}
 if(owner.id==="hex"&&!s.used.hex&&s.boss.block){s.boss.block=Math.max(0,s.boss.block-2);s.used.hex=true}
 let guaranteed=false,extraPierce=0;
 if(owner.id==="ember"&&s.combo.time&&!s.combo.timeSpent){n+=3;s.combo.timeSpent=true;bonus("Časová iskra",3)}
 else if(owner.id==="nox"&&s.combo.time&&!s.combo.timeSpent){extraPierce=4;s.combo.timeSpent=true;bonus("Dvojitý zásah",4)}
 else if(owner.id==="volt"&&s.boss.burn&&!s.combo.fireSpent){n+=5;s.boss.burn=2;s.combo.fireSpent=true;bonus("Ohnivá búrka",5)}
 else if(owner.id==="hex"&&s.boss.status.mark){guaranteed=true;bonus("Odhalená slabina",0)}
 if(s.boss.status.mark){n=Math.ceil(n*1.2);delete s.boss.status.mark}
 if(guaranteed||s.rng()<owner.crit/100){n=Math.ceil(n*1.35);events.push({type:"critical",value:n,target:"boss"});note(s,hero.name+": kritický zásah!")}
 const r=bossHurt(s,n,ignore);if(extraPierce&&s.boss.hp){const e=bossHurt(s,extraPierce,true);r.damage+=e.damage}
 if(owner.id==="chronos")s.combo.time=true;
 if(owner.id==="oracle"&&s.turn%3===0&&!s.used.oracle){giveCards(s,1);s.used.oracle=true}
 events.push({type:"damage",value:r.damage,blocked:r.blocked,target:"boss"});note(s,hero.name+": "+c.name+" – "+r.damage+" poškodenia"+(r.blocked?" ("+r.blocked+" blokované)":"")+".")}
function guard(h,v){if(owner.id==="aegis"){s.combo.guard=s.combo.guard||{};s.combo.guard[h.id]=true}h.block+=v;events.push({type:"block",value:v,target:h.id});note(s,h.name+" získava +"+v+" štítu.")}
function heal(h,v){if(owner.id==="elixir"&&!s.used.elixir){v+=2;s.used.elixir=true}if(owner.id==="elixir"&&s.combo.guard?.[h.id]&&!s.combo.guardSpent){s.combo.guardSpent=true;h.block+=4;events.push({type:"block",value:4,target:h.id});events.push({type:"combo",value:4,target:h.id,name:"Obnovujúci štít"});note(s,"KOMBO · Obnovujúci štít")}const n=Math.min(s.healPenalty?Math.floor(v*.5):v,h.max-h.hp);h.hp+=n;events.push({type:"heal",value:n,target:h.id});note(s,h.name+" obnovuje "+n+" životov.")}
switch(c.kind){
case "attack":damage(c.value);break;
case "guard":guard(target,c.value);break;
case "allGuard":alive(s).forEach(h=>guard(h,c.value));break;
case "guardAttack":damage(c.value);guard(owner,c.block);break;
case "shift":s.shiftUsed=true;{const before=s.energy;s.energy=clamp(s.energy+c.value,0,9);giveCards(s,1);events.push({type:"energy",value:s.energy-before,target:c.hero});note(s,hero.name+": +"+(s.energy-before)+" energie, 1 karta.")}break;
case "heal":heal(target,c.value);break;
case "allHeal":alive(s).forEach(h=>heal(h,c.value));break;
case "burn":damage(c.value);s.boss.burn=Math.max(s.boss.burn,2);s.boss.burnPower=Math.max(s.boss.burnPower||3,c.burnPower||3);note(s,s.config.boss+" horí počas 2 ťahov.");break;
case "pierce":damage(c.value,true);break;
case "drain":damage(c.value);heal(owner,c.heal);break;
case "drawAttack":damage(c.value);giveCards(s,c.draw);break;
case "weaken":s.boss.weak=Math.min(25,s.boss.weak+c.value);damage(c.damage);events.push({type:"weaken",value:c.value,target:"boss"});s.intent=nextIntent(s);break;
case "prism":damage(c.value);alive(s).forEach(h=>heal(h,c.heal));break;
case "rising":damage(c.value);owner.radianceUntil=s.turn+1;note(s,"Aurora · Rising Sun: +2 poškodenia do konca nasledujúceho ťahu.");break;
case "break":{const n=s.boss.block;s.boss.block=0;events.push({type:"break",value:n,target:"boss"});damage(c.value);break}
}
const status=STATUS_CARDS[c.id];if(status&&s.boss.hp>0){if(status==="stun"&&s.boss.immunity>0){note(s,"Boss je dočasne imúnny voči omráčeniu.")}else{if(status==="freeze"&&s.boss.immunity>0)note(s,"Boss je odolný voči mrazu.");else{s.boss.status[status]=["poison","bleed"].includes(status)?2:1;if(status==="stun"||status==="freeze")s.boss.immunity=3;events.push({type:"status",value:1,target:"boss",name:{poison:"JED",bleed:"KRVÁCANIE",mark:"OZNAČENIE",freeze:"MRAZ",stun:"OMRÁČENIE"}[status]});note(s,"Efekt: "+events.at(-1).name)}}}
if(owner.id==="aurora"){owner.dawnlight=(owner.dawnlight+1)%3;if(owner.dawnlight===0){const weakest=alive(s).reduce((a,b)=>a.hp/a.max<=b.hp/b.max?a:b);guard(weakest,5);note(s,"Aurora · Dawnlight: ochrana "+weakest.name+".")}}
s.discard.push(id);settle(s);return{ok:true,card:c,events};
}
function endTurn(s){if(s.phase!=="player")return{ok:false,error:"Nie je tvoj ťah."};let events=[];s.phase="enemy";
if(s.boss.burn>0){const r=bossHurt(s,s.boss.burnPower||3,true);s.boss.burn--;if(!s.boss.burn)s.boss.burnPower=3;events.push({type:"burn",value:r.damage,target:"boss"});note(s,s.config.boss+": "+r.damage+" poškodenia ohňom.");settle(s);if(s.phase==="victory")return{ok:true,events,intent:s.intent};}
for(const key of ["poison","bleed"]){if(s.boss.status[key]){const r=bossHurt(s,key==="poison"?2:3,true);s.boss.status[key]--;events.push({type:"burn",value:r.damage,target:"boss",name:key==="poison"?"Jed":"Krvácanie"});settle(s);if(s.phase==="victory")return{ok:true,events,intent:s.intent}}}
let intent=s.intent;
if(s.boss.status.stun){delete s.boss.status.stun;intent={kind:"skip",name:"Omráčenie",amount:0};events.push({type:"status",name:"OMRÁČENÝ",target:"boss",value:0})}
else if(s.boss.status.freeze){delete s.boss.status.freeze;if(["duplicate","corrupt","regrow","shatter","seal","drainEnemy"].includes(intent.kind))intent={kind:"skip",name:"Zamrznutý",amount:0};else intent={...intent,amount:Math.max(0,intent.amount-4)};events.push({type:"status",name:"MRAZ",target:"boss",value:0})}
const named=(type,value,target="boss",extra={})=>events.push({type,value,target,name:intent.name,...extra});
if(intent.kind==="skip"){note(s,"Boss nemôže použiť schopnosť.")}
else if(intent.kind==="duplicate"){s.boss.block+=intent.amount;s.boss.rage+=s.config.growth;named("bossBlock",intent.amount);note(s,s.config.boss+": "+intent.name+" – +"+intent.amount+" štítu, +"+s.config.growth+" útoku.")}
else if(intent.kind==="corrupt"){named("corrupt",intent.amount,"party");s.boss.rage+=s.config.growth;note(s,intent.name+": ďalší ťah máš o "+intent.amount+" energie menej.")}
else if(intent.kind==="regrow"){const n=bossHeal(s,intent.amount);s.boss.block+=Math.ceil(s.config.fortify/2);named("bossHeal",n);named("bossBlock",Math.ceil(s.config.fortify/2));note(s,intent.name+": obnovuje "+n+" HP.");}
else {
 let targets=(intent.targets||[intent.target]).map(id=>s.heroes.find(h=>h.id===id&&h.hp>0)).filter(Boolean);if(!targets.length)targets=alive(s).slice(0,1);
 let total=0;
 for(const h of targets){
  if(intent.kind==="shatter"){const lost=Math.ceil(h.block/2);h.block-=lost;if(lost)named("shatter",lost,h.id)}
  if(!s.passiveUsed&&alive(s).some(x=>x.id==="aegis")&&h.hp-intent.amount+Math.floor(h.def/4)+h.block<h.max*.2){s.passiveUsed=true;h.block+=6;named("block",6,h.id);note(s,"Aegis · Ochranca: "+h.name+" získava 6 štítu.")}
  const r=heroHurt(h,intent.amount);total+=r.hit;named("hurt",r.hit,h.id,{blocked:r.shield});note(s,s.config.boss+" · "+intent.name+": "+h.name+" −"+r.hit+" HP"+(r.shield?" ("+r.shield+" blokované)":"")+".");if(!h.hp)note(s,h.name+" je vyradený.")
 }
 if(intent.kind==="drainEnemy"){const v=bossHeal(s,total);named("bossHeal",v);note(s,intent.name+": boss obnovil "+v+" HP.")}
 if(intent.kind==="seal"){named("sealed",1,"party");note(s,"Auditná pečať: liečenie −50 % v nasledujúcom ťahu.")}
 s.boss.weak=0;
}
settle(s);if(s.phase==="defeat")return{ok:true,events,intent};
s.healPenalty=intent.kind==="seal"?1:0;
if(s.boss.stage===1&&s.boss.hp<=s.boss.max*.45&&difficulty(s.config.difficulty).phase>0){s.boss.stage=2;events.push({type:"phase",value:difficulty(s.config.difficulty).phase,target:"boss",name:"Druhá fáza"});note(s,"Boss prechádza do druhej fázy! Útoky sú silnejšie.")}
s.discard.push(...s.hand);s.hand=[];s.heroes.forEach(h=>h.block=0);s.turn++;s.energy=s.maxEnergy-(intent.kind==="corrupt"?intent.amount:0);s.shiftUsed=false;s.combo={};s.used={};if(s.boss.immunity)s.boss.immunity--;if(s.turn%3===0&&alive(s).some(h=>h.id==="chronos")){s.energy++;note(s,"Chronos · +1 energia.")}if(s.turn%3===0&&alive(s).some(h=>h.id==="nexus")){alive(s).forEach(h=>h.hp=Math.min(h.max,h.hp+2));note(s,"Nexus · obnova tímu.")}giveCards(s,5+(s.turn%3===0&&alive(s).some(h=>h.speed>=9)?1:0));s.phase="player";
if(!s.hand.some(id=>s.heroes.some(h=>h.id===BY_ID[id].hero&&h.hp>0))){const usable=id=>s.heroes.some(h=>h.id===BY_ID[id].hero&&h.hp>0);let candidate=s.draw.findIndex(usable);if(candidate>=0){s.discard.push(s.hand.pop());s.hand.push(s.draw.splice(candidate,1)[0])}else{candidate=s.discard.findIndex(usable);if(candidate>=0){s.discard.push(s.hand.pop());s.hand.push(s.discard.splice(candidate,1)[0])}}}
s.intent=nextIntent(s);return{ok:true,events,intent}}
return{GEAR,GEAR_BY,COMBOS,LESSONS,EVENTS,stageOf,unlockStage,rankCap,availability,equip,activeCombos,resolveEvent,permanentHp,heroStats,heroUnlockLevel,DIFFICULTIES,difficulty,levelConfig,LEVELS,HEROES,CARDS,BY_ID,HERO,START_TEAM,createGame,canPlay,play,endTurn,alive,normalizeProfile,normalizeUnread,acknowledged,unlockedHeroes,nextLevel,rankOf,upgradeCost,purchase,victoryCoins,awardVictory,effectiveCard,describe,getCard,deckFor};
});
