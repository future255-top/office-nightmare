import {isDeepStrictEqual as same} from 'node:util'
import {kitchenStop} from './b7-model-kitchen.mjs'
import {settleHallucination} from './b7-hallucination-retry.mjs'

export const rules='B7.8g/third-kitchen/model/1'

export function prepareThirdKitchen(hallucination){
 return kitchenStop(settleHallucination(hallucination),9)
}

export function replayThirdKitchen(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['choice','hallucination','rules','team']))
  throw Error('Neplatný záznam tretej kuchynky')
 return prepareThirdKitchen(record.hallucination).confirm(record.team,record.choice)
}
