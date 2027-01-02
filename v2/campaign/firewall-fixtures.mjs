import * as p from './path.mjs'
import {secondRoom} from './meeting-fixtures.mjs'
import {meetingLines} from './meeting-lines.mjs'

export function seventhWin(i,branch='B'){
 const {db,room}=secondRoom(i),{team,line}=meetingLines[i]
 const chosen=p.commitKitchen(db,room,['team',team,{}])
 let win=p.confirmMeeting(db,chosen)
 for(const move of line)win=p.commitMeeting(db,win,move)
 const offers=p.meetingRewards(win)
 const offer=offers.find(c=>c.branch===branch&&(i!==1||c.key==='h'))
 const done=p.commitMeetingReward(db,win,offer)
 if(!done)throw Error('Chýba siedma odmena')
 return {db,win,done,offer}
}
