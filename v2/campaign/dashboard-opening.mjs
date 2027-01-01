import {dashboard,start} from '../../docs/simulations/b4/dashboard.mjs'
import {dashboardRules} from '../live/dashboard-rules.mjs'
import {readRoom,validKitchen} from './first-kitchen.mjs'
import {validInboxPath} from './inbox-path.mjs'
import {encounterDeal} from './encounter-deal.mjs'

export function dashboardFirst(state,difficulty,seed){
 const m=dashboardRules(difficulty,seed)
 const battle=m.announce(state)
 return {battle,announcement:m.intent(battle)}
}

export function dashboardEntry(p){
 if(p?.phase!=='dashboardOpening'||!validInboxPath(p)||!validKitchen(p))return null
 const {battle,announcement}=dashboardAttempt(p,readRoom(p),0,'none')
 return {battle,announcement}
}

export function dashboardAttempt(p,loadout,attempt,choice){
 // A retry starts at kitchen health. Never consume a benefit for zero HP.
 if(choice==='hp')throw Error('Zostava už má plné zdravie')
 const {crystals,ward}=start(loadout.team.map(id=>p.pool[loadout.roster.indexOf(id)].hp))
 const {state,seed,aid}=encounterDeal(p,loadout,{stage:4,maximum:dashboard.maxHp,ward,attempt,choice})
 state.opening.crystals=crystals
 return {...dashboardFirst(state,p.difficulty,seed),seed,aid}
}
