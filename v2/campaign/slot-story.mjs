// Explicit opt-in. The host supplies the database. No access to live v21 keys.
import {meetingSpeech} from './meeting-speech.mjs'
import * as P from './path.mjs'
import * as Live from '../live/combat.mjs'
import * as Opening from './opening-rewards.mjs'
import * as Progress from './progression.mjs'
import * as Inbox from './inbox-opening.mjs'
import * as Room from './first-kitchen.mjs'
import * as Dashboard from './dashboard-path.mjs'
import * as Query from './query-opening.mjs'
import * as Sas from './sas-opening.mjs'
import {limits} from '../../docs/simulations/b3-abilities.mjs'
import {cards} from '../../docs/simulations/b2-cards.mjs'
import {ledger5} from '../../docs/content/meta-progression/ledger5.mjs'
import {opening4} from '../../docs/content/meta-progression/opening4.mjs'
import {channels6} from '../../docs/content/meta-progression/content6.mjs'
import * as Source from '../../docs/content/kitchen-story/source5.mjs'
import * as Flow from '../../docs/content/kitchen-story/flow5.mjs'
import * as Journal from '../../docs/content/kitchen-story/journal5.mjs'
import {acknowledge,firewallReady} from '../../docs/content/kitchen-story/meeting6.mjs'
import {offers} from '../../docs/content/kitchen-story/reward6.mjs'
import {departure} from '../../docs/content/kitchen-story/room5.mjs'

const deps={P,Live,Opening,Progress,Inbox,Room,Dashboard,Query,Sas}
export function storySlots({BD,Session}={}){
 const channels=meetingSpeech(channels6({...deps,limits,Source,Flow,BD,Session,
  Journal:{...Journal,answer:acknowledge}}),P,Flow,BD,Session)
 const entry=opening4(deps,channels),api=ledger5(deps,channels)
 const advance=(db,cmd,a)=>entry.step(db,cmd,a,a.type==='inbox'?channels.bind(cmd):undefined)
 const answer=(db,cmd,op,cursor)=>channels.interact(db,cmd,api.codecs,op,cursor)
 function inspect(root,slot){
  const s=root.slots[slot-1]?.current
  if(!s)return null
  const p=api.restore(s,root.revision),d=s.dialogue
  const book=d?.version===6&&!d.suspended&&d.book.phase===p.phase?d.book:null
  const x=book&&Journal.nextText(book,{optional:true})
  const cursor=x?{run:s.run,seq:d.seq,id:x.id,status:x.status,at:x.at}:null
  return structuredClone({revision:root.revision,run:s.run,phase:p.phase,cursor,
   text:x?Flow.dispatch(book,{optional:true}):null,
   rewards:book?offers(P,cards,p,book):[],next:book?firewallReady(P,p,book):null})
 }
 async function step(db,cmd,action){
  const root=await db.read(),row=root.slots[cmd.slot-1]
  // Ledger checks duplicate receipts before revision, preserving a lost response.
  if(row?.current?.run===cmd.run&&root.revision===cmd.expected&&!row.receipts.some(r=>r.id===cmd.id)){
   const d=row.current.dialogue
   if(d?.version===6&&!d.suspended){
    const b=d.book,x=Journal.nextText(b)
    if(x?.kind==='story'||x?.kind==='conversation'||x&&action[0]==='commitMeetingReward')throw Error('TEXT_PENDING')
    if(action[0]==='confirmMeeting'&&!departure(b))throw Error('KITCHEN_PENDING')
   }
  }
  return api.step(db,cmd,action)
 }
 return {...api,create:entry.create,advance,inspect,answer,step}
}
