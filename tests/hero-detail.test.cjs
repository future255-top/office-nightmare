const assert=require("node:assert/strict"),E=require("../dist/engine.js"),H=require("../dist/hero-detail.js");
const fresh=E.normalizeProfile(null);
assert.equal(H.snapshot(fresh,"nexus"),null);
assert.equal(H.snapshot(fresh,"invalid"),null);
const chrono=H.snapshot(fresh,"chronos");
assert.equal(chrono.availableCards,2);assert.equal(chrono.cards.length,7);
assert.equal(chrono.cards.find(c=>c.id==="strike-c").description,E.describe(E.getCard(E.createGame(()=>.4,1,fresh.team,fresh),"strike-c")));
assert.equal(chrono.combos.find(c=>c.partner==="ember").active,true);
assert.equal(chrono.combos.find(c=>c.partner==="nox").partnerOwned,false);
assert(H.content(chrono,"abilities").includes("Náhľad rank I"));
assert.equal((H.roster(fresh,"chronos",fresh.team).match(/disabled/g)||[]).length,7);
const p=E.normalizeProfile({completed:[1,2,3,4,5,6],hpRewards:[1,2,3,4,5],team:["oracle","hex","nexus"],coins:500,difficulty:"normal",inventory:["badge","key","coffee"],equipment:{oracle:"badge",hex:"key",nexus:"coffee"},ranks:{"oracle-forecast":3,"hex-code":2}});
const before=JSON.stringify(p);
assert.equal(E.permanentHp(p),20);
const actual=E.createGame(()=>.4,6,p.team,p);
for(const h of E.HEROES){
 const d=H.snapshot(p,h.id);
 assert.deepEqual(d.stats,E.heroStats(p,h.id));
 assert.equal(d.hpBonus,20);assert.equal(d.cards.length,7);
 for(const c of d.cards){
  const orig=E.BY_ID[c.id],a=E.availability(p,orig);
  assert.equal(c.rank,a.rank);assert.equal(c.locked,a.locked);
  if(p.team.includes(h.id)&&a.rank)assert.equal(c.description,E.describe(E.getCard(actual,c.id)));
  else assert.equal(c.description,E.describe(E.getCard({heroes:[E.heroStats(p,h.id)],ranks:{[c.id]:Math.max(1,a.rank)}},c.id)));
 }
 const active=E.activeCombos(p.team,E.stageOf(p)).filter(c=>c.ids.includes(h.id)).map(c=>c.name);
 assert.deepEqual(d.combos.filter(c=>c.active).map(c=>c.name),active);
 assert(H.content(d,"overview").includes(h.passive));
 assert.equal((H.content(d,"abilities").match(/data-ability=/g)||[]).length,7);
 assert.equal((H.content(d,"combos").match(/data-combo=/g)||[]).length,d.combos.length);
}
assert(H.content(H.snapshot(p,"oracle"),"overview").includes("Priepustka tieňov"));
assert(H.content(H.snapshot(p,"oracle"),"abilities").includes("Rank III · MAX"));
assert(H.content(H.snapshot(p,"hex"),"combos").includes("Aktívne v zostave"));
const draft=["chronos","nox","nexus"];
assert(H.snapshot(p,"chronos",draft).combos.some(c=>c.name==="Dvojitý zásah"&&c.active));
assert(H.snapshot(p,"chronos",draft).combos.some(c=>c.name==="Časová iskra"&&c.available&&!c.active));
assert.equal(JSON.stringify(p),before);assert.deepEqual(draft,["chronos","nox","nexus"]);
console.log("PASS: all 10 hero dossiers, 70 cards, 5 combos; effective stats and ranks match engine, reserve and locked states, draft team, no profile mutation.");
