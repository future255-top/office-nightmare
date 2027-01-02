import {isDeepStrictEqual as same} from 'node:util'
import {meetingActions} from './b7-meeting-actions.mjs'
import * as model from './b4/meeting.mjs'
import {startMeeting} from './b7-meeting-entry.mjs'

export const rules='B7.6b/meeting-cards/model/1'
export const cycleRules='B7.6c/meeting-cycle/model/1'
export const fightRules='B7.6d/meeting-fight/model/1'
export const {intent:meetingIntent,moves:meetingMoves,card:stepMeetingCard,step:stepMeetingFight}=meetingActions()

export function meetingBattle({first,deck}){
 return {...structuredClone(first),deck:structuredClone(deck),previousHero:null,previousDirect:0}
}
export function stepMeetingCycle(s,move){
 if(s.heroes.turn>model.meeting.cycle.length)throw Error('Úvodný cyklus sa už skončil')
 return stepMeetingFight(s,move)
}
export function replayMeeting(record){
 if(![rules,cycleRules,fightRules].includes(record?.rules)||!Array.isArray(record.moves)||
    !same(Object.keys(record).sort(),['entry','moves','rules']))throw Error('Neplatný záznam porady')
 const step=record.rules===fightRules?stepMeetingFight:record.rules===cycleRules?stepMeetingCycle:stepMeetingCard
 const initial=meetingBattle(startMeeting(record.entry)),steps=[]
 let final=initial
 for(const move of record.moves){
  const turn=step(final,move)
  steps.push(turn)
  final=turn.state
 }
 return {initial,steps,final}
}
