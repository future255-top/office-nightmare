// First kitchen. B5 owns both treatment and upgrades. A saved decision
// carries the Inbox history, never a second copy of HP, prices or cards.
import {isDeepStrictEqual as same} from 'node:util'
import {kitchenStop} from './b7-model-kitchen.mjs'
import {settleInbox} from './b7-inbox-retry.mjs'

export const rules='B7.2g/first-kitchen/model/1'

export function prepareKitchen(inbox){
 return kitchenStop(settleInbox(inbox),3)
}

export function replayKitchen(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['choice','inbox','rules','team']))
  throw Error('Neplatný záznam prvej kuchynky')
 return prepareKitchen(record.inbox).confirm(record.team,record.choice)
}
