import {names,over,usable} from './combat.mjs'
import {groupFor} from './space.mjs'
import {keeperBoost} from '../../docs/simulations/k15-rules.mjs'
import {threshold} from './keeper-phase.mjs'

function burn(a,s){
 const ember=a.slots.indexOf(2)
 const fire=s.fire[0]||0
 return fire+Number(!!fire&&!s.ignited&&s.life[ember]>0)
}

export const phaseBox=[1178,86,310,43]
// Wait for the number on the health bar. A multi-hit card may already
// have resolved while the player is still looking at 69 HP.
export function phaseNotice(a,s,hp=s.boss,pulse=null){
 if(!s.b||s.late||hp>threshold||Math.round(pulse?.[3]?.value??hp)>threshold||
  hp<=burn(a,s)||!s.life.some(Boolean))return ''
 return 'Útok +'+keeperBoost+' od ďalšieho ťahu'
}
export function onNotice(ctx,s,x,y){
 const [left,top,w,h]=phaseBox
 return x>=left&&x<=left+w&&y>=top&&y<=top+h&&!!phaseNotice(ctx.a,s)
}

// Read the announced attack, before next-turn healing or a fresh deal.
// The first burn precedes the strike. A counter or reflection comes after it.
function incoming(a,s){
 const tick=Math.min(s.boss,burn(a,s))
 const stopped=s.boss===tick
 const move=a.intent(s)
 const target=stopped?[]:move.target.slice()
 const forces=stopped?[0,0,0]:move.forces
 const blocked=forces.map((n,i)=>Math.min(n,s.sh[i]))
 const loss=forces.map((n,i)=>Math.min(s.life[i],n-blocked[i]))
 const fortify=!stopped&&move.fortify
 const progress=fortify?Math.min(18,s.before-s.boss+tick):null
 const signer=!stopped&&move.special==='signature'?s.signer:null
 return {target,forces,blocked,loss,tick,stopped,progress,signer,force:stopped?0:move.force}
}

// Use the equipped slot and the real price, including the loan wrapper.
// Never call advance here. Neither the hand nor the RNG may move on inspection.
export function forecast(ctx,s,key=null,aim=null){
 if(over(s))return null
 if(key===null)return incoming(ctx.a,s)
 if(typeof key!=='string'||key==='end'||!usable(ctx,s,key))return null
 if(ctx.a.targeted(key)&&(!Number.isInteger(aim)||!s.life[aim]))return null
 const copy=structuredClone(s)
 ctx.cast(copy,key,aim??0)
 return incoming(ctx.a,copy)
}

function strikeLabel(a,v){
 if(v.signer!==null){
  const extra=v.forces[v.signer]-v.force
  return v.force+' + '+extra+' '+names[a.slots[v.signer]]
 }
 return v.force+' → '+(v.target.length>1?'všetci':names[a.slots[v.target[0]]])
}

// The header describes ending now. The guide separately describes ending
// after the selected action. Both renderers use the same labels.
export function attackHeader(a,s,hp=s.boss,fx=null){
 // During the response the first dose may have been consumed already.
 // Keep the original warning until the strike finishes, never count dose two.
 if(fx?.strike&&fx.before.turn===s.turn)s=fx.before
 else if(hp!==s.boss)s=fx?.before.boss===hp?fx.before:{...s,boss:hp}
 if(!hp||!s.life.some(Boolean))return ['','']
 const title=(s.b?['Tlak termínu','Nadčas','Posledný podpis']:['Chyba vzorca','Trojitý výdych','Ochrana dát'])[s.t]
 const v=incoming(a,s)
 if(v.stopped)return ['Horenie','Bez útoku']
 if(v.progress===18)return [s.before-s.boss>=18?'Prerušené':'Oheň preruší','18/18']
 if(v.progress!==null)return [title,v.progress+'/18 · štít 11']
 return [title,strikeLabel(a,v)]
}

// The title shows raw force. Tapping it shows losses in screen order,
// after shields and HP caps, before any healing on the following turn.
export function attackDetails(ctx,s){
 const v=forecast(ctx,s)
 if(!v)return null
 if(v.stopped)return ['Horenie','Oheň dorazí bossa ešte pred jeho akciou.']
 if(v.progress!==null){
  const title='Ochrana dát · '+v.progress+'/18'
  if(v.progress===18)return [title,s.before-s.boss>=18?
   'Hydra v tomto ťahu nezíska nový štít.':'Horenie preruší obnovu štítu.']
  return [title,'Na prerušenie treba ubrať ešte '+(18-v.progress)+' HP.']
 }
 const hits=groupFor(ctx).order.filter(i=>v.target.includes(i)).map(i=>{
  const loss=v.loss[i]
  return names[ctx.a.slots[i]]+' '+(loss?'−'+loss+(loss===s.life[i]?' (pád)':''):'blok')
 })
 const notice=phaseNotice(ctx.a,s)
 const title=notice?'Strata HP teraz · '+notice:s.b&&s.late?
  'Strata HP · bonus +'+keeperBoost+' už započítaný':'Strata HP pri ukončení ťahu'
 return [title,hits.join(' · ')]
}

export function previewLine({ctx,run,key,ult,next}){
 if(next||run.reward)return null
 const special=Number.isInteger(ult)&&ult>=0
 const slot=special?'!'+ult:key
 if(!slot)return null
 const {a}=ctx,{s}=run
 const prefix=special?'Po ulti · ':'Po karte · '
 // Before an ally is chosen, promise only what holds for every legal aim.
 // Shields and HP may differ even when the enemy's raw attack is identical.
 const aims=a.targeted(slot)?a.indices(s):[null]
 let line=null
 for(const aim of aims){
  const v=forecast(ctx,s,slot,aim)
  if(!v)return null
  const label=v.stopped?prefix+'bez útoku':v.progress!==null?prefix+v.progress+'/18':
   v.signer!==null?'Podpis +'+(v.forces[v.signer]-v.force)+' → '+names[a.slots[v.signer]]:prefix+strikeLabel(a,v)
  if(line&&line!==label)return null
  line=label
 }
 return line
}
