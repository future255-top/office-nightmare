import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as auditor from '../b4/auditor.mjs'
import {auditorChallenges} from './auditor-challenges.mjs'
import {restoreLoadoutBattle} from './effects.mjs'
import {battle, hit, json, prepare, earned, settle, checkCampaign, playRounds} from './challenge-fixtures.mjs'

const story = prepare('auditor')
const ids = ['auditor-change', 'auditor-proof', 'auditor-clean']
const [change, proof, clean] = ids
const clear = setup => playRounds(setup, auditor, [
  'Avad', 'wga', 'Avdp', 'Avad', 'wga', 'Avdp', 'aud', 'wga', 'Avwd', 'aud', 'apd', 'aud'
].map(keys => [...keys]))

// Isolate strip, knockout and shield thresholds with synthetic primary effects.
// B3 still pays for each card or ultimate. B4 owns the two-key history.
const burn = {boss: 1, fire: [4]}
const file = [{keys: 'a'}, {keys: 'dvp'}, {keys: 'ad'}]
function probe(rounds, options, setup = story) {
  const deal = i => ({hand: [...(rounds[i]?.keys ?? [])].filter(k => k !== '!0')})
  const run = battle(setup, auditor, {...options, ...deal(0)})
  for (const [i, {keys = [], guard = 40, boss, fire = [], reflect = false}] of rounds.entries()) {
    const actions = []
    for (const key of keys) {
      run.cast(key)
      actions.push({key, owner: {a: 1, d: 0, v: 0, p: 2, w: 2, '!0': 0}[key]})
    }
    const {heroes} = run.current
    heroes.team.forEach(h => { h.shield = h.hp ? guard : 0 })
    if (boss !== undefined) heroes.boss = boss
    heroes.fire = fire
    heroes.round.reflect ||= reflect
    const step = run.impact({actions}, deal(i + 1))
    if (!step.opening) break
  }
  return run.steps
}
const goals = rounds => settle(story, probe(rounds)).completed

test('B6.2h · clean first win across two phases, return and single claims', () => {
  assert.deepEqual(auditorChallenges.map(g => g.id), ids)
  const steps = clear(story)
  assert.deepEqual(steps.map(b => b.heroes.boss), [153,144,130,115,106,92,67,58,51,26,11,0])
  assert.deepEqual(steps.at(-1).heroes.team.map(h => h.hp), [3,20,16])
  assert.ok(steps.slice(0, -1).every(s => s.result.strike.repeats === 0))
  assert.deepEqual(steps[2].result.after.recent, ['d', 'p'])
  checkCampaign(story, clear, ids, probe([...file.slice(0, 2), burn]))
})

test('B6.2h · a report resets findings but remembers both keys, even after three findings', () => {
  const start = [{keys: 'a'}, {keys: 'avd'}, {keys: 'vd'}]
  for (const [keys, repeats] of [['vd', 2], ['dw', 1], ['wp', 0], ['w', 0]]) {
    const steps = probe([...start, {keys}, burn])
    const report = steps[2].result
    assert.deepEqual([report.strike.findings, report.strike.force, report.after.findings], [3, 30, 0])
    assert.deepEqual(report.after.recent, ['v', 'd'])
    const next = steps[3].result.strike
    assert.deepEqual([next.repeats, next.findings, next.bonus], [repeats, repeats, repeats ? 4 : 0])
    assert.deepEqual(settle(story, steps).completed, keys === 'wp' ? [change, proof] : [proof])
  }
  assert.deepEqual(goals([{}, {}, {keys: 'a'}, {keys: 'dv'}, burn]), [])
  // Reversing the pair evicts the older key before the second cast.
  const reversed = probe([...start, {keys: 'dv'}, burn])
  assert.equal(reversed[3].result.strike.repeats, 1)
  assert.deepEqual(settle(story, reversed).completed, [proof])
})

