import {terminal} from './journal5.mjs'
import {wholeTeam} from './meeting6.mjs'

// MP79 may supply the KS72 journal. Project a copy before publication, never change the receipt.
export function settle7(path,p,book){
 if(!book||book.phase!==p.phase||book.campaign!==p.campaignNo||!['free7','meetingDone'].includes(p.phase)||
    !wholeTeam(book.rescued,book.present)||book.rescued.join()!==p.rescued.map(x=>x.toLowerCase()).join()||
    !path.ready(p))return null
 const s=structuredClone(book)
 // KS72 creates optional room fields with undefined. Keep an explicit reset on JSON round trips.
 if(s.anchor)for(const key of ['heard','mute','changed'])s.anchor[key]??=null
 const replay=p.secondKitchen.events.some(e=>e[0]==='return')&&s.profile.archive.includes('ALL-07')
 if(replay){
  for(const id of ['11b','FREE-'+s.rescued[6],'ALL-07']){
   if(!s.profile.archive.includes(id))continue
   s.pending=s.pending.filter(t=>t.id!==id)
   if(!terminal(s,id))s.done[id]=s.profile.read.includes(id)?'read':'skipped'
   if(!s.known.includes(id))s.known.push(id)
  }
 }
 const notice=p.phase==='meetingDone'&&terminal(s,'ALL-07')&&path.auditorNotice(p)
 return {book:s,replay,notice:notice?.stage===9&&notice.required==='hex'?
  'Na audit bude musieť ísť Hex. Ďalších dvoch vyberieš po súboji pri bráne.':null}
}
