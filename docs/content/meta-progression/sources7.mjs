import {deps,external,engine} from './sources5.mjs'
import {story7} from './host7.mjs'
const ks=f=>external('ON_KS','docs/content/kitchen-story/'+f+'.mjs')
const bd=f=>external('ON_BD','docs/content/combat-dialogues/'+f+'.mjs')
export const Journal=await ks('journal5')
export const opt={Journal,Source:await ks('source5'),Flow:await ks('flow5'),Meeting:await ks('meeting6'),
 Reward:await ks('reward6'),RoomStory:await ks('room5'),BD:await bd('encounter5'),
 Session:await bd('session5'),meetingVoice:await bd('priority6'),recipes:(await engine('live/combo-data')).default,
 limits:(await external('ON_ENGINE','docs/simulations/b3-abilities.mjs')).limits,
 cards:(await external('ON_ENGINE','docs/simulations/b2-cards.mjs')).cards,
 onContentError:e=>{throw e}}
export const make=(options=opt)=>story7(deps,options)
