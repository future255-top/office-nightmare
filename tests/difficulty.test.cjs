const assert=require("node:assert/strict"),E=require("../dist/engine.js");
function seeded(seed){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)}
function actions(s){
 const alive=E.alive(s),incoming=h=>(s.intent.targets||[]).includes(h.id)?Math.max(0,s.intent.amount-Math.floor(h.def/4)-(s.intent.kind==="shatter"?Math.floor(h.block/2):h.block)):0;
 const candidates=[];
 for(const id of s.hand){if(E.canPlay(s,id))continue;const c=E.getCard(s,id),owner=alive.find(h=>h.id===c.hero);for(const h of (["guard","heal"].includes(c.kind)?alive:[owner])){
 const heal=(a,h)=>Math.min(a*(s.healPenalty?.5:1),h.max-h.hp);
 const guard=(a,h)=>Math.min(a,incoming(h))*(incoming(h)>=h.hp?3.5:1.15);
 const dmg=(a,pierce=false)=>{const hp=Math.max(0,a-(pierce?0:s.boss.block));return hp>=s.boss.hp?300:hp+Math.min(s.boss.block,a)*.5};
 let v=0;
 switch(c.kind){
 case "attack":v=dmg(c.value)+(c.hero==="chronos"&&!s.combo.time?2:0)+(c.hero==="ember"&&s.combo.time&&!s.combo.timeSpent?3:0)+(c.hero==="volt"&&s.boss.burn&&!s.combo.fireSpent?5:0)+(c.hero==="hex"&&s.boss.status.mark?5:0);break;
 case "guard":v=guard(c.value,h);break;
 case "allGuard":v=alive.reduce((z,x)=>z+guard(c.value,x),0);break;
 case "guardAttack":v=dmg(c.value)+guard(c.block,owner);break;
 case "heal":v=heal(c.value,h)*(incoming(h)>=h.hp?2.8:.95);break;
 case "allHeal":v=alive.reduce((z,x)=>z+heal(c.value,x)*(incoming(x)>=x.hp?2.8:.95),0);break;
 case "shift":v=s.energy<=5&&s.hand.length>1?80:8;break;
 case "burn":v=dmg(c.value)+Math.max(0,(c.burnPower||3)*(2-s.boss.burn));break;
 case "pierce":v=dmg(c.value,true)+(c.hero==="nox"&&s.combo.time&&!s.combo.timeSpent?4:0);break;
 case "drain":v=dmg(c.value)+heal(c.heal,owner);break;
 case "drawAttack":v=dmg(c.value)+c.draw*3;break;
 case "weaken":v=dmg(c.damage)+(c.id==="oracle-forecast"?3:0)+alive.reduce((z,x)=>z+guard(c.value,x),0);break;
 case "prism":v=dmg(c.value)+alive.reduce((z,x)=>z+heal(c.heal,x),0);break;
 case "rising":v=dmg(c.value)+2;break;
 case "break":v=dmg(c.value,true)+s.boss.block*.5;break;
 }
 // Prevent fatal attack before damage unless a lethal card.
 if(v>=300)candidates.push({id,target:h.id,score:v});else candidates.push({id,target:h.id,score:v/(c.cost*.65+.35)});
 }}
 return candidates.sort((a,b)=>b.score-a.score);
}
function buy(p,team,next){
 const preferred=["strike-e","overload","ember-scorch","firewall","strike-c","fireburst","shift","guard-a","rewind","chrono-fracture","aegis-rampart","ember-meteor","elixir-recharge","elixir-mist","elixir-renew","nox-strike","nox-blade","nox-void","oracle-spark","oracle-prophecy","oracle-forecast","hex-code","hex-lock","hex-hack"];
 // Priority is cheap damage and efficient shields, then rank III.
 for(const rank of [0,1,2])for(const id of preferred){const c=E.BY_ID[id];if(team.includes(c.hero)&&E.rankOf(p,c)===rank&&E.upgradeCost(c,rank)<=p.coins)E.purchase(p,id)}
}
function fight(p,l,team,rng){
 const s=E.createGame(rng,l,team,p);const deck=s.deck.slice().sort(),specials=new Set();let rounds=0;
 while(s.phase==="player"&&rounds++<60){
  for(let n=0;n<16&&s.phase==="player";n++){let a=actions(s)[0];if(!a||a.score<=.4)break;const r=E.play(s,a.id,a.target);assert(r.ok);assert.deepEqual([...s.hand,...s.draw,...s.discard].sort(),deck);assert(s.energy>=0&&s.energy<=9);}
  if(s.phase==="player"){specials.add(s.intent.name);assert(E.endTurn(s).ok);assert.deepEqual([...s.hand,...s.draw,...s.discard].sort(),deck)}
 }
 assert(["victory","defeat"].includes(s.phase));return {win:s.phase==="victory",turn:s.turn,specials:[...specials]};
}
module.exports={actions,buy,fight,seeded};
if(require.main===module){
const summary=[];
for(const mode of ["easy","normal","hard"]){
 let firstWins=Array(6).fill(0),reached=Array(6).fill(0),finished=0,attempts=0,turns=Array.from({length:6},()=>[]),specials=new Set();
 for(let seed=1;seed<=100;seed++){
  const p=E.normalizeProfile(null,[]);p.difficulty=mode;const rng=seeded(seed*100+123);let all=true;
  for(let l=1;l<=6;l++){reached[l-1]++;const team=seed%5===0&&l>=4?["aegis","chronos","nox"]:seed%5===1&&l>=2?["aegis","ember","elixir"]:seed%5===2&&l>=5?["aegis","ember","volt"]:seed%5===3&&l>=6?["aegis","oracle","hex"]:p.team;
   buy(p,team,l);if(p.pendingEvent)E.resolveEvent(p,seed%3);p.inventory.slice(0,3).forEach((item,i)=>E.equip(p,team[i],item));let won=false;
   for(let tryNo=0;tryNo<5;tryNo++){attempts++;const r=fight(p,l,team,rng);r.specials.forEach(x=>specials.add(x));if(r.win){if(tryNo===0)firstWins[l-1]++;turns[l-1].push(r.turn);won=true;break}}
   if(!won){all=false;break}const r=E.awardVictory(p,l,rng);assert(r.ok&&r.first&&r.rescue);assert.equal(E.unlockedHeroes(p).length,l+3+(l>=4?1:0));
  }
  if(all)finished++;
 }
 summary.push({mode,finished,attempts,reached,firstWins,avgTurns:turns.map(a=>a.length?+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1):null),specials:[...specials]});
}
console.log(JSON.stringify(summary,null,2));
if(process.argv.includes("--verify")){assert(summary[0].finished>=95);assert(summary[1].finished>=75);assert(summary[2].finished>=20);assert(summary[2].finished<summary[0].finished||summary[2].attempts>summary[0].attempts)}

}
