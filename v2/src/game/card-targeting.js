/**
 * Two-tap interaction adapter for 2D HUD and 3D raycast targets.
 * The first tap selects only. The second must target an eligible entity.
 * This module never spends energy itself; only game-session.dispatch does.
 */
const copy=value=>structuredClone(value);
function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const child of Object.values(value))freeze(child);
    Object.freeze(value);
  }
  return value;
}
const immutable=value=>freeze(copy(value));

function activeBattle(s){
  return s.stage==='battle'&&!s.busy&&!s.disposed&&s.battle?.state.phase==='player'&&!s.battle.busy;
}

/** Maps clickable scene entity IDs to the corresponding engine target. */
function targetsFor(card,battle){
  if(!card?.enabled)return [];
  const living=battle.view.heroes.filter(h=>h.hp>0);
  switch(card.target){
    case 'boss':
      return [{entityId:battle.view.boss.id,actionTargetId:null}];
    case 'ally':
      return card.targets.filter(t=>t.error===null&&living.some(h=>h.id===t.targetId))
        .map(t=>({entityId:t.targetId,actionTargetId:t.targetId}));
    case 'team':
      // Click any living teammate to confirm the team-wide effect.
      return living.map(h=>({entityId:h.id,actionTargetId:null}));
    case 'none':
      // Utility/self effects have no engine target; confirm on their owner.
      return living.filter(h=>h.id===card.heroId).map(h=>({entityId:h.id,actionTargetId:null}));
    default:return [];
  }
}

export function createCardTargeting(session){
  if(typeof session?.snapshot!=='function'||typeof session?.dispatch!=='function')throw new TypeError('INVALID_SESSION');
  let selected=null,selectionRevision=0;
  function clear(){
    if(selected){selected=null;selectionRevision++;}
  }

  function current(){
    const s=session.snapshot();
    const card=selected&&s.battle?.view?.hand.find(c=>c.id===selected.cardId);
    if(selected&&(!activeBattle(s)||selected.sessionRevision!==s.revision||!card?.enabled||!targetsFor(card,s.battle).length))clear();
    return s;
  }

  // UI uses the same token shape for DOM buttons and scene pointer hits.
  function snapshot(){
    const s=current(),card=selected&&s.battle.view.hand.find(c=>c.id===selected.cardId);
    const targets=card?targetsFor(card,s.battle):[];
    return immutable({
      token:{sessionRevision:s.revision,selectionRevision},
      selectedCardId:selected?.cardId??null,
      targetMode:card?.target??null,
      eligibleTargetIds:targets.map(t=>t.entityId),
      affectedTargetIds:card?.target==='team'?targets.map(t=>t.entityId):null,
      active:activeBattle(s),
      canCancel:!!selected
    });
  }

  function validate(token){
    const s=current();
    if(!token||token.sessionRevision!==s.revision||token.selectionRevision!==selectionRevision)return {s,error:'STALE_SELECTION'};
    if(!activeBattle(s))return {s,error:s.busy||s.battle?.busy?'BUSY':'NO_ACTIVE_BATTLE'};
    return {s,error:null};
  }
  const reject=error=>({ok:false,error,selection:snapshot()});
  const accept=extra=>({ok:true,...extra,selection:snapshot()});

  function selectCard(cardId,token){
    const {s,error}=validate(token);if(error)return reject(error);
    if(selected?.cardId===cardId){clear();return accept({cancelled:true});}
    const card=s.battle.view.hand.find(c=>c.id===cardId);
    if(!card)return reject('CARD_NOT_IN_HAND');
    if(!card.enabled)return reject(card.targets[0]?.error??'CARD_DISABLED');
    if(!targetsFor(card,s.battle).length)return reject('NO_VALID_TARGETS');
    selected={cardId,sessionRevision:s.revision};selectionRevision++;
    return accept({cancelled:false});
  }

  function cancel(token){
    const {error}=validate(token);if(error)return reject(error);
    clear();return accept({cancelled:true});
  }

  async function clickTarget(entityId,token){
    const {s,error}=validate(token);if(error)return reject(error);
    if(!selected)return reject('NO_CARD_SELECTED');
    const card=s.battle.view.hand.find(c=>c.id===selected.cardId);
    const target=targetsFor(card,s.battle).find(t=>t.entityId===entityId);
    if(!target)return reject('INVALID_TARGET');
    const action={type:'playCard',cardId:card.id,targetId:target.actionTargetId};
    // Clear synchronously before awaiting the session; a double-click on the
    // target cannot spend another card or select a future turn's target.
    clear();
    const result=await session.dispatch(action,s.revision);
    if(!result.ok)return reject(result.error);
    return accept({result});
  }

  return Object.freeze({snapshot,selectCard,cancel,clickTarget});
}
