import assert from 'node:assert/strict'
import {test} from 'node:test'
import {action, context} from '../../../v2/live/combat.mjs'
import {cards} from '../b2-cards.mjs'
import {auditor, start, intent, resolve} from './auditor.mjs'

const life = [48, 32, 28]
const fresh = (turn = 1, hp = 168) => ({...start(life), turn, before: hp, boss: hp})
const entries = keys => [...keys].map(key => ({key, owner: 'vgd'.includes(key) ? 0 : 'aru'.includes(key) ? 1 : 2}))
const casts = keys => ({actions: entries(keys)})
const entry = event => ({owner: event.owner, key: event.id})

test('B4.1h · two cycles, report resets findings but carries the last two ability keys', () => {
  assert.deepEqual([auditor.status, start(life).boss, auditor.phaseAt], ['provisional', 168, 84])
  let s = fresh()
  for (const [seq, name, forces, hp, count, recent] of [
    ['av', 'Záznam o pochybení', [16, 0, 0], [39, 32, 28], 0, 'av'],
    ['aug', 'Nedostatok dôkazov', [8, 8, 8], [38, 31, 27], 1, 'ug'],
    ['ga', 'Záverečná správa', [26, 0, 0], [19, 31, 27], 2, 'ga'],
    ['ua', 'Záznam o pochybení', [0, 20, 0], [19, 18, 27], 1, 'ua'],
    ['avw', 'Nedostatok dôkazov', [8, 8, 8], [18, 17, 26], 2, 'vw'],
    ['wu', 'Záverečná správa', [0, 0, 30], [18, 17, 3], 3, 'wu']
  ]) {
    const ready = {...s, sh: [7, 7, 7]}
    const r = resolve(ready, casts(seq))
    assert.deepEqual(r.strike, intent(ready, casts(seq)))
    assert.deepEqual([r.strike.name, r.strike.forces, r.after.life], [name, forces, hp])
    assert.deepEqual([r.strike.findings, r.after.recent, r.after.findings], [count, [...recent], s.turn % 3 ? count : 0])
    s = r.after
  }
  assert.deepEqual([s.turn, intent(s).name], [7, 'Záznam o pochybení'])
})

test('B4.1h · deal 28, same cards, energy, shield and damage, one less finding by reordering', () => {
  const ctx = context({})
  // The live engine supplies draws and casts. Resolve all boss attacks in B4.
  const second = action(ctx, ctx.begin(28), 'end').after
  const a = action(ctx, second, 'a')
  const third = action(ctx, a.after, 'end').after
  assert.deepEqual(third.hand, ['r', 'v', 'd', 'w', 'a'])
  const first = resolve(fresh()).after
  const s = resolve({...first, boss: first.boss - a.raw}, {actions: [entry(a)]}).after
  assert.deepEqual([s.recent, s.life, s.boss], [['a'], [24, 24, 20], 160])
  for (const [order, findings, force, hp] of [['avw', 1, 19, 13], ['vwa', 0, 15, 17]]) {
    let live = third
    const actions = []
    for (const key of order) {
      const event = action(ctx, live, key)
      actions.push(entry(event))
      live = event.after
    }
    const boss = s.boss - (third.boss - live.boss)
    assert.deepEqual([live.e, live.sh, boss, live.weak], [1, [8, 0, 0], 152, true])
    const r = resolve({...s, sh: live.sh, weak: live.weak, boss}, {actions})
    assert.deepEqual([r.strike.findings, r.strike.force, r.after.life], [findings, force, [hp, 24, 20]])
  }
})

test('B4.1h · deal 2, third distinct ability saves the team shield and prevents HP loss', () => {
  const ctx = context({})
  let live = ctx.begin(2)
  const actions = []
  for (const key of 'gwa') {
    const event = action(ctx, live, key)
    live = event.after
    actions.push(entry(event))
    if (key === 'g') continue
    const s = {...fresh(2), boss: 168 - (live.before - live.boss), sh: live.sh, weak: live.weak}
    const r = resolve(s, {actions})
    const saved = key === 'a'
    assert.deepEqual([live.e, live.sh, r.strike.force], [saved ? 0 : 1, [5, 5, 5], 5])
    assert.deepEqual([r.interrupted, r.strike.needed], [saved, saved ? 0 : 1])
    assert.deepEqual(r.stripped, saved ? [0, 0, 0] : [5, 5, 5])
    assert.deepEqual(r.loss, saved ? [0, 0, 0] : [5, 5, 5])
    assert.equal(r.fullBlocks, saved ? 3 : 0)
  }
})

