import {offer} from './b4/hallucination.mjs'
import {hallucinationIntent as intent,stepHallucinationFight as advance,
 hallucinationMoves as moves,hallucinationCost as cost} from './b7-hallucination.mjs'
import {comparisons} from './b7-model-turn.mjs'

const regular=comparisons({advance,intent,moves,cost,
 details:ready=>({learned:ready.opening?.learned.slice()??[],paid:ready.opening?.paid??false})
})

// No implicit skip or answer key. Confirm the puzzle before projecting a cast.
export function compareHallucination(s){
 if(intent(s)?.pending)return {puzzle:offer(s.opening),baseline:null,choices:[]}
 if(!intent(s))return {puzzle:null,baseline:null,choices:[]}
 return {puzzle:null,...regular.compare(s)}
}
export function forecastHallucination(s,move){
 if(intent(s)?.pending)throw Error('Najprv potvrď výber odrazov')
 return regular.forecast(s,move)
}
