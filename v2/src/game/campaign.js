import {CARDS,CARD_BY_ID,BOSSES,BOSS_BY_ID,HERO_BY_ID,initialRanks} from './catalog.js';
import {createBattle,isValidTeam} from './battle.js';

export const captives=['Elixir','Oracle','Hex','Aurora','Volt','Nexus','Nox'];
export const canRecruit=(profile,id)=>id!=='elixir'||(profile?.rescue==='Elixir'&&profile.completed.includes(1));
export const availableTeam=profile=>profile?.team?.every(id=>canRecruit(profile,id))?profile.team:DEFAULT_TEAM;
export const PROFILE_SCHEMA=1;
export const DEFAULT_TEAM=Object.freeze(['aegis','chronos','ember']);
const validId=id=>typeof id==='string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id);
const validSeed=seed=>Number.isSafeInteger(seed)&&seed>=0&&seed<=0xffffffff;
const integer=n=>Number.isSafeInteger(n)&&n>=0;
const reject=(profile,error)=>({ok:false,profile,error});
const success=(profile,extra={})=>({ok:true,profile,...extra});

export function createProfile(campaignId) {
  if(!validId(campaignId)) throw new TypeError('INVALID_CAMPAIGN_ID');
  return {
    schema:PROFILE_SCHEMA,campaignId,revision:0,team:[...DEFAULT_TEAM],
    completed:[],rewards:[],activeBattle:null,nextBattleId:1
  };
}

function applyReward(ranks,reward) {
  if(!reward||typeof reward.cardId!=='string'||!Object.hasOwn(CARD_BY_ID,reward.cardId)) return false;
  const c=CARD_BY_ID[reward.cardId];
  if(reward.kind==='unlock'&&!c.starter&&!Object.hasOwn(ranks,c.id)) {ranks[c.id]=1;return true;}
  if(reward.kind==='upgrade'&&ranks[c.id]===1){ranks[c.id]=2;return true;}
  return false;
}

function ranksFromRewards(rewards) {
  const ranks=initialRanks();
  for(const reward of rewards) if(!applyReward(ranks,reward)) return null;
  return ranks;
}

export function validProfile(profile) {
  if(!profile||typeof profile!=='object'||Array.isArray(profile)||
    (profile.rescue!==undefined&&!captives.includes(profile.rescue))||profile.schema!==PROFILE_SCHEMA||!validId(profile.campaignId)||!integer(profile.revision)||
    !isValidTeam(profile.team)||!integer(profile.nextBattleId)||profile.nextBattleId<1||
    !Array.isArray(profile.completed)||profile.completed.length>BOSSES.length||
    !Array.from(profile.completed).every((level,i)=>level===i+1)||
    !Array.isArray(profile.rewards)||profile.rewards.length>profile.completed.length||
    profile.completed.length-profile.rewards.length>1||
    !Array.from(profile.rewards).every((r,i)=>r?.level===profile.completed[i])||
    !ranksFromRewards(profile.rewards)) return false;
  const active=profile.activeBattle;
  if(active===null) return true;
  return Boolean(active && typeof active==='object' &&
    integer(active.id)&&active.id>0&&active.id===profile.nextBattleId-1 &&
    typeof active.bossId==='string'&&Object.hasOwn(BOSS_BY_ID,active.bossId) &&
    BOSS_BY_ID[active.bossId].level<=Math.min(BOSSES.length,profile.completed.length+1) &&
    isValidTeam(active.team)&&active.team.every((id,i)=>id===profile.team[i])&&validSeed(active.seed)&&
    profile.completed.length===profile.rewards.length);
}

export function profileRanks(profile) {
  if(!validProfile(profile)) throw new TypeError('INVALID_PROFILE');
  return ranksFromRewards(profile.rewards);
}

export function pendingReward(profile) {
  if(!validProfile(profile)) throw new TypeError('INVALID_PROFILE');
  return profile.completed[profile.rewards.length]??null;
}

export function unlockedBosses(profile) {
  if(!validProfile(profile)) throw new TypeError('INVALID_PROFILE');
  return BOSSES.filter(b=>b.level<=profile.completed.length+1).map(b=>b.id);
}

export function rewardOptions(profile) {
  if(pendingReward(profile)===null) return [];
  const ranks=profileRanks(profile);
  return CARDS.flatMap(c=>{
    if(!canRecruit(profile,c.heroId))return [];
    if(!c.starter&&!Object.hasOwn(ranks,c.id)) return [{kind:'unlock',cardId:c.id}];
    if(ranks[c.id]===1) return [{kind:'upgrade',cardId:c.id}];
    return [];
  });
}

