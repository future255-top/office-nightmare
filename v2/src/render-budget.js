/** Rendering policy shared by battle and calibration. CSS layout and game
 * logic are independent from the WebGL drawing buffer. */
export const RENDER_LIMITS=Object.freeze({
  desktopPixels:1200000,mobilePixels:600000,maxDpr:1.75,
  targetDrawCalls:100,targetTriangles:150000,
  scales:Object.freeze([1,.85,.72,.6]),window:24,slowMs:26,fastMs:18.5,fastWindows:3
});
export function createRenderBudget(){
  let width=1,height=1,dpr=1,mobile=false,level=0,last=null,samples=[],fast=0,frameMs=null;
  function resetTiming(){last=null;samples=[];fast=0;frameMs=null;}
  function configure({width:w,height:h,dpr:ratio=1,mobile:touch=false}){
    if(!Number.isFinite(w)||!Number.isFinite(h)||w<=0||h<=0)return false;
    const nextDpr=Number.isFinite(ratio)&&ratio>0?ratio:1;
    const changed=width!==w||height!==h||dpr!==nextDpr||mobile!==!!touch;
    width=w;height=h;dpr=nextDpr;mobile=!!touch;if(changed)resetTiming();return changed;
  }
  function resolution(){
    const cap=mobile?RENDER_LIMITS.mobilePixels:RENDER_LIMITS.desktopPixels;
    const ratio=Math.min(dpr,RENDER_LIMITS.maxDpr,Math.sqrt(cap/(width*height)))*RENDER_LIMITS.scales[level];
    return {width,height,ratio,pixelCap:cap,level,scale:RENDER_LIMITS.scales[level],frameMs};
  }
  function observe(ms){
    if(!Number.isFinite(ms))return false;
    if(last===null){last=ms;return false;}
    const dt=ms-last;last=ms;if(dt<=0)return false;
    samples.push(Math.min(100,dt));
    if(samples.length<RENDER_LIMITS.window)return false;
    frameMs=samples.reduce((sum,n)=>sum+n,0)/samples.length;samples=[];
    if(frameMs>RENDER_LIMITS.slowMs){fast=0;if(level<RENDER_LIMITS.scales.length-1){level++;return true;}}
    else if(frameMs<RENDER_LIMITS.fastMs){if(++fast>=RENDER_LIMITS.fastWindows){fast=0;if(level>0){level--;return true;}}}
    else fast=0;
    return false;
  }
  return {configure,resolution,observe,resetTiming};
}
export function configureViewportBudget(budget,viewport){
  const {width,height}=viewport.getBoundingClientRect();
  const mobile=window.matchMedia('(pointer: coarse)').matches||window.matchMedia('(max-width: 900px)').matches;
  return budget.configure({width,height,dpr:window.devicePixelRatio||1,mobile});
}
export function resizeDrawingBuffer(renderer,budget,canvas){
  const {width,height,ratio}=budget.resolution();
  if(canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio)||renderer.getPixelRatio()!==ratio)
    renderer.setDrawingBufferSize(width,height,ratio);
}
export function createRenderTelemetry({viewport,renderer,canvas,budget}){
  let frames=0,last=0;
  function publish(mode,{drawn=false,force=false,now=performance.now()}={}){
    if(drawn)frames++;
    if(!force&&now-last<500)return;
    last=now;const b=budget.resolution(),r=renderer.info.render,m=renderer.info.memory;
    viewport.dataset.perf=JSON.stringify({
      mode,frames,level:b.level,scale:b.scale,ratio:+b.ratio.toFixed(3),
      pixels:canvas.width*canvas.height,pixelCap:b.pixelCap,frameMs:b.frameMs===null?null:+b.frameMs.toFixed(1),
      calls:r.calls,triangles:r.triangles,geometries:m.geometries,textures:m.textures,
      overBudget:r.calls>RENDER_LIMITS.targetDrawCalls||r.triangles>RENDER_LIMITS.targetTriangles
    });
  }
  return {publish};
}
