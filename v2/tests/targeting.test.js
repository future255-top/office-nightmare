import test from 'node:test';
import assert from 'node:assert/strict';
import {createGameSession} from '../src/game/game-session.js';
import {createCardTargeting} from '../src/game/card-targeting.js';
import {createProfile,validProfile} from '../src/game/campaign.js';
import {createBattle} from '../src/game/battle.js';
import {PROFILE_KEY} from '../src/game/profile-storage.js';

const TEAM=['aegis','chronos','ember'];
function setup({team=TEAM,seed=99,bossId='excel-hydra',profile=null,adapter={}}={}){
  const map=new Map(profile?[[PROFILE_KEY,JSON.stringify(profile)]]:[]);
  const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
  let i=0;
  const session=createGameSession({storage,createId:()=>`c-${++i}`,...adapter});
  if(!profile)assert.ok(session.newGame({},session.snapshot().revision).ok);
  assert.ok(session.startBattle({bossId,team,seed},session.snapshot().revision).ok);
  const target=createCardTargeting(session);
  return {session,target};
}
const token=t=>t.snapshot().token;
const select=(t,id)=>{const s=t.selectCard(id,token(t));assert.equal(s.ok,true,s.error);return s.selection;};
const click=(t,id)=>t.clickTarget(id,token(t));
const state=s=>s.snapshot().battle.state;
const hero=(s,id)=>state(s).heroes.find(h=>h.id===id);
const seedFor=(team,card,ranks,bossId='excel-hydra')=>{
  for(let seed=0;seed<1000;seed++)if(createBattle({team,bossId,seed,ranks}).hand.includes(card))return seed;
  throw Error('seed not found');
};

