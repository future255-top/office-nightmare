const assert=require("node:assert/strict"),E=require("../dist/engine.js");
assert.equal(E.HEROES.length,10);assert.equal(E.CARDS.length,70);assert.equal(E.LEVELS.length,6);
const p=E.normalizeProfile(null);assert.equal(p.coins,0);assert.equal(E.unlockedHeroes(p).length,3);assert.equal(E.stageOf(p),1);
p.coins=100;assert(!E.purchase(p,"strike-e").ok);assert(!E.purchase(p,"ember-meteor").ok);assert(!E.purchase(p,"elixir-remedy").ok);p.coins=0;
assert(!E.awardVictory(p,2).ok);const r=E.awardVictory(p,1,()=>.1);assert.deepEqual(r,{ok:true,coins:90,rescue:"elixir",first:true,item:"mouse"});
assert(p.inventory.includes("mouse"));assert(E.equip(p,"ember","mouse"));assert(E.equip(p,"aegis","mouse"));assert(!p.equipment.ember);assert.equal(p.equipment.aegis,"mouse");
assert(E.purchase(p,"ember-scorch").ok);assert(!E.purchase(p,"strike-e").ok);assert.equal(E.rankOf(p,E.BY_ID.overload),1);assert(p.pendingEvent);
assert(E.resolveEvent(p,0));assert.equal(E.permanentHp(p),4);assert.deepEqual(p.hpRewards,[1]);assert.equal(p.boon,null);assert(!E.resolveEvent(p,0));
const s=E.createGame(()=>.42,2,["elixir","aegis","ember"],p);assert.equal(s.heroes.find(h=>h.id==="aegis").atk,6);assert.equal(s.heroes[0].max,36);assert(s.deck.includes("ember-scorch"));assert(s.deck.includes("elixir-recharge"));assert(!s.deck.some(id=>E.BY_ID[id].hero==="chronos"));
const preview=E.victoryCoins(p,1);const replay=E.awardVictory(p,1);assert.equal(replay.coins,preview);assert(!replay.first);assert(replay.coins<r.coins);assert.equal(E.permanentHp(p),4);assert.equal(p.pendingEvent,null);
for(let n=2;n<=6;n++){const q=E.awardVictory(p,n,()=>.9);assert(q.ok&&q.first&&q.rescue);assert.equal(E.unlockedHeroes(p).length,n+3+(n>=4?1:0));if(n<6)assert(E.resolveEvent(p,n%3))}
assert(E.purchase(p,"strike-e").ok);assert(E.purchase(p,"strike-e").ok);assert(!E.purchase(p,"strike-e").ok);
assert.deepEqual(E.normalizeProfile(JSON.parse(JSON.stringify(p))),p);assert.equal(E.stageOf(p),7);
const migrated=E.normalizeProfile({version:4,completed:[1,2],coins:210,ranks:{"strike-e":3},team:E.START_TEAM});assert.equal(migrated.coins,210);assert.equal(E.rankOf(migrated,E.BY_ID["strike-e"]),3);assert.equal(migrated.inventory.length,2);
console.log("PASS: profile, legacy migration, reward, repeat reward, sequential unlock, spell purchase, upgrade gates, equipment, event choices, persisted reload");
