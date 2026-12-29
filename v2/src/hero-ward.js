/** Faceted magic buckler, inspired by the original game's Aegis artwork and
 * the R5 menu. The spell occupies space toward the boss, not a blue cage over
 * the hero. Persistent plates are rendered BEHIND the hero silhouette. */
const clamp=t=>Math.max(0,Math.min(1,t));
function outline(ctx,pts){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
export function drawHeroWard(ctx,{W,H,x,y,h,strength=1,scale=1,impact=0}){
  if(h<=0||strength<=0||scale<=0)return;
  // Side heroes carry the barrier toward the centre; centre hero shows it
  // just to the right of their silhouette so the torso stays visible.
  const side=x>W*.60?-1:1,alpha=clamp(strength),flash=clamp(impact);
  const cx=x+side*h*.40,cy=y-h*.64,s=h*scale;
  ctx.save();ctx.translate(cx,cy);ctx.scale(side,1);ctx.rotate(-.16);
  const pts=[[0,-s*.44],[s*.31,-s*.25],[s*.27,s*.07],[s*.13,s*.29],[0,s*.40],[-s*.16,s*.24],[-s*.26,.02*s],[-s*.29,-s*.24]];
  const center=[s*.035,-s*.045];
  ctx.lineJoin='round';ctx.lineCap='round';ctx.globalAlpha=alpha;
  // Broad glass gradients, not white/blue opacity across the character.
  const face=ctx.createLinearGradient(-s*.29,-s*.4,s*.31,s*.36);
  face.addColorStop(0,'rgba(118,222,255,.25)');face.addColorStop(.28,'rgba(39,112,189,.39)');face.addColorStop(.65,'rgba(13,52,103,.13)');face.addColorStop(1,'rgba(89,213,255,.31)');
  outline(ctx,pts);ctx.fillStyle=face;ctx.fill();
  for(let i=0;i<pts.length;i++){
    const next=pts[(i+1)%pts.length];outline(ctx,[center,pts[i],next]);
    ctx.fillStyle=['#a2ebff21','#1e81dc35','#8bd7ff0d','#5fcbf02b'][i%4];ctx.fill();
  }
  // A sparse set of facets reinforces the polygon art direction.
  ctx.lineWidth=Math.max(.65,s*.004);ctx.strokeStyle='#9fddff55';
  for(const i of [0,2,4,6]){ctx.beginPath();ctx.moveTo(...center);ctx.lineTo(...pts[i]);ctx.stroke();}
  ctx.shadowColor='#36a9fc';ctx.shadowBlur=s*(.038+flash*.06);ctx.strokeStyle=flash?'#dcfaff':'#74c7ff';ctx.lineWidth=Math.max(1.15,s*.011);outline(ctx,pts);ctx.stroke();
  ctx.shadowBlur=0;ctx.strokeStyle='#d5efffbb';ctx.lineWidth=Math.max(.6,s*.0035);outline(ctx,pts.map(([a,b])=>[a*.9,b*.9]));ctx.stroke();
  // Edge highlights separated from the soft fill; no full-body wire lattice.
  ctx.strokeStyle='#e3faff';ctx.lineWidth=Math.max(.6,s*.006);ctx.beginPath();ctx.moveTo(...pts[7]);ctx.lineTo(...pts[0]);ctx.lineTo(...pts[1]);ctx.stroke();
  ctx.strokeStyle='#83d8ff';ctx.beginPath();ctx.moveTo(...pts[2]);ctx.lineTo(...pts[3]);ctx.lineTo(...pts[4]);ctx.stroke();
  if(flash>0){ctx.globalAlpha=alpha*flash;ctx.shadowColor='#6be9ff';ctx.shadowBlur=s*.09;ctx.fillStyle='#ddfaff';ctx.beginPath();ctx.arc(s*.30,-s*.25,s*.024,0,Math.PI*2);ctx.fill();}
  ctx.restore();
}
