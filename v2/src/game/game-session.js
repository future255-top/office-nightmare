import {createBattleController} from './battle-controller.js';
import {HEROES,BOSSES,CARD_BY_ID} from './catalog.js';
import {availableTeam,captives,profileRanks,pendingReward,rewardOptions,unlockedBosses,startCampaignBattle,
  finishCampaignBattle,claimReward,abandonBattle} from './campaign.js';
import {readCampaign,initializeCampaign,persistCampaign,resetCampaign,resetCorruptCampaign} from './profile-storage.js';

const clone=value=>structuredClone(value);
function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const child of Object.values(value))freeze(child);
    Object.freeze(value);
  }
  return value;
}
const immutable=value=>freeze(clone(value));
const defaultId=()=>globalThis.crypto.randomUUID();
const defaultSeed=()=>globalThis.crypto.getRandomValues(new Uint32Array(1))[0];

/**
 * Headless campaign/application boundary. The session owns the controller and
 * the only persisted profile. The UI never supplies a battle result or rank.
 * Every command carries the session revision, independent of battle revision
 * and campaign reset. This does not implement transactional cross-tab storage.
 */
export function createGameSession({
  storage,createId=defaultId,createSeed=defaultSeed,publish=()=>{},present=()=>{},
  onPresentationError=()=>{},eventTimeoutMs=2500
}={}){
  if(typeof createId!=='function'||typeof createSeed!=='function'||typeof publish!=='function'||
    typeof present!=='function'||typeof onPresentationError!=='function'||!Number.isFinite(eventTimeoutMs)||eventTimeoutMs<=0)
    throw new TypeError('INVALID_SESSION_ADAPTER');

  let profile=null,loadError=null,corruptRaw=null,controller=null,attempt=null,
    pendingSave=null,lastResult=null,revision=0,busy=false,publishing=false,disposed=false;

  function stage(){
    if(disposed)return 'disposed';
    if(loadError)return 'storage-error';
    if(!profile)return 'new';
    if(busy&&controller)return 'battle';
    if(pendingSave)return 'save-error';
    if(controller?.snapshot().state.phase==='player')return 'battle';
    if(pendingReward(profile)!==null)return 'reward';
    if(profile.activeBattle)return 'interrupted';
    if(lastResult)return 'result';
    if(profile.completed.length===BOSSES.length)return 'completed';
    return 'ready';
  }

  function snapshot(){
    const ranks=profile?profileRanks(profile):null;
    const unlocked=profile?unlockedBosses(profile):[];
    return immutable({
      revision,busy,disposed,stage:stage(),profile,loadError,
      saveError:pendingSave?.error??null,
      battle:controller?.snapshot()??null,
      attempt,lastResult,ranks,
      roster:HEROES,
      bosses:BOSSES.map(b=>({id:b.id,name:b.name,level:b.level,maxHp:b.maxHp,
        unlocked:unlocked.includes(b.id),completed:profile?.completed.includes(b.level)??false})),
      rewardLevel:profile?pendingReward(profile):null,
      rewards:profile?rewardOptions(profile).map(r=>({...r,name:CARD_BY_ID[r.cardId].name,heroId:CARD_BY_ID[r.cardId].heroId,
        rank:r.kind==='unlock'?1:2})):[],
      interruptedAttempt:profile?.activeBattle&&!controller?profile.activeBattle:null
    });
  }

  function report(error){try{onPresentationError(error);}catch{}}
  function emit(){
    if(disposed)return;
    publishing=true;
    try{publish(snapshot());}catch(error){report({stage:'session-publish',message:String(error?.message??error),revision});}
    finally{publishing=false;}
  }
  const reject=error=>({ok:false,error,snapshot:snapshot()});
  const accept=(extra={})=>({ok:true,...extra,snapshot:snapshot()});
  function gate(expected){
    if(disposed)return 'DISPOSED';
    if(busy||publishing)return 'BUSY';
    if(!Number.isSafeInteger(expected)||expected!==revision)return 'STALE_SESSION';
    return null;
  }
  function changed(){revision++;emit();}
  function dropBattle(){
    controller?.dispose();controller=null;attempt=null;pendingSave=null;lastResult=null;
  }
  function installLoaded(result){
    dropBattle();profile=result.ok?result.profile:null;
    loadError=result.ok?null:result.error;
    corruptRaw=result.error==='CORRUPT_PROFILE'?result.raw:null;
  }
  function requireProfile(){return loadError??(!profile?'NO_PROFILE':null);}
  function hasLiveBattle(){return controller?.snapshot().state.phase==='player';}
  function generated(factory,error){
    try{return {ok:true,value:factory()};}catch{return {ok:false,error};}
  }

  /** New profile, or explicit destructive reset using the observed revision. */
  function newGame({confirmed=false}={},expected){
    const e=gate(expected);if(e)return reject(e);
    if(loadError&&loadError!=='CORRUPT_PROFILE')return reject(loadError);
    if((profile||loadError==='CORRUPT_PROFILE')&&confirmed!==true)return reject('RESET_CANCELLED');
    const id=generated(createId,'ID_UNAVAILABLE');if(!id.ok)return reject(id.error);
    const result=profile?resetCampaign(storage,profile,id.value,confirmed):
      loadError==='CORRUPT_PROFILE'?resetCorruptCampaign(storage,{expectedRaw:corruptRaw,newCampaignId:id.value,confirmed}):
      initializeCampaign(storage,id.value);
    if(!result.ok)return reject(result.error);
    installLoaded(result);changed();return accept();
  }

  /** Explicit re-read after external modification or storage failure. */
  function reload({confirmed=false}={},expected){
    const e=gate(expected);if(e)return reject(e);
    if((hasLiveBattle()||pendingSave)&&confirmed!==true)return reject('RELOAD_CONFIRMATION_REQUIRED');
    const result=readCampaign(storage);
    // A transient read failure must not discard the in-memory battle/profile.
    if(!result.ok&&result.error==='STORAGE_UNAVAILABLE'&&profile)return reject(result.error);
    installLoaded(result);changed();
    return result.ok?accept():reject(result.error);
  }

  function buildController(next,ref){
    const a=next.activeBattle;
    return createBattleController({team:a.team,bossId:a.bossId,seed:a.seed,ranks:profileRanks(next)},{
      eventTimeoutMs,
      present:(event,context)=>present(event,Object.freeze({...context,attempt:ref,sessionRevision:revision})),
      onPresentationError:report
    });
  }

  function begin({bossId,team,seed}={}){
    const e=requireProfile();if(e)return reject(e);
    if(pendingSave)return reject('SAVE_PENDING');
    if(seed===undefined){
      const generatedSeed=generated(createSeed,'SEED_UNAVAILABLE');
      if(!generatedSeed.ok)return reject(generatedSeed.error);
      seed=generatedSeed.value;
    }
    const result=startCampaignBattle(profile,{bossId,team,seed});
    if(!result.ok)return reject(result.error);
    const ref=immutable(result.battle.campaignRef);
    // Prepare before storage commit. If writing fails, keep the old controller.
    const nextController=buildController(result.profile,ref);
    const saved=persistCampaign(storage,profile,result.profile);
    if(!saved.ok){nextController.dispose();return reject(saved.error);}
    dropBattle();profile=saved.profile;controller=nextController;attempt=ref;
    changed();return accept();
  }

  function chooseRescue(name,expected){
    const error=gate(expected)??requireProfile();if(error)return reject(error);
    if(!captives.includes(name)||profile.rescue||profile.nextBattleId!==1||profile.activeBattle)return reject('INVALID_RESCUE');
    const saved=persistCampaign(storage,profile,{...profile,rescue:name,revision:profile.revision+1});
    if(!saved.ok)return reject(saved.error);
    profile=saved.profile;changed();return accept();
  }
  function startBattle(options={},expected){
    const e=gate(expected)??requireProfile();if(e)return reject(e);
    if(pendingSave)return reject('SAVE_PENDING');
    if(profile.activeBattle)return reject(controller?'ACTIVE_BATTLE':'INTERRUPTED_BATTLE');
    return begin(options);
  }

  /** Interrupted attempts restart at turn 1; a saved win requires its reward. */
  function retryBattle({confirmed=false,seed}={},expected){
    const e=gate(expected)??requireProfile();if(e)return reject(e);
    if(pendingSave)return reject('SAVE_PENDING');
    if(pendingReward(profile)!==null)return reject('REWARD_PENDING');
    const previous=profile.activeBattle??(lastResult?.result==='defeat'?lastResult.attempt:null);
    if(!previous)return reject('NO_RETRY_ATTEMPT');
    if(hasLiveBattle()&&confirmed!==true)return reject('RETRY_CONFIRMATION_REQUIRED');
    return begin({bossId:previous.bossId,team:availableTeam({...profile,team:previous.team}),seed:seed??previous.seed});
  }

  function abandon({confirmed=false}={},expected){
    const e=gate(expected)??requireProfile();if(e)return reject(e);
    if(pendingSave)return reject('SAVE_PENDING');
    if(confirmed!==true)return reject('ABANDON_CANCELLED');
    const result=abandonBattle(profile);
    if(!result.ok)return reject(result.error);
    const saved=persistCampaign(storage,profile,result.profile);
    if(!saved.ok)return reject(saved.error);
    dropBattle();profile=saved.profile;changed();return accept();
  }

  function claim(choice,expected){
    const e=gate(expected)??requireProfile();if(e)return reject(e);
    if(pendingSave)return reject('SAVE_PENDING');
    const result=claimReward(profile,choice);
    if(!result.ok)return reject(result.error);
    const saved=persistCampaign(storage,profile,result.profile);
    if(!saved.ok)return reject(saved.error);
    dropBattle();profile=saved.profile;changed();return accept({reward:immutable(result.reward)});
  }

  // This method is internal only; callers cannot fabricate a terminal state.
  function settleResult(terminal){
    const result=finishCampaignBattle(profile,{...terminal,campaignRef:attempt});
    if(!result.ok){pendingSave={terminal,error:result.error};return false;}
    const saved=persistCampaign(storage,profile,result.profile);
    if(!saved.ok){pendingSave={terminal,error:saved.error};return false;}
    const previous=profile.activeBattle;
    profile=saved.profile;pendingSave=null;
    lastResult=immutable({result:result.result,firstVictory:result.firstVictory,
      campaignCompleted:result.campaignCompleted,attempt:previous});
    return true;
  }

  function retrySave(expected){
    const e=gate(expected)??requireProfile();if(e)return reject(e);
    if(!pendingSave)return reject('NO_PENDING_SAVE');
    const ok=settleResult(pendingSave.terminal);
    changed();return ok?accept():reject(pendingSave.error);
  }

  async function dispatch(action,expected){
    const e=gate(expected)??requireProfile();if(e)return reject(e);
    if(pendingSave)return reject('SAVE_PENDING');
    if(!controller||!profile.activeBattle)return reject('NO_ACTIVE_BATTLE');
    const current=controller,previous=current.snapshot();
    busy=true;
    let operation;
    try{
      operation=current.dispatch(action,previous.revision);
      // The battle controller applies a valid action synchronously before its
      // first await. Persist terminal progress BEFORE asynchronous animation.
      const committed=current.snapshot();
      if(committed.revision!==previous.revision){
        revision++;
        if(committed.state.phase!=='player')settleResult(committed.state);
        emit();
      }
      const result=await operation;
      if(!result.ok){busy=false;emit();return reject(result.error);}
      const extras={presentation:result.presentation,events:result.events,
        saveError:pendingSave?.error??null,saved:committed.state.phase==='player'?null:!pendingSave};
      busy=false;emit();return accept(extras);
    }finally{
      if(busy){busy=false;emit();}
    }
  }

  function skipPresentation(){return !disposed&&busy&&controller?controller.skipPresentation():false;}
  function dispose(){if(disposed)return;disposed=true;controller?.dispose();}
  function exportReplay(){return controller?.exportReplay()??null;}

  installLoaded(readCampaign(storage));
  const api=Object.freeze({snapshot,newGame,chooseRescue,reload,startBattle,retryBattle,abandon,claim,dispatch,retrySave,
    skipPresentation,dispose,exportReplay});
  emit();return api;
}
