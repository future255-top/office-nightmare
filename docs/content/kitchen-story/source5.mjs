// The host keeps the engine snapshot, the optional content layer holds no hidden hand.
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const stages=[
 ['01','02','03a','hydra','03b','free1','map','03c','prize1'],
 ['04a','keeper','04b','free2','prize2'],
 ['done','inboxOpening','inbox','free3','room'],
 ['dashboardOpening','dashboard','free4','dashboardDone'],
 ['queryOpening','query','free5','queryDone'],
 ['sasOpening','sas','free6','room2'],
 ['meetingOpening','meeting','free7','meetingDone']
]
const names=['Hydra','Keeper','Inbox','Dashboard','Query','Sas','Meeting']
export const stageOf=phase=>stages.findIndex(group=>group.includes(phase))+1
export const frameOf=(path,p)=>path['current'+names[stageOf(p.phase)-1]]?.(p)
export const matches=(path,db,p)=>!!p&&same(path.readSave(db),p)&&db.getItem(path.checkpoint)===JSON.stringify(p)

// Call once around the actual synchronous host command, with the displayed revision.
// Null, stale input, preview, same-save result and degraded primary writes publish nothing.
export function confirmed(api,db,before,perform){
 const {path,combat,rewards}=api
 if(before&&!matches(path,db,before))return null
 const original=JSON.stringify(before)
 const p=perform()
 if(!p||JSON.stringify(p)===original||!matches(path,db,p))return null
 const phase=p.phase,stage=stageOf(phase)
 if(!stage||!p.mastery||p.edition!=='D5')return null
 const room=phase==='room'||phase==='room2'?path.kitchenState(p):null
 const opening=phase==='hydra'||phase==='keeper'
 const active=stage>2&&phase.startsWith(names[stage-1].toLowerCase())&&!phase.endsWith('Done')
 const frame=active||stage===7||/^free[3-6]$/.test(phase)?frameOf(path,p):null
 if(active&&!frame)throw Error('missing confirmed battle')
 const log=p[names[stage-1].toLowerCase()+'Log']?.events??[]
 const drawn=stage<=2?p.retry==='draw':log.at(-1)?.[0]==='draw'
 const back=phase==='room'&&stageOf(before?.phase)>3||phase==='room2'&&stageOf(before?.phase)===7
 const event={phase,stage,from:before?.phase??null,campaign:p.campaignNo,difficulty:p.difficulty,
  rescued:p.rescued.map(x=>x.toLowerCase()),present:rewards.poolIds(p),claims:p.claims.length,
  visit:room?.visit??0,back,team:room?.team??frame?.choice.team??(opening?path.partyFor(p).map(x=>x.toLowerCase()):[]),
  attempt:frame?.attempt??(stage<=2?p.run?.attempt??0:0),drawn,
  turn:active?frame.battle.heroes.turn:opening?p.run.s.turn:0,
  outcome:frame?.battle.outcome??(opening?combat.outcome(p.run.s):null)}
 if(phase==='03b'||phase==='04b')event.outcome=combat.outcome(p.run.s)
 if(room)event.present=room.roster
 return {p,event,frame,db,before}
}
