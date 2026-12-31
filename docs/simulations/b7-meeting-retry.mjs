import {kitchenAttempts} from './b7-kitchen-retry.mjs'
import {meetingOpening,startMeeting} from './b7-meeting-entry.mjs'
import {meetingBattle,stepMeetingFight} from './b7-meeting.mjs'

export const rules='B7.6e/meeting-attempts/model/1'

const {read,settle,choices,preview}=kitchenAttempts({rules,startEntry:startMeeting,
 battle:meetingBattle,openingFor:meetingOpening,advance:stepMeetingFight})
export {read as replayMeetingAttempts,settle as settleMeeting,
 choices as meetingChoicesAfterLoss,preview as previewMeetingChange}
