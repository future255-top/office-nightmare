// The only eager import needed by the host. Call after the game transaction.
export async function connectDialogue7(config,load=()=>Promise.all([import('./receipt7.mjs'),import('./session7.mjs')])){
 try{
  if(config?.enabled!==true)return null
  const [{readBattle7},{session7}]=await load()
  const v=session7(config)
  return {
   committed(path,storage,input,window){
    try{
     if(input?.source!=='commit'||input.stage!==config.stage)return null
     const receipt=readBattle7(path,storage,input)
     return receipt?v.accept(receipt,window):null
    }catch{v.skip();return null}
   },
   next:window=>v.next(window),skip:()=>v.skip(),
   setMuted:value=>v.setMuted(value),save:()=>v.save()
  }
 }catch{return null}
}
