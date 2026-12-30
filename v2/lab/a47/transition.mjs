// The combat rules already decided the turn. All curves are absolute
// seconds from a single presentation cue, including a skipped first frame.
import {S,W,N,arc,stroke,path,glint,aura,tau,sin,cos,rgb} from '../../../docs/simulations/a37-jewels.mjs'
export const transformTime=1.62,defeatTime=2.86
const ruby='255,24,7'
export function phase(t){
 const heat=S(t,.28,.84),spin=S(t,.03,.87)
 const load=W(t,0,.4,.45,.73),snap=W(t,.45,.71,.83,1.31)
 return {heat,spin,lean:-.096*load+.054*snap,pitch:.106*load-.117*snap,
  open:.34*load-.33*snap,swing:-.19*load+.16*snap,y:8*load-6*snap,
  light:1-.79*load,burst:W(t,.41,.724,.761,1.15)}
}
export function defeat(t,hot){
 const flinch=W(t,0,.136,.17,.434),slump=S(t,.277,1.264)
 const weight=W(t,.74,1.18,1.23,1.54)
 return {heat:Number(hot)*(1-S(t,.19,1.37)),spin:-S(t,0,.59)*.66,
  lean:-.098*flinch+.173*slump,pitch:-.119*flinch+.203*slump,open:-.21*flinch+1.04*slump,
  swing:.26*flinch-.24*weight,y:-9*flinch+17*slump,light:1-S(t,.012,.431),
  elapsed:t,opacity:1-S(t,1.14,2.18),halo:1-S(t,.18,1.23),
  burst:W(t,.01,.115,.159,.39)+W(t,.969,1.24,1.34,1.65)}
}
// A low pressure front reaches both side walls. No full-frame flash.
export function shock(g,k,t){
 const [x,y]=k.core, floor=(k.feet[0][1]+k.feet[1][1])*.5
 const a=W(t,0,.41,.671,1.24)
 g.save();g.globalCompositeOperation='lighter'
 if(a>0){
  aura(g,k.core,182,ruby,.5*a)
  for(let i=0;i<12;i++){
   const j=i*tau/12+S(t,0,.778)*tau,r=40+106*(1-S(t,.02,.72))
   const v=l=>[x+l*cos(j),y+l*sin(j)]
   stroke(g,[v(r),v(r+14)],rgb('255,182,51',a),3)
   glint(g,v(r+2),9,ruby,.75*a)
  }
 }
 for(const delay of [0,.119]){
  const d=t-.66-delay,u=1-(1-S(d,0,.78))**2
  if(d<=0||d>=.78)continue
  const p=1-S(d,.331,.78),r=24+954*u
  arc(g,x,floor,r,.178*r,rgb(ruby,.21*p),16)
  arc(g,x,floor,r,.178*r,rgb('255,78,19',p),4)
  arc(g,x,floor-3,r,.178*r,rgb('255,239,146',p),1.6)
  for(let i=0;i<22;i++){
   const j=i*tau/22
   glint(g,[x+r*cos(j),floor+.178*r*sin(j)],8,ruby,p*.7)
  }
 }
 g.restore()
}
// Time fractures at the moving chest dial. The silhouette stays whole.
// The detached light fragments are dial marks, never body parts.
export function lastTick(g,k,t){
 const [x,y]=k.core
 const crack=W(t,.22,.52,1.22,1.68),power=W(t,.9,1.22,1.36,2.5)
 g.save()
 g.translate(x,y)
 if(crack){
  for(let i=0;i<6;i++){
   const j=tau*(i+.22)/6
   const pt=(a,r)=>[cos(a)*r,sin(a)*r]
   const line=[[0,0],pt(j,8),pt(j+.23,13),pt(j-.05,24)]
   stroke(g,line,rgb('65,9,5',crack),3);stroke(g,line,rgb('255,245,189',crack),1.3)
  }
 }
 g.globalCompositeOperation='lighter'
 if(power){
  aura(g,[0,0],111,'255,115,23',power*.54)
  glint(g,[0,0],53*power,'255,157,24',power)
 }
 for(let i=0;i<84;i++){
  const d=t-1.071-N(i+65)*.548
  if(d<=0||d>=1.14)continue
  const j=i*tau/84,r=32+219*(1-(1-d)**2)*(.61+N(i+32)*.49)
  const u=r*cos(j),v=r*sin(j)*.635+202*d*d-56*d
  const p=W(d,0,.065,.431,1.111),size=3+N(i+117)*10
  g.save();g.translate(u,v);g.rotate(j+d*4.3)
  path(g,[[-2,-1],[0,-size],[2,2],[0,size*.42]],rgb(i%3?'255,150,22':'255,237,131',p))
  if(i%4===0)glint(g,[0,0],11,'255,153,29',p*.66)
  g.restore()
 }
 g.restore()
}