test('B4.1h · 40 active card keys, all ordered pairs, identity independent of owner and effect class', () => {
  let pairs = 0
  for (const a of cards) for (const b of cards) {
    const same = a.id === b.id
    const p = intent(fresh(), {actions: [{owner: 0, key: a.key}, {owner: a.heroId === b.heroId ? 0 : 1, key: b.key}]})
    assert.deepEqual([p.lastRepeated, p.distinct, p.bonus], [same, same ? 1 : 2, same ? 4 : 0])
    pairs++
  }
  assert.equal(pairs, 1600)
})

test('B4.1h · a tier upgrade keeps identity, a replacement in the same slot changes it', () => {
  const get = prize => {
    const ctx = context({prize})
    return action(ctx, ctx.begin(1), 'a')
  }
  const upgraded = get('+a'), replacement = get('*a')
  assert.deepEqual([upgraded.rank, upgraded.id, replacement.id], [2, 'a', 'B'])
  const s = {...fresh(3), recent: ['a']}
  assert.equal(intent(s, {actions: [entry(upgraded)]}).lastRepeated, true)
  assert.equal(intent(s, {actions: [entry(replacement)]}).lastRepeated, false)
})

test('B4.1h · an ultimate counts once, additional hits and passive reactions do not add records', () => {
  const ctx = context({prize: '+a'})
  let live = ctx.begin(3)
  for (const key of ['w', 'p', 'u', 'end']) live = action(ctx, live, key).after
  const shield = action(ctx, live, 'g')
  const ulti = action(ctx, shield.after, '!1')
  assert.deepEqual([ulti.id, ulti.after.e], ['!1', 0])
  const r = resolve({...fresh(2), recent: ['a'], sh: shield.after.sh},
    {actions: [entry(shield), entry(ulti)], tick: 2, perBlock: 4, reflectCap: 8})
  assert.deepEqual([r.after.recent, r.strike.distinct, r.after.findings], [['g', '!1'], 2, 0])
  const base = context({})
  const first = action(base, base.begin(4), 'v')
  const second = action(base, first.after, 'a')
  const last = action(base, second.after, 'u')
  assert.equal(last.hits.length, 2)
  const p = intent(fresh(), {actions: [first, second, last].map(entry)})
  assert.deepEqual([p.distinct, p.recent, p.findings], [3, ['a', 'u'], 0])
})

test('B4.1h · only the last two casts count and an empty turn does not erase the history', () => {
  const s = resolve(fresh(), casts('av')).after
  const skipped = resolve(s).after
  assert.deepEqual(skipped.recent, ['a', 'v'])
  for (const [keys, repeat] of [['a', true], ['v', true], ['uv', true], ['ua', false], ['uwa', false]]) {
    const p = intent(skipped, casts(keys))
    assert.deepEqual([p.lastRepeated, p.added], [repeat, Number(repeat)])
  }
})

test('B4.1h · one finding per repeat, one inspection surcharge, capped report even after more repeats', () => {
  const s = resolve(fresh(), casts('aaaaa'))
  assert.deepEqual([s.strike.repeats, s.strike.added, s.strike.force, s.after.findings], [4, 3, 20, 3])
  const next = resolve(s.after, casts('aa'))
  assert.deepEqual([next.strike.repeats, next.strike.added, next.strike.distinct, next.strike.needed], [2, 0, 1, 2])
  const fallen = resolve({...next.after, sh: [0, 6, 0]}, casts('a')).after
  assert.equal(fallen.life[1], 0)
  assert.throws(() => intent(fallen, casts('a')), RangeError)
  const r = resolve({...next.after, sh: [0, 7, 0]}, casts('a'))
  assert.equal(r.after.life[1], 1)
  assert.deepEqual([r.strike.lastRepeated, r.strike.force, r.after.findings], [true, 30, 0])
  assert.deepEqual(r.after.recent, ['a', 'a'])
  assert.equal(intent(r.after, casts('a')).added, 1)
})

test('B4.1h · exhaustive sequences up to five casts, every placement of the two turn boundaries', () => {
  let cases = 0
  for (let n = 0; n <= 5; n++) for (let code = 0; code < 3 ** n; code++) {
    const keys = Array.from({length: n}, (_, i) => 'avu'[Math.floor(code / 3 ** i) % 3])
    const repeats = keys.map((key, i) => key === keys[i - 1] || key === keys[i - 2])
    for (let first = 0; first <= n; first++) for (let second = first; second <= n; second++) {
      let s = fresh(), from = 0
      for (const end of [first, second, n]) {
        const r = resolve(s, casts(keys.slice(from, end)))
        const total = Math.min(3, repeats.slice(0, end).filter(Boolean).length)
        assert.equal(r.strike.repeats, repeats.slice(from, end).filter(Boolean).length)
        assert.equal(r.strike.findings, total)
        assert.equal(r.after.findings, s.turn === 3 ? 0 : total)
        assert.deepEqual(r.after.recent, keys.slice(Math.max(0, end - 2), end))
        if (s.turn === 3) assert.equal(r.strike.force, 18 + 4 * total)
        from = end
        s = r.after
      }
      cases++
    }
  }
  assert.equal(cases, 6652)
})

