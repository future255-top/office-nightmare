import test from 'node:test';
import assert from 'node:assert/strict';
import {CARDS,CARD_BY_ID,HEROES,starterCards,initialRanks,unlockableCards,rankedEffects} from '../src/game/catalog.js';
import {createBattle,playCard,endTurn,previewIntent,cardView,canPlay,isValidTeam} from '../src/game/battle.js';
import {createProfile,validProfile,profileRanks,pendingReward,unlockedBosses,rewardOptions,claimReward,startCampaignBattle,finishCampaignBattle,abandonBattle} from '../src/game/campaign.js';
import {PROFILE_KEY,readCampaign,initializeCampaign,persistCampaign,resetCampaign,resetCorruptCampaign} from '../src/game/profile-storage.js';

const TEAM=['chronos','aegis','ember'];
const ALT=['chronos','aegis','elixir'];
const start=(team=TEAM,bossId='excel-hydra',ranks=initialRanks(),seed=13)=>createBattle({team,bossId,ranks,seed});
const hero=(s,id)=>s.heroes.find(h=>h.id===id);
const newProfile=()=>createProfile('test-campaign-1');
const reward=(kind,cardId)=>({kind,cardId});
const claim=(p,kind,id)=>checked(claimReward(p,reward(kind,id))).profile;
const checked=r=>{assert.equal(r.ok,true,r.error);return r;};
const checkDeck=s=>assert.deepEqual([...s.hand,...s.draw,...s.discard,...s.exhausted].sort(),[...s.deck].sort());
function arrange(s,...ids) {
  assert.ok(ids.every(id=>s.deck.includes(id)));
  for(const key of ['hand','draw','discard']) s[key]=s[key].filter(id=>!ids.includes(id));
  s.hand.push(...ids);checkDeck(s);
}
function play(s,id,target=null){const r=checked(playCard(s,id,target));checkDeck(r.state);return r.state;}
function end(s){const r=checked(endTurn(s));checkDeck(r.state);return r.state;}
function begin(p,bossId='excel-hydra',team=TEAM){return checked(startCampaignBattle(p,{bossId,team,seed:42}));}
// A fixture drives a legal final attack against a 1 HP boss; full combats are
// separately simulated by simulate.mjs, including progressed runs.
function win(attempt) {
  let s=attempt.battle;s.boss.hp=1;arrange(s,'chrono-rez');
  s=play(s,'chrono-rez');assert.equal(s.phase,'victory');
  return checked(finishCampaignBattle(attempt.profile,s));
}
function firstWin(p=newProfile()){return win(begin(p)).profile;}
function firstClaim(kind,id){return claim(firstWin(),kind,id);}

function memoryStorage(initial={}) {
  const values=new Map(Object.entries(initial));const calls=[];
  return {
    values,calls,blocked:false,failWrite:false,
    getItem(key){calls.push(['get',key]);if(this.blocked)throw Error('blocked');return values.get(key)??null;},
    setItem(key,value){calls.push(['set',key]);if(this.failWrite)throw Error('failed');values.set(key,value);}
  };
}

