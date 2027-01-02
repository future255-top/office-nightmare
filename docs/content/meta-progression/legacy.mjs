import {check,count} from './catalog.mjs'
import {parse} from './transfer.mjs'
// Read only an isolated copy. The original validator implements Keeper phase repair.
export function inspectV21(Path,storage){
 const input=new Map()
 for(const k of [Path.checkpoint,Path.checkpoint+':backup',Path.safeCheckpoint]){
   try{
     const raw=storage.getItem(k)
     if(raw!=null&&parse(raw)?.v===21)input.set(k,raw)
   }catch{/* try the next original mirror */}
 }
 const p=Path.readSave({getItem:k=>input.get(k)??null})
 check(p&&Path.ready(p),'Žiadna platná pozícia v21')
 if(p.run)check(count(p.run.s.rng)&&count(p.run.s.e)&&p.run.s.life.length===3)
 return {format:'v21-review',source:p,phase:p.phase,route:p.route.map(n=>n.toLowerCase()),
   rescued:p.rescued.map(n=>n.toLowerCase()),party:p.run?Path.partyFor(p).map(n=>n.toLowerCase()):null,
   unavailable:['run ID ON/1','úplný čas hrania','história zmlúv','úplná rezerva a jej výbava',
     'denník C2 a BD9','história úspechov a bojových udalostí']}
}
