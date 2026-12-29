import {sample} from './tracks.js'
import {cast} from './cast.js'
import {lights,reflections} from './currents.js'
export function scene(layers){
 const {guard,man,mage,dragon}=cast(layers)
 return function draw(c,t,fx=true){
   const p=sample(t)
   c.save()
   layers.ground(c)
   c.beginPath();c.rect(0,79,1672,507);c.clip()
   dragon(c,p.hydra,p.t)
   if(fx){reflections(c,p);for(const foot of layers.feet)foot(c)}
   guard(c,p.aegis);man(c,p.chronos);mage(c,p.ember)
   if(fx)lights(c,p)
   c.restore()
   layers.hud(c)
   return p
 }
}