export function claimReward(profile,choice) {
  if(!validProfile(profile)) return reject(profile,'INVALID_PROFILE');
  const level=pendingReward(profile);
  if(level===null) return reject(profile,'NO_PENDING_REWARD');
  const ranks=profileRanks(profile);
  if(!canRecruit(profile,CARD_BY_ID[choice?.cardId]?.heroId)||!applyReward(ranks,choice)) return reject(profile,'INVALID_REWARD');
  if(profile.revision===Number.MAX_SAFE_INTEGER) return reject(profile,'REVISION_LIMIT');
  const next=structuredClone(profile);
  next.revision++;
  next.rewards.push({level,kind:choice.kind,cardId:choice.cardId});
  return success(next,{reward:next.rewards.at(-1),ranks});
}

// A new attempt replaces any abandoned/previous active attempt. The unique
// campaign ID + monotonically increasing attempt ID invalidate stale results.
export function startCampaignBattle(profile,{bossId,team=profile?.team,seed}={}) {
  if(!validProfile(profile)) return reject(profile,'INVALID_PROFILE');
  if(pendingReward(profile)!==null) return reject(profile,'REWARD_PENDING');
  if(!unlockedBosses(profile).includes(bossId)) return reject(profile,'BOSS_LOCKED');
  if(!isValidTeam(team)||!team.every(id=>canRecruit(profile,id))) return reject(profile,'INVALID_TEAM');
  if(!validSeed(seed)) return reject(profile,'INVALID_SEED');
  if(profile.revision===Number.MAX_SAFE_INTEGER||profile.nextBattleId===Number.MAX_SAFE_INTEGER)
    return reject(profile,'REVISION_LIMIT');
  const next=structuredClone(profile);
  next.revision++;
  next.team=[...team];
  next.activeBattle={id:next.nextBattleId++,bossId,team:[...team],seed};
  const battle=createBattle({team,bossId,seed,ranks:profileRanks(next)});
  battle.campaignRef={campaignId:next.campaignId,attemptId:next.activeBattle.id,bossId};
  return success(next,{battle});
}

export function abandonBattle(profile) {
  if(!validProfile(profile)) return reject(profile,'INVALID_PROFILE');
  if(!profile.activeBattle) return reject(profile,'NO_ACTIVE_BATTLE');
  if(profile.revision===Number.MAX_SAFE_INTEGER) return reject(profile,'REVISION_LIMIT');
  const next=structuredClone(profile);next.revision++;next.activeBattle=null;
  return success(next);
}

export function finishCampaignBattle(profile,battle) {
  if(!validProfile(profile)) return reject(profile,'INVALID_PROFILE');
  const active=profile.activeBattle,ref=battle?.campaignRef;
  if(!active||!ref||ref.campaignId!==profile.campaignId||ref.attemptId!==active.id||
    ref.bossId!==active.bossId||battle?.boss?.id!==active.bossId)
    return reject(profile,'STALE_BATTLE');
  if(!Array.isArray(battle.heroes)||battle.heroes.length!==3||
    !Array.from(battle.heroes).every((hero,i)=>hero?.id===active.team[i]&&hero.maxHp===HERO_BY_ID[hero.id].maxHp&&Number.isFinite(hero.hp)&&hero.hp>=0&&hero.hp<=hero.maxHp) ||
    battle.boss.maxHp!==BOSS_BY_ID[active.bossId].maxHp || !Number.isFinite(battle.boss.hp) || battle.boss.hp<0 || battle.boss.hp>battle.boss.maxHp)
    return reject(profile,'INVALID_RESULT');
  const won=battle.phase==='victory'&&battle.boss.hp===0&&battle.heroes.some(h=>h.hp>0);
  const lost=battle.phase==='defeat'&&battle.heroes.every(h=>h.hp===0)&&battle.boss.hp>0;
  if(!won&&!lost) return reject(profile,'INVALID_RESULT');
  if(profile.revision===Number.MAX_SAFE_INTEGER) return reject(profile,'REVISION_LIMIT');
  const next=structuredClone(profile),level=BOSS_BY_ID[active.bossId].level;
  next.revision++;next.activeBattle=null;
  const firstVictory=won&&!next.completed.includes(level);
  if(firstVictory){
    if(level!==next.completed.length+1) return reject(profile,'INVALID_LEVEL_ORDER');
    next.completed.push(level);
  }
  return success(next,{result:won?'victory':'defeat',firstVictory,pendingReward:pendingReward(next),
    campaignCompleted:next.completed.length===BOSSES.length});
}
