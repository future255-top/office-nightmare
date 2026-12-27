/** Real (not fixture-based) first/second battles, branched at first reward. */
import assert from 'node:assert/strict';
import {HEROES} from '../src/game/catalog.js';
import {createProfile,startCampaignBattle,finishCampaignBattle,rewardOptions,claimReward,validProfile,profileRanks,pendingReward} from '../src/game/campaign.js';
import {simulateBattle} from './strategy.mjs';

const checked=r=>{assert.equal(r.ok,true,r.error);assert.ok(validProfile(r.profile));return r};
let hydraWins=0,hydraLosses=0,keeperWins=0,keeperLosses=0,timeouts=0,completedClaims=0;
const kinds={unlock:{wins:0,losses:0},upgrade:{wins:0,losses:0}};
const byTeam=[];
for(const excluded of HEROES){
  const team=HEROES.filter(h=>h.id!==excluded.id).map(h=>h.id);
  const stats={team:team.join('/'),hydraWins:0,keeperWins:0,keeperLosses:0};
  for(let seed=1;seed<=8;seed++){
    const p=createProfile('simulation-'+excluded.id+'-'+seed);
    const a=checked(startCampaignBattle(p,{team,bossId:'excel-hydra',seed:Math.imul(seed,2654435761)>>>0}));
    const hydra=simulateBattle(a.battle);
    if(hydra.phase==='player'){timeouts++;continue;}
    const h=checked(finishCampaignBattle(a.profile,hydra));
    if(h.result==='defeat'){hydraLosses++;continue;}
    hydraWins++;stats.hydraWins++;
    assert.equal(h.pendingReward,1);
    const options=rewardOptions(h.profile);assert.equal(options.length,16);
    for(const choice of options){
      const chosen=checked(claimReward(h.profile,choice));
      assert.equal(pendingReward(chosen.profile),null);
      assert.equal(profileRanks(chosen.profile)[choice.cardId],choice.kind==='unlock'?1:2);
      const b=checked(startCampaignBattle(chosen.profile,{team,bossId:'deadline-keeper',seed:Math.imul(seed+31,2654435761)>>>0}));
      const keeper=simulateBattle(b.battle);
      if(keeper.phase==='player'){timeouts++;continue;}
      const k=checked(finishCampaignBattle(b.profile,keeper));
      if(k.result==='defeat'){
        keeperLosses++;stats.keeperLosses++;kinds[choice.kind].losses++;
        assert.deepEqual(k.profile.completed,[1]);assert.equal(k.pendingReward,null);
      }else{
        keeperWins++;stats.keeperWins++;kinds[choice.kind].wins++;
        assert.equal(k.campaignCompleted,true);assert.equal(k.pendingReward,2);
        // Test a legal second claim; when unlocked first, also test its upgrade.
        const second=choice.kind==='unlock'?{kind:'upgrade',cardId:choice.cardId}:rewardOptions(k.profile)[0];
        const done=checked(claimReward(k.profile,second));
        assert.equal(done.profile.rewards.length,2);assert.equal(pendingReward(done.profile),null);
        assert.equal(done.profile.completed.length,2);completedClaims++;
      }
    }
  }
  byTeam.push(stats);
}
console.table(byTeam);console.log(JSON.stringify({hydraWins,hydraLosses,keeperWins,keeperLosses,timeouts,completedClaims,kinds}));
assert.equal(timeouts,0);assert.equal(hydraWins+hydraLosses,32);
assert.equal(keeperWins+keeperLosses,hydraWins*16);assert.equal(completedClaims,keeperWins);