test('first click only selects attack; second click must be boss, spends energy once',async()=>{
  const {session:s,target:t}=setup();const before=s.snapshot();
  const selected=select(t,'chrono-rez');
  assert.deepEqual(selected.eligibleTargetIds,['excel-hydra']);
  assert.deepEqual(s.snapshot(),before);
  const wrong=await click(t,'aegis');assert.equal(wrong.error,'INVALID_TARGET');
  assert.equal(t.snapshot().selectedCardId,'chrono-rez');assert.deepEqual(s.snapshot(),before);
  const done=await click(t,'excel-hydra');
  assert.equal(done.ok,true);assert.equal(state(s).boss.hp,71);assert.equal(state(s).energy,3);
  assert.equal(t.snapshot().selectedCardId,null);
});
test('single ally support targets chosen living hero; boss click is rejected',async()=>{
  const {session:s,target:t}=setup();const before=s.snapshot();const a=select(t,'aegis-validacia');
  assert.deepEqual(a.eligibleTargetIds,TEAM);
  assert.equal((await click(t,'excel-hydra')).error,'INVALID_TARGET');assert.deepEqual(s.snapshot(),before);
  assert.ok((await click(t,'ember')).ok);
  assert.equal(hero(s,'ember').shield,8);assert.equal(hero(s,'aegis').shield,0);assert.equal(state(s).energy,3);
});
test('selecting another card changes selection, old target token rejected, same card click cancels',async()=>{
  const {session:s,target:t}=setup();const before=s.snapshot(),a=select(t,'chrono-rez');
  const b=select(t,'aegis-validacia');
  assert.notEqual(a.token.selectionRevision,b.token.selectionRevision);
  assert.equal((await t.clickTarget('excel-hydra',a.token)).error,'STALE_SELECTION');
  assert.equal(t.selectCard('aegis-validacia',token(t)).cancelled,true);
  assert.equal(t.snapshot().selectedCardId,null);assert.deepEqual(s.snapshot(),before);
});
test('cancel selection (Escape/back) consumes no resources or action',()=>{
  const {session:s,target:t}=setup();const before=s.snapshot();select(t,'chrono-rez');
  assert.equal(t.cancel(token(t)).ok,true);assert.equal(t.snapshot().selectedCardId,null);
  assert.deepEqual(s.snapshot(),before);
});
test('single target support excludes dead heroes from scene selection',async()=>{
  const {session:s,target:t}=setup({team:['chronos','aegis','ember'],seed:0});
  for(let i=0;i<4;i++)assert.ok((await s.dispatch({type:'endTurn'},s.snapshot().revision)).ok);
  assert.equal(hero(s,'chronos').hp,0);
  assert.ok(state(s).hand.includes('aegis-validacia'));
  const selection=select(t,'aegis-validacia');
  assert.deepEqual(selection.eligibleTargetIds,['aegis','ember']);
  const before=s.snapshot();
  assert.equal((await click(t,'chronos')).error,'INVALID_TARGET');
  assert.deepEqual(s.snapshot(),before);
  assert.ok((await click(t,'ember')).ok);
});
test('team defense targets all living; clicking any ally activates only once',async()=>{
  const {session:s,target:t}=setup({seed:2026});
  const a=select(t,'aegis-zaloha');
  assert.deepEqual(a.eligibleTargetIds,TEAM);assert.deepEqual(a.affectedTargetIds,TEAM);
  assert.ok((await click(t,'chronos')).ok);
  assert.ok(state(s).heroes.every(h=>h.shield===5));assert.equal(state(s).energy,2);
});
test('utility draw targets owner only; clicks on another hero/boss do nothing',async()=>{
  const {session:s,target:t}=setup({seed:2026});const a=select(t,'chrono-posun');
  assert.deepEqual(a.eligibleTargetIds,['chronos']);
  const before=s.snapshot();assert.equal((await click(t,'ember')).error,'INVALID_TARGET');assert.deepEqual(s.snapshot(),before);
  assert.ok((await click(t,'chronos')).ok);assert.equal(state(s).energy,3);assert.equal(state(s).hand.length,6);
});
test('hybrid shield/damage card selects ally, executes both effects on intended targets',async()=>{
  const team=['aegis','chronos','elixir'],id='elixir-korekcia';
  const {session:s,target:t}=setup({profile:{...createProfile('rescued'),rescue:'Elixir',completed:[1],rewards:[{level:1,kind:'upgrade',cardId:'chrono-rez'}]},team,seed:seedFor(team,id)});
  assert.deepEqual(select(t,id).eligibleTargetIds,team);
  assert.equal((await click(t,'excel-hydra')).error,'INVALID_TARGET');
  assert.ok((await click(t,'chronos')).ok);
  assert.equal(state(s).boss.hp,75);assert.equal(hero(s,'chronos').shield,3);
});
test('insufficient energy card cannot be selected, no action consumed',async()=>{
  const {session:s,target:t}=setup();
  assert.ok((await clickAfterSelect(t,'ember-pretazenie','excel-hydra')).ok);
  assert.ok((await clickAfterSelect(t,'chrono-rez','excel-hydra')).ok);
  assert.equal(state(s).energy,1);
  const r=t.selectCard('chrono-prepocet',token(t));
  assert.equal(r.error,'NOT_ENOUGH_ENERGY');assert.equal(t.snapshot().selectedCardId,null);
});
async function clickAfterSelect(t,id,target){select(t,id);return click(t,target);}
test('rapid duplicate target clicks cannot spend twice, old selections cleared at next turn',async()=>{
  let finish;const hold=new Promise(r=>finish=r);
  const {session:s,target:t}=setup({adapter:{present:()=>hold}});
  const a=select(t,'chrono-rez');
  const pending=t.clickTarget('excel-hydra',a.token);
  const duplicate=await t.clickTarget('excel-hydra',a.token);assert.equal(duplicate.error,'STALE_SELECTION');
  assert.equal(state(s).energy,3);finish();assert.ok((await pending).ok);
  select(t,'aegis-validacia');const stale=token(t);
  await s.dispatch({type:'endTurn'},s.snapshot().revision);
  assert.equal(t.snapshot().selectedCardId,null);
  assert.equal((await t.clickTarget('ember',stale)).error,'STALE_SELECTION');
});
test('stale selection cannot act on a replacement attempt or another boss',async()=>{
  const {session:s,target:t}=setup();const a=select(t,'chrono-rez');
  assert.ok(s.retryBattle({confirmed:true,seed:99},s.snapshot().revision).ok);
  assert.equal((await t.clickTarget('excel-hydra',a.token)).error,'STALE_SELECTION');
  assert.equal(state(s).energy,4);assert.equal(t.snapshot().selectedCardId,null);
});
test('second boss attack target is actual Keeper not Hydra; self redirect confirms only Aegis',async()=>{
  const p={...createProfile('second'),completed:[1],rewards:[{level:1,kind:'unlock',cardId:'aegis-sklad'}]};
  assert.equal(validProfile(p),true);
  const ranks={...Object.fromEntries(createBattle({team:TEAM,bossId:'excel-hydra'}).deck.map(id=>[id,1])),
    'elixir-obnova':1,'elixir-hodnoty':1,'elixir-korekcia':1,'aegis-sklad':1};
  const {session:s,target:t}=setup({profile:p,bossId:'deadline-keeper',seed:seedFor(TEAM,'aegis-sklad',ranks,'deadline-keeper')});
  assert.deepEqual(select(t,'aegis-sklad').eligibleTargetIds,['aegis']);
  assert.equal((await click(t,'chronos')).error,'INVALID_TARGET');assert.ok((await click(t,'aegis')).ok);
  assert.equal(state(s).redirect,'aegis');assert.equal(hero(s,'aegis').shield,5);
  const attack=s.snapshot().battle.view.hand.find(c=>c.target==='boss'&&c.enabled);
  assert.ok(attack,'expected available attack card');
  assert.deepEqual(select(t,attack.id).eligibleTargetIds,['deadline-keeper']);
  assert.equal((await click(t,'excel-hydra')).error,'INVALID_TARGET');
  assert.ok((await click(t,'deadline-keeper')).ok);
});