test('B6.2h · stripping is not a block, full evidence and full shields are both needed', () => {
  for (const boss of [85, 84]) {
    const n = boss === 85 ? 8 : 10
    for (const delta of [-1, 0, 1]) {
      assert.deepEqual(goals([{boss}, {keys: 'dvp', guard: n + delta}, burn]), delta < 0 ? [] : [proof])
    }
    const steps = probe([{boss}, {keys: 'dv', guard: n + 5}, burn])
    assert.deepEqual(steps[1].result.stripped, [5, 5, 5])
    assert.equal(steps[1].result.fullBlocks, 3)
    assert.deepEqual(settle(story, steps).completed, [])
  }
  const short = probe([{}, {keys: 'adv'}, burn], {hp: {ember: 0}})
  assert.deepEqual(settle(story, short).completed, [])
})

test('B6.2h · activity in every round and a surviving report target, even on a counter', () => {
  for (let i = 0; i < 3; i++) {
    const rounds = file.map((r, j) => i === j ? {} : r)
    assert.ok(!goals([...rounds, burn]).includes(clean))
  }
  assert.deepEqual(goals([...file, burn]), [proof, clean])
  const start = file.slice(0, 2)
  assert.deepEqual(goals([...start, {...file[2], ...burn}]), [proof])
  assert.deepEqual(goals([...start, {...file[2], boss: 1, reflect: true}]), [proof, clean])
  const knockout = probe([...start, {...file[2], boss: 1, guard: 4, reflect: true}],
    {hp: {aegis: 12, chronos: 11, ember: 10}})
  assert.equal(knockout.at(-1).result.outcome, 'win')
  assert.deepEqual(settle(story, knockout).completed, [proof])
})

test('B6.2h · no credit after a clean report if the next area attack causes defeat or a draw', () => {
  for (const reflect of [false, true]) {
    const steps = probe([...file, {keys: 'wp'}, {boss: 1, guard: 7, reflect}],
      {hp: {aegis: 1, chronos: 1, ember: 1}})
    const result = settle(story, steps)
    assert.equal(result.outcome, reflect ? 'draw' : 'loss')
    assert.deepEqual(result.completed, [])
    assert.equal(result.fragment, null)
  }
})

test('B6.2h · reject changed counts, key order, owner, strip, bonus and post-report memory', () => {
  const steps = probe([...file, burn])
  for (const corrupt of [
    s => { delete s[0].audit },
    s => { s[0].audit.played.chronos = 0 },
    s => { s[1].audit.actions.reverse() },
    s => { s[1].audit.actions[0].owner = 2 },
    s => { s[1].result.stripped[0] = 5 },
    s => { s[1].audit.sh[2] = 0 },
    s => { s[2].result.strike.bonus = 4 },
    s => { s[2].result.after.recent = [] }
  ]) {
    const altered = json(steps)
    corrupt(altered)
    assert.throws(() => settle(story, altered), RangeError)
  }
})

const plan = (auditorRule, selected = ['auditor']) => ({...earned('auditor', ids, selected), auditorRule})
const guards = b => b.heroes.team.map(h => h.shield)
function award(setup, options, keys = 'aud') {
  const run = battle(setup, auditor, {hand: [...keys], ...options})
  for (const key of keys) run.cast(key, hit({a: 8, u: 10, d: 4, p: 3}[key]))
  return run
}

test('B6.2h · choose the lead, non-caster or signer, preserving two points per survivor', () => {
  for (const [rule, expected] of [[undefined, [2,2,2]], ['lead', [1,4,1]],
    ['reserve', [1,1,4]], ['sign', [4,1,1]]]) {
    const setup = plan(rule)
    const run = award(setup)
    const b = run.current
    assert.deepEqual(guards(b), expected)
    assert.equal(b.activations.length, 1)
    if (rule) assert.deepEqual(b.activations[0].shares.map(s => s.amount), expected)
    assert.deepEqual(restoreLoadoutBattle(setup, json(b)), b)
    const step = run.impact({}, {hand: ['a','u','d']})
    assert.deepEqual(step.audit.actions.map(a => a.key), ['a','u','d'])
    assert.equal(step.result.blocked[0], expected[0])
    for (const key of 'aud') run.cast(key)
    assert.deepEqual(run.current.activations, [])
    assert.deepEqual(guards(run.current), [0,0,0])
  }
  assert.deepEqual(guards(award(plan('reserve'), {}, 'apd').current), [2,2,2])
  assert.deepEqual(guards(award(plan('sign'), {hp: {ember: 0}}).current), [3,1,0])
  assert.deepEqual(guards(award(plan('reserve'), {hp: {ember: 0}}).current), [2,2,0])
  const solo = battle(plan('lead'), auditor, {hand: ['a','r','u'], hp: {aegis: 0, ember: 0}})
  for (const key of 'aru') solo.cast(key)
  assert.deepEqual(guards(solo.current), [0,2,0])
})

