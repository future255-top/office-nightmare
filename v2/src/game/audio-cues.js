// User-approved asset names; binary audio is private, not tracked on public GitHub.
export const CARD_AUDIO=Object.freeze({
 'chrono-rez':'chronos_absolutna_hodnota_final','chrono-posun':'chronos_nahodna_vzorka_final','chrono-prepocet':'chronos_sucet_hodnot_final','chrono-uzavierka':'chronos_ulti_mega_cannon',
 'aegis-validacia':'aegis_validacia_mix','aegis-duplicity':'aegis_kontrola_mix','aegis-zaloha':'aegis_zalozna_mix','aegis-sklad':'aegis_ulti_mix',
 'ember-odchylka':'ember_kriticka_final','ember-pretazenie':'ember_pretazenie_final','ember-formula':'ember_chybna_final','ember-makro':'ember_ulti_final',
 'elixir-obnova':'elixir_obnova_final','elixir-hodnoty':'elixir_doplnenie_final','elixir-korekcia':'elixir_korekcia_final','elixir-autoobnova':'elixir_ulti_final'
});
export const VOICES=Object.freeze({'chrono-rez':'voice_chrono_rez','chrono-prepocet':'voice_chrono_prepocet','chrono-uzavierka':'voice_chrono_uzavierka','ember-odchylka':'voice_ember_odchylka'});
export const HYDRA=['hydra_01_hlboky_rev','hydra_02_draci_dych','hydra_03_tri_hlavy','hydra_04_zurivy_vypad'];
export const PBI=['pbi_vystrel_01','pbi_vystrel_02','pbi_vystrel_03','pbi_vystrel_04'];
export const TRACKS={menu:['office_menu_loop','office_menu_heroic'],battle:['office_battle_loop'],prologue:['office_prologue']};
// Unlocked cards' recorded build-up; release around the audible impact, not the tail.
export const ULTIMATE_LENGTH={'chrono-uzavierka':7200,'aegis-sklad':4400,'ember-makro':5100,'elixir-autoobnova':6100};
export const audioNames=[...Object.values(CARD_AUDIO),...Object.values(VOICES),...HYDRA,...PBI,...Object.values(TRACKS).flat(),
 'cards_draw','cards_shuffle','cards_select','cards_activate','cards_discard','battle_critical','battle_hero_hit','battle_boss_hit','battle_shield_block','battle_shield_break','battle_hero_defeat','battle_start','battle_enemy_turn','ui_click','ui_confirm','ui_error','ui_inventory_open','ui_equip','reward_victory','reward_defeat','reward_hero','reward_card','reward_card_alt','reward_upgrade','reward_equipment'];
export function pickVariant(list,previous,rng=Math.random){const choices=list.filter(x=>x!==previous);return choices[Math.floor(rng()*choices.length)]??list[0];}
export function audioCues(event,ctx,choose){
 const e=event,boss=ctx.before.boss.id;
 switch(e.type){
  case 'cardPlayed':return [['cards_activate','ui',.42], [CARD_AUDIO[e.cardId],'sfx',1], [VOICES[e.cardId],'voice',1]].filter(x=>x[0]);
  case 'damage':{const target=e.target===boss?ctx.before.boss:ctx.before.heroes.find(h=>h.id===e.target);return [
   ...(e.absorbed>0?[[target?.shield===e.absorbed?'battle_shield_break':'battle_shield_block','sfx',.62]]:[]),
   ...(e.amount>0?[[e.target===boss?'battle_boss_hit':'battle_hero_hit','sfx',.58]]:[])];}
  case 'bossAction':return e.kind==='fortify'? [['battle_enemy_turn','ui',.65]]: [['battle_enemy_turn','ui',.65], ...(e.bossId==='excel-hydra'?[[choose(HYDRA),'sfx',.9]]:e.bossId==='dashboard-colossus'?[[choose(PBI),'sfx',.9]]:[])];
  case 'draw':return [['cards_draw','ui',.8]];
  case 'reshuffle':return [['cards_shuffle','ui',.85]];
  case 'turnEnded':return [['cards_discard','ui',.75]];
  case 'heroFallen':return [['battle_hero_defeat','sfx',.9]];
  default:return [];
 }
}
