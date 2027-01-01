// Commands are the only persisted input. Each encounter owns its own
// bounded replay cache. Never expose a mutable cached frame to a caller.
export function attemptLog(play){
 const cache=new Map()
 function replay(start,difficulty,moves){
  const key=JSON.stringify([start,difficulty,moves])
  if(cache.has(key))return structuredClone(cache.get(key))
  const out=play(start.battle,difficulty,start.seed,moves,start.aid)
  if(cache.size>=8)cache.delete(cache.keys().next().value)
  cache.set(key,structuredClone(out))
  return out
 }
 return function history(events,difficulty,initial,open,revise){
  let choice=initial,help='none',attempt=0,from=0
  const found=new Set()
  for(let at=0;at<=events.length;at++){
   const move=events[at]
   if(at<events.length&&move?.[0]!=='retry'&&move?.[0]!=='draw')continue
   const start=open(choice,attempt,help)
   if(!start)throw Error('Chybná zostava')
   const out=replay(start,difficulty,events.slice(from,at))
   for(const id of out.found)found.add(id)
   if(at===events.length)return {...out,choice,attempt,help,aid:start.aid,found:[...found]}
   if(!Array.isArray(move))throw Error('Neplatné opakovanie')
   if(move[0]==='draw'&&move.length===1&&out.battle.outcome==='draw'){
    // Same setup, assistance, attempt number and deal.
   }else if(move[0]==='retry'&&move.length===4&&move[3]!==undefined&&out.battle.outcome==='loss'){
    choice=revise(choice,move[1],move[2])
    help=move[3]
    attempt++
   }else throw Error('Neplatný výsledok pokusu')
   from=at+1
  }
 }
}

export function readEvents(log){
 if(log?.v!==1||Object.keys(log).length!==2||!Array.isArray(log.events)||!log.events.length)
  throw Error('Neplatný záznam súboja')
 return log.events
}
export function extendsLog(prev,next,locked){
 const a=prev?.events??[],b=next?.events??[]
 if(JSON.stringify(a)!==JSON.stringify(b.slice(0,a.length)))return false
 if(a.length===b.length)return true
 return !locked&&(b.length===a.length+1||b.length===a.length+2&&b.at(-1)[0]==='draw')
}
