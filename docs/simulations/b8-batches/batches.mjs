// D1 · Inclusive seed ranges. Only the original B8 runner makes decisions.
import {players, runPairs} from '../b8/run.mjs'

const maxSeed = 0xffffffff
const positive = n => Number.isSafeInteger(n) && n > 0

function validateRange(first, last) {
  if (!positive(first) || !positive(last) || first > last || last > maxSeed) {
    throw new RangeError('Invalid seed range ' + first + '..' + last)
  }
}

export function planRange(first, last, size) {
  validateRange(first, last)
  if (!positive(size)) throw new RangeError('Invalid part size ' + size)
  return Object.freeze({first, last, size, count: Math.ceil((last - first + 1) / size)})
}

// Recompute derived data at the boundary, including for a plan read from JSON.
export function checkedPlan(plan) {
  const valid = planRange(plan.first, plan.last, plan.size)
  if (valid.count !== plan.count) throw new RangeError('Invalid part count')
  return valid
}

function partAt(plan, index) {
  const first = plan.first + index * plan.size
  const last = first + Math.min(plan.size - 1, plan.last - first)
  return {first, last}
}

export function* parts(plan, {reverse = false} = {}) {
  const spec = checkedPlan(plan)
  for (let i = 0; i < spec.count; i++) {
    yield partAt(spec, reverse ? spec.count - 1 - i : i)
  }
}

export function indexOfPart(plan, {first, last}) {
  validateRange(first, last)
  const label = first + '..' + last
  if (first < plan.first || last > plan.last) throw new RangeError('Outside plan: ' + label)
  const index = Math.floor((first - plan.first) / plan.size)
  const expected = partAt(plan, index)
  if (last > expected.last) throw new RangeError('Overlapping part boundaries: ' + label)
  if (first !== expected.first || last !== expected.last) {
    throw new RangeError('Expected part ' + expected.first + '..' + expected.last + ', got ' + label)
  }
  return index
}

// Verify descriptors, not fight results. Consume either edge without storing
// it. Only indices received out of order inside the remaining gap need a Set.
export function checkCoverage(plan, completed) {
  const spec = checkedPlan(plan)
  let low = 0, high = spec.count - 1
  const pending = new Set()
  for (const part of completed) {
    const index = indexOfPart(spec, part)
    if (index < low || index > high || pending.has(index)) {
      throw new Error('Duplicate part ' + part.first + '..' + part.last)
    }
    if (index === low) low++
    else if (index === high) high--
    else pending.add(index)
    while (pending.delete(low)) low++
    while (pending.delete(high)) high--
  }
  if (low <= high) {
    const missing = partAt(spec, low)
    throw new Error('Missing part ' + missing.first + '..' + missing.last)
  }
  const deals = spec.last - spec.first + 1
  return {parts: spec.count, deals, fights: deals * players.length}
}

export function runPart(plan, part) {
  indexOfPart(checkedPlan(plan), part)
  const rows = []
  for (let seed = part.first; seed <= part.last; seed++) {
    const [row] = runPairs([seed], players)
    for (const {id} of players) {
      const run = row[id]
      if (run?.strategy !== id || run.record?.seed !== seed || run.record.rescue !== 'elixir' ||
          !['win', 'loss', 'draw'].includes(run.outcome)) {
        throw new Error('Invalid run ' + id + ' on seed ' + seed + ': ' +
          (run?.error?.message ?? 'incomplete or mismatched result'))
      }
    }
    rows.push(row)
  }
  return rows
}
