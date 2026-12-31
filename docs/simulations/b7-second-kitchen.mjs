import {isDeepStrictEqual as same} from 'node:util'
import {kitchenStop} from './b7-model-kitchen.mjs'
import {settleSas} from './b7-sas-retry.mjs'

export const rules='B7.5g/second-kitchen/model/1'

export function prepareSecondKitchen(sas){
 return kitchenStop(settleSas(sas),6)
}

export function replaySecondKitchen(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['choice','rules','sas','team']))
  throw Error('Neplatný záznam druhej kuchynky')
 return prepareSecondKitchen(record.sas).confirm(record.team,record.choice)
}
