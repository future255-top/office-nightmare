const assert=require('node:assert/strict'),E=require('../dist/engine.js');
const summary=[];
for (const cfg of E.LEVELS){
 let wins=0,losses=0;
 for(let i=0;i<100;i++){
   const profile=E.normalizeProfile(null,[]);profile.difficulty="easy";
   for(let l=1;l<cfg.id;l++)E.awardVictory(profile,l);
   const priority=["strike-e","overload","strike-c","fireburst","shift","firewall","guard-a","rewind","overload","strike-e","fireburst","strike-c","firewall","shift","guard-a","rewind"];
   for(const id of priority){if(profile.coins>=E.upgradeCost(E.BY_ID[id],E.rankOf(profile,E.BY_ID[id])))E.purchase(profile,id);}
   const s=E.createGame(Math.random,cfg.id,profile.team,profile);const expected=s.deck.slice().sort();
   assert.equal(s.boss.hp,E.levelConfig(cfg,"easy").max);assert.equal(s.boss.block,E.levelConfig(cfg,"easy").block);
   for(let j=0;j<35&&s.phase==='player';j++){
    for(let n=0;n<12&&s.phase==='player';n++){
     const target=s.heroes.find(h=>h.id===s.intent?.target&&h.hp>0)||E.alive(s).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
     let candidates=s.hand.map(id=>E.getCard(s,id)).filter(c=>!E.canPlay(s,c.id));
     function rank(c){
      if(c.kind==='shift')return 200;
      if(c.kind==='burn')return 100;
      if(c.kind==='attack'||c.kind==='guardAttack')return c.value/c.cost + 15;
      if(c.kind==='allGuard'&&s.intent.kind==='sweep')return 40;
      if(c.kind==='heal'&&target.hp<target.max-7)return 19;
      if(c.kind==='guard'&&s.intent.target===target.id&&target.block<s.intent.amount)return 16;
      return 0;
     }
     candidates=candidates.sort((a,b)=>rank(b)-rank(a));
     const c=candidates[0];if(!c||!rank(c))break;
     assert(E.play(s,c.id,target.id).ok);
     assert.deepEqual([...s.hand,...s.draw,...s.discard].sort(),expected);
    }
    if(s.phase==='player'){assert(E.endTurn(s).ok);assert.deepEqual([...s.hand,...s.draw,...s.discard].sort(),expected);}
   }
   assert(['victory','defeat'].includes(s.phase));
   if(s.phase==='victory')wins++;else losses++;
 }
 assert(wins>30,cfg.boss+' should be beatable');
 summary.push({level:cfg.id,wins,losses});
}
const w=E.createGame(()=>.42,2);
E.endTurn(w);E.endTurn(w);assert.equal(w.intent.kind,'corrupt');E.endTurn(w);assert.equal(w.energy,4);
const d=E.createGame(()=>.42,3);
E.endTurn(d);E.endTurn(d);assert.equal(d.intent.name,'Countdown');E.endTurn(d);assert.equal(d.boss.rage,d.config.growth);
console.log('PASS: all six bosses, Corrupt and Countdown, deck integrity, victory/defeat. Simulation results:',summary);
