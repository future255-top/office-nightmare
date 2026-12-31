import {dealt,context,action,finish,prize,chooseTeam,advance} from './combat.mjs'
// A real winning draw with Elixir selected in the prologue. Only automated
// tests supply cards. The game and replay share the decision and save logic.
export const hydraSteps='u p w end a d !1 end u p r g end a d p end u p r g end a'.split(' ')
export const keeperSteps='h x end x u end !2 u end h x end a u end a'.split(' ')
// Deal 47, original party, Absolute Value II. End once more for a 0/0 draw.
export const beforeKeeperDraw='h d w end p g a end h w v end u a d end h g end d a u end p h w end d g v end !0 d'.split(' ')
export function testHydra(){return dealt(47,'Elixir')}
export function rewardForTest(run,team=1){
 const r=chooseTeam(finish({...run}).reward,team)
 const offer=prize.act(r,'select',prize.pages(r)[0][0])
 return advance({...run,reward:prize.act(offer,'confirm')})
}
function play(run,steps){
 const ctx=context(run)
 for(const op of steps)run.s=action(ctx,run.s,op).after
 return run
}
// Unsaved entry points reached exclusively through normal turns.
export function rewardTrial(){return finish(play(testHydra(),hydraSteps))}
export function blockTrial(){return play(dealt(9),['end'])}
export function testKeeper(team=1){
 return rewardForTest(play(testHydra(),hydraSteps),team)
}
// One tap on End Turn is enough to see the signature and transformation.
export function phaseTrial(){
 const run=play(testKeeper(),keeperSteps.slice(0,8))
 run.entry=structuredClone(run.s)
 return run
}
export function finalHit(second){
 const run=second?play(testKeeper(),keeperSteps.slice(0,-1)):play(testHydra(),hydraSteps.slice(0,-1))
 run.entry=structuredClone(run.s)
 return run
}
export function sampleId(a,t){
 if(!a)return 'idle'
 if(t>=a.killAt)return a.before.b?'defeat':'collapse'
 if(t>=a.phaseAt)return 'phase'
 if(a.strike)return a.before.b?['pressure','overtime','signature'][a.before.t]:'hydra'
 return a.code?.startsWith('!')?'ult':'cast'
}
