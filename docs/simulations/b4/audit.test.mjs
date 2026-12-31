import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as hydra from './hydra.mjs'
import * as keeper from './keeper.mjs'
import * as inbox from './inbox.mjs'
import * as dashboard from './dashboard.mjs'
import * as query from './query.mjs'
import * as sas from './sas.mjs'
import * as meeting from './meeting.mjs'
import * as auditor from './auditor.mjs'
import * as hallucination from './hallucination.mjs'
import * as corporate from './corporate.mjs'
import * as hydra21 from './v21/hydra.mjs'
import * as keeper21 from './v21/keeper.mjs'
import {withCampaignLabel} from './v21/labels.mjs'

// Independent acceptance cases. These are combat snapshots, not legal decks
// or forecasts of how often the player will reach each phase.
const bosses = [
  [hydra, hydra.hydra, 80, null],
  [keeper, keeper.keeper, 136, 68],
  [inbox, inbox.inbox, 144, 72],
  [dashboard, dashboard.dashboard, 150, 60],
  [query, query.query, 156, 78],
  [sas, sas.sas, 160, 80],
  [meeting, meeting.meeting, 152, 76],
  [auditor, auditor.auditor, 168, 84],
  [hallucination, hallucination.hallucination, 176, 88],
  [corporate, corporate.corporate, 192, 96]
]
const slots = [0, 1, 2]
const ice = obj => {
  if (obj && typeof obj === 'object') {
    Object.freeze(obj)
    for (const x of Object.values(obj)) ice(x)
  }
  return obj
}

function* snapshots() {
  for (const [model, profile, hp, cut] of bosses) {
    for (let mask = 1; mask <= 7; mask++) {
      const living = slots.filter(i => mask & (1 << i))
      const life = slots.map(i => living.includes(i) ? [48, 32, 28][i] : 0)
      const openingHand = living.map(owner => ({owner, id: 'card' + owner, key: 'card' + owner}))
      for (const phase of cut ? [1, 2] : [1]) {
        const boss = phase === 1 ? hp : cut
        let s = {...(model.start ? model.start(life) : {turn: 1, ward: 0, life}), before: boss, boss}
        const door = model === corporate && phase === 2
        if (door) s = {...s, turn: 2, finalTurn: 2}
        for (let i = door ? -1 : 0; i < profile.cycle.length; i++) {
          if (model === inbox) s = {...s, openingHand}
          if (model === hallucination && i === 0) {
            s = model.identify({...s, openingHand, layout: mask}, []).after
          }
          s = {...s, e: 1}
          if (i === -1) yield [model, s, {cover: living[0]}, phase]
          const effects = i === -1 ? {cover: 'team'} : {}
          yield [model, s, effects, phase]
          // Carry the model's real memory forward. Full shields keep the
          // survivor mask and HP fixed as we visit the rest of the cycle.
          const r = model.resolve({...s, sh: [40, 40, 40]}, effects)
          assert.equal(r.outcome, 'active')
          assert.deepEqual(r.after.life, life)
          s = r.after
        }
      }
    }
  }
}

test('B4.1 audit · ten distinct profiles, phase boundaries and all 35 story labels', () => {
  const moves = new Set()
  assert.equal(new Set(bosses.map(([, p]) => p.name)).size, 10)
  for (const [i, [, p, hp, cut]] of bosses.entries()) {
    assert.deepEqual([p.maxHp, p.phaseAt ?? null], [hp, cut])
    assert.equal(p.status, i < 2 ? undefined : 'provisional')
    assert.ok(Object.isFrozen(p) && Object.isFrozen(p.cycle) && p.cycle.every(Object.isFrozen))
    for (const move of p.cycle) moves.add(move.name)
  }
  moves.add(dashboard.dashboard.cycle[2].offline)
  moves.add(corporate.corporate.finale.name)
  moves.add(hallucination.hallucination.upgrade)
  assert.equal(moves.size, 35)
  const seen = new Set()
  for (const [model, s, effects, phase] of snapshots()) {
    const p = model.intent(s, effects)
    assert.equal(p.phase, phase)
    seen.add(p.name)
  }
  const s = {...hallucination.start([48, 32, 28]), turn: 2, before: 89, boss: 88}
  seen.add(hallucination.resolve(s).upgrade)
  assert.deepEqual(seen, moves)
})