test('B4.1h · 85 vs 84 at announcement, every report total and both earlier moves', () => {
  for (const [hp, phase, single, area, base] of [[85, 1, 16, 8, 18], [84, 2, 19, 10, 21]]) {
    assert.equal(intent(fresh(1, hp)).force, single)
    assert.equal(intent(fresh(1, hp), casts('aa')).force, single + 4)
    assert.equal(intent(fresh(2, hp)).force, area)
    for (let findings = 0; findings <= 3; findings++) {
      const p = intent({...fresh(3, hp), recent: ['v', 'a'], findings})
      assert.deepEqual([p.phase, p.force, p.forces], [phase, base + 4 * findings, [base + 4 * findings, 0, 0]])
    }
  }
})

test('B4.1h · crossing halfway on a cast, burn or retaliation preserves the open case', () => {
  const s = {...fresh(2, 85), recent: ['v', 'a'], findings: 1, sh: [8, 0, 0]}
  const actions = entries('auw')
  for (const r of [resolve({...s, boss: 84}, {actions}), resolve(s, {actions, tick: 1}),
    resolve(s, {actions, perBlock: 1})]) {
    assert.deepEqual([r.strike.phase, r.strike.force, r.after.boss, r.after.findings], [1, 8, 84, 2])
    assert.deepEqual([intent(r.after).phase, intent(r.after).force], [2, 29])
  }
})

test('B4.1h · shields are stripped before impact, never feeding block reactions or reflection', () => {
  const s = {...fresh(2), sh: [4, 5, 13], ward: 3}
  const effects = {perBlock: 4, reflectCap: 8}
  const loss = resolve(s, {...effects, ...casts('ava')})
  assert.deepEqual([loss.stripped, loss.blocked, loss.loss], [[4, 5, 5], [0, 0, 8], [8, 8, 0]])
  assert.deepEqual([loss.fullBlocks, loss.echo, loss.reflected, loss.after.boss], [1, 4, 4, 163])
  assert.deepEqual([loss.interrupted, loss.after.findings], [false, 1])
  const saved = resolve(s, {...effects, ...casts('avu')})
  assert.deepEqual([saved.stripped, saved.blocked, saved.loss], [[0, 0, 0], [4, 5, 8], [4, 3, 0]])
  assert.deepEqual([saved.interrupted, saved.echo, saved.reflected, saved.after.boss], [true, 4, 8, 159])
})

test('B4.1h · every shield triple 0–15, both phases, possible weakening and strip prevention', () => {
  let cases = 0
  for (const hp of [84, 85]) for (const weak of [0, 3, 4]) for (const protect of [true, false]) {
    const power = (hp === 84 ? 10 : 8) - weak
    const s = {...fresh(2, hp), weak: !!weak}
    const effects = {...casts(protect ? 'avu' : 'av'), weakPower: weak || 3, perBlock: 4, reflectCap: 8}
    for (let i = 0; i < 4096; i++) {
      const sh = [i & 15, (i >> 4) & 15, i >> 8]
      const r = resolve({...s, sh}, effects)
      let total = 0, full = 0
      for (let j = 0; j < 3; j++) {
        const effective = Math.max(0, sh[j] - (protect ? 0 : 5))
        assert.equal(r.stripped[j], sh[j] - effective)
        assert.equal(r.loss[j], Math.max(0, power - effective))
        assert.equal(r.blocked[j] + r.loss[j], power)
        total += Math.min(effective, power)
        if (effective >= power) full++
      }
      assert.equal(r.after.boss, hp - full * 4 - Math.min(8, Math.floor(total / 2)))
      cases++
    }
  }
  assert.equal(cases, 49152)
})

test('B4.1h · a repeat can still be the third distinct cast this turn, even on one survivor', () => {
  const s = {...fresh(2), life: [0, 22, 0], recent: ['a'], sh: [8, 8, 8]}
  const early = resolve(s, casts('au'))
  assert.deepEqual([early.strike.target, early.stripped, early.loss], [[1], [0, 5, 0], [0, 5, 0]])
  const r = resolve(s, casts('aur'))
  assert.deepEqual([r.strike.distinct, r.strike.findings, r.interrupted], [3, 1, true])
  assert.deepEqual([r.stripped, r.fullBlocks, r.after.life], [[0, 0, 0], 1, [0, 22, 0]])
})

