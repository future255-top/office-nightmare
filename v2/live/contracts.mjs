// Canonical names match C2. Only explicit campaigns opt in. Percentages
// are integers so each target is rounded once, before shield absorption.
const table=Object.freeze([
 Object.freeze({name:'Home Office',hp:90,force:85,rate:.8,redirect:.8,aid:6,regen:2}),
 Object.freeze({name:'Pracovný deň',hp:100,force:100,rate:1,redirect:1,aid:4,regen:0}),
 Object.freeze({name:'Nadčasy',hp:103,force:105,rate:1.15,redirect:1,aid:2,regen:0})
])
export const contracts=Object.freeze(table.map(x=>x.name))
export const known=name=>contracts.includes(name)
export function contract(name){
 if(!known(name))throw new RangeError('Neznáma pracovná zmluva')
 return table[contracts.indexOf(name)]
}
export function changeDifficulty(state,name){
 contract(name)
 if(!known(state.difficulty)||!known(state.lowest)||contracts.indexOf(state.lowest)>contracts.indexOf(state.difficulty))
  throw new RangeError('Neplatná história obťažnosti')
 if(state.phase!=='room'||state.active||![1,2,3,4].includes(state.visit))throw new Error('Zmenu povoľuje iba kuchynka')
 if(name===state.difficulty)return state
 const lowest=contracts[Math.min(contracts.indexOf(state.lowest),contracts.indexOf(name))]
 return {...state,difficulty:name,lowest}
}
export function encounterScale(name){
 if(name===undefined)return undefined
 const {hp,force}=contract(name)
 return {health:n=>Math.round(n*hp/100),strike:n=>Math.round(n*force/100)}
}