test('B4.1 audit · preview, real shields, HP and counters agree across all survivor masks', () => {
  let cases = 0
  for (const [model, state, branch] of snapshots()) {
    for (const redirect of [null, ...slots]) for (const weak of [false, true]) {
      for (const sh of [[0, 0, 0], [5, 5, 5], [0, 9, 24], [40, 40, 40]]) {
        const s = ice({...state, weak, sh})
        const effects = ice({...branch, redirect, tick: 1, perBlock: 4, reflectCap: 8})
        const p = model.intent(s, effects)
        const r = model.resolve(s, effects)
        assert.deepEqual(r.strike, p)
        assert.deepEqual(model.intent(s, effects), p)
        assert.equal(p.forces.length, 3)
        assert.ok(p.forces.every(n => Number.isSafeInteger(n) && n >= 0))
        assert.deepEqual([...p.target].sort(), slots.filter(i => p.forces[i] > 0))
        assert.ok(p.target.every(i => s.life[i] > 0))
        assert.equal(p.fortify, p.target.length === 0)

        const blocked = sh.map((n, i) => Math.min(n - (r.stripped?.[i] ?? 0), p.forces[i]))
        const life = s.life.map((hp, i) => Math.max(0, hp - p.forces[i] + blocked[i]))
        const blocks = p.target.filter(i => blocked[i] === p.forces[i]).length
        const reflected = Math.min(8, Math.floor((blocked[0] + blocked[1] + blocked[2]) / 2))
        assert.deepEqual(r.blocked, blocked)
        assert.deepEqual(r.loss, life.map((hp, i) => s.life[i] - hp))
        assert.deepEqual(r.after.life, life)
        assert.deepEqual([r.tick, r.fullBlocks, r.echo, r.reflected], [1, blocks, 4 * blocks, reflected])
        const boss = s.boss - 1 - Math.max(0, 4 * blocks + reflected - s.ward)
        assert.deepEqual([r.after.boss, r.after.before], [boss, boss])
        const active = life.some(Boolean)
        assert.equal(r.outcome, active ? 'active' : 'loss')
        assert.equal(r.after.turn, s.turn + Number(active))
        assert.equal(r.after.weak, weak && p.fortify)
        cases++
      }
    }
  }
  assert.equal(cases, 63 * 7 * 4 * 2 * 4)
})

test('B4.1 audit · direct kills and lethal fire cancel every response without a second turn', () => {
  let cases = 0
  for (const [model, s, e] of snapshots()) {
    for (const boss of [0, 1]) {
      const state = ice({...s, boss, sh: [40, 40, 40]})
      const effects = ice({...e, tick: 5, perBlock: 4, reflectCap: 8, actionLoss: [s.before - boss]})
      const r = model.resolve(state, effects)
      assert.deepEqual([r.tick, r.outcome, r.strike, r.interrupted], [boss, 'win', null, null])
      assert.deepEqual([r.loss, r.fullBlocks, r.echo, r.reflected], [[0, 0, 0], 0, 0, 0])
      assert.deepEqual([r.after.turn, r.after.life, r.after.boss], [s.turn, s.life, 0])
      assert.equal(model.intent(r.after), null)
      cases++
    }
  }
  assert.equal(cases, 882)
})

test('B4.1 audit · v21 exposes exactly two alternative titles, including cancellations', () => {
  const seen = new Set()
  for (const [model, s, e] of snapshots()) {
    if (model !== hydra && model !== keeper) continue
    const legacy = model === hydra ? hydra21 : keeper21
    const p = model.intent(s, e)
    const name = p.name === 'Trojité hodnotenie' ? 'Trojitý výdych' :
      p.name === 'Časová pečiatka' ? 'Posledný podpis' : p.name
    if (name !== p.name) seen.add(name)
    assert.deepEqual(legacy.intent(s, e), {...p, name})
    const r = model.resolve(s, e)
    assert.deepEqual(legacy.resolve(s, e), {...r, strike: {...r.strike, name}})
    const fire = {...e, tick: s.boss}
    assert.deepEqual(legacy.resolve(s, fire), model.resolve(s, fire))
    assert.equal(legacy.intent({...s, boss: 0}), null)
  }
  assert.deepEqual(seen, new Set(['Trojitý výdych', 'Posledný podpis']))
  const unexpected = {intent: () => ({name: 'unknown', force: 17})}
  assert.deepEqual(withCampaignLabel(unexpected, 'A', 'B').intent(), unexpected.intent())
})
