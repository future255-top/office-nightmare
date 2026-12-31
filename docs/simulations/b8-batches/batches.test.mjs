import test from 'node:test'
import assert from 'node:assert/strict'
import {players, runPairs} from '../b8/run.mjs'
import {planRange, parts, runPart, checkCoverage} from './batches.mjs'

const maxSeed = 4_294_967_295

for (const [size, count, lastStart] of [[1,100,100], [7,15,99], [37,3,75], [100,1,1], [101,1,1]]) {
  test('1..100 in parts of ' + size + ' covers every seed once in either order', () => {
    const plan = planRange(1, 100, size)
    const forward = [...parts(plan)]
    assert.equal(forward.length, count)
    assert.deepEqual(forward.at(-1), {first: lastStart, last: 100})
    assert.deepEqual([...parts(plan, {reverse: true})], forward.toReversed())
    let next = 1
    for (const {first, last} of forward) {
      assert.equal(first, next)
      assert.equal(last, Math.min(first + size - 1, 100))
      next = last + 1
    }
    assert.equal(next, 101)
    for (const reverse of [false, true]) {
      assert.deepEqual(checkCoverage(plan, parts(plan, {reverse})), {parts: count, deals: 100, fights: 600})
    }
  })
}

test('the full seed domain is lazy from both ends, including the last partial part', () => {
  const full = planRange(1, maxSeed, 1)
  assert.equal(full.count, maxSeed)
  assert.deepEqual(parts(full).next().value, {first: 1, last: 1})
  assert.deepEqual(parts(full, {reverse: true}).next().value, {first: maxSeed, last: maxSeed})
  const tail = planRange(maxSeed - 4, maxSeed, 3)
  assert.deepEqual([...parts(tail)], [
    {first: maxSeed - 4, last: maxSeed - 2}, {first: maxSeed - 1, last: maxSeed}
  ])
  const one = planRange(maxSeed, maxSeed, Number.MAX_SAFE_INTEGER)
  assert.deepEqual([...parts(one)], [{first: maxSeed, last: maxSeed}])
})

test('invalid ranges, sizes and inconsistent plans fail before a fight', () => {
  for (const value of [0, -1, 0.5, '2', null, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => planRange(value, 10, 1), /seed range/)
    assert.throws(() => planRange(1, value, 1), /seed range/)
    assert.throws(() => planRange(1, 10, value), /part size/)
  }
  assert.throws(() => planRange(10, 9, 1), /seed range/)
  assert.throws(() => planRange(1, maxSeed + 1, 1), /seed range/)
  const plan = planRange(10, 19, 3)
  assert.throws(() => parts({...plan, count: 3}).next(), /part count/)
  assert.throws(() => runPart(plan, {first: 9, last: 11}), /Outside/)
  assert.throws(() => runPart(plan, {first: 10, last: 11}), /Expected part 10\.\.12/)
  assert.throws(() => runPart(plan, {first: 19, last: 20}), /Outside/)
})

test('arbitrary completion order is valid, gaps and duplicates name the affected range', () => {
  const plan = planRange(10, 22, 3)
  const [a, b, c, d, e] = [...parts(plan)]
  assert.deepEqual(checkCoverage(plan, [c, b, a, e, d]), {parts: 5, deals: 13, fights: 78})
  assert.deepEqual(checkCoverage(plan, [b, d, c, e, a]), {parts: 5, deals: 13, fights: 78})
  assert.throws(() => checkCoverage(plan, []), /Missing part 10\.\.12/)
  assert.throws(() => checkCoverage(plan, [e, b, d, a]), /Missing part 16\.\.18/)
  assert.throws(() => checkCoverage(plan, [a, b, c, d]), /Missing part 22\.\.22/)
  for (const list of [[c, c], [a, b, c, c, e], [e, d, c, c, a], [a, b, c, d, e, c]]) {
    assert.throws(() => checkCoverage(plan, list), /Duplicate part 16\.\.18/)
  }
})

test('reject overlaps, shifted boundaries and a different partition of the same range', () => {
  const plan = planRange(1, 100, 37)
  const [a, b, c] = [...parts(plan)]
  assert.throws(() => checkCoverage(plan, [a, {first: 37, last: 74}, c]), /Overlapping/)
  assert.throws(() => checkCoverage(plan, [a, b, {first: 76, last: 100}]), /Expected part 75\.\.100/)
  assert.throws(() => checkCoverage(plan, [a, b, {first: 75, last: 101}]), /Outside/)
  assert.throws(() => checkCoverage(plan, parts(planRange(1, 100, 7))), /Expected part/)
})

test('whole B8 runs match one direct call, including targets, hands and search counts', () => {
  const seeds = [45, 46, 47, 48, 49]
  const original = runPairs(seeds)
  const plan = planRange(45, 49, 2)
  assert.equal(players.length, 6)
  for (const reverse of [false, true]) {
    const completed = [...parts(plan, {reverse})]
    const rows = completed.flatMap(part => runPart(plan, Object.freeze(part)))
    assert.deepEqual(rows.map(r => r.seed), reverse ? [49, 47, 48, 45, 46] : seeds)
    assert.deepEqual(rows.toSorted((a, b) => a.seed - b.seed), original)
    for (const row of rows) {
      for (const {id} of players) {
        const run = row[id]
        assert.equal(run.record.rescue, 'elixir')
        assert.equal(run.record.seed, row.seed)
        assert.deepEqual(run.hand, row.beginner.hand)
        assert.notEqual(run.outcome, 'incomplete')
      }
    }
  }
})

test('maximum seed runs all six strategies without wrapping', () => {
  const plan = planRange(maxSeed, maxSeed, 1)
  const [part] = parts(plan)
  assert.deepEqual(runPart(plan, part), runPairs([maxSeed]))
})