test('B6.2h · reserve prefers fewer HP then party order, Dashboard receives a single grant', () => {
  for (const [hp, expected] of [[{}, [1,1,4]], [{aegis: 20, ember: 20}, [4,1,1]]]) {
    const run = battle(plan('reserve'), auditor, {hp, hand: ['a','r','u']})
    for (const key of 'aru') run.cast(key)
    assert.deepEqual(guards(run.current), expected)
  }
  const setup = plan('lead', ['auditor','dashboard'])
  const b = award(setup).current
  assert.deepEqual(guards(b), [4,4,1])
  assert.deepEqual(b.activations.map(e => e.id), ['auditor','dashboard'])
  assert.deepEqual(restoreLoadoutBattle(setup, json(b)), b)
  const lethal = award(setup, {boss: 22}).current
  assert.equal(lethal.heroes.boss, 0)
  assert.deepEqual(lethal.activations, [])
  assert.deepEqual(guards(lethal), [0,0,0])
})

test('B6.2h · an ultimate counts once, evidence survives JSON with or without the fragment', () => {
  for (const setup of [story, plan('sign')]) {
    const steps = probe([{}, {keys: ['a','p','!0']}, burn], {charge: 6}, setup)
    assert.equal(steps[1].result.strike.distinct, 3)
    const result = settle(setup, json(steps))
    assert.deepEqual(result.completed, setup === story ? [proof] : [])
    const altered = json(steps)
    altered[1].audit.actions.pop()
    assert.throws(() => settle(setup, altered), RangeError)
  }
  const setup = plan('sign')
  const won = settle(setup, clear(setup))
  assert.equal(won.outcome, 'win')
  assert.equal(won.fragment, null)
  assert.deepEqual(won.completed, [])
})

test('B6.2h · no option before claim, without the fragment or after switching mid-battle', () => {
  const setup = plan('sign')
  const saved = json(award(setup).current)
  assert.throws(() => restoreLoadoutBattle(plan('lead'), saved), RangeError)
  assert.throws(() => award({...earned('auditor', [proof]), auditorRule: 'sign'}), RangeError)
  assert.throws(() => award(plan('lead', [])), RangeError)
  assert.throws(() => award({...setup, challenges: {...setup.challenges, claimed: []}}), RangeError)
})

test('B6.2h · the fourth cast may be the third distinct key, the next cast cannot pay again', () => {
  for (const [rule, expected] of [['lead', [1,4,1]], ['sign', [4,1,1]]]) {
    const setup = plan(rule)
    const run = battle(setup, auditor, {hand: ['a','p','d','v'], energy: 5})
    run.cast('a', hit(8))
    run.cast('p', hit(3))
    // Synthetic B7 return from discard, still paid for and logged by B3.
    run.current.heroes.hand.push('a')
    run.cast('a', hit(8))
    assert.deepEqual(run.current.activations, [])
    run.cast('d', hit(4))
    assert.deepEqual(guards(run.current), expected)
    run.cast('v', {type: 'shield', target: 'aegis', amount: 8})
    assert.deepEqual(run.current.activations, [])
    const step = run.impact({perBlock: 4})
    assert.deepEqual(step.audit.actions.map(a => a.key), ['a','p','a','d','v'])
    assert.equal(step.result.strike.repeats, 1)
    assert.equal(settle(setup, run.steps).outcome, 'active')
  }
})
