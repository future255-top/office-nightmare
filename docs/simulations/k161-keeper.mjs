// Five cards. Only the Keeper changes. HP and moves can be compared independently.
import {match} from './k16-match.mjs'
import assert from 'node:assert/strict'
export const healthOptions=[112,128,136,144,160]
export const moves=[
 {title:'Uzávierka',move:'normal',pressure:15,sweep:11,delta:0},
 {title:'Silnejší úder',move:'normal',pressure:18,sweep:13,delta:0},
 {title:'Povinná porada',move:'meeting',pressure:15,sweep:15,delta:6},
 {title:'Posledný podpis',move:'signature',pressure:15,sweep:8,delta:8}
]
export function profile(style=3,hp=136){
 assert(healthOptions.includes(hp)&&Number.isInteger(style)&&moves[style])
 return {...moves[style],style,hp}
}
export function duel161({style=3,hp=136,seed=7,team=0,prize='',previous=null}={}){
 return match({handSize:5,restore:'half',keeper:profile(style,hp),team,prize,seed,previous})
}
