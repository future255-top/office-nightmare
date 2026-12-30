import {anchors,joints,liftAt,feetAt,bossShift,worldBoss} from '../../live/space.mjs'
import {actors,pedestal} from '../../../docs/simulations/a39-actor.mjs'
import {palm} from '../../../docs/simulations/a39-spells.mjs'
// Export-only harness. The authored movement, rays and lattice are separate
// from this recorder. It reuses the shipped HUD at each discrete rule event.
import {createRequire} from 'node:module'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {artwork} from '../../live/boot.mjs'
import {cards} from '../../live/combat.mjs'
import {prepared,display,W,H} from '../../live/display.mjs'
import {visibleState} from '../../live/presentation.mjs'
import {reflections,lights} from '../a2/currents.js'
import {afterimage} from '../../../docs/simulations/a37-scene.mjs'
import {coals} from '../../../docs/simulations/a38-scene.mjs'
import {numerals} from '../../../docs/simulations/a33-scene.mjs'
import {painter} from '../../../docs/simulations/k2-board.mjs'
import {S,W as gate,glint,ice,ribbon,curve,burst} from '../../../docs/simulations/a37-jewels.mjs'
import {body,pose,destination} from './motion.mjs'
import {articulated} from './jaws.mjs'
import {darken,reflection,breath} from './breath.mjs'
import {deflect,flashHit,numeral} from './impact.mjs'
import {shield} from './ward.mjs'
export const {createCanvas:make,loadImage,Path2D}=createRequire(import.meta.url)('@napi-rs/canvas')

function counter(g,a,p,plan,t){
 const dt=t-a.impact
 if((a.strike.echo||a.strike.reflected)&&dt>0){
  const returnAt=t-a.back
  for(const r of plan.rays){
   if(!r.full&&!a.strike.reflected||!r.stop)continue
   const c=destination(p,r).shield
   const F=u=>curve(c,p.hydra.crest,u,(1-r.lane)*33,-64)
   const k=S(t,a.impact+.04,a.back)
   const hue=a.strike.reflected?ice:'255,115,11'
   ribbon(g,F,k+S(returnAt,0,.25)*.51,9,hue,.51)
   glint(g,F(k),21,hue,gate(returnAt,-.4,-.23,-.005,.087))
  }
  burst(g,p.hydra.crest,returnAt,134,25,a.strike.reflected?ice:'255,164,34',.44)
 }
 if(a.remember){
  const points=anchors(p,a,a.rememberSlot)
  afterimage(g,{...a,next:a.after},{...p,points},t)
  numeral(g,points.base[0]+120,points.base[1]-219,t-a.release,'+1')
 }
}
export function board(art){
 cards()
 const layers=prepared(art)
 const player=articulated(layers),party=actors(layers,art)
 const hud=make(W,H),buffer=make(32,18).getContext('2d')
 const paint=display(make,Path2D,art,{hud,damage(){},loan(){}})
 let last
 return (g,take,t,time,red=false)=>{
  const {a,plan,run,ctx}=take
  const local=pose(a,plan,red?-1:t,red?1.6:time)
  const delta=bossShift(a),p=worldBoss(local,delta),custom=a.custom||a.caster>=0
  const d=t-a.impact,{state:s}=visibleState(run,a,t)
  if(s!==last){
   // Ask display for its transparent overlay only. No replacement artwork.
   buffer.save();buffer.scale(32/W,18/H)
   paint(buffer,{ctx,run:{...run,s},key:null,ult:null,fx:null,reduced:true},1.6,0)
   buffer.restore();last=s
   if(!s.b&&s.t===2&&s.boss){
    // Keep the 11-point promise separate from the 18 HP interruption test.
    // Future ticks count only after the actual burn event is visible.
    const overlay=hud.getContext('2d'),{text,poly,vert}=painter(overlay,'ruby')
    const lost=s.before-s.boss,cancelled=lost>=18
    poly([[1257,11],[1421,11],[1439,28],[1439,51],[1421,65],[1257,65]],vert(11,54,'#280910','#170510','#22090d'))
    text('Ochrana dát',1344,25,22,'#fff2b0',165)
    text(cancelled?'Prerušené':'Štít 11 · '+lost+'/18',1344,51,22,cancelled?'#b7ffba':'#fff2b0',165)
   }
  }
  g.save();g.beginPath();g.rect(0,79,W,507);g.clip()
  if(custom){
   g.drawImage(art.office,0,0)
   for(const i of a.order){
    g.save();g.translate(0,liftAt(a,i))
    pedestal(g,feetAt(a,i)[0],'27,181,255')
    g.restore()
   }
  }else layers.ground(g)
  g.save();g.translate(...delta);player.dragon(g,local.hydra,p.t);g.restore()
  if(!red&&!custom&&!a.field?.boss)reflections(g,p)
  if(!red&&!a.lethal)darken(g,d,plan.fortify)
  shield(g,p,a,red?{fortify:false}:plan,red?0:t,s)
  if(!red){
   if(a.tick)coals(g,p,{...a,burn:[]},t)
   for(const r of plan.rays){
    reflection(g,p,r,d)
    deflect(g,p,r,d)
    breath(g,p,r,d)
   }
  }
  if(custom){
   for(const i of a.order){
    g.save()
    if(!s.life[i])g.globalAlpha*=!red&&a.before.life[i]?1-.73*S(d,.092,.442):.27
    party.draw(g,p,a,i)
    g.restore()
   }
   party.items(g,p,a,s)
   if(s.life[a.caster])palm(g,{...p,points:{source:joints(p,a,a.caster).light}},{id:'idle',hit:-1},-1,red)
  }else for(const [i,name] of body.entries()){
   g.save()
   if(!s.life[i])g.globalAlpha*=!red&&a.before.life[i]?1-.73*S(d,.092,.442):.27
   if(i!==1)for(const foot of layers.feet.slice(i,i+2))foot(g)
   ;[player.guard,player.man,player.mage][i](g,p[name])
   g.restore()
  }
  if(!custom)lights(g,p,s.life.map(n=>n>0))
  if(!red){
   counter(g,a,p,plan,t)
   for(const r of plan.rays){
    const i=r.lane,[foot,y]=feetAt(a,r.slot),x=foot+[-8,1,9][i]
    flashHit(g,p,r,d)
    if(r.loss)numeral(g,x+[132,-107,-112][i],y-237,d,'−'+r.loss,1)
    if(r.stop)numeral(g,x+[6,-5,9][i],y-335,d,'Blok '+r.stop)
   }
   numerals(g,a,t)
   if(plan.fortify&&(plan.interrupted||plan.settled.ward>a.before.ward))numeral(g,(plan.interrupted?1169:1112)+delta[0],280+delta[1],d,
      plan.interrupted?'Prerušené':'Štít +'+(plan.settled.ward-a.before.ward),plan.interrupted?3:2)
  }
  g.restore()
  g.drawImage(hud,0,0)
 }
}
export async function setup(dir){
 const art={packed:JSON.parse(readFileSync(resolve(dir,'rig-142.json')))}
 for(const [k,path] of Object.entries(artwork.canvas))art[k]=await loadImage(resolve(dir,path))
 return board(art)
}
