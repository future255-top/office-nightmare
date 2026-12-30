// Startup is independent of audio unlock, autoplay and animation timing.
export function within(promise,ms,message){
 let timer
 const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(message)),ms)})
 return Promise.race([promise,deadline]).finally(()=>clearTimeout(timer))
}

import {plateSheet} from './plates.mjs'
import {glowSheet} from './ambient.mjs'
import {sheet} from './fire-plates.mjs'
export const bossFiles={keeper:'keeper16.webp',room:'room16.webp',
 down0:'aegis-fallen.webp',down1:'chronos-fallen.webp',down2:'ember-fallen.webp',down3:'elixir-fallen.webp'}
export async function fullBoard(frames=false,load=battleImages,ctor=Image){
 if(frames)return load(ctor,{...artwork.images,room:bossFiles.room,keeper:bossFiles.keeper})
 const {arena,elixir,keeper,...files}={...artwork.canvas,...bossFiles}
 // Loss of an optional sheet must never cost us the entire live renderer.
 const [art,parts,lights,atlas]=await Promise.all([
  load(ctor,files),
  load(ctor,{fire:sheet},4500).catch(()=>null),
  load(ctor,{glows:glowSheet},4500).catch(()=>null),
  load(ctor,{tiles:plateSheet},4500).catch(()=>load(ctor,{arena,elixir,keeper}))
 ])
 art.down=[art.down0,art.down1,art.down2,art.down3]
 Object.assign(art,parts,lights,atlas)
 return art
}
// The menu/prologue and the first visible frame share one decode. Do not
// retain a failed speculative load or turn it into a launch-time error.
export function boardReserve(load=fullBoard){
 let pending
 function get(){
  if(!pending)pending=load().catch(error=>{pending=null;throw error})
  return pending
 }
 return {get,prepare:()=>get().catch(()=>null)}
}
export const artwork={
 canvas:{office:'office.webp',arena:'arena.webp',elixir:'elixir.webp',floor:'floor-19.webp',rig:'rig-19.png',cards:'cards-19.webp',victory:'victory.webp',ulti:'ulti.webp'},
 images:{floor:'floor-image-19.webp',figures:'figures-19.webp',cards:'deck-15.webp',victory:'victory.webp'}
}
export async function battleImages(ImageCtor=Image,files=artwork.canvas,timeout=15000){
 const images={}
 await Promise.all(Object.entries(files).map(async ([name,file])=>{
  const img=new ImageCtor()
  try{
   await within(new Promise((resolve,reject)=>{
    img.onload=resolve;img.onerror=reject
    img.src='./combat14/'+file
   }),timeout,'timeout')
   if(!img.naturalWidth||!img.naturalHeight)throw Error('empty')
   // onload can precede pixel decoding. Move this work out of the first
   // attack, but keep WebViews with absent/rejecting decode() usable.
   if((files===artwork.canvas||files.rig||files.keeper||files.fire||files.glows||files.tiles)&&img.decode)try{await within(img.decode(),800,'decode')}catch{}
   images[name]=img
  }catch{
   img.removeAttribute('src')
   throw Error('Nepodarilo sa načítať grafiku ('+file+'). Skontroluj pripojenie.')
  }finally{img.onerror=img.onload=null}
 }))
 return images
}

// The prologue calls us from its own frame. Hand off once, on the host's queue,
// so no loading, resizing or drawing runs inside an iframe being destroyed.
export function exitStory(cleanup,next,fail,schedule=cb=>window.setTimeout(cb,0)){
 let leaving=false
 return fight=>{
  if(leaving)return
  leaving=true
  schedule(()=>{
   try{cleanup();next(fight)}catch(e){fail(e)}
  })
 }
}

export function checkFrame(g,rows=[.25,.5,.88]){
 if(g.isContextLost?.())throw Error('Prehliadač prerušil vykresľovanie.')
 const {width:w,height:h}=g.canvas
 for(const y of rows){
  const data=g.getImageData(Math.floor(w*.4),Math.floor(h*y),Math.floor(w*.2),1).data
  for(let i=0;i<data.length;i+=4)if(data[i+3]&&Math.max(data[i],data[i+1],data[i+2])>48)return
 }
 throw Error('Bojisko sa nevykreslilo.')
}

// A static ground, live actors and independent type. Keep the buffered path
// available for phones which fail the first frame or lose a drawing surface.
export function initialMode(query){
 if(query.has('basic'))return 'frames'
 return query.has('direct')?'direct':query.has('buffer')?'buffer':'layered'
}
export const nextMode=mode=>mode==='layered'?'buffer':mode==='buffer'?'transfer':mode==='transfer'?'direct':'frames'
export async function presentWithFallback(mode,attempt,discard){
 for(;;){
  try{await attempt(mode);return mode}
  catch(e){
   if(mode==='frames')throw e
   discard(e,mode)
   mode=nextMode(mode)
  }
 }
}
