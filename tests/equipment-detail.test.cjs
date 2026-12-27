const assert=require("node:assert/strict"),E=require("../dist/engine.js"),H=require("../dist/hero-detail.js");
const fresh=E.normalizeProfile(null);
assert.equal(H.equipmentPlan(fresh,"aegis","mouse"),null);
assert.equal(H.equipmentPlan(fresh,"aegis",""),null);
assert.equal(H.equipmentPlan(fresh,"nox",""),null);
assert(H.equipmentContent(H.snapshot(fresh,"aegis"),fresh).includes("Inventár je zatiaľ prázdny"));
const p=E.normalizeProfile({completed:[1,2,3,4,5,6],hpRewards:[1,2,3,4,5],team:["oracle","hex","nexus"],coins:500,difficulty:"normal",inventory:E.GEAR.map(g=>g.id),equipment:{oracle:"badge",hex:"key",nexus:"coffee",aegis:"mouse",nox:"ring"},ranks:{"oracle-forecast":3,"hex-code":2}});
const before=JSON.stringify(p);
assert.equal(H.equipmentPlan(p,"nox","ring"),null);
for(const invalid of ["invalid","__proto__","constructor",null,undefined,123])assert.equal(H.equipmentPlan(p,"aegis",invalid),null);
assert.equal(H.equipmentPlan(p,"unknown","mouse"),null);
let checked=0;
for(const h of E.HEROES)for(const id of ["",...p.inventory]){
 const plan=H.equipmentPlan(p,h.id,id);
 if((p.equipment[h.id]||"")===id){assert.equal(plan,null);continue}
 checked++;
 const expected=JSON.parse(before);assert(E.equip(expected,h.id,id||null));
 assert.deepEqual(plan.nextProfile,expected);
 assert.equal(new Set(Object.values(plan.nextProfile.equipment)).size,Object.keys(plan.nextProfile.equipment).length);
 assert.deepEqual(plan.nextProfile.inventory,p.inventory);
 const beforeStats=E.heroStats(p,h.id),afterStats=E.heroStats(expected,h.id);
 for(const stat of plan.differences){assert.equal(stat.before,beforeStats[stat.key]);assert.equal(stat.after,afterStats[stat.key]);assert.equal(stat.delta,afterStats[stat.key]-beforeStats[stat.key]);}
 assert.equal(plan.differences.length,6);
 if(plan.from){
  assert.equal(expected.equipment[plan.from],undefined);
  assert.equal(plan.sourceDifferences.length,6);
  for(const stat of plan.sourceDifferences)assert.equal(stat.delta,E.heroStats(expected,plan.from)[stat.key]-E.heroStats(p,plan.from)[stat.key]);
 }
 const markup=H.equipmentContent(H.snapshot(p,h.id),p,id);
 assert.equal((markup.match(/data-compare-stat=/g)||[]).length,6);
 assert(markup.includes('data-hero-action="confirm-equipment"'));
 assert(markup.includes('data-hero-action="cancel-equipment"'));
 if(plan.from)assert(markup.includes("Presun od "+E.HERO[plan.from].name));
 assert.equal(JSON.stringify(p),before);
 // The predicted stats also match the actual next combat, if the selected hero joins it.
 const team=[h.id,...p.team.filter(x=>x!==h.id)].slice(0,3);
 const combat=E.createGame(()=>.41,6,team,expected);
 const hero=combat.heroes.find(x=>x.id===h.id);
 for(const stat of plan.differences)assert.equal(hero[stat.key],stat.after);
 assert.equal(hero.hp,hero.max);
}
assert.equal(checked,90);
const list=H.equipmentContent(H.snapshot(p,"aegis"),p);
assert.equal((list.match(/class="hero-inventory-item/g)||[]).length,9);
assert(list.includes('data-equipment-item="mouse" disabled'));
assert(list.includes("Má ho: Hex"));
assert(list.includes("Voľný v inventári"));
const transfer=H.equipmentPlan(p,"hex","badge");
assert.equal(transfer.from,"oracle");
assert.equal(transfer.differences.find(x=>x.key==="max").delta,-4);
assert.equal(transfer.differences.find(x=>x.key==="crit").delta,5);
assert(H.equipmentContent(H.snapshot(p,"hex"),p,"badge").includes("+5 p. b."));
assert.equal(JSON.stringify(p),before);
console.log("PASS: 90 equipment comparisons across 10 heroes, all base/bonus stats match real battle, transfers/unequip/inventory uniqueness, invalid items, read-only preview.");
