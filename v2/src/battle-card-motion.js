/** DOM animation stays within the fixed tray, without permanently changing
 * the layout or the underlying card content. */
export function animateTray(spec,signal,hand,resources,{reduced=false}={}){
  if(reduced||signal.aborted||!spec.duration||!['discard','draw'].includes(spec.kind))return Promise.resolve();
  const ids=new Set(spec.cardIds),cards=[...hand.querySelectorAll('[data-card-id]')].filter(e=>ids.has(e.dataset.cardId));
  const origin=resources.getBoundingClientRect();
  const animations=cards.map((el,i)=>{
    const rect=el.getBoundingClientRect(),dx=origin.left+origin.width/2-(rect.left+rect.width/2);
    const away={transform:'translateX('+dx+'px) scale(.5)',opacity:0},home={transform:'translateX(0) scale(1)',opacity:1};
    return el.animate(spec.kind==='draw'?[away,home]:[home,away],{duration:spec.kind==='draw'?250:180,delay:spec.kind==='draw'?i*35:0,easing:'ease-out',fill:'both'});
  });
  const cancel=()=>{for(const a of animations)a.cancel();};
  signal.addEventListener('abort',cancel,{once:true});if(signal.aborted)cancel();
  return Promise.allSettled(animations.map(a=>a.finished)).finally(()=>{signal.removeEventListener('abort',cancel);cancel();});
}
