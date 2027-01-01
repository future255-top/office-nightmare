import {loading} from './loading-guide.mjs'

// Persist both texts and the updated history in the same revision.
export function openTips(api,bank,c,previous,random){
 const state=loading(api,bank,c,previous,random)
 if(state.texts.length!==2||!state.texts.every((t,i)=>bank[i].some(x=>x.text===t)&&state.history[i].at(-1)===t))throw Error('tip state')
 if(state===previous)return state
 return {...state,ready:false,closed:false}
}
export function loadingEvent(state,event){
 if(event.screen!==state.screen||event.run!==state.run||state.closed)return state
 if(event.type==='ready')return {...state,ready:true}
 if(event.type==='button'&&event.label==='Pokračovať'&&state.ready)return {...state,closed:true}
 return state
}
export function tipView(s){
 if(s.closed)return null
 return {items:s.titles.map((title,i)=>({title,text:s.texts[i]})),button:'Pokračovať',enabled:s.ready}
}
