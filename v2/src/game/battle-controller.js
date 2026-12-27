import {createBattle,playCard,endTurn,canPlay,cardView,previewIntent} from './battle.js';
import {RULES,HERO_BY_ID,BOSS_BY_ID,initialRanks} from './catalog.js';

export const REPLAY_SCHEMA=1;
const clone=value=>structuredClone(value);
function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
const immutable=value=>freeze(clone(value));

function battleConfig(options={}){
  const {team,bossId,seed=1,ranks=initialRanks()}=options;
  return clone({team,bossId,seed,ranks});
}

function normalizeAction(action){
  if(!action||typeof action!=='object'||Array.isArray(action)) return null;
  if(action.type==='endTurn') return {type:'endTurn'};
  if(action.type==='playCard'&&typeof action.cardId==='string'&&
    (action.targetId==null||typeof action.targetId==='string'))
    return {type:'playCard',cardId:action.cardId,targetId:action.targetId??null};
  return null;
}

function apply(state,action){
  return action.type==='playCard'?playCard(state,action.cardId,action.targetId):endTurn(state);
}

/**
 * Shared HUD/renderer read model. No DOM, Three.js objects or animation state.
 * Target IDs for boss cards are implicit (null), just as in the battle engine.
 */
export function battleView(state,{revision=0,busy=false,disposed=false}={}){
  const gate=disposed?'DISPOSED':busy?'BUSY':state.phase!=='player'?'BATTLE_OVER':null;
  const hand=state.hand.map(id=>{
    const card=cardView(state,id);
    const candidates=card.target==='ally'?state.heroes.map(h=>h.id):[null];
    const targets=candidates.map(targetId=>({targetId,error:gate??canPlay(state,id,targetId)}));
    return {...card,targets,enabled:targets.some(t=>t.error===null)};
  });
  return immutable({
    revision,busy,disposed,phase:state.phase,turn:state.turn,energy:state.energy,
    maxEnergy:RULES.energyPerTurn,hand,drawCount:state.draw.length,discardCount:state.discard.length,
    exhaustedCount:state.exhausted.length,
    heroes:state.heroes.map(h=>({...h,name:HERO_BY_ID[h.id].name,role:HERO_BY_ID[h.id].role,color:HERO_BY_ID[h.id].color})),
    boss:{...state.boss,name:BOSS_BY_ID[state.boss.id].name},intent:previewIntent(state),
    endTurnEnabled:gate===null,disabledReason:gate
  });
}

/**
 * Replay only accepted commands, not renderer timings/animation results.
 * An incompatible schema or an impossible command aborts replay rather than
 * guessing a result. This is a local debug/reproduction format, not a save.
 */
export function replayBattle(record){
  if(!record||record.schema!==REPLAY_SCHEMA||record.rulesSchema!==RULES.schema||
    !record.initial||!Array.isArray(record.actions)) throw new TypeError('INVALID_REPLAY');
  let state=createBattle(battleConfig(record.initial));
  const batches=[];
  for(const [index,raw] of Array.from(record.actions).entries()){
    const action=normalizeAction(raw);
    if(!action) throw new TypeError('INVALID_REPLAY_ACTION:'+index);
    const result=apply(state,action);
    if(!result.ok) throw new Error('REPLAY_REJECTED:'+index+':'+result.error);
    state=result.state;
    batches.push({revision:index+1,action,events:result.events});
  }
  return immutable({state,batches,revision:record.actions.length});
}

/**
 * Adapter contract:
 * - publish(snapshot): synchronous HUD/renderer notification; never writes game state.
 * - present(event, context): optional async presentation of ONE event; gets an
 *   AbortSignal plus immutable before/after state and event index. Respect abort.
 * - onPresentationError(info): optional diagnostics only.
 * An action commits exactly once before presentation; presentation always
 * concludes or times out. Remaining events can be skipped, and the final
 * snapshot is authoritative. UI commands must carry the revision they saw.
 */
