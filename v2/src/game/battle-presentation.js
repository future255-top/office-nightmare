import {battleView} from './battle-controller.js';
import {CARD_BY_ID,HERO_BY_ID} from './catalog.js';
import {ULTIMATE_DURATION_MS} from './ultimate-timing.js';

const clone=value=>structuredClone(value);
const unit=(view,id)=>id===view.boss.id?view.boss:view.heroes.find(h=>h.id===id);
const color=id=>HERO_BY_ID[id]?.color??'#6ee7a0';
const living=state=>state.heroes.filter(h=>h.hp>0).map(h=>h.id);
// Only illustration/presentation selection: no card rules or costs change.
const signatureCards=new Set(['chrono-prepocet','chrono-uzavierka','aegis-zaloha','aegis-sklad','ember-pretazenie','ember-makro','elixir-hodnoty','elixir-autoobnova']);

/** Presentation commands are derived exclusively from authoritative events.
 * Durations are provisional. No rules, RNG or persistence are invoked here. */
export function motionFor(event,ctx){
  const e=event,boss=ctx.before.boss.id;
  switch(e.type){
    case 'cardPlayed':{
      const card=CARD_BY_ID[e.cardId];
      const targets=card.target==='team'?living(ctx.before):card.target==='boss'?[boss]:card.target==='none'?[e.heroId]:[e.targetId??e.heroId];
      return {kind:'cast',cardId:e.cardId,pose:signatureCards.has(e.cardId)?'ultimate':'cast',source:e.heroId,targets,color:color(e.heroId),duration:signatureCards.has(e.cardId)?ULTIMATE_DURATION_MS:card.target==='boss'?480:360};
    }
    case 'damage':return {kind:'hit',source:e.source,targets:[e.target],color:e.absorbed>0?'#62d9ff':color(e.source),blocked:e.amount===0&&e.absorbed>0,duration:e.amount||e.absorbed?320:0};
    case 'shield':return {kind:'shield',source:e.source,targets:[e.target],color:'#62d9ff',duration:e.amount?240:0};
    case 'heal':return {kind:'heal',source:e.source,targets:[e.target],color:color(e.source),duration:e.amount?240:0};
    case 'bossAction':return {kind:e.kind==='fortify'?'guard':'boss',source:e.bossId,targets:e.kind==='fortify'?[e.bossId]:e.targets,color:boss==='excel-hydra'?'#65d987':'#c3c8d3',duration:boss==='excel-hydra'?(e.kind==='fortify'?850:1150):650};
    case 'turnEnded':return {kind:'discard',cardIds:[...ctx.before.hand],duration:ctx.before.hand.length?180:0};
    case 'draw':return {kind:'draw',cardIds:[...e.cardIds],duration:e.cardIds.length?250+Math.max(0,e.cardIds.length-1)*35:0};
    default:return {kind:'none',duration:0};
  }
}

/** Locked read-only projection of the already-committed action as it is
 * presented. Delta fields come from events; at terminal/turn boundaries and
 * on any skip/error the UI reconciles to the authoritative final view.
 * Counts without a dedicated event are reconciled on the next draw/final.
 */
function applyVisible(view,e,after){
  let h;
  switch(e.type){
    case 'cardPlayed':view.energy-=e.cost;view.hand=view.hand.filter(c=>c.id!==e.cardId);break;
    case 'damage':h=unit(view,e.target);if(h){h.hp-=e.amount;h.shield-=e.absorbed;}break;
    case 'shield':h=unit(view,e.target);if(h)h.shield+=e.amount;break;
    case 'heal':h=unit(view,e.target);if(h)h.hp+=e.amount;break;
    case 'shieldExpired':h=unit(view,e.target);if(h)h.shield=0;break;
    case 'heroFallen':view.hand=view.hand.filter(c=>!e.cardIds.includes(c.id));break;
    case 'turnEnded':view.discardCount+=view.hand.length;view.hand=[];break;
    case 'bossAction':if(view.intent)view.intent={...view.intent,targets:[...e.targets],amount:e.amount};break;
    case 'draw':
      for(const id of e.cardIds){const c=after.hand.find(c=>c.id===id);if(c&&!view.hand.some(x=>x.id===id))view.hand.push(clone(c));}
      view.drawCount=after.drawCount;view.discardCount=after.discardCount;view.exhaustedCount=after.exhaustedCount;break;
    case 'status':if(e.status==='weaken'||e.status==='redirect')view.intent=clone(after.intent);break;
    case 'turnStarted':case 'battleEnd':return clone(after);
  }
  return view;
}
export function lockPresentationView(view){
  if(!view)return view;
  return {...view,busy:true,endTurnEnabled:false,disabledReason:'BUSY',hand:view.hand.map(c=>({...c,enabled:false,targets:c.targets.map(t=>({...t,error:'BUSY'}))}))};
}
export function createBattlePresentation({publish=()=>{},animate=async()=>{},onEvent=()=>{}}={}){
  let active=null,view=null;
  function show(next){view=lockPresentationView(next);publish(view);}
  function reset(){active=null;view=null;}
  async function present(event,ctx){
    if(ctx.signal.aborted)return;
    const token=ctx.signal;
    if(ctx.index===0||active!==token){
      active=token;show(clone(battleView(ctx.before,{revision:ctx.revision,busy:true})));
    }
    const after=battleView(ctx.after,{revision:ctx.revision,busy:true});
    const spec=motionFor(event,ctx);
    try{onEvent(event,ctx,spec);}catch{}
    // Drawn cards must exist in the tray before its deal animation.
    if(event.type==='draw')show(applyVisible(clone(view),event,after));
    if(spec.duration)await animate(spec,ctx.signal);
    if(ctx.signal.aborted||active!==token)return;
    if(event.type!=='draw')show(applyVisible(clone(view),event,after));
    if(ctx.index===ctx.total-1)show(clone(after));
  }
  return {present,reset,view:()=>view};
}
