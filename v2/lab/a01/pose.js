import {pt} from './cuts.js'
import {encounter} from './encounter.js'
import {ULTIMATE_RELEASE_START} from '../../src/game/ultimate-timing.js'

export const match=encounter(),play=1,contact=play+match.cast.duration/1000
export const release=play+ULTIMATE_RELEASE_START*match.cast.duration/1000
export const end=6, tau=2*Math.PI
export const clamp=x=>Math.max(0,Math.min(1,x))
export const smooth=(x,a,b)=>{let z=clamp((x-a)/(b-a));return z*z*(3-2*z)}
export const add=([x,y],[a,b])=>[x+a,y+b]
export function spin([x,y],[a,b],angle){
 const c=Math.cos(angle),s=Math.sin(angle)
 return [a+(x-a)*c-(y-b)*s,b+(x-a)*s+(y-b)*c]
}
function ringDown(t,rise,hz,drag){
 if(t<=0)return 0
 return smooth(t,0,rise)*Math.exp(-drag*Math.max(0,t-rise))*Math.cos(hz*Math.max(0,t-rise))
}
// Independent pivots are in artwork space. Endpoints are shared by anatomy,
// magic and the debug view. Positive z points away from the viewer.
export function pose(t){
 const ramp=(a,b)=>smooth(t,a,b),sine=(n,phi=0)=>Math.sin(t*tau*n/end+phi)
 const wind=ramp(play,1.63)-ramp(1.63,2.38)
 const open=ramp(1.25,2.78)-ramp(4.44,5.75)
 const brace=ramp(2.6,release)-ramp(release,3.8)
 const lift=ramp(release,3.78)-ramp(4.36,5.36)
 const fire=3.79, kick=ringDown(t-fire,.14,8.7,5)*(1-ramp(4.6,5.05))
 const breath=sine(2)*1.5, sway=sine(1)*.008
 const lean=sway-.032*wind+.032*open-.043*brace+.056*lift-.091*kick
 const belt=[808+.8*open-1.6*brace-1.3*kick,436+breath*.36+2.9*wind+2*brace+2.8*kick]
 const trunk=p=>add(spin(p,pt.belt,lean),[belt[0]-808,belt[1]-436+breath*.62-.95*lift])
 const shoulder=trunk(pt.right),other=trunk(pt.left)
 const upper=lean+.135*wind-.22*open+.11*brace-.66*lift+.23*kick+sine(2,.8)*.026
 const elbow=add(shoulder,spin([18,30],[0,0],upper))
 const lower=.048*sine(2,1.2)+.18*wind-.41*open+.24*brace-.57*lift+.11*kick
 const hand=add(elbow,spin([42,2],[0,0],lower))
 const rear=lean-.1*wind+.28*open-.08*brace+.56*lift-.21*kick
 const farElbow=add(other,spin([-28,28],[0,0],rear))
 // Foreshortening of a 42px forearm as the far hand swings out from
 // behind the torso. It stays beyond the elbow in depth, never changes side.
 const expose=ramp(1.24,2.56)-ramp(4.62,5.84)
 const azimuth=-.81+1.86*expose-.23*lift
 const pitch=.21-.61*expose-.51*lift+.12*brace-.52*Math.sin(Math.PI*expose)
 const radius=42*Math.cos(pitch)
 const farHand=add(farElbow,[-radius*Math.sin(azimuth),42*Math.sin(pitch)])
 const depth=radius*Math.cos(azimuth)
 const impact=t-contact, response=(dt=0)=>ringDown(impact-dt,.13,10,4.7)*(1-ramp(5.18,5.85))
 const pulse=response(),chest=[-3.2*pulse,2*sine(2,.9)-7.2*pulse]
 const necks=[-.029*sine(1,1.4)+.034*brace-.141*response(.056),.033*sine(2,.3)-.045*open+.127*response(.018),.028*sine(1,3.7)-.04*brace+.138*response(.096)]
 const wings=[.013*sine(1,.7)-.026*brace-.087*response(.1),-.019*sine(1,1.5)+.028*brace+.077*response(.15)]
 const jaws=pt.jaws.map((p,i)=>add(spin(p,pt.necks[i],necks[i]),[chest[0],chest[1]*(i===1?.18:.72)]))
 return {t,wind,open,brace,lift,kick,lean,belt,base:trunk(pt.belt),head:trunk(pt.head),
  tilt:lean*.6-.039*open-.047*lift+.013*sine(2,.5),
  shoulder,upper,elbow,lower,hand,other,rear,farElbow,farHand,depth,expose,
  swing:.035*sine(2,-.6)+.14*wind-.10*brace+.08*lift-.43*ringDown(t-fire,.16,13,3.6)*(1-ramp(5,5.9)),
  wings,necks,chest,jaws,crest:add(pt.crest,chest),pulse,impact}
}
