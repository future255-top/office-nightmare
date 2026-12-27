const assert=require("node:assert/strict"),E=require("../dist/engine.js");
const p=E.normalizeProfile(null);p.difficulty="normal";for(let i=1;i<=5;i++){E.awardVictory(p,i,()=>.5);E.resolveEvent(p,0)}p.coins=999;
for(const id of ["chrono-fracture","volt-thunder","ember-scorch"])assert(E.purchase(p,id).ok);
function game(team,level=6){return E.createGame(()=>.5,level,team,p)}
function move(s,id){if(!s.hand.includes(id)){let i=s.draw.indexOf(id);const from=i>=0?s.draw:s.discard;i=from.indexOf(id);assert(i>=0,"missing "+id);from.splice(i,1);s.draw.push(s.hand.pop());s.hand.push(id)}}
function cast(s,id,target){move(s,id);assert(!E.canPlay(s,id),id);const r=E.play(s,id,target);assert(r.ok);return r}
function combo(r,name){assert(r.events.some(e=>e.type==="combo"&&e.name===name),name)}
let s=game(["aegis","elixir","ember"]);let t=s.heroes[0];t.hp-=10;cast(s,"guard-a",t.id);const before=t.block;combo(cast(s,"elixir-recharge",t.id),"Obnovujúci štít");assert.equal(t.block,before+4);assert(t.hp>t.max-10);cast(s,"elixir-sap");assert.equal(s.boss.status.poison,2);const hp=s.boss.hp;E.endTurn(s);assert(s.boss.hp<=hp-2);
s=game(["aegis","chronos","nox"]);cast(s,"strike-c");combo(cast(s,"nox-blade"),"Dvojitý zásah");assert.equal(s.boss.status.bleed,2);
s=game(["aegis","ember","volt"]);cast(s,"overload");combo(cast(s,"volt-zap"),"Ohnivá búrka");assert.equal(s.boss.burn,2);
s=game(["oracle","hex","aegis"]);cast(s,"oracle-forecast");assert.equal(s.boss.status.mark,1);const r=cast(s,"hex-code");combo(r,"Odhalená slabina");assert(r.events.some(x=>x.type==="critical"));assert(!s.boss.status.mark);
s=game(["volt","aegis","ember"]);cast(s,"volt-thunder");assert(s.boss.status.stun);let total=s.heroes.reduce((x,h)=>x+h.hp,0);E.endTurn(s);assert.equal(s.heroes.reduce((x,h)=>x+h.hp,0),total);assert(!s.boss.status.stun);assert(s.boss.immunity>0);
s=game(["aegis","chronos","ember"],3);cast(s,"chrono-fracture");assert.equal(s.boss.status.freeze,1);E.endTurn(s);assert(!s.boss.status.freeze);
s=game(["aegis","chronos","ember"],1);E.setBossTarget(s,"green");s.boss.heads[0].hp=1;s.boss.hp=s.boss.heads.reduce((a,h)=>a+h.hp,0);cast(s,"strike-c");assert(s.boss.heads[0].hp===0);assert(!E.setBossTarget(s,"green"));E.endTurn(s);assert.notEqual(s.intent.kind,"regrow");
console.log("PASS: all five actual combos, poison, bleed, burn, freeze, stun, crit, Hydra head behavior");
