import {current} from './story-flow.mjs'
import {view} from './kitchen.mjs'
import {bridges} from './bridges.mjs'
import {allowed} from './learning-map.mjs'

const locations={
 select:['party','deck','passive','passiveHelp','bench','swap'],
 fight:['passive','trigger','delay','once','discard','draw','area','down','hp'],
 stop:['heal','wound','rescue','reward','upgrade'],
 kitchen:['kitchen','revive','pan','leave','object','personal','ambient','difficulty','lowest','respec','reserveUp']
}
// Use KS20 and C2 as authoritative owners. Never replace an active line.
export function checkpointTopics(story,kitchen,id,{returnPreview=null}={}){
  const cut=current(story)
  const result={blocked:true,observed:[],mastered:[],mistakes:{}}
  if(cut.mode==='scene'||cut.decisions.length)return result
  const visit=bridges.find(x=>x.win===cut.stage)
  if(id==='rollback'){
    if(kitchen?.id!==story.id||kitchen.phase!=='outside'||!returnPreview?.lost?.trim()||
      !kitchen.visit||returnPreview.visit!==kitchen.visit||returnPreview.revision!==kitchen.history.length)return result
    return {...result,blocked:false,observed:['rollback']}
  }
  if(!locations[cut.mode]?.includes(id))return result
  const won=['stop','kitchen'].includes(cut.mode)
  if(!allowed(id,{stage:cut.stage,wins:cut.stage-Number(!won)}))return result
  if(cut.mode==='kitchen'){
    if(!kitchen||kitchen.id!==story.id||kitchen.visit!==visit?.visit||
       kitchen.rescued.join()!==story.rescued.join())return result
    const v=view(kitchen)
    if(!v.manage||v.panel||v.active)return result
    if(id==='personal'&&!v.chapters.length||id==='respec'&&!v.branches.length||
       id==='reserveUp'&&!kitchen.bonuses.some(x=>x.win===cut.stage))return result
  }
  return {...result,blocked:false,observed:[id]}
}