test('fresh profile has 12 starter ranks and only Excel Hydra, all 4 roster identities available',()=>{
  const p=newProfile();assert.ok(validProfile(p));assert.equal(Object.keys(profileRanks(p)).length,12);
  for(const h of HEROES) {assert.equal(starterCards(h.id).length,3);assert.equal(unlockableCards(h.id).length,1);}
  assert.deepEqual(unlockedBosses(p),['excel-hydra']);assert.equal(pendingReward(p),null);assert.deepEqual(rewardOptions(p),[]);
  assert.equal(startCampaignBattle(p,{bossId:'deadline-keeper',team:TEAM,seed:2}).error,'BOSS_LOCKED');
  assert.equal(startCampaignBattle(p,{bossId:'excel-hydra',team:TEAM}).error,'INVALID_SEED');
  assert.equal(isValidTeam(['chronos','aegis',,]),false);
});
test('first victory unlocks boss 2 and a single pending choice, which blocks starting until claimed',()=>{
  const p=newProfile(),before=structuredClone(p);
  const a=begin(p);assert.deepEqual(p,before);assert.ok(validProfile(a.profile));
  assert.equal(a.battle.deck.length,9);assert.equal(a.battle.campaignRef.attemptId,1);
  const f=win(a);assert.deepEqual(f.profile.completed,[1]);assert.equal(f.firstVictory,true);assert.equal(f.pendingReward,1);
  assert.deepEqual(unlockedBosses(f.profile),['excel-hydra','deadline-keeper']);
  assert.equal(rewardOptions(f.profile).length,12);
  assert.equal(startCampaignBattle(f.profile,{bossId:'deadline-keeper',team:TEAM,seed:2}).error,'REWARD_PENDING');
  assert.equal(finishCampaignBattle(f.profile,a.battle).error,'STALE_BATTLE');
  assert.equal(claimReward(f.profile,reward('unlock','chrono-rez')).error,'INVALID_REWARD');
  assert.equal(claimReward(f.profile,reward('upgrade','chrono-uzavierka')).error,'INVALID_REWARD');
});
test('unlock adds exactly one new card to the participating hero deck on future attempts',()=>{
  const p=firstClaim('unlock','aegis-sklad'),ranks=profileRanks(p);
  assert.equal(ranks['aegis-sklad'],1);assert.equal(Object.keys(ranks).length,13);assert.equal(pendingReward(p),null);
  const a=begin(p,'deadline-keeper');assert.equal(a.battle.deck.length,10);
  assert.ok(a.battle.deck.includes('aegis-sklad'));assert.equal(a.battle.ranks['aegis-sklad'],1);
  const b=begin({...p,rescue:'Elixir'},'deadline-keeper',['chronos','ember','elixir']);assert.equal(b.battle.deck.length,9);
  assert.ok(!b.battle.deck.includes('aegis-sklad'));
  assert.equal(claimReward(p,reward('unlock','ember-makro')).error,'NO_PENDING_REWARD');
});
test('upgrading a starter card changes its effect, not its cost or ID',()=>{
  const p=firstClaim('upgrade','chrono-rez'),a=begin(p,'deadline-keeper');
  assert.equal(a.battle.deck.length,9);assert.equal(profileRanks(p)['chrono-rez'],2);
  assert.equal(cardView(a.battle,'chrono-rez').effects[0].amount,11);
  assert.equal(cardView(a.battle,'chrono-rez').cost,1);
  arrange(a.battle,'chrono-rez');
  const s=play(a.battle,'chrono-rez');assert.equal(a.battle.boss.hp-s.boss.hp,11);
});
test('all 16 cards have bounded rank II improvements, same duration, energy and art ID',()=>{
  for(const c of CARDS){
    const first=rankedEffects(c.id,1),second=rankedEffects(c.id,2);
    assert.equal(first.length,second.length);
    assert.ok(second.some((e,i)=>(e.amount??e.bonus??0)>(first[i].amount??first[i].bonus??0)));
    for(let i=0;i<first.length;i++){assert.equal(first[i].type,second[i].type);assert.equal(first[i].turns,second[i].turns);}
    const ranks={...initialRanks(),[c.id]:2};
    const team=[c.heroId,...HEROES.filter(h=>h.id!==c.heroId).slice(0,2).map(h=>h.id)];
    const s=start(team,'excel-hydra',ranks);const view=cardView(s,c.id);
    assert.equal(view.rank,2);assert.equal(view.cost,c.cost);assert.equal(view.artId,c.artId);
  }
  assert.throws(()=>rankedEffects('chrono-rez',3),/INVALID_RANK/);
  assert.throws(()=>start(TEAM,'excel-hydra',{'chrono-rez':1}),/INVALID_RANKS/);
});
test('Chronos unlock is a 21 damage attack with 3 energy, rank II raises it to 23',()=>{
  for(const rank of [1,2]){
    const s=start(TEAM,'excel-hydra',{...initialRanks(),'chrono-uzavierka':rank});
    arrange(s,'chrono-uzavierka');const r=play(s,'chrono-uzavierka');
    assert.equal(s.boss.hp-r.boss.hp,rank===1?21:23);assert.equal(r.energy,1);
  }
});
test('Aegis redirect updates the visible single intent and consumes only on that action',()=>{
  let s=start(TEAM,'excel-hydra',{...initialRanks(),'aegis-sklad':1});
  assert.deepEqual(previewIntent(s).targets,['chronos']);
  arrange(s,'aegis-sklad');s=play(s,'aegis-sklad');
  assert.deepEqual(previewIntent(s).targets,['aegis']);assert.equal(hero(s,'aegis').shield,5);
  s=end(s);assert.equal(hero(s,'chronos').hp,32);assert.equal(hero(s,'aegis').hp,40);assert.equal(s.redirect,null);
  arrange(s,'aegis-sklad');s=play(s,'aegis-sklad');assert.equal(previewIntent(s).kind,'all');
  assert.deepEqual(previewIntent(s).targets,TEAM);
  s=end(s);assert.equal(s.redirect,'aegis');assert.equal(s.intent.kind,'fortify');
  s=end(s);assert.equal(s.redirect,'aegis');assert.deepEqual(previewIntent(s).targets,['aegis']);
  s=end(s);assert.equal(s.redirect,null);
});
test('redirect expires if tank falls during a sweep',()=>{
  let s=start(TEAM,'excel-hydra',{...initialRanks(),'aegis-sklad':1});s=end(s);
  hero(s,'aegis').hp=1;arrange(s,'aegis-sklad');s=play(s,'aegis-sklad');
  s=end(s);assert.equal(hero(s,'aegis').hp,0);assert.equal(s.redirect,null);assert.ok(s.exhausted.includes('aegis-sklad'));
});
test('Ember multi-turn burn ticks twice before boss actions, ignores shield and refreshes instead of stacking',()=>{
  let s=start(TEAM,'excel-hydra',{...initialRanks(),'ember-makro':1});
  arrange(s,'ember-makro');s=play(s,'ember-makro');assert.equal(s.boss.hp,71);
  s.boss.shield=10;s=end(s);assert.equal(s.boss.hp,67);assert.equal(s.boss.shield,10);
  assert.deepEqual(s.boss.burnOverTime,{amount:4,turns:1});
  s=end(s);assert.equal(s.boss.hp,63);assert.equal(s.boss.burnOverTime,null);
  s=start(TEAM,'excel-hydra',{...initialRanks(),'ember-makro':2});
  arrange(s,'ember-makro');s=play(s,'ember-makro');s=end(s);
  arrange(s,'ember-makro');s=play(s,'ember-makro');
  assert.deepEqual(s.boss.burnOverTime,{amount:5,turns:2});
});
test('Elixir regeneration heals immediately and on 2 subsequent starts, without reviving or stacking',()=>{
  let s=start(ALT,'excel-hydra',{...initialRanks(),'elixir-autoobnova':1});
  hero(s,'aegis').hp=20;arrange(s,'elixir-autoobnova');s=play(s,'elixir-autoobnova','aegis');
  assert.equal(hero(s,'aegis').hp,24);assert.equal(hero(s,'aegis').regen.turns,2);
  s=end(s);assert.equal(hero(s,'aegis').hp,28);assert.equal(hero(s,'aegis').regen.turns,1);
  s=end(s);assert.equal(hero(s,'aegis').hp,24);assert.equal(hero(s,'aegis').regen,null);
  s=start(ALT,'excel-hydra',{...initialRanks(),'elixir-autoobnova':2});
  hero(s,'aegis').hp=1;arrange(s,'elixir-autoobnova');s=play(s,'elixir-autoobnova','aegis');
  // Force a legitimate damaging enemy intent targeting this fragile ally.
  s.intent.targets=['aegis'];s=end(s);assert.equal(hero(s,'aegis').hp,0);assert.equal(hero(s,'aegis').regen,null);
});
test('first Keeper victory yields exactly one second reward; replay cannot repeat either reward',()=>{
  let p=firstClaim('unlock','ember-makro');
  const replay=win(begin(p));assert.equal(replay.firstVictory,false);assert.equal(replay.pendingReward,null);
  p=replay.profile;const won=win(begin(p,'deadline-keeper'));assert.equal(won.campaignCompleted,true);assert.equal(won.pendingReward,2);
  p=claim(won.profile,'upgrade','ember-makro');
  assert.deepEqual(p.completed,[1,2]);assert.equal(profileRanks(p)['ember-makro'],2);assert.equal(p.rewards.length,2);
  assert.equal(win(begin(p,'deadline-keeper')).pendingReward,null);
  assert.equal(claimReward(p,reward('upgrade','ember-makro')).error,'NO_PENDING_REWARD');
});
test('defeat, abandon and replaced attempts preserve progress and reject stale outcomes',()=>{
  const p=firstClaim('upgrade','chrono-rez'),a=begin(p,'deadline-keeper');
  const next=begin(a.profile,'deadline-keeper');assert.notEqual(next.battle.campaignRef.attemptId,a.battle.campaignRef.attemptId);
  assert.equal(finishCampaignBattle(next.profile,a.battle).error,'STALE_BATTLE');
  assert.equal(finishCampaignBattle(next.profile,next.battle).error,'INVALID_RESULT');
  let s=next.battle;for(const h of s.heroes)h.hp=0;s.phase='defeat';
  const lost=checked(finishCampaignBattle(next.profile,s));
  assert.equal(lost.result,'defeat');assert.deepEqual(lost.profile.completed,[1]);assert.equal(profileRanks(lost.profile)['chrono-rez'],2);
  const abandoned=checked(abandonBattle(begin(lost.profile,'deadline-keeper').profile));
  assert.equal(abandoned.profile.activeBattle,null);assert.equal(abandoned.profile.rewards.length,1);
});
test('corrupt profiles reject invalid progression, double-upgrades, nonsequential rewards and sparse arrays',()=>{
  const p=newProfile();
  for(const broken of [
    {...p,completed:[2]}, {...p,completed:[1,2]}, {...p,completed:[1],rewards:[{level:1,kind:'upgrade',cardId:'ember-makro'}]},
    {...p,completed:[1,2],rewards:[{level:1,kind:'upgrade',cardId:'chrono-rez'},{level:2,kind:'upgrade',cardId:'chrono-rez'}]},
    {...p,completed:new Array(1)}, {...p,nextBattleId:0}, {...p,activeBattle:{id:3,bossId:'excel-hydra',team:TEAM,seed:1}}
  ]) assert.equal(validProfile(broken),false,JSON.stringify(broken));
});
test('save/reload is isolated, stale-write guarded and first/second rewards persist',()=>{
  const v1='office-nightmare-profile-v3',legacy='office-nightmare-completed-v2';
  const storage=memoryStorage({[v1]:'{"coins":77}',[legacy]:'[1]'});
  let p=checked(initializeCampaign(storage,'campaign-save')).profile;
  assert.equal(initializeCampaign(storage,'overwrite').error,'PROFILE_EXISTS');
  const a=begin(p);p=checked(persistCampaign(storage,p,a.profile)).profile;
  const won=win(a);p=checked(persistCampaign(storage,p,won.profile)).profile;
  assert.equal(readCampaign(storage).profile.completed[0],1);
  const r=claim(p,'unlock','chrono-uzavierka');
  p=checked(persistCampaign(storage,p,r)).profile;
  assert.deepEqual(readCampaign(storage).profile,p);assert.equal(profileRanks(p)['chrono-uzavierka'],1);
  assert.equal(persistCampaign(storage,won.profile,claim(won.profile,'unlock','ember-makro')).error,'STALE_PROFILE');
  assert.equal(storage.values.get(v1),'{"coins":77}');assert.equal(storage.values.get(legacy),'[1]');
  assert.ok(storage.calls.every(([,key])=>key===PROFILE_KEY));
});
test('cancelled reset, failed write and stale reset preserve previous campaign; confirmed reset clears only v2',()=>{
  const storage=memoryStorage({'office-nightmare-profile-v3':'{"completed":[1,2,3]}'});
  let p=checked(initializeCampaign(storage,'first')).profile;
  const a=begin(p);p=checked(persistCampaign(storage,p,a.profile)).profile;
  const f=win(a);p=checked(persistCampaign(storage,p,f.profile)).profile;
  const old=storage.values.get(PROFILE_KEY);
  assert.equal(resetCampaign(storage,p,'second',false).error,'RESET_CANCELLED');assert.equal(storage.values.get(PROFILE_KEY),old);
  storage.failWrite=true;assert.equal(resetCampaign(storage,p,'second',true).error,'STORAGE_WRITE_FAILED');assert.equal(storage.values.get(PROFILE_KEY),old);
  assert.equal(persistCampaign(storage,p,claim(p,'unlock','ember-makro')).error,'STORAGE_WRITE_FAILED');
  storage.failWrite=false;const fresh=checked(resetCampaign(storage,p,'second',true)).profile;
  assert.equal(fresh.campaignId,'second');assert.deepEqual(fresh.completed,[]);assert.equal(Object.keys(profileRanks(fresh)).length,12);
  assert.equal(storage.values.get('office-nightmare-profile-v3'),'{"completed":[1,2,3]}');
  assert.equal(finishCampaignBattle(fresh,a.battle).error,'STALE_BATTLE');assert.equal(resetCampaign(storage,p,'third',true).error,'STALE_PROFILE');
});
test('malformed saves are not overwritten automatically; explicit corruption recovery checks the snapshot',()=>{
  const storage=memoryStorage({[PROFILE_KEY]:'broken'});
  assert.equal(readCampaign(storage).error,'CORRUPT_PROFILE');
  assert.equal(initializeCampaign(storage,'fresh').error,'CORRUPT_PROFILE');assert.equal(storage.values.get(PROFILE_KEY),'broken');
  assert.equal(resetCorruptCampaign(storage,{expectedRaw:'broken',newCampaignId:'fresh',confirmed:false}).error,'RESET_CANCELLED');
  assert.equal(resetCorruptCampaign(storage,{expectedRaw:'not-current',newCampaignId:'fresh',confirmed:true}).error,'STALE_PROFILE');
  const fresh=checked(resetCorruptCampaign(storage,{expectedRaw:'broken',newCampaignId:'fresh',confirmed:true})).profile;
  assert.ok(validProfile(fresh));
  assert.equal(resetCorruptCampaign(storage,{expectedRaw:storage.values.get(PROFILE_KEY),newCampaignId:'other',confirmed:true}).error,'PROFILE_NOT_CORRUPT');
  storage.blocked=true;assert.equal(readCampaign(storage).error,'STORAGE_UNAVAILABLE');
});
test('Elixir and her four rewards require both selection and a Hydra victory',()=>{
 for(const rescue of ['Elixir','Hex']){
  const p={...newProfile(),rescue};
  const team=['chronos','ember','elixir'];
  assert.equal(startCampaignBattle(p,{team,bossId:'excel-hydra',seed:99}).ok,false);
  const f=win(begin(p)).profile;
  assert.equal(rewardOptions(f).length,rescue==='Elixir'?16:12);
  assert.equal(claimReward(f,reward('upgrade','elixir-obnova')).ok,rescue==='Elixir');
  const next=claimReward(f,reward('upgrade','chrono-rez')).profile;
  assert.equal(startCampaignBattle(next,{team,bossId:'deadline-keeper',seed:99}).ok,rescue==='Elixir');
 }
});
