// Choose which refresh to paint, never advance a skipped callback. Visual
// quality is hysteretic. A single screenshot must not change the preset.
export function pacing(){
 let due=0,rate=0,debt=0,healthy=0,eco=false,assist=0
 function reset(fresh=false){
  due=rate=debt=healthy=assist=0
  if(fresh)eco=false
 }
 function ready(stamp,active,delayed=false){
  // If the display stops sending refresh callbacks, the first missed
  // deadline arms 30 Hz. Give the panel control back after four good ticks.
  if(delayed){assist=4;due=stamp}
  const hz=active&&!eco&&!assist?60:30
  if(rate!==hz||stamp-due>90){rate=hz;due=stamp}
  if(stamp+1.6<due)return false
  if(!delayed&&assist)assist--
  const step=1000/hz
  due+=step
  if(due<stamp+1.6)due=stamp+step
  return true
 }
 function observe(dt,cost,active){
  if(!dt||dt>200)return
  if(!eco){
   const missed=active?dt>24:dt>45
   debt=Math.max(0,debt+(missed||cost>(active?18:28)?2:-1))
   if(debt>=14){eco=true;healthy=debt=0}
  }else{
   if(dt<=39&&cost<12)healthy+=dt
   else healthy=Math.max(0,healthy-320)
   if(healthy>5000){eco=false;healthy=debt=0}
  }
 }
 // Discard the unobserved part of an OS interruption. Keep the actual gap
 // in the FPS report and never run a burst of catch-up steps after resume.
 function elapsed(dt){
  if(dt>200){reset();return 1/30}
  return Math.min(135,dt)/1000
 }
 return {get eco(){return eco},get timeout(){return assist?1000/30:55},ready,observe,elapsed,reset}
}
