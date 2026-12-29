import {RULES} from './catalog.js';
import {availableTeam,canRecruit,DEFAULT_TEAM} from './campaign.js';

export function menuCanEdit(s){
  return !['battle','interrupted','reward','save-error','storage-error'].includes(s.stage);
}
export function menuContinueDestination(s){
  if(s.stage==='new')return 'heroes';
  if(!menuCanEdit(s)||s.lastResult?.result==='defeat')return 'battle';
  return 'map';
}
export function menuDraft(s){
  return {key:(s.profile?.campaignId??'new')+':'+(s.profile?.team??DEFAULT_TEAM).join(','),team:[...availableTeam(s.profile)]};
}
export function menuToggleTeam(team,id){
  return team.includes(id)?team.filter(h=>h!==id):team.length<RULES.teamSize?[...team,id]:[...team];
}
export function menuBossVisible(s,b){
  return b.unlocked||(!s.profile&&!s.loadError&&b.level===1);
}
export function menuCanStart(s,b,team){
  return menuCanEdit(s)&&menuBossVisible(s,b)&&team.every(id=>canRecruit(s.profile,id))&&team.length===RULES.teamSize;
}
