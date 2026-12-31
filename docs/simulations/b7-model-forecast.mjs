// One decision, then stop. Use the actual B7 transition on a branch of the
// battle. Keep impact, recovery and the next cost separate. Never return
// the branch, its draw or a confirmation token.
// Name the event that actually ended the battle. A simultaneous knockout
// still requires a counter. A burning kill prevents the strike entirely.
function finish(outcome,result){
 if(outcome==='active')return null
 if(!result)return 'card'
 if(!result.strike)return 'fire'
 return outcome==='loss'?'strike':'counter'
}

const end=['end']
export function projectTurn(s,move=end,advance,intent,details){
 const first=advance(s,move)
 const cast=move[0]!=='end'
 const ready=cast?first.state:s
 const {state:after,result:r}=cast&&ready.outcome==='active'?advance(ready,end):first
 const h=after.heroes
 return {
  move:[...move],outcome:after.outcome,finish:finish(after.outcome,r),
  nextIntent:intent(after),
  strike:r?.strike??null,tick:r?.tick??0,
  counter:{echo:r?.echo??0,reflected:r?.reflected??0,guard:r?.guardCounter??0},
  team:h.team.map(({id,hp,shield},i)=>({
   id,before:ready.heroes.team[i].hp,blocked:r?.blocked[i]??0,lost:r?.loss[i]??0,
   impact:r?.after.life[i]??hp,hp,shield
  })),
  boss:h.boss,interrupted:r?.interrupted??null,
  ...details(ready,after,r,first)
 }
}
