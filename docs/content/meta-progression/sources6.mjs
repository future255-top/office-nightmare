import {external,deps} from './sources5.mjs'
import {channels6} from './content6.mjs'
import {ledger5} from './ledger5.mjs'
import {opening4} from './opening4.mjs'
const ks=f=>external('ON_KS','docs/content/kitchen-story/'+f+'5.mjs')
const bd=f=>external('ON_BD','docs/content/combat-dialogues/'+f+'5.mjs')
export const Journal=await ks('journal'), Flow=await ks('flow')
const {limits}=await external('ON_ENGINE','docs/simulations/b3-abilities.mjs')
export const channels=channels6({...deps,limits,Source:await ks('source'),Journal,Flow,
 BD:await bd('encounter'),Session:await bd('session')})
export const api=ledger5(deps,channels),entry=opening4(deps,channels)
