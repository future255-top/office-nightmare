// U3 · Select contrasts using the reference deals only. Keep both players
// fixed on the disjoint sample, even if a different player leads there.
import {isDeepStrictEqual as equal} from 'node:util'
import {pathToFileURL} from 'node:url'
import {cards} from '../b2-cards.mjs'
import {players} from '../b8/run.mjs'
import {parts, planRange} from '../b8-batches/batches.mjs'
import {openMeasurement} from '../b8-batches/checkpoints.mjs'
import {summarizeParts} from '../b8-batches/summary.mjs'
import {resumeUsage} from './batch-usage.mjs'
import {analyzeUsage} from './usage.mjs'

const ids = players.map(p => p.id)
const cardKeys = new Set(cards.map(c => c.key))
const byRate = (a, b) => b.playedTurns * a.opportunityTurns - a.playedTurns * b.opportunityTurns

export function selectContrasts(reference) {
  const ranked = []
  for (const card of cards) {
    if (!Object.hasOwn(reference.strategies[ids[0]].cards, card.id)) continue
    // Stable sort preserves B8 player order for equal rates.
    const rates = ids.map(id => ({id, ...reference.strategies[id].cards[card.id]}))
      .filter(c => c.opportunityTurns > 0)
      .sort(byRate)
    if (rates.length < 2) continue
    const high = rates[0], low = rates.find(r => byRate(r, rates.at(-1)) === 0)
    const numerator = byRate(low, high)
    if (!numerator) continue
    ranked.push({id: card.id, key: card.key, high: high.id, low: low.id,
      numerator, denominator: high.opportunityTurns * low.opportunityTurns})
  }
  // Compare exact fractions for these bounded samples, then the stable B2 ID.
  ranked.sort((a, b) => b.numerator * a.denominator - a.numerator * b.denominator ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return ranked.slice(0, 2).map(({id, key, high, low}) => ({id, key, high, low}))
}

export function checkD3(usage, summary) {
  if (usage.deals !== summary.deals || usage.fights !== summary.deals * ids.length ||
      usage.rules !== summary.rules || usage.rescue !== summary.rescue ||
      !equal(Object.keys(summary.strategies).sort(), [...ids].sort()) ||
      !equal(Object.keys(usage.strategies).sort(), [...ids].sort())) {
    throw Error('D3 sample mismatch')
  }
  for (const id of ids) {
    const a = usage.strategies[id], b = summary.strategies[id]
    if (a.version !== b.version || a.fights !== b.completed || b.completed !== summary.deals ||
        !equal({...a.outcomes, incomplete: 0}, b.outcomes)) {
      throw Error('D3 outcome mismatch for ' + id)
    }
  }
}

function openings(row, contrasts, examples) {
  for (const {id, key, high, low} of contrasts) {
    if (examples[id] && row.seed >= examples[id].seed) continue
    // Same first decision. The lower-rate player must also skip the card
    // throughout the opening turn, not simply play it later in that turn.
    if (row[high].record.moves[0][0] !== key) continue
    const first = analyzeUsage(row[high].record, {details: true}).trace[0]
    const other = analyzeUsage(row[low].record, {details: true}).trace
    if (other.some(s => s.turn === 1 && s.move[0] === key)) continue
    if (!equal(first.hand, other[0].hand) || first.energy !== other[0].energy ||
        !other[0].options.some(([k]) => k === key)) throw Error('Different opening on ' + row.seed)
    examples[id] = {seed: row.seed, turn: first.turn, decision: first.index,
      hand: first.hand, energy: first.energy, choices: {[high]: first.move, [low]: other[0].move}}
  }
}

function inspect(config, usage, contrasts) {
  const store = openMeasurement(config)
  const examples = Object.fromEntries(contrasts.map(c => [c.id, null]))
  const finishers = Object.fromEntries(ids.map(id => [id, {cardWins: 0, withAlternative: 0}]))
  function* verified() {
    for (const part of parts(store.plan)) {
      const rows = store.load(part)
      if (!rows) throw Error('Missing part ' + part.first + '..' + part.last)
      for (const row of rows) {
        openings(row, contrasts, examples)
        for (const id of ids) {
          const run = row[id]
          const key = run.record.moves.at(-1)[0]
          if (run.outcome !== 'win' || !cardKeys.has(key)) continue
          const last = analyzeUsage(run.record, {details: true}).trace.at(-1)
          finishers[id].cardWins++
          // Count fights, not slots or alternative targets of the same card.
          if (last.options.some(([k]) => k !== key && cardKeys.has(k))) finishers[id].withAlternative++
        }
      }
      yield {part, rows}
    }
  }
  const d3 = summarizeParts(store.plan, verified())
  checkD3(usage, d3)
  return {plan: store.plan, usage, d3Verified: true, examples, finishers}
}

export function compareSamples(referenceDir, independentDir) {
  if (!referenceDir || !independentDir || referenceDir === independentDir) {
    throw Error('Two separate measurement directories required')
  }
  const reference = {directory: referenceDir, id: 'hydra-u2', plan: planRange(1, 100, 7)}
  const independent = {directory: independentDir, id: 'hydra-u3', plan: planRange(10_001, 10_200, 7)}
  const baseline = resumeUsage(reference)
  const contrasts = selectContrasts(baseline)
  return {
    contrasts,
    reference: inspect(reference, baseline, contrasts),
    independent: inspect(independent, resumeUsage(independent), contrasts)
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(compareSamples(process.argv[2], process.argv[3])))
}
