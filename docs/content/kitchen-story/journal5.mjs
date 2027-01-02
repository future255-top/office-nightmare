// Optional KS sidecar. Host persists it with the matching slot revision, never in path.
export function journal(run,profile={}){
 if(typeof run!=='string'||!run.trim())throw Error('run')
 return {v:5,run,seq:0,epoch:0,profile:{read:[],archive:[],...structuredClone(profile)},
  done:{},pending:[],known:[],used:null,losses:[],room:null}
}
export const terminal=(s,id)=>['read','skipped'].includes(s.done[id])
export function begin(s,seq,event){
 if(!event||seq!==s.seq+1||s.campaign&&event.campaign!==s.campaign)return s
 const n=structuredClone(s)
 n.seq=seq;n.campaign=event.campaign
 if(event.back){
  if(!s.anchor)throw Error('missing room checkpoint')
  Object.assign(n,structuredClone(s.anchor),{epoch:s.epoch+1,used:null})
 }
 n.pending=n.pending.filter(x=>x.scope===event.phase&&x.turn===event.turn)
 n.phase=event.phase;n.stage=event.stage
 n.window=[n.epoch,event.stage,event.attempt,event.turn||event.phase].join('/')
 if(event.outcome==='loss'&&!n.losses.includes(event.stage))n.losses.push(event.stage)
 return n
}
export function admit(s,e,item){
 if(!item||!item.id||!item.lines?.length||item.lines.some(x=>!x.text?.trim()))return
 if(terminal(s,item.id)||s.pending.some(x=>x.id===item.id))return
 if(item.kind==='lesson'&&(s.profile.read.includes(item.id)||s.used===s.window))return
 s.pending.push({...structuredClone(item),scope:e.phase,turn:e.turn,status:'available',at:0})
}
export function nextText(s,{busy=false,optional=false}={}){
 if(busy)return null
 const first=s.pending.find(x=>x.kind==='story')??s.pending.find(x=>x.kind==='conversation')??s.pending.find(x=>x.kind==='lesson'&&s.used!==s.window)
 return first??(optional?s.pending.find(x=>x.kind==='note'):null)??null
}
export function answer(s,command){
 const item=nextText(s,{optional:true})
 if(!item||command.run!==s.run||command.seq!==s.seq||item.id!==command.id||
    command.at!==item.at||command.status!==item.status)return s
 const n=structuredClone(s),x=n.pending.find(t=>t.id===item.id)
 if(command.type==='offer'&&x.status==='available'){x.status='offered';return n}
 if(x.status!=='offered'||!['skip','next'].includes(command.type))return s
 if(command.type==='next'&&++x.at<x.lines.length)return n
 n.done[x.id]=command.type==='skip'?'skipped':'read'
 if(x.kind==='lesson')n.used=s.window
 if(n.done[x.id]==='read'&&!n.profile.read.includes(x.id))n.profile.read.push(x.id)
 if(!n.profile.archive.includes(x.id))n.profile.archive.push(x.id)
 if(!n.known.includes(x.id))n.known.push(x.id)
 n.pending=n.pending.filter(t=>t.id!==x.id&&(x.kind!=='lesson'||t.kind!=='lesson'))
 return n
}
export function respond(s,type){
 const x=nextText(s,{optional:true})
 return x?answer(s,{run:s.run,seq:s.seq,id:x.id,status:x.status,at:x.at,type}):s
}
export function archive(s){
 return s.profile.archive.filter(id=>s.known.includes(id))
}
export function resume(raw,run,seq){
 const s=JSON.parse(raw)
 if(s.v!==5||s.run!==run||s.seq!==seq||!Number.isSafeInteger(seq)||seq<0||
   s.pending.some(x=>!['available','offered'].includes(x.status)||!Number.isInteger(x.at)||
    !x.lines[x.at]?.text||terminal(s,x.id)))throw Error('KS revision')
 return s
}