export function createBattleController(options={},{
  publish=()=>{},present=()=>{},onPresentationError=()=>{},eventTimeoutMs=2500
}={}){
  if(!Number.isFinite(eventTimeoutMs)||eventTimeoutMs<=0||
    typeof publish!=='function'||typeof present!=='function'||typeof onPresentationError!=='function')
    throw new TypeError('INVALID_PRESENTATION_ADAPTER');
  const initial=battleConfig(options);
  let state=createBattle(initial),revision=0,busy=false,disposed=false,publishing=false;
  const actions=[];
  let active=null;

  function snapshot(){
    return immutable({revision,busy,disposed,state,view:battleView(state,{revision,busy,disposed})});
  }
  function report(stage,error){
    try{onPresentationError(immutable({stage,message:String(error?.message??error),revision}));}catch{}
  }
  function emit(){
    if(disposed)return;
    publishing=true;
    try{publish(snapshot());}catch(error){report('publish',error);}
    finally{publishing=false;}
  }
  function reject(error){return {ok:false,error,snapshot:snapshot()};}

  // Race the adapter against abort + timeout. Attach handlers even when abort
  // wins, so a late rejected adapter promise cannot become unhandled.
  function presentOne(event,batch,index,signal){
    return new Promise(resolve=>{
      let done=false,timer;
      const finish=result=>{
        if(done)return;
        done=true;clearTimeout(timer);signal.removeEventListener('abort',cancel);resolve(result);
      };
      const cancel=()=>finish('skipped');
      if(signal.aborted){finish('skipped');return;}
      signal.addEventListener('abort',cancel,{once:true});
      timer=setTimeout(()=>finish('timeout'),eventTimeoutMs);
      Promise.resolve().then(()=>{
        if(signal.aborted||done)return;
        return present(event,Object.freeze({revision:batch.revision,index,total:batch.events.length,
          action:batch.action,before:batch.before,after:batch.after,signal}));
      }).then(()=>finish('presented'),error=>{
        if(!done)report('event',error);
        finish('failed');
      });
    });
  }

  async function dispatch(raw,expectedRevision){
    if(disposed)return reject('DISPOSED');
    if(busy||publishing)return reject('BUSY');
    if(!Number.isSafeInteger(expectedRevision)||expectedRevision!==revision)return reject('STALE_REVISION');
    const action=normalizeAction(raw);
    if(!action)return reject('INVALID_ACTION');
    const result=apply(state,action);
    if(!result.ok)return reject(result.error);
    // Everything through emit happens synchronously before the first await.
    const batch=immutable({revision:revision+1,action,before:state,after:result.state,events:result.events});
    actions.push(action);state=result.state;revision++;busy=true;
    const controller=new AbortController();active=controller;
    let presentation='complete';
    try{
      emit();
      for(const [index,event] of batch.events.entries()){
        if(controller.signal.aborted){presentation='skipped';break;}
        const outcome=await presentOne(event,batch,index,controller.signal);
        if(outcome!=='presented'){
          presentation=outcome;controller.abort();
          if(outcome==='timeout') report('timeout','PRESENTATION_TIMEOUT');
          break;
        }
      }
      if(controller.signal.aborted&&presentation==='complete')presentation='skipped';
    }finally{
      active=null;busy=false;
      emit();
    }
    return {ok:true,presentation,events:batch.events,snapshot:snapshot()};
  }
  function skipPresentation(){
    if(!active)return false;
    active.abort();return true;
  }
  function dispose(){
    if(disposed)return;
    disposed=true;active?.abort();
  }
  function exportReplay(){
    return clone({schema:REPLAY_SCHEMA,rulesSchema:RULES.schema,initial,actions});
  }

  const api=Object.freeze({snapshot,dispatch,skipPresentation,dispose,exportReplay});
  emit();
  return api;
}
