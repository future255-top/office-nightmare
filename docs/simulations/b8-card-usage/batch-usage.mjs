// U2 · Aggregate only completed B8 fights. D2 owns storage and replay validation.
import {pathToFileURL} from 'node:url'
import {cards} from '../b2-cards.mjs'
import {rules} from '../b7-hydra.mjs'
import {party} from '../b7-trio.mjs'
import {controls, players, runPairs} from '../b8/run.mjs'
import {checkCoverage, parts, planRange} from '../b8-batches/batches.mjs'
import {openMeasurement} from '../b8-batches/checkpoints.mjs'
import {analyzeUsage, emptyCounters} from './usage.mjs'

const team = party.map(id => ({id}))
const deck = cards.filter(c => c.kind === 'base' && party.includes(c.heroId))
const ratio = (used, offered) => offered ? used / offered : null

function newTotals() {
  const strategies = Object.fromEntries(players.map(({id, version}) => [id, {
    version, fights: 0, outcomes: {win: 0, loss: 0, draw: 0}, turns: 0,
    ...emptyCounters(team)
  }]))
  return {
    report: {rules, rescue: 'elixir', deals: 0, fights: 0, decisions: 0,
      cardUses: 0, ultimateUses: 0, ends: 0, strategies},
    direct: new Map(players.map(p => [p.id, new Map()]))
  }
}

function addCounts(target, source) {
  for (const key of Object.keys(source)) target[key] += source[key]
}

function addRow({report, direct}, row) {
  report.deals++
  for (const {id} of players) {
    const run = row[id]
    if (run.error || !Object.hasOwn(report.strategies[id].outcomes, run.outcome)) {
      throw Error('Invalid outcome for ' + id + ' on seed ' + row.seed)
    }
    const usage = analyzeUsage(run.record)
    if (usage.seed !== row.seed || usage.outcome !== run.outcome) {
      throw Error('Replay mismatch for ' + id + ' on seed ' + row.seed)
    }
    const stats = report.strategies[id]
    stats.outcomes[usage.outcome]++
    stats.fights++
    stats.turns += usage.turns
    report.fights++
    report.ends += usage.ends.total
    for (const key of ['decisions', 'cardUses', 'ultimateUses']) {
      stats[key] += usage[key]
      report[key] += usage[key]
    }
    addCounts(stats.ends, usage.ends)
    addCounts(stats.validationTargets, usage.validationTargets)
    for (const field of ['cards', 'ultimates']) {
      for (const [key, counts] of Object.entries(usage[field])) addCounts(stats[field][key], counts)
    }

    // Independent checksum of uses: read raw move keys, never the U1 trace.
    const raw = direct.get(id)
    for (const [key] of run.record.moves) raw.set(key, (raw.get(key) ?? 0) + 1)
  }
}

function finish({report, direct}) {
  for (const {id} of players) {
    const stats = report.strategies[id]
    const raw = direct.get(id)
    function check(key, count) {
      if ((raw.get(key) ?? 0) !== count) throw Error('Use count mismatch for ' + id + ' / ' + key)
      raw.delete(key)
    }
    for (const card of deck) {
      const c = stats.cards[card.id]
      check(card.key, c.uses)
      c.usageRate = ratio(c.playedTurns, c.opportunityTurns)
    }
    // Hydra keeps its starting slots even when an ally falls. Each ultimate
    // can be played at most once per fight, so uses also count played turns.
    for (const [slot, hero] of party.entries()) {
      const u = stats.ultimates[hero]
      check('!' + slot, u.uses)
      u.usageRate = ratio(u.uses, u.opportunityTurns)
    }
    check('end', stats.ends.total)
    if (raw.size || stats.decisions !== stats.cardUses + stats.ultimateUses + stats.ends.total) {
      throw Error('Unaccounted decisions for ' + id)
    }
  }
  return report
}

function summarize(plan, chunks) {
  const totals = newTotals()
  function* consume() {
    for (const {part, rows} of chunks) {
      yield part // D1 rejects invalid ranges and duplicates before counting.
      if (!rows) throw Error('Missing saved part ' + part.first + '..' + part.last)
      for (const row of rows) addRow(totals, row)
    }
  }
  const coverage = checkCoverage(plan, consume())
  if (coverage.fights !== totals.report.fights || coverage.deals !== totals.report.deals) {
    throw Error('Incomplete usage totals')
  }
  return finish(totals)
}

// Strict read: a missing checkpoint is an error. No fights are generated here.
export function readUsage(config, order = parts(config.plan)) {
  const store = openMeasurement(config)
  function* loaded() {
    for (const part of order) yield {part, rows: store.load(part)}
  }
  return summarize(store.plan, loaded())
}

// Explicit recovery: only D2 may compute missing parts and commit them.
export function resumeUsage(config, {reverse = false} = {}) {
  const store = openMeasurement(config)
  return summarize(store.plan, store.resume({reverse}))
}

export function controlUsage() {
  const totals = newTotals()
  for (const seed of controls) addRow(totals, runPairs([seed])[0])
  return finish(totals)
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const config = {directory: process.argv[2], id: 'hydra-u2', plan: planRange(1, 100, 7)}
  const checks = controlUsage()
  const batch = resumeUsage(config)
  console.log(JSON.stringify({checks, batch}))
}
