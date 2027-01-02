import {adjust,profiles} from './profiles.mjs'
import {modelBoss} from './adapter.mjs'
export const styles=['attack','defend','heal','combos','save','ult','explore','beginner']
export const modes=['D5','voice','react','strong']
export function variant(){
 let policy,mode,combos
 return {
  choose(value,style,recipes){mode=value;policy=style;combos=recipes},
  begin(model){return {profile:profiles.find(x=>x.boss===modelBoss(model)),signal:null,changes:0,total:0}},
  rate(ctx,options,chance,base,last,roll){
   const value=adjust(ctx.profile,mode,options,chance,last,base,ctx.signal)
   if((roll<value)!==(roll<chance))ctx.changes++
   return value
  },
  settle(ctx,now){
   ctx.signal=now.full?'blocked':now.combos>ctx.total?'combo':null
   ctx.total=now.combos
  },
  decide(normal,m,s,style,legal){
   if(!policy)return normal(m,s,style,legal)
   const bot=({attack:'attacker',defend:'defender',beginner:'beginner'})[policy]??'average'
   if(!legal.length||m.special(s,bot).length)return normal(m,s,bot,legal)
   const h=s.heroes
   if(policy==='explore')return legal[(h.turn*7+(s.sequence?.length??0)*3+h.energy)%legal.length]
   if(policy==='heal'){
    const missing=x=>x.team.reduce((n,t)=>n+(t.hp?t.max-t.hp:0),0)
    const gap=missing(h)
    if(gap){
     const choices=legal.map(move=>({move,gain:gap-missing(m.step(s,move).state.heroes)}))
     const best=choices.sort((a,b)=>b.gain-a.gain)[0]
     if(best.gain>0)return best.move
    }
   }
   if(policy==='combos'){
    const order=s.sequence??[]
    const end=legal.filter(([k])=>combos.some(({keys})=>keys.length===2&&keys[1]===k&&order.includes(keys[0])))
    const start=legal.filter(([k])=>combos.some(({keys})=>keys[0]===k&&legal.some(([z])=>z===keys[1])))
    if(end.length||start.length)return normal(m,s,bot,end.length?end:start)
   }
   if(policy==='save'&&h.boss>h.maxBoss*.3)return normal(m,s,bot,legal.filter(([k])=>!k.startsWith('!')))
   if(policy==='ult'){
    const now=legal.filter(([k])=>k.startsWith('!'))
    if(now.length)return normal(m,s,bot,now)
   }
   return normal(m,s,bot,legal)
  }
 }
}
