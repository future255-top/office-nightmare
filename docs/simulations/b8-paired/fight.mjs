import {isDeepStrictEqual as same} from 'node:util'
import {keeperIntent,startKeeperFight,stepKeeper,replayKeeper,rules} from '../b7-keeper.mjs'
import {players} from '../b8/run.mjs'

// B8.1e reuses the six Hydra policies. Only the v21 Keeper transition can
// change the overtime warning, signature target, swap or upgraded effects.
// Hand contents, played cards and announced effects are public. No draw,
// RNG, entry record, seed or enemy response is available to a policy.
function branch(s){
 const {team,boss,maxBoss,ward,fire,energy,charge,usedBy,turn,round,hand}=s.heroes
 const view={team,boss,maxBoss,ward,fire,energy,charge,usedBy,turn,round,hand,
  loan:s.loan,perBlock:s.perBlock,before:s.opening?.before,intent:keeperIntent(s)}
 function advance(move){
  if(move[0]==='end')throw Error('Náhľad nemôže ukončiť ťah')
  return branch(stepKeeper(s,move).state)
 }
 return {view,advance}
}

export function keeperLine(s,player){
 if(s.outcome!=='active')throw Error('Ukončený súboj')
 const {rng,discard,heroes:{pile,...heroes},...visible}=s
 const copy=structuredClone({...visible,heroes:{...heroes,pile:[]},discard:[]})
 const root=branch(copy)
 if(player.plan)return player.plan(root).moves
 const impact=move=>{
  const {boss,team,intent}=root.advance(move).view
  return {boss,team,intent}
 }
 return [player.choose(root.view,m=>root.view.boss-impact(m).boss,impact)]
}

// Incomplete runs retain a valid replay prefix. Invalid entries and
// replay mismatches are errors, never losses or censoring by a turn cap.
export function keeperFight(entry,player,{maxTurns=40,maxActions=240}={}){
 if(!players.includes(player))throw Error('Neznáma stratégia')
 for(const n of [maxTurns,maxActions])if(!Number.isSafeInteger(n)||n<1)throw Error('Neplatný limit')
 const record={rules,entry:structuredClone(entry),moves:[]}
 let state=startKeeperFight(record.entry),limit=null
 const hand=[...state.heroes.hand]
 const pending=[]
 while(state.outcome==='active'){
  if(state.heroes.turn>maxTurns||record.moves.length>=maxActions){
   limit=state.heroes.turn>maxTurns?'turns':'actions'
   break
  }
  if(!pending.length)pending.push(...keeperLine(state,player))
  const move=pending.shift()
  state=stepKeeper(state,move).state
  record.moves.push([...move])
 }
 const {final}=replayKeeper(JSON.parse(JSON.stringify(record)))
 if(!same(final,state))throw Error('Rozpor po obnovení boja')
 const {heroes:h}=final
 return {strategy:player.id,version:player.version,record,hand,limit,
  outcome:limit?'incomplete':final.outcome,turns:h.turn,life:h.team.map(t=>t.hp),
  actions:record.moves.length,boss:h.boss}
}
