/** Preliminary smoke simulation, not a balance-proof or game AI. */
import {HEROES,BOSSES} from '../src/game/catalog.js';
import {createBattle} from '../src/game/battle.js';
import {simulateBattle} from './strategy.mjs';
const results=[];
for(const boss of BOSSES) for(const excluded of HEROES) {
  const team=HEROES.filter(h=>h.id!==excluded.id).map(h=>h.id);
  let wins=0, losses=0, timeouts=0, totalWinTurns=0, survivors=0;
  for(let seed=1;seed<=64;seed++){
    const s=simulateBattle(createBattle({team,bossId:boss.id,seed:Math.imul(seed,2654435761)>>>0}));
    if(s.phase==='victory'){wins++;totalWinTurns+=s.turn;survivors+=s.heroes.filter(h=>h.hp>0).length}
    else if(s.phase==='defeat')losses++;
    else timeouts++;
  }
  results.push({boss:boss.id,team:team.join('/'),wins,losses,timeouts,
    avgWinTurns:wins?+(totalWinTurns/wins).toFixed(2):null,avgSurvivors:wins?+(survivors/wins).toFixed(2):null});
}
console.table(results);
console.log(JSON.stringify(results));
