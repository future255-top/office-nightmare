import test from 'node:test';
import assert from 'node:assert/strict';
import {createGameSession} from '../src/game/game-session.js';
import {menuCanEdit,menuContinueDestination,menuDraft,menuToggleTeam,menuBossVisible,menuCanStart} from '../src/game/menu-state.js';

const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)}};
test('main menu new profile, roster limit, locked map and preserved attempt',()=>{
 const store=storage(),s=createGameSession({storage:store,createId:()=> 'menu-test-1'});let a=s.snapshot();
 assert.equal(menuContinueDestination(a),'heroes');assert.equal(menuDraft(a).team.length,3);
 assert.equal(menuBossVisible(a,a.bosses[0]),true);assert.equal(menuBossVisible(a,a.bosses[1]),false);
 assert.equal(s.newGame({},a.revision).ok,true);a=s.snapshot();
 assert.equal(menuContinueDestination(a),'map');
 let team=menuDraft(a).team;
 assert.equal(menuToggleTeam(team,'elixir').length,3);
 team=menuToggleTeam(team,'ember');assert.equal(menuCanStart(a,a.bosses[0],team),false);
 team=menuToggleTeam(team,'elixir');assert.equal(menuCanStart(a,a.bosses[0],team),false);team=menuDraft(a).team;assert.ok(menuCanStart(a,a.bosses[0],team));assert.equal(menuCanStart(a,a.bosses[1],team),false);
 assert.ok(s.startBattle({bossId:a.bosses[0].id,team,seed:99},a.revision).ok);a=s.snapshot();
 assert.equal(menuContinueDestination(a),'battle');assert.equal(menuCanEdit(a),false);assert.equal(menuCanStart(a,a.bosses[0],team),false);
 assert.deepEqual(menuDraft(a).team,team);
 s.dispose();const reload=createGameSession({storage:store});a=reload.snapshot();
 assert.equal(a.stage,'interrupted');assert.equal(menuContinueDestination(a),'battle');assert.equal(menuCanEdit(a),false);
 assert.ok(reload.retryBattle({},a.revision).ok);assert.equal(reload.snapshot().battle.view.turn,1);reload.dispose();
});
test('menu routes reward, error and defeat to existing safe campaign actions',()=>{
 for(const stage of ['reward','save-error','storage-error','interrupted','battle']){
   assert.equal(menuCanEdit({stage}),false);assert.equal(menuContinueDestination({stage}),'battle');
 }
 assert.equal(menuContinueDestination({stage:'result',lastResult:{result:'defeat'}}),'battle');
 assert.equal(menuContinueDestination({stage:'completed'}),'map');
 assert.equal(menuCanEdit({stage:'completed'}),true);
 assert.equal(menuBossVisible({profile:null,loadError:'CORRUPT_PROFILE'},{unlocked:false,level:1}),false);
});
test('all seven rescue choices persist once and Elixir is locked before victory',()=>{
 for(const name of ['Elixir','Hex','Volt','Oracle','Nexus','Nox','Aurora']){
  const store=storage(),s=createGameSession({storage:store,createId:()=> 'fresh'});
  assert.ok(s.newGame({},s.snapshot().revision).ok);
  assert.equal(s.chooseRescue('Chronos',s.snapshot().revision).ok,false);
  assert.ok(s.chooseRescue(name,s.snapshot().revision).ok);
  assert.equal(s.chooseRescue('Elixir',s.snapshot().revision).ok,false);
  const loaded=createGameSession({storage:store});
  assert.equal(loaded.snapshot().profile.rescue,name);
  assert.equal(loaded.startBattle({bossId:'excel-hydra',team:['aegis','chronos','elixir'],seed:99},loaded.snapshot().revision).error,'INVALID_TEAM');
  loaded.dispose();s.dispose();
 }
});
