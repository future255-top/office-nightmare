// Build-time filter on the original art. Leave alpha, very dark areas,
// transparent gutters, HUD type and additive light maps alone.
export function detail(image,amount=.79){
 const g=image.getContext('2d'),{width:w,height:h}=image
 const frame=g.getImageData(0,0,w,h),v=frame.data,source=v.slice()
 const lum=new Float32Array(w*h)
 for(let i=0,k=0;i<lum.length;i++,k+=4)lum[i]=source[k]*.23+source[k+1]*.67+source[k+2]*.1
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x,k=i*4
  if(v[k+3]<249)continue
  let d=0
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
   const j=i+a*w+b
   if(source[j*4+3]>247)d+=(lum[i]-lum[j])*(a&&b?1:2)
  }
  if(Math.abs(d)<20)continue
  const lift=Math.max(-17,Math.min(18,amount*d/12))
  for(let c=0;c<3;c++)v[k+c]+=lift
 }
 g.putImageData(frame,0,0)
}

// Draw one field underneath the hand, counters and the end-turn button.
// Preserve the approved hand-painted rims, stars and additive amber light.
// Composite once, before WebP encoding. No runtime readbacks.
export function unifiedTray(g,make,backdrop){
 const {width:w,height:h}=g.canvas
 const mood=make(w,h).getContext('2d')
 backdrop(mood,7,0,'whole')
 const {data:base}=mood.getImageData(0,712,w,207)
 const original=g.getImageData(0,712,w,207),v=original.data
 const smooth=u=>{const t=Math.min(1,Math.max(0,u));return t*t*(3-2*t)}
 for(let y=0;y<207;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4
  if(x<=Math.max(12,61-Math.min(y,206-y))||x>=w-Math.max(12,61-Math.min(y,206-y)))continue
  let keep=0
  if(x<278){
   const dx=Math.abs(x-176)-78
   const dy=Math.min(...[39,102,165].map(t=>Math.abs(t-y)))-21
   keep=1-smooth((Math.max(dx,dy,dx+dy-1)-3)/10)
   keep=Math.max(keep,smooth((v[i+1]-39)/30))
  }else if(x>=1375){
   const dx=Math.abs(x-1496)-92,dy=Math.abs(y-99)-43
   keep=Math.max(smooth((v[i]-13)/60),1-smooth((Math.max(dx,dy,dx+dy+8)-6)/11))
  }
  for(let k=0;k<3;k++)v[i+k]=base[i+k]*(1-keep)+v[i+k]*keep
 }
 g.putImageData(original,0,712)
}
