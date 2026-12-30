// Last Signature, A4.6. Only the replay fixtures refer to particular cards.
// As in A4.4 and A4.5, the controller has already paid for the whole turn.
import {victims,plus,feetAt} from '../../live/space.mjs'
import {replay,contact} from '../a44/motion.mjs'
import {pose} from '../a43/keeper.mjs'
import {frame,sockets} from '../a42/motion.mjs'
import {W} from '../../../docs/simulations/a37-jewels.mjs'
import {paths,begin} from './stroke.mjs'

const common='d v2 . u p a . !1 '
export const takes=[
 ['left',0,common+'p d',2.52,'Podpis na Aegis','Posledná karta je Úder štítom. Aegis má 11 HP a zásah za 16 ju vyradí.'],
 ['right',0,common+'d p',2.52,'Podpis na Ember','Na konci je Tepelná poistka. Aegis zostanú 3 HP, Ember 2 HP.'],
 ['heal',2,'. . h t2',7.4,'Podpis po liečení','Elixir vylieči Ember o 5 HP. Podpis preberie Elixir a stratí 16 HP.'],
 ['return',3,'. g u . v0 l0 !0',4.4,'Tri úplné bloky','Štít Aegis zachytí 16, ďalšie dva po 8. Keeper odrazom stratí 8 HP.'],
 ['late',0,'v1 w d r h . . r !0 h d . p v2 a . d g r u . g a',10.18,'Druhá fáza','Chronos dostane zásah za 19. Štít pohltí 5 a zostanú mu 4 HP.']
]
export function signature(a){
 if(!a.strike||(!a.lethal&&a.strike.special!=='signature'))throw Error('Missing marked attack')
 return {rays:victims(a).map(r=>({...r,marked:r.slot===a.before.signer})),
  spread:true,fortify:false,late:a.before.late}
}
// Insert time for the pen stroke before contact. Everything from contact
// on (even coincident events) stays on a single clock. Burn remains first.
export function windup(raw,extra=-begin-.72){
 if(raw.lethal)return raw
 const shift=t=>t>=raw.impact?t+extra:t
 const a={...raw}
 for(const key of ['at','last','impact','back','turn','memory','counter','release','duration'])
  if(raw[key]!=null)a[key]=shift(raw[key])
 a.events=raw.events.map(([at,state])=>[shift(at),state])
 a.hits=raw.hits.map(hit=>({...hit,at:shift(hit.at)}))
 return a
}
export function example(index){
 const [id,team,steps,clock,title,note]=takes[index]
 const take=replay(team,steps,signature),a=windup(take.a)
 const start=-.66,end=Math.max(a.duration+.61,a.impact+1.695)
 return {...take,a,id,clock,index,title,note,start,frames:Math.ceil((end-start)*60)}
}
export function gesture(a,plan,t){
 if(!plan.rays.length)return null
 const d=t-a.impact
 const raise=W(d,begin,-1.196,-1.15,-.88)
 const write=W(d,-1.215,-.905,-.86,-.648)
 const flick=W(d,-.889,-.624,-.59,-.41)
 const press=W(d,-.65,-.413,-.306,.119)
 const fall=W(d,-.255,-.019,.043,.346)
 const rest=W(d,.055,.253,.291,.597)
 const fire=a.tick?W(t-a.tick,0,.071,.083,.32):0
 const kick=(a.strike.reflected||a.strike.echo)?W(t-a.back,0,.074,.102,.41):0
 const lag=W(d,-1.32,-1.046,-1.02,-.734)-.87*W(d,-1.01,-.735,-.682,-.39)
  +.55*W(d,-.683,-.415,-.297,-.077)-.66*W(d,-.23,.019,.081,.283)+.28*W(d,.12,.362,.401,.71)
 return {
  lean:-.076*raise+.07*write-.043*flick+.083*press+.036*fall-.028*rest-.076*kick-.057*fire,
  x:-4*raise+6*write-3*flick+5*press-4*kick,
  y:-4*raise+2*write-3*flick+5*press+9*fall-2*rest-8*kick-3*fire,
  open:-.283*raise+.313*write-.249*flick+.486*press+.534*fall-.154*rest-.13*kick-.068*fire,
  pitch:-.067*raise+.06*write-.073*flick+.055*press+.128*fall-.051*rest-.13*kick-.056*fire,
  swing:.202*lag-.07*kick+.045*fire,
  light:1-W(d,begin,-1.227,.129,.538)
 }
}
import {elapsedAt} from '../../live/tempo.mjs'
export function tracks(a,plan,clock){
 if(!plan.rays.length)return []
 const instant=clock+elapsedAt(a,a.impact)
 const p=frame(a,plan,a.impact,instant)
 const from=d=>a.field?.source??pose(clock+elapsedAt(a,a.impact+d),gesture(a,plan,a.impact+d),a.field).palm
 const end=plan.rays.map(r=>{
  const {head,spell}=sockets(p,a,r.slot)
  return {r,hit:contact(p,a,r),spell,feet:feetAt(a,r.slot),mark:plus(head,[0,-111])}
 })
 // The drawing code receives world points and intensity only.
 return paths(from(begin),end)
}
