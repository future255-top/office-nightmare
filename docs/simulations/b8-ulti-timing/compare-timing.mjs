// T3 · Only D2-verified original moves reach the single-fight analyzer.
import {realpathSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {isDeepStrictEqual as equal} from 'node:util'
import {rules} from '../b7-hydra.mjs'
import {party} from '../b7-trio.mjs'
import {players} from '../b8/run.mjs'
import {checkCoverage, parts, planRange} from '../b8-batches/batches.mjs'
import {openMeasurement} from '../b8-batches/checkpoints.mjs'
import {resumeUsage} from '../b8-card-usage/batch-usage.mjs'
import {analyzeTiming} from './timing.mjs'

const byHero = init => Object.fromEntries(party.map(id => [id, init()]))
const sum = bins => Object.values(bins).reduce((a, b) => a + b, 0)
const rate = (n, count) => count ? n / count : null

function count(bins, key) {
  bins[key] = (bins[key] ?? 0) + 1
}

// Histograms preserve the two middle ranks across uneven parts, including zeros.
function median(bins) {
  const size = sum(bins)
  if (!size) return null
  let seen = 0, lower
  for (const value of Object.keys(bins).map(Number).sort((a, b) => a - b)) {
    seen += bins[value]
    if (seen >= size / 2) lower ??= value
    if (seen > size / 2) return (lower + value) / 2
  }
}

function totals(version) {
  return {
    version, fights: 0, decisions: 0, turns: 0, ends: 0, ultimateUses: 0,
    outcomes: {win: 0, loss: 0, draw: 0},
    categories: {uncharged: 0, noOpportunity: 0, unused: 0, immediate: 0, delayed: 0},
    chargedByTurn: {}, firstOpportunityByTurn: {}, firstWithCard: 0,
    usesByHero: byHero(() => 0), usesByTurn: {}, turnsByHero: byHero(() => ({})),
    intervals: {waitDecisions: {}, waitTurns: {}, delayDecisions: {}, delayTurns: {}, remainingTurns: {}},
    second: {chargedByTurn: {}, firstOpportunityByTurn: {}, chargedOnFinalAction: 0}
  }
}

function add(s, run) {
  const t = analyzeTiming(run.record)
  s.fights++
  s.decisions += t.decisions
  s.turns += t.turns
  s.ends += run.record.moves.filter(([key]) => key === 'end').length
  s.outcomes[t.outcome]++
  s.categories[t.category]++
  if (t.charged) count(s.chargedByTurn, t.charged.turn)
  if (t.firstOpportunity) {
    count(s.firstOpportunityByTurn, t.firstOpportunity.turn)
    if (t.firstOpportunity.cardAvailable) s.firstWithCard++
    count(s.intervals.waitDecisions, t.wait.decisions)
    count(s.intervals.waitTurns, t.wait.turns)
  }
  if (!t.used) return
  s.ultimateUses++
  s.usesByHero[t.used.owner]++
  count(s.usesByTurn, t.used.turn)
  count(s.turnsByHero[t.used.owner], t.used.turn)
  count(s.intervals.delayDecisions, t.delay.decisions)
  count(s.intervals.delayTurns, t.delay.turns)
  count(s.intervals.remainingTurns, t.remainingTurns)

  const {charged, firstOpportunity} = t.second
  if (charged) {
    count(s.second.chargedByTurn, charged.turn)
    if (charged.index === t.decisions) s.second.chargedOnFinalAction++
  }
  if (firstOpportunity) count(s.second.firstOpportunityByTurn, firstOpportunity.turn)
}

function finish(s) {
  s.medians = Object.fromEntries(Object.entries(s.intervals).map(([field, bins]) => [field, median(bins)]))
  const second = s.second
  second.denominator = s.ultimateUses
  second.charged = sum(second.chargedByTurn)
  second.possible = sum(second.firstOpportunityByTurn)
  second.chargeRate = rate(second.charged, s.ultimateUses)
  second.opportunityRate = rate(second.possible, s.ultimateUses)
}

// Strict reads never regenerate a missing checkpoint. D1 checks every
// descriptor before its rows contribute, including in reverse order.
export function readTiming(config, order = parts(config.plan)) {
  const store = openMeasurement(config)
  const strategies = Object.fromEntries(players.map(p => [p.id, totals(p.version)]))
  function* consume() {
    for (const part of order) {
      yield part
      const rows = store.load(part)
      if (!rows) throw Error('Missing saved part ' + part.first + '..' + part.last)
      for (const row of rows) {
        for (const {id} of players) add(strategies[id], row[id])
      }
    }
  }
  const {deals, fights} = checkCoverage(store.plan, consume())
  let decisions = 0, ultimateUses = 0, ends = 0
  for (const s of Object.values(strategies)) {
    finish(s)
    decisions += s.decisions
    ultimateUses += s.ultimateUses
    ends += s.ends
  }
  return {
    plan: store.plan, rules, rescue: 'elixir', deals, fights, decisions,
    cardUses: decisions - ultimateUses - ends, ultimateUses, ends, strategies
  }
}

// Cross-check U2/U3 on the very same D2 records, without a second strategy run.
export function checkUsage(report, usage) {
  for (const field of ['rules', 'rescue', 'deals', 'fights', 'decisions', 'cardUses', 'ultimateUses', 'ends']) {
    if (report[field] !== usage[field]) throw Error('Usage mismatch: ' + field)
  }
  for (const {id} of players) {
    const s = report.strategies[id], u = usage.strategies[id]
    if (s.fights !== report.deals || s.ends !== u.ends.total || !equal(s.outcomes, u.outcomes) ||
        ['version', 'fights', 'decisions', 'turns', 'ultimateUses'].some(k => s[k] !== u[k]) ||
        party.some(hero => s.usesByHero[hero] !== u.ultimates[hero].uses)) {
      throw Error('Usage mismatch: ' + id)
    }
  }
}

export function resumeTiming(config, {reverse = false} = {}) {
  const usage = resumeUsage(config, {reverse})
  const report = readTiming(config, parts(config.plan, {reverse}))
  checkUsage(report, usage)
  return report
}

// Published totals in the B8.2b handoff guard against drift in both readers.
function sample(directory, id, plan, expected) {
  const report = resumeTiming({directory, id, plan})
  const {fights, decisions, cardUses, ultimateUses, ends} = report
  if (!equal([fights, decisions, cardUses, ultimateUses, ends], expected)) {
    throw Error('B8.2b reference mismatch: ' + id)
  }
  return report
}

export function compareTiming(referenceDir, independentDir) {
  if (!referenceDir || !independentDir || realpathSync(referenceDir) === realpathSync(independentDir)) {
    throw Error('Two separate measurement directories required')
  }
  return {
    reference: sample(referenceDir, 'hydra-t3-reference', planRange(1, 100, 7),
      [600, 13_301, 9_858, 500, 2_943]),
    independent: sample(independentDir, 'hydra-t3-independent', planRange(10_001, 10_200, 7),
      [1_200, 26_855, 19_900, 1_000, 5_955])
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.log(JSON.stringify(compareTiming(process.argv[2], process.argv[3])))
}
