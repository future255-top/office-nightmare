import {pt} from './cuts.js'
import {pose,contact,end} from './pose.js'
import {sources} from './spell.js'
// Track original artwork coordinates and actual depth, in pixels. Positive y goes down.
const frames = Array.from({length:Math.round(end*30)},(_,i)=>{
 const p=pose(i/30), [a,b]=sources(p)
 const far=v=>[...v,12], near=v=>[...v,-12]
 return {
   belt:p.belt, head:p.head,
   shoulder:near(p.shoulder), elbow:near(p.elbow), hand:near(p.hand),
   farShoulder:far(p.other), farElbow:far(p.farElbow), farHand:[...p.farHand,12+p.depth],
   leftHeel:pt.heels[0],rightHeel:pt.heels[1],
   leftKnee:pt.knees[0],rightKnee:pt.knees[1],
   sourceFar:[...a.hand,12+p.depth],sourceNear:near(b.hand),
   chest:p.crest,jawL:p.jaws[0],jawC:p.jaws[1],jawR:p.jaws[2]
 }
})
console.log(JSON.stringify({frames,contact:Math.round(contact*30)}))
