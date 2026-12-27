/** DOM animation stays within the fixed tray, without permanently changing
 * the layout or the underlying card content. Abort never relies on a browser
 * animation's finished promise resolving, even after a broken cancel(). */
export async function animateTray(spec,signal,hand,anchor,{reduced=false}={}){
  if(reduced||signal.aborted||!spec.duration||!['discard','draw'].includes(spec.kind))return;
  const ids=new Set(spec.cardIds),cards=[...hand.querySelectorAll('[data-card-id]')].filter(e=>ids.has(e.dataset.cardId));
  const origin=anchor.getBoundingClientRect(),animations=[],completions=[];
  let release;
  const aborted=new Promise(resolve=>{release=resolve;});
  let cleaned=false;
  const cancel=()=>{
    if(cleaned)return;cleaned=true;
    for(const a of animations)try{a.cancel();}catch{}
    release();
  };
  signal.addEventListener('abort',cancel,{once:true});
  try{
    for(const [i,el] of cards.entries()){
      if(signal.aborted)break;
      const rect=el.getBoundingClientRect(),dx=origin.left+origin.width/2-(rect.left+rect.width/2),dy=origin.top+origin.height/2-(rect.top+rect.height/2);
      const away={transform:'translate('+dx+'px,'+dy+'px) scale(.5)',opacity:0};
      const mid={transform:'translate('+dx*.45+'px,'+(dy*.45-Math.min(12,rect.height*.1))+'px) scale(.82)',opacity:.75};
      const home={transform:'translate(0,0) scale(1)',opacity:1};
      const a=el.animate(spec.kind==='draw'?[away,mid,home]:[home,mid,away],{duration:spec.kind==='draw'?250:180,delay:spec.kind==='draw'?i*35:0,easing:'ease-out',fill:'both'});
      animations.push(a);
      // Attach rejection handlers immediately, including when a later creation fails.
      completions.push(Promise.resolve(a.finished).catch(()=>{}));
    }
    if(signal.aborted)cancel();
    await Promise.race([Promise.all(completions),aborted]);
  }finally{signal.removeEventListener('abort',cancel);cancel();}
}
