import {cardCost,limits} from './b3-abilities.mjs'
import {meetingMoves,meetingIntent,stepMeetingFight} from './b7-meeting.mjs'
import {comparisons} from './b7-model-turn.mjs'

const {forecast,compare}=comparisons({
 advance:stepMeetingFight,intent:meetingIntent,moves:meetingMoves,
 cost:(s,key)=>key.startsWith('!')?limits.cost:cardCost(s.heroes,key),
 details:(ready,after,r,first)=>({
  speaker:first.speaker??null,
  spoke:ready.opening?.spoke.slice()??null,
  nextBonus:after.opening?.discussionBonus??null
 })
})
export {forecast as forecastMeeting,compare as compareMeeting}
