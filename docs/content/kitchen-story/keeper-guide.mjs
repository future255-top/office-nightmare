import {allowed,topics} from './learning-map.mjs'

const meanings={
 rescued:'rescue',partyChange:'swap',rewardOffered:'reward',rankOffered:'upgrade',
 extraOwned:'fourth',equipmentOpened:'equip',openingOption:'mulligan',
 pairRules:'pair',pairDone:'sequence',pairEnergy:'refund',pairMiss:'condition',
 pairChain:'chain',bonusPair:'rewardPair',keeperPhase:'phase'
}
export function keeperSignals(ctx,event){
  const empty={observed:[],mastered:[],mistakes:{}}
  const id=Object.hasOwn(meanings,event.type)&&meanings[event.type]
  if(!id||!allowed(id,ctx)||event.preview)return empty
  if(id==='mulligan'&&(ctx.stage!==2||ctx.wins!==1||event.offered!==true||
     event.decided!==false||event.beforePlay!==true))return empty
  if(id==='phase'&&(ctx.stage!==2||event.phase!==2))return empty
  if(['pair','sequence','refund','condition','chain','rewardPair'].includes(id)&&
     ctx.features?.pairs!==true)return empty
  const mastered=['swap','upgrade','equip'].includes(id)&&event.completed===true?[id]:[]
  return {...empty,observed:[id],mastered}
}
export function exchange(ctx,event){
  if(event.type!=='openingOption'||!keeperSignals(ctx,event).observed.length)return null
  return {id:'mulligan',text:topics.get('mulligan').short,choices:['Nechať ruku','Vymeniť jednu kartu']}
}
export function phaseChange(stage,oldPhase,phase){
  if(stage===2&&oldPhase===1&&phase===2)return {
    id:'phase',short:'Keeper prešiel do druhej fázy. Znova skontroluj cieľ jeho avíza.',
    long:'Pri zmene fázy sa mení aj rytmus útokov. Prečítaj si aktuálny oznam po každej zmene situácie.'}
  return null
}
