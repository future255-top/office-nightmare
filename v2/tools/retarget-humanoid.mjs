/** Retarget local rotations between two instances of the shared humanoid rig.
 * Both scenes must be in bind/rest pose. Same names, hierarchy and roll
 * convention are required. No translation/scale retarget or IK/foot locking.
 * Not a general third-party or humanoid-to-boss converter.
 */
import {AnimationClip,Quaternion,QuaternionKeyframeTrack} from 'three';
const bones = root => {
  const map=new Map();
  root.traverse(o=>{if(o.isBone){if(map.has(o.name))throw Error('Duplicate bone: '+o.name); map.set(o.name,o);}});
  return map;
};
export function retargetHumanoidRotations(clip,source,target) {
  const s=bones(source),t=bones(target);
  if(s.size!==26||t.size!==26)throw Error('Expected shared 26-bone rigs');
  for(const [name,b] of s){
    const c=t.get(name);
    if(!c|| (b.parent?.isBone?b.parent.name:null)!==(c.parent?.isBone?c.parent.name:null))
      throw Error('Incompatible hierarchy: '+name);
  }
  const tracks=[];
  for(const track of clip.tracks) {
    if(!track.name.endsWith('.quaternion'))continue;
    const name=track.name.slice(0,-'.quaternion'.length);
    if(!s.has(name)||!t.has(name))throw Error('Unknown rotation target: '+name);
    const inverse=s.get(name).quaternion.clone().invert();
    const dst=t.get(name).quaternion;
    const values=new Float32Array(track.values.length);
    for(let i=0;i<values.length;i+=4){
      const delta=inverse.clone().multiply(new Quaternion().fromArray(track.values,i));
      dst.clone().multiply(delta).normalize().toArray(values,i);
    }
    tracks.push(new QuaternionKeyframeTrack(track.name,track.times,values,track.getInterpolation()));
  }
  if(!tracks.length)throw Error('No bone rotation channels');
  return new AnimationClip(clip.name+'Retarget',clip.duration,tracks);
}
