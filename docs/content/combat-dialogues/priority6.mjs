// Host supplies the confirmed decision from KS60 or a B07 scene/lesson lock.
// Thread the returned lock through the same window, including after a dismissal.
export function routeVoice(voice,r,context,previous=null){
 if(!r?.confirmed||r.source!=='commit'||!context||context.confirmed!==true||
    typeof context.window!=='string'||!context.window.trim()||
    !Number.isSafeInteger(context.revision)||context.revision<1||
    previous&&previous.revision>=context.revision)return null
 const {window,revision,owner,paused,rescue,mandatory,film,resumed}=context
 const higher=paused||resumed?'pause':film||rescue?'story':mandatory?'lesson':owner
 const used=previous?.window===window&&previous.owner!=='quiet'
 const block=!!used||higher!=='quiet'
 const a=voice.accept(r,block)
 if(!a)return null
 const winner=used?previous.owner:block?(higher||'reserved'):a.count?'BD':'quiet'
 return {a,lock:{window,revision,owner:winner}}
}
