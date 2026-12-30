// Isolate all speculation from the turn, score, sounds and saved campaign.
// Idle work consists of one tiny pose at a time, never an entire animation.
export function remaining(run,completed){
 const s=structuredClone(run.s)
 s.e=Math.max(4,s.e);s.fired=false;s.used=false;s.charge=6;s.loan=0
 s.hand.push(...s.pile,...s.discard);s.pile=[];s.discard=[]
 const keys=[...s.life.map((_,i)=>'!'+i),...s.hand].filter(k=>!completed.has(k))
 return {sample:{...run,s},keys}
}

export function prepareIdle(host,isReady,queue,paint){
 let id,retry,done=false
 const stop=()=>{
  done=true
  if(id!=null)host.cancelIdleCallback?.(id)
  if(retry!=null)host.clearTimeout?.(retry)
 }
 const schedule=()=>{if(!done&&queue.length&&host.requestIdleCallback)id=host.requestIdleCallback(work)}
 function work(deadline){
  id=null
  if(done)return
  const allowed=isReady()
  if(allowed==='stop'){stop();return}
  // During a long cast or an OS interruption avoid waking up on every
  // idle slice. Always ask for fresh idle time after this quiet period.
  if(!allowed&&host.setTimeout){
   retry=host.setTimeout(()=>{retry=null;schedule()},180)
   return
  }
  if(allowed&&deadline.timeRemaining()>=7){
   const key=queue.shift()
   try{paint(key)}catch{/* A live cast can always initialise itself. */}
  }
  schedule()
 }
 schedule()
 return stop
}