test('B4.1h · opening HP, tie order, dead slots, redirect and weakening on both attack types', () => {
  const s = {...fresh(3), life: [39, 24, 21], openingLife: [15, 21, 21], weak: true}
  assert.deepEqual(intent(s, casts('aa')).forces, [0, 19, 0])
  const effects = {redirect: 2, weakPower: 4, ...casts('aa')}
  assert.deepEqual(intent(s, effects).forces, [0, 0, 18])
  assert.deepEqual(intent({...s, life: [39, 24, 0]}, effects).forces, [0, 18, 0])
  const area = resolve({...s, turn: 2}, effects)
  assert.deepEqual([area.strike.forces, area.after.weak], [[4, 4, 4], false])
})

test('B4.1h · direct and burning kills cancel all moves, including a forecast shield removal', () => {
  for (const turn of [1, 2, 3]) {
    const s = {...fresh(turn), boss: 2, sh: [7, 5, 2]}
    const direct = resolve({...s, boss: 0}, {tick: 3})
    const fire = resolve(s, {tick: 3, reflectCap: 8, ...casts('aa')})
    assert.deepEqual([direct.tick, fire.tick], [0, 2])
    if (turn === 2) assert.deepEqual(intent(s).stripped, [5, 5, 2])
    for (const r of [direct, fire]) {
      assert.deepEqual([r.strike, r.interrupted, r.outcome, r.reflected], [null, null, 'win', 0])
      assert.deepEqual([r.stripped, r.loss, r.after.findings, r.after.recent], [[0, 0, 0], [0, 0, 0], 0, []])
      assert.equal(intent(r.after), null)
    }
  }
})

test('B4.1h · removal still happens before a terminal reflection, no case carries over', () => {
  const s = {...fresh(2), boss: 3, life: [1, 0, 0], findings: 2, recent: ['a', 'v']}
  for (const [shield, cap, outcome] of [[13, 3, 'win'], [12, 3, 'draw'], [12, 2, 'loss']]) {
    const r = resolve({...s, sh: [shield, 0, 0]}, {reflectCap: cap})
    assert.deepEqual([r.stripped, r.reflected, r.outcome], [[5, 0, 0], cap, outcome])
    assert.deepEqual([r.after.turn, r.after.recent, r.after.findings, r.interrupted], [2, [], 0, null])
    assert.equal(intent(r.after), null)
  }
})

test('B4.1h · previewing and cancelling a repeat does not change frozen inputs or future results', () => {
  const s = Object.freeze({...fresh(2), recent: Object.freeze(['a', 'v']), life: Object.freeze([...life]),
    sh: Object.freeze([5, 6, 8])})
  const actions = Object.freeze(entries('a').map(Object.freeze))
  const effects = Object.freeze({actions})
  const preview = intent(s, effects)
  assert.deepEqual([preview.lastRepeated, preview.added], [true, 1])
  preview.recent.pop()
  preview.stripped.fill(0)
  assert.deepEqual([intent(s).findings, intent(s).recent], [0, ['a', 'v']])
  const r = resolve(s, effects)
  assert.deepEqual(r, resolve(s, effects))
  r.strike.recent.pop()
  r.strike.stripped.fill(0)
  assert.deepEqual([r.after.recent, r.stripped], [['v', 'a'], [5, 5, 5]])
  assert.deepEqual(fresh().recent, [])
})

test('B4.1h · reject invalid states, stale findings, missing keys and unavailable casters', () => {
  for (const patch of [{turn: 0}, {turn: 1.5}, {boss: -1}, {before: 169}, {before: 167},
    {life: [1, 2]}, {sh: [0, 0, -1]}, {openingLife: [0, 1.2, 0]}, {recent: ['a']},
    {turn: 3, recent: ['a', 'u', 'g']}, {turn: 3, recent: [, 'v']}, {turn: 2, recent: [' a']},
    {turn: 2, findings: 1}, {turn: 3, recent: ['a', 'v'], findings: 4},
    {turn: 4, recent: ['a', 'v'], findings: 1}, {findings: -1}]) {
    assert.throws(() => resolve({...fresh(), ...patch}), RangeError)
  }
  for (const actions of [null, 'a', [null], ['a'], [{owner: 0, key: ''}], [{owner: 0, key: 'a '}],
    [{owner: 0}], [{key: 'v'}], [{owner: 3, key: 'x'}], [{owner: 1, key: 'a'}]]) {
    assert.throws(() => intent(start([10, 0, 4]), {actions}), RangeError)
  }
  for (const weakPower of [1, 2.5, 7]) {
    assert.throws(() => intent({...fresh(), weak: true}, {weakPower}), RangeError)
  }
})

test('B4.1h · every supported weakening subtracts its exact value from the first strike', () => {
  for (const weakPower of [2, 3, 4, 5, 6]) {
    const strike = intent({...fresh(), weak: true}, {weakPower})
    assert.deepEqual(strike.forces, [16 - weakPower, 0, 0])
  }
})
